/**
 * Pagination utilities for API routes
 */

export const PAGINATION_LIMITS = {
  MIN_LIMIT: 1,
  MAX_LIMIT: 100,
  DEFAULT_LIMIT: 50,
  FOLDERS_MAX_LIMIT: 200, // Folders typically have fewer items
} as const

/**
 * Validate and normalize pagination parameters
 */
export function normalizePagination(
  page: string | null,
  limit: string | null,
  maxLimit: number = PAGINATION_LIMITS.MAX_LIMIT
): { page: number; limit: number; skip: number } {
  const pageNum = Math.max(1, parseInt(page || '1') || 1)
  const limitNum = Math.min(
    maxLimit,
    Math.max(
      PAGINATION_LIMITS.MIN_LIMIT,
      parseInt(limit || String(PAGINATION_LIMITS.DEFAULT_LIMIT)) || PAGINATION_LIMITS.DEFAULT_LIMIT
    )
  )
  const skip = (pageNum - 1) * limitNum

  return { page: pageNum, limit: limitNum, skip }
}

/**
 * Calculate pagination metadata
 */
export function getPaginationMeta(
  totalCount: number,
  page: number,
  limit: number
): {
  page: number
  limit: number
  totalCount: number
  totalPages: number
  hasMore: boolean
  hasPrevious: boolean
} {
  const totalPages = Math.ceil(totalCount / limit)
  
  return {
    page,
    limit,
    totalCount,
    totalPages,
    hasMore: page < totalPages,
    hasPrevious: page > 1,
  }
}

