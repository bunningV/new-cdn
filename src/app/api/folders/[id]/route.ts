import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { canUserAccessFolder } from '@/lib/utils/brand-access'
import {
  sanitizeFolderName,
  isDuplicateFolderName,
  validateFolderName,
  getFolderAncestors,
} from '@/lib/utils/folder'

// GET - Get folder details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id: folderId } = await params

    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      include: {
        _count: {
          select: {
            files: {
              where: {
                deletedAt: null,
              },
            },
            children: true,
          },
        },
        parent: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!folder) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      )
    }

    // Check brand-based access
    const canAccess = await canUserAccessFolder(session.user.id, folderId)
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Unauthorized to access this folder' },
        { status: 403 }
      )
    }

    // Build full parent chain with cycle detection
    const { ancestors, hasCycle } = await getFolderAncestors(folderId)
    
    // Fetch ancestor folder details
    const ancestorFolders = ancestors.length > 0
      ? await prisma.folder.findMany({
          where: { id: { in: ancestors } },
          select: { id: true, name: true, parentId: true },
        })
      : []

    // Build parent chain in correct order (root to immediate parent)
    const parentChain = ancestors
      .map(id => ancestorFolders.find(f => f.id === id))
      .filter(Boolean) as Array<{ id: string; name: string; parentId: string | null }>

    return NextResponse.json({ 
      folder: {
        ...folder,
        parentChain,
        hasCycle,
      }
    })
  } catch (error) {
    console.error('Error fetching folder:', error)
    return NextResponse.json(
      { error: 'Failed to load folder' },
      { status: 500 }
    )
  }
}

// PUT - Update folder (rename)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id: folderId } = await params
    const body = await request.json()
    const { name } = body

    // Validate folder name
    const nameValidation = validateFolderName(name)
    if (!nameValidation.isValid) {
      return NextResponse.json(
        { error: nameValidation.error || 'Invalid folder name' },
        { status: 400 }
      )
    }

    // Sanitize folder name
    const sanitizedName = sanitizeFolderName(name)
    if (!sanitizedName) {
      return NextResponse.json(
        { error: 'Folder name is invalid after sanitization' },
        { status: 400 }
      )
    }

    // Get folder with parent info for duplicate check
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      select: {
        ownerId: true,
        parentId: true,
      },
    })

    if (!folder) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      )
    }

    // Check brand-based access (consistent with other operations)
    const canAccess = await canUserAccessFolder(session.user.id, folderId)
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Unauthorized to modify this folder' },
        { status: 403 }
      )
    }

    // Check for duplicate folder name in same parent (excluding current folder)
    const isDuplicate = await isDuplicateFolderName(
      sanitizedName,
      folder.parentId,
      session.user.id,
      folderId // Exclude current folder from duplicate check
    )
    if (isDuplicate) {
      return NextResponse.json(
        { error: `A folder named "${sanitizedName}" already exists in this location` },
        { status: 409 }
      )
    }

    // Update folder
    const updatedFolder = await prisma.folder.update({
      where: { id: folderId },
      data: {
        name: sanitizedName,
        updatedAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      folder: updatedFolder,
    })
  } catch (error) {
    console.error('Error updating folder:', error)
    return NextResponse.json(
      { error: 'Failed to update folder' },
      { status: 500 }
    )
  }
}

// DELETE - Delete folder
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { id: folderId } = await params

    // Check ownership and get folder with counts
    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      include: {
        _count: {
          select: {
            files: {
              where: {
                deletedAt: null,
              },
            },
            children: true,
          },
        },
      },
    })

    if (!folder) {
      return NextResponse.json(
        { error: 'Folder not found' },
        { status: 404 }
      )
    }

    // Check brand-based access
    const canAccess = await canUserAccessFolder(session.user.id, folderId)
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Unauthorized to delete this folder' },
        { status: 403 }
      )
    }

    // Check if folder is empty
    if (folder._count.files > 0 || folder._count.children > 0) {
      return NextResponse.json(
        { error: 'Cannot delete folder with files or subfolders' },
        { status: 400 }
      )
    }

    // Delete folder
    await prisma.folder.delete({
      where: { id: folderId },
    })

    return NextResponse.json({
      success: true,
      message: 'Folder deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting folder:', error)
    return NextResponse.json(
      { error: 'Failed to delete folder' },
      { status: 500 }
    )
  }
}
