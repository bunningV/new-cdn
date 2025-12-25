import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"

// Type for UserGroup with group relation
type UserGroupWithGroup = {
  id: string
  userId: string
  groupId: string
  createdAt: Date
  group: {
    id: string
    name: string
    description: string | null
    isActive: boolean
  }
}

// GET /api/admin/users/[id]/groups - Get user's groups
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { id } = await params

    // First verify user exists
    const user = await prisma.user.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!user) {
      return errorResponse("User not found", 404)
    }

    // Query UserGroup directly to get groups for this user
    // Type assertion needed because Prisma client types don't always include all relations
    const userGroups = await (prisma as unknown as {
      userGroup: {
        findMany: (args: {
          where: { userId: string }
          include: {
            group: {
              select: {
                id: true
                name: true
                description: true
                isActive: true
              }
            }
          }
        }) => Promise<UserGroupWithGroup[]>
      }
    }).userGroup.findMany({
      where: { userId: id },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            description: true,
            isActive: true,
          },
        },
      },
    })

    const groups: Array<{ id: string; name: string; description: string | null; isActive: boolean }> = 
      userGroups.map((ug: UserGroupWithGroup) => ug.group)

    return NextResponse.json({
      success: true,
      data: {
        groups,
      },
    })
  } catch (error: any) {
    console.error("Get user groups error:", error)
    return errorResponse("Error getting user groups", 500)
  }
}

