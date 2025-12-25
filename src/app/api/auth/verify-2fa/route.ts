import { NextRequest } from "next/server"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { verifyTwoFactorCode } from "@/lib/auth/verification"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
      return errorResponse("Email and 2FA code are required", 400)
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true }
    })

    if (!user) {
      return errorResponse("User not found", 404)
    }

    // Verify 2FA code
    const result = await verifyTwoFactorCode(user.id, code)

    if (!result.ok) {
      return errorResponse("2FA code is invalid or expired", 400)
    }

    return successResponse({
      message: "2FA verified successfully",
      verified: true
    })

  } catch (error) {
    console.error("Verify 2FA error:", error)
    return errorResponse("Error verifying 2FA", 500)
  }
}
