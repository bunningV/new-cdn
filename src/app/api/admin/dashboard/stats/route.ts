import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth/auth"
import prisma from "@/lib/db/prisma"

import { isAdmin } from "@/lib/utils/admin-access"

// Check if user is admin (using shared utility)
async function checkAdminAccess(userId: string) {
  return await isAdmin(userId)
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Check admin permission
    const isAdmin = await checkAdminAccess(session.user.id)
    if (!isAdmin) {
      return NextResponse.json({ error: "Insufficient permissions" }, { status: 403 })
    }

    // Get dashboard statistics
    const [
      totalUsers,
      activeUsers,
      totalFiles,
      totalStorage,
      recentUsers,
      systemStats,
      recentLogins,
      topUsers
    ] = await Promise.all([
      // Total users count
      prisma.user.count(),
      
      // Active users count
      prisma.user.count({
        where: {
          isActive: true,
          accountStatus: 'active'
        }
      }),
      
      // Total files count
      prisma.file.count(),
      
      // Total storage usage - Removed: Using CDN
      Promise.resolve({ _sum: { usedStorageBytes: BigInt(0) } }),
      
      // Recent users (last 7 days)
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
          }
        }
      }),
      
      // System storage stats - Removed: Using CDN
      Promise.resolve({ 
        _sum: { 
          storageQuotaBytes: BigInt(0),
          usedStorageBytes: BigInt(0)
        } 
      }),

      // Recent login attempts (last 24 hours)
      prisma.loginHistory.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      }),

      // Top users by storage usage - Removed: Using CDN
      Promise.resolve([])
    ])

    const stats = {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      totalFiles,
      totalStorage: BigInt(0), // Storage tracking removed - using CDN
      recentUsers,
      recentLogins,
      systemStats: {
        totalQuota: BigInt(0), // Storage tracking removed - using CDN
        usedStorage: BigInt(0), // Storage tracking removed - using CDN
        storageUtilization: 0 // Storage tracking removed - using CDN
      },
      topUsers: [] // Storage tracking removed - using CDN
    }

    return NextResponse.json({ 
      stats: {
        ...stats,
        totalStorage: stats.totalStorage.toString(),
        systemStats: {
          ...stats.systemStats,
          totalQuota: stats.systemStats.totalQuota.toString(),
          usedStorage: stats.systemStats.usedStorage.toString()
        }
      }
    })

  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    return NextResponse.json(
      { error: "Failed to load dashboard statistics" },
      { status: 500 }
    )
  }
}