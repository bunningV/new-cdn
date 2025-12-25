import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      )
    }

    // Get current user data with roles
    // DISABLED: Storage fields removed from select - using CDN
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        // usedStorageBytes: true, // DISABLED - using CDN
        // storageQuotaBytes: true, // DISABLED - using CDN
        roles: {
          include: {
            role: true
          }
        }
      }
    })

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      )
    }

    // Extract role names
    const roleNames = user.roles.map(ur => ur.role.name)
    
    // Determine primary role with priority: superadmin > admin > user > guest
    const rolePriority: Record<string, number> = {
      'superadmin': 4,
      'admin': 3,
      'user': 2,
      'guest': 1,
    }
    
    const primaryRole = roleNames.length > 0
      ? roleNames.reduce((prev, curr) => {
          const prevPriority = rolePriority[prev.toLowerCase()] || 0
          const currPriority = rolePriority[curr.toLowerCase()] || 0
          return currPriority > prevPriority ? curr : prev
        })
      : 'user'

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      roles: roleNames,
      role: primaryRole
      // usedStorageBytes: Number(user.usedStorageBytes), // DISABLED - using CDN
      // storageQuotaBytes: Number(user.storageQuotaBytes) // DISABLED - using CDN
    })
  } catch (error) {
    console.error("Get user error:", error)
    return NextResponse.json(
      { error: "Failed to get user data" },
      { status: 500 }
    )
  }
}