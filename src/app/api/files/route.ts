import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'
import { normalizePagination, getPaginationMeta, PAGINATION_LIMITS } from '@/lib/utils/pagination'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user with brand info (cached)
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    const { searchParams } = new URL(request.url)
    const folderId = searchParams.get('folderId')
    const brandIdParam = searchParams.get('brandId') // Filter by brand(s) - can be comma-separated
    
    // Normalize pagination with max limit
    const { page, limit, skip } = normalizePagination(
      searchParams.get('page'),
      searchParams.get('limit'),
      PAGINATION_LIMITS.MAX_LIMIT
    )
    
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build where clause - allow access to files from same brand (SuperAdmin sees all)
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)
    
    const where: any = {
      ...brandAccessWhere,
      deletedAt: null, // Exclude deleted files
    }

    // Apply brand filter if specified (can be comma-separated for multiple brands)
    if (brandIdParam && brandIdParam !== 'all') {
      const brandIds = brandIdParam.split(',').filter(id => id.trim())
      if (brandIds.length > 0) {
        where.brandId = { in: brandIds }
      }
    }

    // Filter by folder if provided
    if (folderId) {
      where.folderId = folderId
    } else {
      // If no folder specified, show root files (folderId is null)
      where.folderId = null
    }

    // Optimize: Run count and findMany in parallel
    const [totalCount, files] = await Promise.all([
      prisma.file.count({ where }),
      prisma.file.findMany({
        where,
        select: {
          id: true,
          name: true,
          size: true,
          mimeType: true,
          createdAt: true,
          storageKey: true,
          isFavorite: true,
          folderId: true,
          brandId: true,
          ownerId: true,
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
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip,
        take: limit,
      }),
    ])

    // Add group information to files
    const filesWithGroups = await addGroupInfoToBrands(files)

    // Get pagination metadata
    const pagination = getPaginationMeta(totalCount, page, limit)

    // Add cache headers for better performance (shorter cache for more real-time updates)
    return NextResponse.json(
      {
        files: filesWithGroups,
        pagination,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=5, stale-while-revalidate=10',
        },
      }
    )
  } catch (error) {
    console.error('Error fetching files:', error)
    return NextResponse.json(
        { error: 'Failed to load files' },
      { status: 500 }
    )
  }
}
