import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user) {
      return errorResponse("Unauthorized", 401)
    }

    // Get or create user settings
    let settings = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
    })

    // Create default settings if they don't exist
    if (!settings) {
      settings = await prisma.userSettings.create({
        data: {
          userId: session.user.id,
        },
      })
    }

    return successResponse({ settings })
  } catch (error) {
    console.error("Get user settings error:", error)
    return errorResponse("Failed to get user settings", 500)
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user) {
      return errorResponse("Unauthorized", 401)
    }

    const body = await request.json()

    // Update or create settings
    const settings = await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      update: body,
      create: {
        userId: session.user.id,
        ...body,
      },
    })

    return successResponse({
      message: "Settings updated successfully",
      settings,
    })
  } catch (error) {
    console.error("Update user settings error:", error)
    return errorResponse("Failed to update user settings", 500)
  }
}
