import prisma from '@/lib/db/prisma'

/**
 * Check if a user has admin or superadmin role
 * 
 * IMPORTANT: Both roles have admin panel access, but with different brand restrictions:
 * - Admin: Can access admin panel, but still restricted by brand access (must be in groups)
 * - SuperAdmin: Can access admin panel AND bypasses all brand restrictions (sees everything)
 */
export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: { role: true },
        },
      },
    })

    return user?.roles.some((ur) => {
      const roleName = ur.role.name.toLowerCase()
      return roleName === 'admin' || roleName === 'superadmin'
    }) ?? false
  } catch (error) {
    console.error('Error checking admin access:', error)
    return false
  }
}

/**
 * Check if a user has ONLY admin role (not superadmin)
 * Regular admins are brand-restricted and must be in groups to access brands
 */
export async function isRegularAdmin(userId: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: { role: true },
        },
      },
    })

    const hasAdmin = user?.roles.some((ur) => ur.role.name.toLowerCase() === 'admin') ?? false
    const hasSuperAdmin = user?.roles.some((ur) => ur.role.name.toLowerCase() === 'superadmin') ?? false
    
    // Regular admin if has admin role but NOT superadmin
    return hasAdmin && !hasSuperAdmin
  } catch (error) {
    console.error('Error checking regular admin access:', error)
    return false
  }
}

/**
 * Check if a user has SuperAdmin role specifically
 * 
 * SuperAdmin privileges:
 * - Can access ALL files from ALL brands (no brand restrictions)
 * - Can access ALL folders from ALL brands (no brand restrictions)
 * - Can access admin panel (same as regular admin)
 * - No need to be in groups - automatically sees everything
 */
export async function isSuperAdmin(userId: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        roles: {
          include: { role: true },
        },
      },
    })

    return user?.roles.some((ur) => ur.role.name.toLowerCase() === 'superadmin') ?? false
  } catch (error) {
    console.error('Error checking superadmin access:', error)
    return false
  }
}

