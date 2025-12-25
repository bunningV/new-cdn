import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'

// GET - List all trashed files
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const sortBy = searchParams.get('sortBy') || 'deletedAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    // Build where clause - allow access to deleted files from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)
    
    const where = {
      ...brandAccessWhere,
      deletedAt: { not: null },
    }

    // Get total count
    const totalCount = await prisma.file.count({ where })

    // Get trashed files with pagination
    const files = await prisma.file.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        folder: {
          select: {
            id: true,
            name: true,
          },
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
    })

    // Add group information
    const filesWithGroups = await addGroupInfoToBrands(files)

    // Calculate days until permanent deletion (30 days from deletion)
    const filesWithDaysRemaining = filesWithGroups.map((file) => {
      const deletedDate = file.deletedAt ? new Date(file.deletedAt) : new Date()
      const permanentDeleteDate = new Date(deletedDate)
      permanentDeleteDate.setDate(permanentDeleteDate.getDate() + 30)
      
      const now = new Date()
      const daysRemaining = Math.ceil(
        (permanentDeleteDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      )

      return {
        ...file,
        daysRemaining: Math.max(0, daysRemaining),
        permanentDeleteDate: permanentDeleteDate.toISOString(),
      }
    })

    return NextResponse.json({
      files: filesWithDaysRemaining,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    })
  } catch (error) {
    console.error('Error fetching trash:', error)
    return NextResponse.json(
      { error: 'Failed to load trash' },
      { status: 500 }
    )
  }
}
