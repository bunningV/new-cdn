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
    const { isActive, accountStatus, suspendedReason } = body

    // Prevent admin from suspending themselves
    if (id === session.user.id) {
      return errorResponse("You cannot suspend your own account", 400)
    }

    const updateData: any = {}

    if (typeof isActive !== "undefined") {
      updateData.isActive = isActive
    }

    if (accountStatus) {
      updateData.accountStatus = accountStatus
      
      if (accountStatus === "suspended" || accountStatus === "disabled") {
        updateData.suspendedAt = new Date()
        updateData.suspendedBy = session.user.id
        if (suspendedReason) {
          updateData.suspendedReason = suspendedReason
        }
      } else if (accountStatus === "active") {
        updateData.suspendedAt = null
        updateData.suspendedBy = null
        updateData.suspendedReason = null
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        accountStatus: true,
        suspendedAt: true,
        suspendedReason: true,
        suspendedBy: true,
      },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "USER_STATUS_UPDATED",
        targetType: "User",
        targetId: id,
        payload: { updateData },
      },
    })

    return successResponse({
      message: "User status updated successfully",
      user,
    })
  } catch (error) {
    console.error("Update user status error:", error)
    return errorResponse("Error updating user status", 500)
  }
}
