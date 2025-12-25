import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, params)
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return handleUpdate(request, params)
}

async function handleUpdate(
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

    const updateData: any = { updatedBy: session.user.id }
    
    if (body.isAllowed !== undefined) updateData.isAllowed = body.isAllowed
    if (body.maxFileSize !== undefined) {
      if (body.maxFileSize === null || body.maxFileSize === '') {
        updateData.maxFileSize = null
      } else {
        const sizeInBytes = typeof body.maxFileSize === 'number' ? body.maxFileSize : parseInt(String(body.maxFileSize))
        if (isNaN(sizeInBytes) || sizeInBytes < 1024) {
          return errorResponse("maxFileSize must be at least 1KB (1024 bytes)", 400)
        }
        updateData.maxFileSize = BigInt(sizeInBytes)
      }
    }
    if (body.requiresApproval !== undefined) updateData.requiresApproval = body.requiresApproval
    if (body.scanOnUpload !== undefined) updateData.scanOnUpload = body.scanOnUpload
    if (body.generatePreview !== undefined) updateData.generatePreview = body.generatePreview
    if (body.convertFormat !== undefined) updateData.convertFormat = body.convertFormat
    if (body.displayName !== undefined) updateData.displayName = body.displayName
    if (body.icon !== undefined) updateData.icon = body.icon
    if (body.color !== undefined) updateData.color = body.color
    if (body.extension !== undefined) updateData.extension = body.extension
    if (body.category !== undefined) updateData.category = body.category

    const policy = await prisma.fileTypePolicy.update({
      where: { id: parseInt(id) },
      data: updateData,
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "FILE_TYPE_POLICY_UPDATED",
        targetType: "FileTypePolicy",
        targetId: id,
        payload: { updates: updateData },
      },
    })

    return successResponse({
      message: "File type policy updated successfully",
      policy: {
        ...policy,
        maxFileSize: policy.maxFileSize?.toString(),
      },
    })
  } catch (error) {
    console.error("Update file type policy error:", error)
    return errorResponse("Error updating file type policy", 500)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    await prisma.fileTypePolicy.delete({
      where: { id: parseInt(id) },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "FILE_TYPE_POLICY_DELETED",
        targetType: "FileTypePolicy",
        targetId: id,
      },
    })

    return successResponse({ message: "File type policy deleted successfully" })
  } catch (error) {
    console.error("Delete file type policy error:", error)
    return errorResponse("Error deleting file type policy", 500)
  }
}
