import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { buildBrandAccessWhere, canUserAccessFolder } from '@/lib/utils/brand-access'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'
import {
  sanitizeFolderName,
  isDuplicateFolderName,
  validateFolderName,
} from '@/lib/utils/folder'
import { normalizePagination, getPaginationMeta, PAGINATION_LIMITS } from '@/lib/utils/pagination'

// GET - List user's folders
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    const { searchParams } = new URL(request.url)
    const parentId = searchParams.get('parentId')
    const brandIdParam = searchParams.get('brandId') // Filter by brand(s) - can be comma-separated
    
    // Normalize pagination for folders (higher max limit since folders are typically fewer)
    const { page, limit, skip } = normalizePagination(
      searchParams.get('page'),
      searchParams.get('limit'),
      PAGINATION_LIMITS.FOLDERS_MAX_LIMIT
    )

    // Build where clause - allow access to folders from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)
    
    const where: any = {
      ...brandAccessWhere,
    }

    // Apply brand filter if specified (can be comma-separated for multiple brands)
    if (brandIdParam && brandIdParam !== 'all') {
      const brandIds = brandIdParam.split(',').filter(id => id.trim())
      if (brandIds.length > 0) {
        where.brandId = { in: brandIds }
      }
    }

    // Filter by parent folder
    if (parentId) {
      where.parentId = parentId
    } else {
      // Root folders only
      where.parentId = null
    }

    // Optimize: Run count and findMany in parallel
    const [totalCount, folders] = await Promise.all([
      prisma.folder.count({ where }),
      prisma.folder.findMany({
        where,
        select: {
          id: true,
          name: true,
          createdAt: true,
          brandId: true,
          _count: {
            select: {
              files: {
                where: {
                  deletedAt: null, // Only count non-deleted files
                },
              },
              children: true, // Count subfolders
            },
          },
          brand: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
    ])

    // Add group information to folders
    const foldersWithGroups = await addGroupInfoToBrands(folders)

    // Get pagination metadata
    const pagination = getPaginationMeta(totalCount, page, limit)

    return NextResponse.json(
      {
        folders: foldersWithGroups,
        pagination,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=5, stale-while-revalidate=10',
        },
      }
    )
  } catch (error) {
    console.error('Error fetching folders:', error)
    return NextResponse.json(
      { error: 'Failed to load folders' },
      { status: 500 }
    )
  }
}

// POST - Create new folder
export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, parentId, brandId } = body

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

    // Verify parent folder access if parentId provided
    if (parentId) {
      // Check if parent folder exists and user can access it (brand-based)
      const canAccessParent = await canUserAccessFolder(session.user.id, parentId)
      if (!canAccessParent) {
        return NextResponse.json(
          { error: 'Parent folder not found or unauthorized' },
          { status: 403 }
        )
      }

      // Note: Circular reference check not needed for creation since we're creating a new folder
      // (no existing folderId to check against). This check is for move operations.
    }

    // Check for duplicate folder name in same parent
    const isDuplicate = await isDuplicateFolderName(
      sanitizedName,
      parentId || null,
      session.user.id
    )
    if (isDuplicate) {
      return NextResponse.json(
        { error: `A folder named "${sanitizedName}" already exists in this location` },
        { status: 409 }
      )
    }

    // Determine brand for the folder
    // Priority: 1. Explicit brandId from request, 2. Parent folder's brand, 3. First accessible brand
    let folderBrandId: string | null = null
    
    // If brandId is explicitly provided, validate it
    if (brandId) {
      const { getUserAccessibleBrandIds } = await import('@/lib/utils/brand-access')
      const accessibleBrandIds = await getUserAccessibleBrandIds(session.user.id)
      
      if (!accessibleBrandIds.includes(brandId)) {
        return NextResponse.json(
          { error: 'You do not have access to the selected brand' },
          { status: 403 }
        )
      }
      
      folderBrandId = brandId
    } else if (parentId) {
      // Get parent folder's brand (inherit from parent)
      const parentFolder = await prisma.folder.findUnique({
        where: { id: parentId },
        select: { brandId: true },
      })
      folderBrandId = parentFolder?.brandId || null
    }
    
    // If still no brand, use first accessible brand from user's groups
    if (!folderBrandId) {
      const { getUserAccessibleBrandIds } = await import('@/lib/utils/brand-access')
      const accessibleBrandIds = await getUserAccessibleBrandIds(session.user.id)
      if (accessibleBrandIds.length > 0) {
        // Use the first accessible brand
        folderBrandId = accessibleBrandIds[0]
      }
    }

    // Create folder
    const folder = await prisma.folder.create({
      data: {
        name: sanitizedName,
        ownerId: session.user.id,
        brandId: folderBrandId, // Assign brand from parent or user's accessible brands
        parentId: parentId || null,
      },
      include: {
        _count: {
          select: {
            files: true,
            children: true,
          },
        },
      },
    })

    return NextResponse.json({
      success: true,
      folder,
    })
  } catch (error) {
    console.error('Error creating folder:', error)
    return NextResponse.json(
      { error: 'Failed to create folder' },
      { status: 500 }
    )
  }
}
