import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import { getUserAccessibleBrandIds, isSuperAdmin } from '@/lib/utils/brand-access'
import prisma from '@/lib/db/prisma'

/**
 * GET /api/user/groups
 * Get all groups the current user has access to, with their brands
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

    // SuperAdmin can see all groups
    if (await isSuperAdmin(session.user.id)) {
      const allGroups = await (prisma as any).group.findMany({
        where: { isActive: true },
        include: {
          groupBrands: {
            include: {
              brand: {
                select: {
                  id: true,
                  name: true,
                  slug: true,
                  isActive: true,
                },
              },
            },
          },
        },
        orderBy: {
          name: 'asc',
        },
      })

      return NextResponse.json({
        groups: allGroups.map((group: any) => ({
          id: group.id,
          name: group.name,
          description: group.description,
          brands: group.groupBrands
            .filter((gb: any) => gb.brand.isActive)
            .map((gb: any) => gb.brand),
        })),
      })
    }

    // Get user's groups with brands
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        userGroups: {
          include: {
            group: {
              include: {
                groupBrands: {
                  include: {
                    brand: {
                      select: {
                        id: true,
                        name: true,
                        slug: true,
                        isActive: true,
                      },
                    },
                  },
                },
              },
            },
            userGroupBrands: {
              include: {
                brand: {
                  select: {
                    id: true,
                    name: true,
                    slug: true,
                  },
                },
              },
            },
          },
        },
      } as any,
    })

    if (!user) {
      return NextResponse.json({ groups: [] })
    }

    // Map groups with accessible brands
    const groups = (user as any).userGroups
      .filter((ug: any) => ug.group.isActive)
      .map((ug: any) => {
        // Get brands the user can access in this group
        const accessibleBrandIds = new Set(
          ug.userGroupBrands.map((ugb: any) => ugb.brandId)
        )

        // Filter group brands to only include accessible ones
        const accessibleBrands = ug.group.groupBrands
          .filter((gb: any) => 
            gb.brand.isActive && accessibleBrandIds.has(gb.brandId)
          )
          .map((gb: any) => gb.brand)

        return {
          id: ug.group.id,
          name: ug.group.name,
          description: ug.group.description,
          brands: accessibleBrands,
        }
      })
      .filter((group: any) => group.brands.length > 0) // Only return groups with accessible brands

    return NextResponse.json({ groups })
  } catch (error) {
    console.error('Error fetching user groups:', error)
    return NextResponse.json(
      { error: 'Failed to load groups' },
      { status: 500 }
    )
  }
}

