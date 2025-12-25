import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id: linkId } = await params

    // Get shared link with file ownership check
    const sharedLink = await prisma.sharedLink.findUnique({
      where: { id: linkId },
      include: {
        file: {
          select: {
            ownerId: true,
          },
        },
      },
    })

    if (!sharedLink) {
      return NextResponse.json({ error: 'Shared link not found' }, { status: 404 })
    }

    // Verify ownership
    if (sharedLink.file.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized to delete this shared link' }, { status: 403 })
    }

    // Soft delete by marking as inactive
    await prisma.sharedLink.update({
      where: { id: linkId },
      data: {
        isActive: false,
      },
    })

    return NextResponse.json({
      message: 'Shared link deleted successfully',
    })
  } catch (error) {
    console.error('Delete shared link error:', error)
    return NextResponse.json(
      { error: 'Failed to delete shared link' },
      { status: 500 }
    )
  }
}

// Get shared link details (for owner)
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const linkId = id

    const sharedLink = await prisma.sharedLink.findUnique({
      where: { id: linkId },
      include: {
        file: {
          select: {
            id: true,
            name: true,
            size: true,
            mimeType: true,
            ownerId: true,
          },
        },
      },
    })

    if (!sharedLink) {
      return NextResponse.json({ error: 'Shared link not found' }, { status: 404 })
    }

    // Verify ownership
    if (sharedLink.file.ownerId !== session.user.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

    return NextResponse.json({
      sharedLink: {
        ...sharedLink,
        shareUrl: `${baseUrl}/share/${sharedLink.token}`,
        hasPassword: !!sharedLink.passwordHash,
        passwordHash: undefined,
      },
    })
  } catch (error) {
    console.error('Get shared link error:', error)
    return NextResponse.json(
      { error: 'Failed to load shared link details' },
      { status: 500 }
    )
  }
}
