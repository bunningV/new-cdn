import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'

// GET /api/files/favorites - Get all favorite files and folders
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized to access favorites" },
        { status: 401 }
      )
    }

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    // Build where clause - allow access to files from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)

    // Get favorite files
    const files = await prisma.file.findMany({
      where: {
        ...brandAccessWhere,
        isFavorite: true,
        deletedAt: null
      },
      include: {
        folder: {
          select: {
            id: true,
            name: true
          }
        },
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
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
        updatedAt: 'desc'
      }
    })

    // Get favorite folders
    const folders = await prisma.folder.findMany({
      where: {
        ...brandAccessWhere,
        isFavorite: true
      },
      include: {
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
        updatedAt: 'desc'
      }
    })

    // Add group information
    const filesWithGroups = await addGroupInfoToBrands(files)
    const foldersWithGroups = await addGroupInfoToBrands(folders)

    return NextResponse.json({ files: filesWithGroups, folders: foldersWithGroups })
  } catch (error) {
    console.error("Get favorites error:", error)
    return NextResponse.json(
      { error: "Error getting favorites" },
      { status: 500 }
    )
  }
}
