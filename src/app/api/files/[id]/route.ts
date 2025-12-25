import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { canUserAccessFile } from '@/lib/utils/brand-access'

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

    // Get file record
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: {
        id: true,
        name: true,
        ownerId: true,
        size: true,
      },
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
        { error: 'Unauthorized to delete this file' },
        { status: 403 }
      )
    }

    // Soft delete - mark as deleted (move to trash)
    await prisma.file.update({
      where: { id: fileId },
      data: {
        deletedAt: new Date(),
      },
    })

    // Update user's storage usage
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        usedStorageBytes: {
          decrement: BigInt(file.size),
        },
      },
    })

    // Send file deleted notification
    const { notifyFileDeleted } = await import('@/lib/services/notification')
    await notifyFileDeleted(session.user.id, file.name).catch(err =>
      console.error('Failed to send delete notification:', err)
    )

    return NextResponse.json({
      success: true,
      message: 'File moved to trash',
    })
  } catch (error) {
    console.error('Delete error:', error)
    return NextResponse.json(
      { error: 'Failed to delete file' },
      { status: 500 }
    )
  }
}
