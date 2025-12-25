import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { generateThumbnailBuffer, isProcessableImage } from '@/lib/utils/image'
import { canUserAccessFile } from '@/lib/utils/brand-access'

/**
 * GET /api/files/[id]/thumbnail
 * Generate thumbnail on-the-fly from CDN image
 * No duplicate storage - generates from original image when requested
 */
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

    const { id } = await params
    const fileId = id

    // Get file from database
    const file = await prisma.file.findUnique({
      where: {
        id: fileId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        mimeType: true,
        storageKey: true,
        ownerId: true,
      },
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check if file is an image
    if (!isProcessableImage(file.mimeType)) {
      return NextResponse.json(
        { error: 'File is not an image' },
        { status: 400 }
      )
    }

    // Check permissions
    const canAccess = await canUserAccessFile(session.user.id, fileId)
    
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Fetch image from CDN or local storage
    let imageBuffer: Buffer
    
    if (file.storageKey.startsWith('http://') || file.storageKey.startsWith('https://')) {
      // Fetch from CDN
      const response = await fetch(file.storageKey)
      if (!response.ok) {
        return NextResponse.json(
          { error: 'Failed to fetch image from CDN' },
          { status: 500 }
        )
      }
      const arrayBuffer = await response.arrayBuffer()
      imageBuffer = Buffer.from(arrayBuffer)
    } else {
      // Fetch from local storage
      const { readFile } = await import('fs/promises')
      const { join } = await import('path')
      const filePath = join(process.cwd(), 'public', file.storageKey)
      imageBuffer = await readFile(filePath)
    }

    // Generate thumbnail in memory
    const thumbnailBuffer = await generateThumbnailBuffer(imageBuffer, file.mimeType)
    
    if (!thumbnailBuffer) {
      return NextResponse.json(
        { error: 'Failed to generate thumbnail' },
        { status: 500 }
      )
    }

    // Return thumbnail with caching headers
    return new NextResponse(thumbnailBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': 'image/jpeg',
        'Cache-Control': 'public, max-age=31536000, immutable', // Cache for 1 year
        'Content-Length': thumbnailBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error('Thumbnail generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

