import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true,
        brandId: true 
      },
    })

    // Build where clause - allow access to files/folders from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)

    // Get total folders count
    const totalFolders = await prisma.folder.count({
      where: brandAccessWhere
    })

    // Get total files count (excluding deleted)
    const totalFiles = await prisma.file.count({
      where: {
        ...brandAccessWhere,
        deletedAt: null
      }
    })

    // Get total shared files count (only files owned by user)
    const totalShares = await prisma.sharedLink.count({
      where: {
        file: {
          ownerId: session.user.id
        }
      }
    })

    return NextResponse.json({
      totalFolders,
      totalFiles,
      totalShares
    })
  } catch (error) {
    console.error("Get stats error:", error)
    return NextResponse.json(
      { error: "Failed to get stats" },
      { status: 500 }
    )
  }
}
