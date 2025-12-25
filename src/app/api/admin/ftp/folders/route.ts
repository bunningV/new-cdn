import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { createFTPStorage } from "@/lib/services/ftp-storage"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

/**
 * POST /api/admin/ftp/folders
 * Create a new folder on the FTP server
 * 
 * Body: {
 *   folderName: string - Name of the folder to create
 *   path?: string - Optional path (defaults to 'uploads')
 * }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const { folderName, path } = body

    if (!folderName || folderName.trim() === '') {
      return errorResponse("Folder name is required", 400)
    }

    // Sanitize folder name (remove special characters, spaces, etc.)
    const sanitizedName = folderName.trim().replace(/[^a-zA-Z0-9_-]/g, '_')
    
    if (sanitizedName.length === 0) {
      return errorResponse("Invalid folder name", 400)
    }

    // Get FTP storage service
    const ftpStorage = await createFTPStorage()
    
    if (!ftpStorage) {
      return errorResponse("FTP storage is not configured", 400)
    }

    // Build the remote path
    // Default: create in 'uploads/{folderName}'
    // If path is provided, use it: '{path}/{folderName}'
    // If path includes 'mysterybox', use it as-is
    let remotePath: string
    if (path) {
      // Remove leading/trailing slashes and normalize
      const normalizedPath = path.replace(/^\/+|\/+$/g, '')
      remotePath = normalizedPath ? `${normalizedPath}/${sanitizedName}` : sanitizedName
    } else {
      // Default to uploads folder
      remotePath = `uploads/${sanitizedName}`
    }

    // Create directory on FTP server
    const cdnUrl = await ftpStorage.createDirectory(remotePath)

    // Log the action
    await prisma.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "FTP_FOLDER_CREATED",
        targetType: "FTPDirectory",
        targetId: remotePath,
        payload: { folderName: sanitizedName, path: remotePath, cdnUrl },
      },
    })

    return successResponse({
      message: "Folder created successfully on FTP server",
      folder: {
        name: sanitizedName,
        path: remotePath,
        cdnUrl,
      },
    })
  } catch (error: any) {
    console.error("Create FTP folder error:", error)
    return errorResponse(
      error.message || "Failed to create folder on FTP server",
      500
    )
  }
}

/**
 * GET /api/admin/ftp/folders
 * List folders on FTP server (if needed in the future)
 */
export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    // For now, just return a message that listing is not implemented
    // In the future, you could implement FTP directory listing here
    return successResponse({
      message: "FTP folder listing is not yet implemented",
      folders: [],
    })
  } catch (error: any) {
    console.error("List FTP folders error:", error)
    return errorResponse("Failed to list FTP folders", 500)
  }
}

