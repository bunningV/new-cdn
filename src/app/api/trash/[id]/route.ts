import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { unlink } from 'fs/promises'
import { join } from 'path'
import { canUserAccessFile } from '@/lib/utils/brand-access'

// POST - Restore file from trash
export async function POST(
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

    const { id } = await params
    const fileId = id

    // Find the file
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check brand-based access
    const canAccess = await canUserAccessFile(session.user.id, fileId)
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    // Check if file is in trash
    if (!file.deletedAt) {
      return NextResponse.json(
        { error: 'File is not in trash' },
        { status: 400 }
      )
    }

    // Restore file (set deletedAt to null)
    const restoredFile = await prisma.file.update({
      where: { id: fileId },
      data: {
        deletedAt: null,
      },
      include: {
        folder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    // Send file restored notification
    const { notifyFileRestored } = await import('@/lib/services/notification')
    await notifyFileRestored(session.user.id, file.name).catch(err =>
      console.error('Failed to send restore notification:', err)
    )

    return NextResponse.json({
      message: 'File restored successfully',
      file: restoredFile,
    })
  } catch (error) {
    console.error('Error restoring file:', error)
    return NextResponse.json(
      { error: 'Failed to restore file' },
      { status: 500 }
    )
  }
}

// DELETE - Permanently delete file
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

    const { id } = await params
    const fileId = id

    // Find the file
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check brand-based access (allows owner or users in same brand)
    const canAccess = await canUserAccessFile(session.user.id, fileId)
    if (!canAccess) {
      return NextResponse.json(
        { error: 'You do not have permission to delete this file. Only the file owner or users in the same brand can delete files.' },
        { status: 403 }
      )
    }

    // Check if file is in trash
    if (!file.deletedAt) {
      return NextResponse.json(
        { error: 'File is not in trash. Files in trash can only be permanently deleted.' },
        { status: 400 }
      )
    }

    // Delete file from disk (only if it's a local file, not CDN)
    if (file.storageKey && !file.storageKey.startsWith('http://') && !file.storageKey.startsWith('https://')) {
      const filePath = join(process.cwd(), 'public', file.storageKey)
      try {
        await unlink(filePath)
      } catch (error) {
        console.warn('File not found on disk, continuing with database deletion:', error)
      }
    }

    // Delete from database
    await prisma.file.delete({
      where: { id: fileId },
    })

    /* DISABLED: Storage tracking - using CDN
    // Update file owner's used storage (not the current user's)
    // This is important for brand-based access - the owner's storage should be decremented
    await prisma.user.update({
      where: { id: file.ownerId },
      data: {
        usedStorageBytes: {
          decrement: BigInt(file.size),
        },
      },
    })
    */

    return NextResponse.json({
      message: 'File permanently deleted successfully',
    })
  } catch (error) {
    console.error('Error permanently deleting file:', error)
    return NextResponse.json(
      { error: 'Failed to permanently delete file' },
      { status: 500 }
    )
  }
}
