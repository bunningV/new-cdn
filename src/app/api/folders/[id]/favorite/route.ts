import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { canUserAccessFolder } from '@/lib/utils/brand-access'

interface RouteParams {
  params: Promise<{
    id: string
  }>
}

// POST /api/folders/[id]/favorite - Toggle favorite status for folder
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized to access this folder" },
        { status: 401 }
      )
    }

    const { id } = await params

    // Check if folder exists and user owns it
    const folder = await prisma.folder.findUnique({
      where: { id },
      select: {
        id: true,
        ownerId: true,
        isFavorite: true
      }
    })

    if (!folder) {
      return NextResponse.json(
        { error: "Folder not found" },
        { status: 404 }
      )
    }

    // Check brand-based access
    const canAccess = await canUserAccessFolder(session.user.id, id)
    if (!canAccess) {
      return NextResponse.json(
        { error: "Unauthorized to modify this folder" },
        { status: 403 }
      )
    }

    // Toggle favorite status
    const updatedFolder = await prisma.folder.update({
      where: { id },
      data: {
        isFavorite: !folder.isFavorite
      },
      select: {
        id: true,
        isFavorite: true
      }
    })

    return NextResponse.json({
      success: true,
      isFavorite: updatedFolder.isFavorite,
      message: updatedFolder.isFavorite ? "Added to favorites" : "Removed from favorites"
    })
  } catch (error) {
    console.error("Toggle folder favorite error:", error)
    return NextResponse.json(
      { error: "Error updating favorite" },
      { status: 500 }
    )
  }
}
