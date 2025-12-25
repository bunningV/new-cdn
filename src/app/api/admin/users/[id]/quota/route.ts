import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const { quotaBytes, reason } = body

    if (!quotaBytes || quotaBytes <= 0) {
      return errorResponse("Quota must be greater than 0", 400)
    }

    // Get current user data
    const currentUser = await prisma.user.findUnique({
      where: { id },
      select: { storageQuotaBytes: true },
    })

    if (!currentUser) {
      return errorResponse("User not found", 404)
    }

    // Update user quota
    const user = await prisma.user.update({
      where: { id },
      data: { storageQuotaBytes: BigInt(quotaBytes) },
      select: {
        id: true,
        email: true,
        name: true,
        storageQuotaBytes: true,
        usedStorageBytes: true,
      },
    })

    // Create quota history entry
    await prisma.quotaHistory.create({
      data: {
        userId: id,
        previousQuota: currentUser.storageQuotaBytes,
        newQuota: BigInt(quotaBytes),
        changedBy: session.user.id,
        reason: reason || "Updated by admin",
      },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "USER_QUOTA_UPDATED",
        targetType: "User",
        targetId: id,
        payload: {
          previousQuota: currentUser.storageQuotaBytes.toString(),
          newQuota: quotaBytes.toString(),
          reason,
        },
      },
    })

    return successResponse({
      message: "User quota updated successfully",
      user: {
        ...user,
        storageQuotaBytes: user.storageQuotaBytes.toString(),
        usedStorageBytes: user.usedStorageBytes.toString(),
      },
    })
  } catch (error) {
    console.error("Update user quota error:", error)
    return errorResponse("Error updating user quota", 500)
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    // Get quota history
    const history = await prisma.quotaHistory.findMany({
      where: { userId: id },
      orderBy: { createdAt: "desc" },
      take: 10,
    })

    return successResponse({ history })
  } catch (error) {
    console.error("Get quota history error:", error)
    return errorResponse("Error getting quota history", 500)
  }
}
