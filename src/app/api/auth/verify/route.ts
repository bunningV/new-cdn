import { NextRequest } from "next/server"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { verifyCode } from "@/lib/auth/verification"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, code } = body

    if (!email || !code) {
        return errorResponse("Email and verification code are required", 400)
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, emailVerified: true }
    })

    if (!user) {
      return errorResponse("User not found", 404)
    }

    if (user.emailVerified) {
      return errorResponse("Email already verified", 400)
    }

    // Verify code
    const result = await verifyCode(user.id, code, 'email_verification')

    if (!result.ok) {
      return errorResponse("Verification code is invalid or expired", 400)
    }

    // Mark email as verified
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: new Date() }
    })

    return successResponse({
      message: "Email verified successfully. You can now login.",
      verified: true
    })

  } catch (error) {
    console.error("Verification error:", error)
    return errorResponse("Error verifying email", 500)
  }
}
