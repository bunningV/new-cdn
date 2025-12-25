import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { addGroupInfoToBrands } from '@/lib/utils/brand-group-helper'

export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '7') // Default: last 7 days
    const limit = parseInt(searchParams.get('limit') || '10') // Default: 10 files

    // Calculate date threshold
    const dateThreshold = new Date()
    dateThreshold.setDate(dateThreshold.getDate() - days)

    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { brandId: true },
    })

    // Build brand access where clause (SuperAdmin sees all)
    const { buildBrandAccessWhere } = await import('@/lib/utils/brand-access')
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, user?.brandId || null)

    // Fetch recent files
    const files = await prisma.file.findMany({
      where: {
        ...brandAccessWhere,
        deletedAt: null,
        createdAt: {
          gte: dateThreshold,
        },
      },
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
      take: limit,
    })

    // Add group information
    const filesWithGroups = await addGroupInfoToBrands(files)

    return NextResponse.json({
      files: filesWithGroups,
      days,
      count: filesWithGroups.length,
    })
  } catch (error) {
    console.error('Recent files error:', error)
    return NextResponse.json(
      { error: 'فشل تحميل الملفات الأخيرة' },
      { status: 500 }
    )
  }
}
