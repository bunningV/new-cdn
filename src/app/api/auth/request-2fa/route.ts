import { NextRequest } from "next/server"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { createTwoFactorCode, sendTwoFactorCode } from "@/lib/auth/verification"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email } = body

    if (!email) {
      return errorResponse("Email is required", 400)
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true }
    })

    if (!user) {
      return errorResponse("User not found", 404)
    }

    // Create 2FA code
    const twoFactorCode = await createTwoFactorCode(user.id, 10)
    
    // Send email
    await sendTwoFactorCode(user.email, user.name || undefined, twoFactorCode.code)

    return successResponse({
      message: "2FA code sent to email",
      sent: true
    })

  } catch (error) {
    console.error("Request 2FA error:", error)
    return errorResponse("Error requesting 2FA", 500)
  }
}
