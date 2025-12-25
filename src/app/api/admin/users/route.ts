import { NextRequest } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"
import { errorResponse, successResponse } from "@/lib/api/api-utils"
import { isAdmin } from "@/lib/utils/admin-access"
import bcrypt from "bcryptjs"

export async function GET(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    const search = searchParams.get("search") || ""
    const status = searchParams.get("status") || ""
    const role = searchParams.get("role") || ""
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
      ]
    }

    if (status && status !== "all") {
      where.accountStatus = status
    }

    if (role && role !== "all") {
      where.roles = {
        some: {
          role: {
            name: role
          }
        }
      }
    }

    // Get users with their quota info
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          roles: {
            include: {
              role: true,
            },
          },
          userGroups: {
            include: {
              group: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
          _count: {
            select: {
              files: true,
              folders: true,
            },
          },
        } as any, // Type assertion needed due to Prisma client type generation
        orderBy: { createdAt: "desc" },
        take: limit,
        skip,
      }),
      prisma.user.count({ where }),
    ])

    // Serialize BigInt fields and transform data structure
    const serializedUsers = users.map((user: any) => {
      try {
        const quotaBytes = user.storageQuotaBytes ? Number(user.storageQuotaBytes) : 0
        const usedBytes = user.usedStorageBytes ? Number(user.usedStorageBytes) : 0
        const utilization = quotaBytes > 0 ? Math.round((usedBytes / quotaBytes) * 100) : 0

        // Safely extract groups
        let groups: Array<{ id: string; name: string }> = []
        if (user.userGroups && Array.isArray(user.userGroups)) {
          groups = user.userGroups
            .filter((ug: any) => ug && ug.group)
            .map((ug: any) => ({
              id: ug.group.id,
              name: ug.group.name,
            }))
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name || '',
          emailVerified: user.emailVerified,
          avatarUrl: user.image,
          status: user.accountStatus,
          isActive: user.isActive,
          suspendedAt: user.suspendedAt,
          suspendedReason: user.suspendedReason,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          lastLoginAt: user.lastLoginAt,
          roles: user.roles || [],
          groups, // Include groups information
          storageQuota: {
            quotaBytes: quotaBytes,
            usedBytes: usedBytes,
            utilization: utilization
          },
          stats: {
            filesCount: user._count?.files || 0,
            foldersCount: user._count?.folders || 0
          }
        }
      } catch (err: any) {
        console.error("Error serializing user:", user.id, err)
        // Return minimal user data if serialization fails
        return {
          id: user.id,
          email: user.email || '',
          name: user.name || '',
          emailVerified: user.emailVerified,
          avatarUrl: user.image,
          status: user.accountStatus,
          isActive: user.isActive,
          suspendedAt: user.suspendedAt,
          suspendedReason: user.suspendedReason,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          lastLoginAt: user.lastLoginAt,
          roles: [],
          groups: [],
          storageQuota: {
            quotaBytes: 0,
            usedBytes: 0,
            utilization: 0
          },
          stats: {
            filesCount: 0,
            foldersCount: 0
          }
        }
      }
    })

    return successResponse({
      users: serializedUsers,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error: any) {
    console.error("Get users error:", error)
    console.error("Error details:", error.message, error.stack)
    return errorResponse(error.message || "Error getting users", 500)
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth()

    if (!session || !session.user || !(await isAdmin(session.user.id))) {
      return errorResponse("Unauthorized - Admin permissions required", 403)
    }

    const body = await request.json()
    const { name, email, password, storageQuotaBytes, role } = body

    // Validate required fields
    if (!name || !email || !password) {
      return errorResponse("Name, email, and password are required", 400)
    }

    if (password.length < 6) {
      return errorResponse("Password must be at least 6 characters", 400)
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return errorResponse("Email already taken", 400)
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create user with email verified (admin-created users don't need verification)
    // Note: Group assignments are managed from the Groups page, not here
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        storageQuotaBytes: storageQuotaBytes ? BigInt(storageQuotaBytes) : BigInt(10737418240), // 10GB default
        emailVerified: new Date(), // Auto-verify admin-created users
        brandId: null, // No direct brand assignment - users get access through groups
    },
    })

    // Get role
    const roleRecord = await prisma.role.findFirst({
      where: { name: role || 'user' }
    })

    if (roleRecord) {
      // Assign role
      await prisma.userRole.create({
        data: {
          userId: newUser.id,
          roleId: roleRecord.id
        }
      })
    }

    // Serialize BigInt fields
    const serializedUser = {
      ...newUser,
      storageQuotaBytes: newUser.storageQuotaBytes ? newUser.storageQuotaBytes.toString() : null,
      usedStorageBytes: newUser.usedStorageBytes ? newUser.usedStorageBytes.toString() : null,
    }

    return successResponse({
      message: "User added successfully",
      user: serializedUser
    }, 201)
  } catch (error: any) {
    console.error("Create user error:", error)
    // Provide more detailed error message
    if (error.code === 'P2002') {
      return errorResponse("Email already exists", 400)
    }
    return errorResponse(error.message || "Error adding user", 500)
  }
}
