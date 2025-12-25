import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { canUserAccessFile } from '@/lib/utils/brand-access'

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

// POST /api/files/[id]/favorite - Toggle favorite status
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized to access this file" },
        { status: 401 }
      )
    }

    const { id } = await params

    // Check if file exists and user owns it
    const file = await prisma.file.findUnique({
      where: { id },
      select: {
        id: true,
        ownerId: true,
        isFavorite: true
      }
    })

    if (!file) {
      return NextResponse.json(
        { error: "File not found" },
        { status: 404 }
      )
    }

    // Check brand-based access
    const canAccess = await canUserAccessFile(session.user.id, id)
    if (!canAccess) {
      return NextResponse.json(
        { error: "Unauthorized to modify this file" },
        { status: 403 }
      )
    }

    // Toggle favorite status
    const updatedFile = await prisma.file.update({
      where: { id },
      data: {
        isFavorite: !file.isFavorite
      },
      select: {
        id: true,
        isFavorite: true
      }
    })

    return NextResponse.json({
      success: true,
      isFavorite: updatedFile.isFavorite,
      message: updatedFile.isFavorite ? "Added to favorites" : "Removed from favorites"
    })
  } catch (error) {
    console.error("Toggle favorite error:", error)
    return NextResponse.json(
      { error: "Error updating favorite" },
      { status: 500 }
    )
  }
}
