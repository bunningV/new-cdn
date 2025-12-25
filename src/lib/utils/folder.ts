import prisma from '@/lib/db/prisma'

/**
 * Sanitize folder name to prevent special characters and path traversal
 * Removes: / \ .. : * ? " < > |
 * Replaces spaces and special chars with underscores
 */
export function sanitizeFolderName(name: string): string {
  return name
    .trim()
    // Remove path separators and dangerous characters
    .replace(/[\/\\:<>"|*?]/g, '_')
    // Remove dots that could be used for path traversal
    .replace(/\.{2,}/g, '_')
    // Replace spaces and other special chars with underscore
    .replace(/[^\w\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s-]/g, '_')
    // Replace multiple underscores with single
    .replace(/_{2,}/g, '_')
    // Remove leading/trailing underscores
    .replace(/^_+|_+$/g, '')
}

/**
 * Check if a folder name already exists in the same parent
 * @param name - Folder name to check
 * @param parentId - Parent folder ID (null for root)
 * @param userId - User ID (for brand-based access)
 * @param excludeFolderId - Folder ID to exclude from check (for rename operations)
 * @returns true if duplicate exists
 */
export async function isDuplicateFolderName(
  name: string,
  parentId: string | null,
  userId: string,
  excludeFolderId?: string
): Promise<boolean> {
  try {
    // Get user with brand info
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { brandId: true },
    })

    // Build where clause for brand access (SuperAdmin sees all)
    const { buildBrandAccessWhere } = await import('@/lib/utils/brand-access')
    const brandAccessWhere = await buildBrandAccessWhere(userId, user?.brandId || null)

    // Check for duplicate name in same parent
    const existingFolder = await prisma.folder.findFirst({
      where: {
        ...brandAccessWhere,
        name: name.trim(),
        parentId: parentId || null,
        ...(excludeFolderId ? { id: { not: excludeFolderId } } : {}),
      },
    })

    return !!existingFolder
  } catch (error) {
    console.error('Error checking duplicate folder name:', error)
    return false // Fail safe - allow creation if check fails
  }
}

/**
 * Detect if a cycle exists when traversing folder hierarchy
 * @param folderId - Starting folder ID
 * @param visited - Set of visited folder IDs (for cycle detection)
 * @param maxDepth - Maximum depth to traverse (safety limit)
 * @returns true if cycle detected, false otherwise
 */
export async function detectCycle(
  folderId: string,
  visited: Set<string> = new Set(),
  maxDepth: number = 100
): Promise<boolean> {
  if (visited.has(folderId)) {
    return true // Cycle detected
  }

  if (visited.size >= maxDepth) {
    return false // Reached max depth, assume no cycle to prevent infinite loops
  }

  visited.add(folderId)

  const folder = await prisma.folder.findUnique({
    where: { id: folderId },
    select: { parentId: true },
  })

  if (folder?.parentId) {
    return detectCycle(folder.parentId, visited, maxDepth)
  }

  return false
}

/**
 * Get all ancestor folder IDs for a given folder with cycle detection
 * @param folderId - Folder ID to get ancestors for
 * @returns Array of ancestor folder IDs (from root to immediate parent) and cycle info
 */
export async function getFolderAncestors(
  folderId: string
): Promise<{ ancestors: string[]; hasCycle: boolean }> {
  const ancestors: string[] = []
  const visited = new Set<string>()
  let currentFolderId: string | null = folderId
  const maxDepth = 100
  let depth = 0
  let hasCycle = false

  while (currentFolderId && depth < maxDepth) {
    // Cycle detection
    if (visited.has(currentFolderId)) {
      hasCycle = true
      break
    }

    visited.add(currentFolderId)

    const folder: { parentId: string | null } | null = await prisma.folder.findUnique({
      where: { id: currentFolderId },
      select: { parentId: true },
    })

    if (!folder?.parentId) {
      break
    }

    ancestors.push(folder.parentId)
    currentFolderId = folder.parentId
    depth++
  }

  return { ancestors, hasCycle }
}

/**
 * Get full folder path from root to target folder (with folder names)
 * @param folderId - Target folder ID
 * @returns Array of folder names from root to target (including target), and cycle info
 */
export async function getFolderPath(
  folderId: string
): Promise<{ path: string[]; hasCycle: boolean }> {
  const path: string[] = []
  const visited = new Set<string>()
  let currentFolderId: string | null = folderId
  const maxDepth = 100
  let depth = 0
  let hasCycle = false

  // First, collect all folder IDs from root to target
  const folderIds: string[] = []
  
  while (currentFolderId && depth < maxDepth) {
    // Cycle detection
    if (visited.has(currentFolderId)) {
      hasCycle = true
      break
    }

    visited.add(currentFolderId)
    folderIds.push(currentFolderId)

    const folder: { parentId: string | null } | null = await prisma.folder.findUnique({
      where: { id: currentFolderId },
      select: { parentId: true },
    })

    if (!folder?.parentId) {
      break
    }

    currentFolderId = folder.parentId
    depth++
  }

  // Reverse to get from root to target
  folderIds.reverse()

  // Fetch all folder names in one query
  if (folderIds.length > 0) {
    const folders = await prisma.folder.findMany({
      where: { id: { in: folderIds } },
      select: { id: true, name: true },
    })

    // Build path in correct order (root to target)
    const folderMap = new Map(folders.map(f => [f.id, f.name]))
    for (const id of folderIds) {
      const name = folderMap.get(id)
      if (name) {
        path.push(name)
      }
    }
  }

  return { path, hasCycle }
}

/**
 * Validate folder name
 * @param name - Folder name to validate
 * @returns Object with isValid and error message
 */
export function validateFolderName(name: string): { isValid: boolean; error?: string } {
  const trimmed = name.trim()

  if (!trimmed) {
    return { isValid: false, error: 'Folder name is required' }
  }

  if (trimmed.length > 255) {
    return { isValid: false, error: 'Folder name must be 255 characters or less' }
  }

  // Check for dangerous patterns
  if (trimmed.includes('..')) {
    return { isValid: false, error: 'Folder name cannot contain ".."' }
  }

  if (/^[._-]+$/.test(trimmed)) {
    return { isValid: false, error: 'Folder name cannot be only dots, dashes, or underscores' }
  }

  return { isValid: true }
}

