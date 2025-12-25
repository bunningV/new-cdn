import prisma from '@/lib/db/prisma'
import { getCache, setCache, getUserCacheKey, CACHE_TTL } from '@/lib/utils/cache'

/**
 * Check if a user has SuperAdmin role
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
    console.error('Error checking superadmin role:', error)
    return false
  }
}

/**
 * Get all brand IDs a user can access
 * 
 * IMPORTANT: Role-based access
 * - SuperAdmin: Returns ALL brand IDs (unrestricted access)
 * - Admin: Returns brands from groups (brand-restricted, must be in groups)
 * - Regular users: Returns brands from groups (brand-restricted, must be in groups)
 */
export async function getUserAccessibleBrandIds(userId: string): Promise<string[]> {
  // Check cache first
  const cacheKey = getUserCacheKey(userId, 'accessibleBrandIds')
  const cached = getCache<string[]>(cacheKey)
  if (cached) {
    return cached
  }

  // SuperAdmin can access ALL brands - return all active brands
  if (await isSuperAdmin(userId)) {
    const allBrands = await prisma.brand.findMany({
      where: { isActive: true },
      select: { id: true },
    })
    const brandIds = allBrands.map(b => b.id)
    // Cache for 5 minutes (brand access doesn't change frequently)
    setCache(cacheKey, brandIds, CACHE_TTL.MEDIUM)
    return brandIds
  }

  // Admin and regular users: Get brands from groups only
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userGroups: {
        include: {
          group: {
            include: {
              groupBrands: {
                include: {
                  brand: true,
                },
              },
            },
          },
          userGroupBrands: {
            include: {
              brand: true,
            },
          },
        },
      },
    } as any, // Type assertion for userGroups relation
  })

  if (!user) {
    return []
  }

  const brandIds = new Set<string>()

  // Users get access only through groups (no direct brand membership)
  // Add brands from groups:
  // - Only if specific brands are selected for the user (UserGroupBrand)
  // - If no specific brands are selected, user has NO access to any brands in the group
  for (const userGroup of (user as any).userGroups) {
    if (userGroup.group.isActive) {
      // Only grant access if specific brands are explicitly selected
      if (userGroup.userGroupBrands.length > 0) {
        for (const userGroupBrand of userGroup.userGroupBrands) {
          if (userGroupBrand.brand.isActive) {
            brandIds.add(userGroupBrand.brandId)
          }
        }
      }
      // If userGroupBrands.length === 0, user has NO access to brands in this group
    }
  }

  const result = Array.from(brandIds)
  // Cache for 5 minutes (brand access doesn't change frequently)
  setCache(cacheKey, result, CACHE_TTL.MEDIUM)
  return result
}

/**
 * Check if a user can access a file based on brand membership
 * 
 * STRICT ACCESS CONTROL: Users can only access files if they have brand access.
 * Ownership alone does NOT grant access if user doesn't have brand access.
 * 
 * Users can access files if:
 * 1. The file has brandId = null (private file) AND they own it, OR
 * 2. The file has a brandId AND they have access to that brand (via groups), OR
 * 3. They have SuperAdmin role (can access all files regardless of brand)
 * 
 * IMPORTANT: If a user is removed from a group, they lose access to files from that group's brands,
 * even if they uploaded those files. This ensures strict brand-based access control.
 * 
 * - Files with brandId = null: Only owner can access (private files)
 * - Files with brandId = "brand-A": Only accessible if user has access to brand-A (via groups)
 * - SuperAdmin: Can access all files regardless of brand
 */
export async function canUserAccessFile(
  userId: string,
  fileId: string
): Promise<boolean> {
  try {
    // SuperAdmin can access everything
    if (await isSuperAdmin(userId)) {
      return true
    }

    // Get the file
    const file = await prisma.file.findUnique({
      where: { id: fileId },
      select: {
        ownerId: true,
        brandId: true, // Use file's brandId directly, don't fallback to owner's brandId
      },
    })

    if (!file) {
      return false
    }

    // Private files (brandId = null): Only owner can access
    if (!file.brandId) {
      return file.ownerId === userId
    }

    // Branded files: User must have access to the file's brand
    // Ownership alone is NOT sufficient - user must have brand access via groups
    const accessibleBrandIds = await getUserAccessibleBrandIds(userId)

    // Users can only access if the file's brandId is in their accessible brands
    return accessibleBrandIds.includes(file.brandId)
  } catch (error) {
    console.error('Error checking file access:', error)
    return false
  }
}

/**
 * Check if a user can access a folder based on brand membership
 * 
 * STRICT ACCESS CONTROL: Users can only access folders if they have brand access.
 * Ownership alone does NOT grant access if user doesn't have brand access.
 * 
 * Same logic as files: folders keep their original brandId
 * SuperAdmin can access all folders regardless of brand
 * 
 * IMPORTANT: If a user is removed from a group, they lose access to folders from that group's brands,
 * even if they created those folders.
 */
export async function canUserAccessFolder(
  userId: string,
  folderId: string
): Promise<boolean> {
  try {
    // SuperAdmin can access everything
    if (await isSuperAdmin(userId)) {
      return true
    }

    const folder = await prisma.folder.findUnique({
      where: { id: folderId },
      select: {
        ownerId: true,
        brandId: true, // Use folder's brandId directly
      },
    })

    if (!folder) {
      return false
    }

    // Private folders (brandId = null): Only owner can access
    if (!folder.brandId) {
      return folder.ownerId === userId
    }

    // Branded folders: User must have access to the folder's brand
    // Ownership alone is NOT sufficient - user must have brand access via groups
    const accessibleBrandIds = await getUserAccessibleBrandIds(userId)

    // Users can only access if the folder's brandId is in their accessible brands
    return accessibleBrandIds.includes(folder.brandId)
  } catch (error) {
    console.error('Error checking folder access:', error)
    return false
  }
}

/**
 * Build a where clause that filters files/folders by brand membership
 * 
 * STRICT ACCESS CONTROL: Only returns files/folders from brands the user has access to.
 * Ownership alone does NOT grant visibility if user doesn't have brand access.
 * 
 * Returns:
 * - Files/folders with brandId in user's accessible brands, OR
 * - Files/folders with brandId = null (private) AND owned by user
 * 
 * SuperAdmin: Returns empty where clause (no filter) to show all resources
 * 
 * IMPORTANT: If a user is removed from a group, they will no longer see files/folders from that group's brands,
 * even if they uploaded/created them. This ensures strict brand-based access control.
 */
export async function buildBrandAccessWhere(userId: string, userBrandId: string | null): Promise<any> {
  // SuperAdmin can see everything - return empty where clause (no filter)
  if (await isSuperAdmin(userId)) {
    return {}
  }

  // Get all brands the user can access (via groups)
  const accessibleBrandIds = await getUserAccessibleBrandIds(userId)

  if (accessibleBrandIds.length === 0) {
    // If user has no accessible brands, only show their private files (brandId = null)
    return {
      AND: [
        { ownerId: userId },
        { brandId: null },
      ],
    }
  }

  // Show files from accessible brands OR private files owned by user
  // Note: We only check file.brandId, not owner.brandId, to respect original brand assignment
  // Ownership alone is NOT sufficient - user must have brand access
  return {
    OR: [
      { brandId: { in: accessibleBrandIds } },           // Files with matching brandId (user has access via groups)
      { AND: [{ ownerId: userId }, { brandId: null }] },  // Private files (brandId = null) owned by user
    ],
  }
}

