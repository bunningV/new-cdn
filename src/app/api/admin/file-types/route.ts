import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const isAllowed = searchParams.get("isAllowed")

    const where: any = {}
    if (category) where.category = category
    if (isAllowed) where.isAllowed = isAllowed === "true"

    const policies = await prisma.fileTypePolicy.findMany({
      where,
      orderBy: [{ category: "asc" }, { mimeType: "asc" }],
    })

    // Convert BigInt to string for JSON serialization
    const serializedPolicies = policies.map(policy => ({
      ...policy,
      maxFileSize: policy.maxFileSize ? policy.maxFileSize.toString() : null,
    }))

    return successResponse({ fileTypes: serializedPolicies })
  } catch (error) {
    console.error("Get file type policies error:", error)
    return errorResponse("Error getting file type policies", 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const {
      mimeType,
      extension,
      category,
      isAllowed,
      maxFileSize,
      requiresApproval,
      scanOnUpload,
      generatePreview,
      convertFormat,
      displayName,
      icon,
      color,
    } = body

    if (!mimeType) {
      return errorResponse("MIME type required", 400)
    }

    // Validate maxFileSize if provided (should be in bytes, minimum 1KB)
    let maxFileSizeValue: bigint | null = null
    if (maxFileSize) {
      const sizeInBytes = typeof maxFileSize === 'number' ? maxFileSize : parseInt(String(maxFileSize))
      if (isNaN(sizeInBytes) || sizeInBytes < 1024) {
        return errorResponse("maxFileSize must be at least 1KB (1024 bytes)", 400)
      }
      maxFileSizeValue = BigInt(sizeInBytes)
    }

    const policy = await prisma.fileTypePolicy.create({
      data: {
        mimeType,
        extension,
        category,
        isAllowed: isAllowed !== undefined ? isAllowed : true,
        maxFileSize: maxFileSizeValue,
        requiresApproval: requiresApproval || false,
        scanOnUpload: scanOnUpload !== undefined ? scanOnUpload : true,
        generatePreview: generatePreview || false,
        convertFormat,
        displayName,
        icon,
        color,
        createdBy: session.user.id,
        updatedBy: session.user.id,
      },
    })

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "FILE_TYPE_POLICY_CREATED",
        targetType: "FileTypePolicy",
        targetId: policy.id.toString(),
        payload: { mimeType, isAllowed },
      },
    })

    return successResponse({
      message: "File type policy created successfully",
      policy: {
        ...policy,
        maxFileSize: policy.maxFileSize?.toString(),
      },
    })
  } catch (error) {
    console.error("Create file type policy error:", error)
    return errorResponse("Error creating file type policy", 500)
  }
}
