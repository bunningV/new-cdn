import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

// GET /api/admin/brands - Get all brands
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
      // MySQL doesn't support case-insensitive mode, use contains only
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
      ]
    }

    // Get brands with file count
    const brandsData = await prisma.brand.findMany({
      where,
      include: {
        _count: {
          select: {
            files: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    })

    // Get group information for all brands
    const brandIds = brandsData.map(b => b.id)
    const groupBrands = await (prisma as any).groupBrand.findMany({
      where: {
        brandId: { in: brandIds },
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
    })

    // Map groups per brand
    const groupsByBrand = groupBrands.reduce((acc: Record<string, Array<{ id: string; name: string; isActive: boolean }>>, gb: any) => {
      if (!acc[gb.brandId]) {
        acc[gb.brandId] = []
      }
      acc[gb.brandId].push(gb.group)
      return acc
    }, {} as Record<string, Array<{ id: string; name: string; isActive: boolean }>>)

    // Map brands to include group information
    const brands = brandsData.map(brand => ({
      ...brand,
      _count: {
        ...brand._count,
        groupBrands: groupsByBrand[brand.id]?.length || 0,
      },
      groups: groupsByBrand[brand.id] || [], // Add group names
    }))

    const total = await prisma.brand.count({ where })

    return NextResponse.json({
      success: true,
      data: {
        brands,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    })
  } catch (error: any) {
    console.error("Get brands error:", error)
    console.error("Error details:", {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
    })
    return errorResponse(
      `Error getting brands: ${error?.message || "Unknown error"}`,
      500,
      { details: error?.code, stack: process.env.NODE_ENV === "development" ? error?.stack : undefined }
    )
  }
}

// POST /api/admin/brands - Create a new brand
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const { name, slug, description, logo, isActive } = body

    // Validate required fields
    if (!name || !slug) {
      return errorResponse("Name and slug are required", 400)
    }

    // Validate slug format (alphanumeric, hyphens, underscores)
    if (!/^[a-z0-9-_]+$/.test(slug)) {
      return errorResponse(
        "Slug must contain only lowercase letters, numbers, hyphens, and underscores",
        400
      )
    }

    // Check if slug already exists
    const existingBrand = await prisma.brand.findUnique({
      where: { slug },
    })

    if (existingBrand) {
      return errorResponse("Brand with this slug already exists", 400)
    }

    // Create brand
    const brand = await prisma.brand.create({
      data: {
        name,
        slug,
        description: description || null,
        logo: logo || null,
        isActive: isActive !== undefined ? isActive : true,
      },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "BRAND_CREATED",
        targetType: "Brand",
        targetId: brand.id,
        payload: { name, slug },
      },
    })

    return NextResponse.json({
      success: true,
      message: "Brand created successfully",
      data: {
        brand,
      },
    })
  } catch (error: any) {
    console.error("Create brand error:", error)
    if (error.code === "P2002") {
      return errorResponse("Brand with this slug already exists", 400)
    }
    return errorResponse("Error creating brand", 500)
  }
}

