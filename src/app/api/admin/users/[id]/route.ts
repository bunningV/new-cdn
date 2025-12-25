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
    const { name, email, storageQuotaBytes, role } = body

    // Check if email is already taken by another user
    if (email) {
      const existingUser = await prisma.user.findFirst({
        where: {
          email,
          NOT: { id }
        }
      })

      if (existingUser) {
        return errorResponse("Email already taken", 400)
      }
    }

    const updateData: any = {}

    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (storageQuotaBytes !== undefined) updateData.storageQuotaBytes = BigInt(storageQuotaBytes)
    // Remove direct brand assignment - users get access through groups
    if (updateData.brandId !== undefined) {
      updateData.brandId = null
    }

    // Update user
    // Note: Group assignments are managed from the Groups page, not here
    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      include: {
        roles: {
          include: {
            role: true,
          },
        },
      },
    })

    // Update role if provided
    if (role) {
      // Get the role ID
      const roleRecord = await prisma.role.findFirst({
        where: { name: role }
      })

      if (roleRecord) {
        // Remove all existing roles
        await prisma.userRole.deleteMany({
          where: { userId: id }
        })

        // Add new role
        await prisma.userRole.create({
          data: {
            userId: id,
            roleId: roleRecord.id
          }
        })
      }
    }

    // Serialize BigInt fields
    const serializedUser = {
      ...updatedUser,
      storageQuotaBytes: updatedUser.storageQuotaBytes ? updatedUser.storageQuotaBytes.toString() : null,
      usedStorageBytes: updatedUser.usedStorageBytes ? updatedUser.usedStorageBytes.toString() : null,
    }

    return successResponse({
      message: "User updated successfully",
      user: serializedUser
    })
  } catch (error: any) {
    console.error("Update user error:", error)
    return errorResponse(error.message || "Error updating user", 500)
  }
}
