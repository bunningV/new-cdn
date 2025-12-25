import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

// GET /api/admin/brands/[id] - Get a specific brand
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id } = await params

    const brandData = await prisma.brand.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            files: true,
            folders: true,
          },
        },
      },
    })

    if (!brandData) {
      return errorResponse("Brand not found", 404)
    }

    // Get groups for this brand
    const groupBrands = await (prisma as any).groupBrand.findMany({
      where: { brandId: id },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
      take: 10, // Limit to first 10 groups
    })

    // Map brand to include group count and groups
    const brand = {
      ...brandData,
      _count: {
        ...brandData._count,
        groupBrands: groupBrands.length,
      },
      groupBrands: groupBrands,
    }

    return successResponse({ brand })
  } catch (error) {
    console.error("Get brand error:", error)
    return errorResponse("Error getting brand", 500)
  }
}

// PUT /api/admin/brands/[id] - Update a brand
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id } = await params
    const body = await request.json()
    const { name, slug, description, logo, isActive } = body

    // Check if brand exists
    const existingBrand = await prisma.brand.findUnique({
      where: { id },
    })

    if (!existingBrand) {
      return errorResponse("Brand not found", 404)
    }

    // Prevent slug changes to avoid conflicts in file/folder paths
    if (slug && slug !== existingBrand.slug) {
      return errorResponse(
        "Slug cannot be changed after creation to avoid conflicts in file and folder paths. If you need a different slug, create a new brand.",
        400
      )
    }

    // Update brand (slug is not updated - it's read-only)
    const brand = await prisma.brand.update({
      where: { id },
      data: {
        ...(name && { name }),
        // Slug is intentionally excluded - it cannot be changed
        ...(description !== undefined && { description }),
        ...(logo !== undefined && { logo }),
        ...(isActive !== undefined && { isActive }),
      },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "BRAND_UPDATED",
        targetType: "Brand",
        targetId: brand.id,
        payload: { name, slug },
      },
    })

    return successResponse({
      message: "Brand updated successfully",
      brand,
    })
  } catch (error: any) {
    console.error("Update brand error:", error)
    if (error.code === "P2002") {
      return errorResponse("Brand with this slug already exists", 400)
    }
    return errorResponse("Error updating brand", 500)
  }
}

// DELETE /api/admin/brands/[id] - Delete a brand
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id } = await params

    // Check if brand exists
    const brand = await prisma.brand.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            files: true,
          },
        },
      },
    })

    if (!brand) {
      return errorResponse("Brand not found", 404)
    }

    // Check if brand is in any groups
    const groupCount = await (prisma as any).groupBrand.count({
      where: { brandId: id },
    })

    // Check if brand has groups or files
    if (groupCount > 0 || brand._count.files > 0) {
      return errorResponse(
        "Cannot delete brand with groups or files. Please remove brand from all groups and delete all files first, or set brand to inactive.",
        400
      )
    }

    // Delete brand
    await prisma.brand.delete({
      where: { id },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "BRAND_DELETED",
        targetType: "Brand",
        targetId: id,
        payload: { name: brand.name, slug: brand.slug },
      },
    })

    return successResponse({
      message: "Brand deleted successfully",
    })
  } catch (error) {
    console.error("Delete brand error:", error)
    return errorResponse("Error deleting brand", 500)
  }
}

