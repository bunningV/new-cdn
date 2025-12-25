import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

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

    // Get file record from database
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: {
        id: true,
        name: true,
        ownerId: true,
        storageKey: true,
        mimeType: true,
        size: true,
      },
    })

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      )
    }

    // Check if user can access the file (owner or same brand)
    const { canUserAccessFile } = await import('@/lib/utils/brand-access')
    const canAccess = await canUserAccessFile(session.user.id, fileId)
    
    if (!canAccess) {
      return NextResponse.json(
        { error: 'Unauthorized to download this file' },
        { status: 403 }
      )
    }

    // Check if file is stored on CDN (FTP)
    if (file.storageKey.startsWith('http://') || file.storageKey.startsWith('https://')) {
      // Redirect to CDN URL for download
      return NextResponse.redirect(file.storageKey)
    }

    // Get file path from local storage
    const filePath = join(process.cwd(), 'public', file.storageKey)

    // Check if file exists
    if (!existsSync(filePath)) {
      return NextResponse.json(
        { error: 'File not found on server' },
        { status: 404 }
      )
    }

    // Read file
    const fileBuffer = await readFile(filePath)

    // Return file with proper headers
    return new NextResponse(fileBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': file.mimeType,
        'Content-Disposition': `attachment; filename="${encodeURIComponent(file.name)}"`,
        'Content-Length': file.size.toString(),
      },
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    )
  }
}
