import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q') || ''
    const fileType = searchParams.get('fileType') // 'image', 'document', 'video', 'audio', 'archive', 'other'
    const dateFrom = searchParams.get('dateFrom') // ISO date string
    const dateTo = searchParams.get('dateTo') // ISO date string
    const minSize = searchParams.get('minSize') // bytes
    const maxSize = searchParams.get('maxSize') // bytes
    const folderId = searchParams.get('folderId') // search within specific folder
    const { normalizePagination, getPaginationMeta, PAGINATION_LIMITS } = await import('@/lib/utils/pagination')
    const { page, limit, skip } = normalizePagination(
      searchParams.get('page'),
      searchParams.get('limit'),
      PAGINATION_LIMITS.MAX_LIMIT
    )

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    // Build search filters - allow access to files from same brand (SuperAdmin sees all)
    const { buildBrandAccessWhere } = await import('@/lib/utils/brand-access')
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)
    
    const searchFilters: any = {
      ...brandAccessWhere,
      deletedAt: null, // Exclude deleted files
    }

    // Text search in name
    if (query.trim()) {
      searchFilters.name = {
        contains: query.trim(),
        mode: 'insensitive',
      }
    }

    // File type filter
    if (fileType) {
      const mimeTypePatterns: Record<string, string[]> = {
        image: ['image/%'],
        document: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument%',
          'text/%',
        ],
        video: ['video/%'],
        audio: ['audio/%'],
        archive: [
          'application/zip',
          'application/x-rar%',
          'application/x-7z%',
        ],
      }

      if (mimeTypePatterns[fileType]) {
        searchFilters.OR = mimeTypePatterns[fileType].map((pattern) => ({
          mimeType: { contains: pattern.replace('%', '') },
        }))
      }
    }

    // Date range filter
    if (dateFrom || dateTo) {
      searchFilters.createdAt = {}
      if (dateFrom) {
        searchFilters.createdAt.gte = new Date(dateFrom)
      }
      if (dateTo) {
        searchFilters.createdAt.lte = new Date(dateTo)
      }
    }

    // Size range filter
    if (minSize || maxSize) {
      searchFilters.size = {}
      if (minSize) {
        searchFilters.size.gte = parseInt(minSize)
      }
      if (maxSize) {
        searchFilters.size.lte = parseInt(maxSize)
      }
    }

    // Folder filter
    if (folderId) {
      searchFilters.folderId = folderId
    }

    // Search files
    const [files, totalFiles] = await Promise.all([
      prisma.file.findMany({
        where: searchFilters,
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
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.file.count({ where: searchFilters }),
    ])

    // Build folder search filters - allow access to folders from same brand (SuperAdmin sees all)
    const folderBrandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)
    const folderSearchFilters: any = {
      ...folderBrandAccessWhere,
    }

    if (query.trim()) {
      folderSearchFilters.name = {
        contains: query.trim(),
        mode: 'insensitive',
      }
    }

    if (folderId) {
      folderSearchFilters.parentId = folderId
    }

    // Search folders (only if text query provided)
    let folders: any[] = []
    let totalFolders = 0

    if (query.trim()) {
      ;[folders, totalFolders] = await Promise.all([
        prisma.folder.findMany({
          where: folderSearchFilters,
          include: {
            _count: {
              select: {
                files: true,
                children: true,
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
            createdAt: 'desc',
          },
          take: 20, // Limit folders in results
        }),
        prisma.folder.count({ where: folderSearchFilters }),
      ])
    }

    // Add group information
    const filesWithGroups = await addGroupInfoToBrands(files)
    const foldersWithGroups = await addGroupInfoToBrands(folders)

    const pagination = getPaginationMeta(totalFiles, page, limit)

    return NextResponse.json(
      {
        files: filesWithGroups,
        folders: foldersWithGroups,
        totalFiles,
        totalFolders,
        pagination,
      },
      {
        headers: {
          'Cache-Control': 'private, max-age=10, stale-while-revalidate=30', // Shorter cache for search
        },
      }
    )
  } catch (error) {
    console.error('Search error:', error)
    return NextResponse.json(
      { error: 'Failed to search' },
      { status: 500 }
    )
  }
}
