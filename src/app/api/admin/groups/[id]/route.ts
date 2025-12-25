import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"
import { invalidateCache } from "@/lib/utils/cache"

// GET /api/admin/groups/[id] - Get a specific group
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

    const group = await (prisma as any).group.findUnique({
      where: { id },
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
        userGroups: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
          take: 10, // Limit to first 10 users
        },
      },
    })

    if (!group) {
      return errorResponse("Group not found", 404)
    }

    return successResponse({ group })
  } catch (error) {
    console.error("Get group error:", error)
    return errorResponse("Error getting group", 500)
  }
}

// PUT /api/admin/groups/[id] - Update a group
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
    const { name, description, isActive, brandIds } = body

    // Check if group exists
    const existingGroup = await (prisma as any).group.findUnique({
      where: { id },
    })

    if (!existingGroup) {
      return errorResponse("Group not found", 404)
    }

    // Validate brandIds if provided
    if (brandIds && Array.isArray(brandIds)) {
      // Check if any brand already belongs to another group (excluding current group)
      const existingGroupBrands = await (prisma as any).groupBrand.findMany({
        where: {
          brandId: { in: brandIds },
          groupId: { not: id }, // Exclude current group
        },
      })

      if (existingGroupBrands.length > 0) {
        const conflictingBrands = existingGroupBrands.map((gb: any) => gb.brandId)
        return errorResponse(
          `One or more brands already belong to another group: ${conflictingBrands.join(", ")}`,
          400
        )
      }

      // Verify brands exist
      const brands = await prisma.brand.findMany({
        where: { id: { in: brandIds } },
      })
      if (brandIds.length > 0 && brands.length !== brandIds.length) {
        return errorResponse("One or more brands not found", 400)
      }
    }

    // Update group
    const group = await (prisma as any).group.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(isActive !== undefined && { isActive }),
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

    // Update brands if provided
    if (brandIds && Array.isArray(brandIds)) {
      // Get current brands in the group before updating
      const currentGroupBrands = await (prisma as any).groupBrand.findMany({
        where: { groupId: id },
        select: { brandId: true },
      })
      const currentBrandIds = currentGroupBrands.map((gb: any) => gb.brandId)
      
      // Identify brands being removed
      const removedBrandIds = currentBrandIds.filter(
        (brandId: string) => !brandIds.includes(brandId)
      )

      // If brands are being removed, clean up UserGroupBrand entries for those brands
      if (removedBrandIds.length > 0) {
        // Get all UserGroups for this group
        const userGroups = await (prisma as any).userGroup.findMany({
          where: { groupId: id },
          select: { id: true, userId: true },
        })
        const userGroupIds = userGroups.map((ug: any) => ug.id)
        const userIds = userGroups.map((ug: any) => ug.userId)

        // Delete UserGroupBrand entries for removed brands
        if (userGroupIds.length > 0) {
          await (prisma as any).userGroupBrand.deleteMany({
            where: {
              userGroupId: { in: userGroupIds },
              brandId: { in: removedBrandIds },
            },
          })
        }

        // Invalidate cache for affected users
        for (const userId of userIds) {
          invalidateCache(`user:${userId}:accessibleBrandIds`)
        }
      }

      // Delete existing brand associations
      await (prisma as any).groupBrand.deleteMany({
        where: { groupId: id },
      })

      // Create new brand associations
      if (brandIds.length > 0) {
        await (prisma as any).groupBrand.createMany({
          data: brandIds.map((brandId: string) => ({
            groupId: id,
            brandId,
          })),
        })
      }

      // Invalidate cache for affected brands
      const allAffectedBrandIds = [...new Set([...currentBrandIds, ...brandIds])]
      for (const brandId of allAffectedBrandIds) {
        invalidateCache(`brand:${brandId}:groups`)
      }

      // Fetch updated group with brands
      const updatedGroup = await (prisma as any).group.findUnique({
        where: { id },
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
          action: "GROUP_UPDATED",
          targetType: "Group",
          targetId: id,
          payload: { name, brandIds },
        },
      })

      return successResponse({
        message: "Group updated successfully",
        group: updatedGroup,
      })
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_UPDATED",
        targetType: "Group",
        targetId: id,
        payload: { name, description, isActive },
      },
    })

    return successResponse({
      message: "Group updated successfully",
      group,
    })
  } catch (error: any) {
    console.error("Update group error:", error)
    return errorResponse("Error updating group", 500)
  }
}

// DELETE /api/admin/groups/[id] - Delete a group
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

    // Check if group exists
    const group = await (prisma as any).group.findUnique({
      where: { id },
    })

    if (!group) {
      return errorResponse("Group not found", 404)
    }

    // Delete group (cascade will handle related records)
    await (prisma as any).group.delete({
      where: { id },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_DELETED",
        targetType: "Group",
        targetId: id,
        payload: { name: group.name },
      },
    })

    return successResponse({
      message: "Group deleted successfully",
    })
  } catch (error: any) {
    console.error("Delete group error:", error)
    return errorResponse("Error deleting group", 500)
  }
}

