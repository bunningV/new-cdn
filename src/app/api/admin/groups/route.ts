import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

// GET /api/admin/groups - Get all groups
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "50")
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {}
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ]
    }

    // Get groups with counts
    const [groups, total] = await Promise.all([
      prisma.group.findMany({
        where,
        include: {
          _count: {
            select: {
              userGroups: true,
              groupBrands: true,
            },
          },
          groupBrands: {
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
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.group.count({ where }),
    ])

    // Serialize dates to strings for JSON response
    const serializedGroups = groups.map(group => ({
      ...group,
      createdAt: group.createdAt.toISOString(),
      updatedAt: group.updatedAt.toISOString(),
      groupBrands: group.groupBrands.map(gb => ({
        ...gb,
        createdAt: gb.createdAt.toISOString(),
      })),
    }))

    return NextResponse.json({
      success: true,
      data: {
        groups: serializedGroups,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error: any) {
    console.error("Get groups error:", error)
    return errorResponse(`Error getting groups: ${error?.message || "Unknown error"}`, 500)
  }
}

// POST /api/admin/groups - Create a new group
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const { name, description, isActive, brandIds } = body

    // Validate required fields
    if (!name) {
      return errorResponse("Name is required", 400)
    }

    // Validate brandIds if provided
    if (brandIds && Array.isArray(brandIds) && brandIds.length > 0) {
      // Check if any brand already belongs to another group
      const existingGroupBrands = await prisma.groupBrand.findMany({
        where: { brandId: { in: brandIds } },
      })

      if (existingGroupBrands.length > 0) {
        const conflictingBrands = existingGroupBrands.map((gb) => gb.brandId)
        return errorResponse(
          `One or more brands already belong to another group: ${conflictingBrands.join(", ")}`,
          400
        )
      }

      // Verify brands exist
      const brands = await prisma.brand.findMany({
        where: { id: { in: brandIds } },
      })
      if (brands.length !== brandIds.length) {
        return errorResponse("One or more brands not found", 400)
      }
    }

    // Create group with brands
    const group = await prisma.group.create({
      data: {
        name,
        description: description || null,
        isActive: isActive !== undefined ? isActive : true,
        groupBrands: brandIds && Array.isArray(brandIds) && brandIds.length > 0
          ? {
              create: brandIds.map((brandId: string) => ({
                brandId,
              })),
            }
          : undefined,
      },
      include: {
        groupBrands: {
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
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_CREATED",
        targetType: "Group",
        targetId: group.id,
        payload: { name, brandIds: brandIds || [] },
      },
    })

    return successResponse({
      message: "Group created successfully",
      group,
    })
  } catch (error: any) {
    console.error("Create group error:", error)
    return errorResponse("Error creating group", 500)
  }
}

