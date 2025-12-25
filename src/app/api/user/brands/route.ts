import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import { getUserAccessibleBrandIds } from '@/lib/utils/brand-access'
import prisma from '@/lib/db/prisma'

/**
 * GET /api/user/brands
 * Get all brands the current user has access to (with full brand details)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get accessible brand IDs
    const accessibleBrandIds = await getUserAccessibleBrandIds(session.user.id)

    if (accessibleBrandIds.length === 0) {
      return NextResponse.json({ brands: [] })
    }

    // Get full brand details
    const brands = await prisma.brand.findMany({
      where: {
        id: { in: accessibleBrandIds },
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json({ brands })
  } catch (error) {
    console.error('Error fetching user brands:', error)
    return NextResponse.json(
      { error: 'Failed to load brands' },
      { status: 500 }
    )
  }
}

