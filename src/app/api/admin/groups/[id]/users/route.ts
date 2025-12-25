import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"
import { invalidateCache } from "@/lib/utils/cache"

// GET /api/admin/groups/[id]/users - Get users in a group
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id: groupId } = await params

                                                          // Get all users in this group with their brand access
    const userGroups = await (prisma as any).userGroup.findMany({
      where: { groupId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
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
    })

    const users = userGroups.map((ug: any) => ({
      ...ug.user,
      brandIds: ug.userGroupBrands.map((ugb: any) => ugb.brandId),
      brands: ug.userGroupBrands.map((ugb: any) => ugb.brand),
      hasAllBrands: ug.userGroupBrands.length === 0, // Empty means access to all brands
    }))

    return successResponse({
      users,
    })
  } catch (error: any) {
    console.error("Get group users error:", error)
    return errorResponse("Error getting group users", 500)
  }
}

// POST /api/admin/groups/[id]/users - Add users to a group with brand access
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id: groupId } = await params
    const body = await request.json()
    const { userIds, brandIds } = body

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return errorResponse("User IDs array is required", 400)
    }

    // Check if group exists and get its brands
    const group = await (prisma as any).group.findUnique({
      where: { id: groupId },
      include: {
        groupBrands: {
          include: {
            brand: true,
          },
        },
      },
    })

    if (!group) {
      return errorResponse("Group not found", 404)
    }

    // Validate users exist
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
    })

    if (users.length !== userIds.length) {
      return errorResponse("One or more users not found", 400)
    }

    // Validate brandIds if provided (must be brands that belong to this group)
    const groupBrandIds = group.groupBrands.map((gb: any) => gb.brandId)
    if (brandIds && Array.isArray(brandIds) && brandIds.length > 0) {
      const invalidBrands = brandIds.filter((bid: string) => !groupBrandIds.includes(bid))
      if (invalidBrands.length > 0) {
        return errorResponse(
          `One or more brands do not belong to this group: ${invalidBrands.join(", ")}`,
          400
        )
      }
    }

    // Only grant access to explicitly selected brands
    // If no brandIds specified, user will have NO access to any brands in the group
    const brandsToGrant = brandIds && Array.isArray(brandIds) && brandIds.length > 0
      ? brandIds
      : [] // Empty array = no brand access

    // Add users to group and grant brand access
    const added = []
    const skipped = []

    for (const userId of userIds) {
      try {
        // Create or get UserGroup
        const userGroup = await (prisma as any).userGroup.upsert({
          where: {
            userId_groupId: {
              userId,
              groupId,
            },
          },
          create: {
            userId,
            groupId,
          },
          update: {},
        })

        // Grant access to selected brands (remove existing first, then add new)
        await (prisma as any).userGroupBrand.deleteMany({
          where: { userGroupId: userGroup.id },
        })

        if (brandsToGrant.length > 0) {
          await (prisma as any).userGroupBrand.createMany({
            data: brandsToGrant.map((brandId: string) => ({
              userGroupId: userGroup.id,
              brandId,
            })),
            skipDuplicates: true,
          })
        }

        // Invalidate cache for the user
        invalidateCache(`user:${userId}:accessibleBrandIds`)

        added.push(userId)
      } catch (error: any) {
        if (error.code === "P2002") {
          skipped.push(userId)
        } else {
          throw error
        }
      }
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_USERS_ADDED",
        targetType: "Group",
        targetId: groupId,
        payload: { userIds, brandIds: brandsToGrant, added: added.length, skipped: skipped.length },
      },
    })

    return successResponse({
      message: `Added ${added.length} user(s) to group${skipped.length > 0 ? ` (${skipped.length} skipped - already in group)` : ""}`,
      added: added.length,
      skipped: skipped.length,
    })
  } catch (error: any) {
    console.error("Add users to group error:", error)
    return errorResponse("Error adding users to group", 500)
  }
}

// PATCH /api/admin/groups/[id]/users - Update user's brand access in a group
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id: groupId } = await params
    const body = await request.json()
    const { userId, brandIds } = body

    if (!userId) {
      return errorResponse("User ID is required", 400)
    }

    // Check if group exists and get its brands
    const group = await (prisma as any).group.findUnique({
      where: { id: groupId },
      include: {
        groupBrands: {
          include: {
            brand: true,
          },
        },
      },
    })

    if (!group) {
      return errorResponse("Group not found", 404)
    }

    // Check if user is in the group
    const userGroup = await (prisma as any).userGroup.findUnique({
      where: {
        userId_groupId: {
          userId,
          groupId,
        },
      },
    })

    if (!userGroup) {
      return errorResponse("User is not in this group", 404)
    }

    // Validate brandIds if provided (must be brands that belong to this group)
    const groupBrandIds = group.groupBrands.map((gb: any) => gb.brandId)
    if (brandIds && Array.isArray(brandIds)) {
      const invalidBrands = brandIds.filter((bid: string) => !groupBrandIds.includes(bid))
      if (invalidBrands.length > 0) {
        return errorResponse(
          `One or more brands do not belong to this group: ${invalidBrands.join(", ")}`,
          400
        )
      }

      // Update user's brand access in this group
      await (prisma as any).userGroupBrand.deleteMany({
        where: { userGroupId: userGroup.id },
      })

      if (brandIds.length > 0) {
        await (prisma as any).userGroupBrand.createMany({
          data: brandIds.map((brandId: string) => ({
            userGroupId: userGroup.id,
            brandId,
          })),
          skipDuplicates: true,
        })
      }

      // Invalidate cache for the user
      invalidateCache(`user:${userId}:accessibleBrandIds`)
    }

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_USER_BRANDS_UPDATED",
        targetType: "Group",
        targetId: groupId,
        payload: { userId, brandIds: brandIds || [] },
      },
    })

    return successResponse({
      message: "User's brand access updated successfully",
    })
  } catch (error: any) {
    console.error("Update user brand access error:", error)
    return errorResponse("Error updating user brand access", 500)
  }
}

// DELETE /api/admin/groups/[id]/users - Remove users from a group
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id: groupId } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return errorResponse("User ID is required", 400)
    }

    // Check if group exists
    const group = await (prisma as any).group.findUnique({
      where: { id: groupId },
    })

    if (!group) {
      return errorResponse("Group not found", 404)
    }

    // Remove user from group (cascade will handle UserGroupBrand records)
    await (prisma as any).userGroup.deleteMany({
      where: {
        groupId,
        userId,
      },
    })

    // Invalidate cache for the user
    invalidateCache(`user:${userId}:accessibleBrandIds`)

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "GROUP_USER_REMOVED",
        targetType: "Group",
        targetId: groupId,
        payload: { userId },
      },
    })

    return successResponse({
      message: "User removed from group successfully",
    })
  } catch (error: any) {
    console.error("Remove user from group error:", error)
    return errorResponse("Error removing user from group", 500)
  }
}

