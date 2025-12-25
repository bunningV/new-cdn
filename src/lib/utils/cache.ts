/**
 * Caching utilities for API responses and database queries
 */

// Simple in-memory cache (for development/small scale)
// For production, consider Redis or similar
const cache = new Map<string, { data: any; expiresAt: number }>()

const CACHE_TTL = {
  SHORT: 60 * 1000, // 1 minute
  MEDIUM: 5 * 60 * 1000, // 5 minutes
  LONG: 30 * 60 * 1000, // 30 minutes
  VERY_LONG: 60 * 60 * 1000, // 1 hour
} as const

/**
 * Get cached data
 */
export function getCache<T>(key: string): T | null {
  const cached = cache.get(key)
  
  if (!cached) {
    return null
  }
  
  if (Date.now() > cached.expiresAt) {
    cache.delete(key)
    return null
  }
  
  return cached.data as T
}

/**
 * Set cache data
 */
export function setCache<T>(key: string, data: T, ttl: number = CACHE_TTL.MEDIUM): void {
  cache.set(key, {
    data,
    expiresAt: Date.now() + ttl,
  })
}

/**
 * Invalidate cache by key pattern
 */
export function invalidateCache(pattern: string | RegExp): void {
  if (typeof pattern === 'string') {
    cache.delete(pattern)
  } else {
    for (const key of cache.keys()) {
      if (pattern.test(key)) {
        cache.delete(key)
      }
    }
  }
}

/**
 * Clear all cache
 */
export function clearCache(): void {
  cache.clear()
}

/**
 * Generate cache key for user-specific data
 */
export function getUserCacheKey(userId: string, type: string): string {
  return `user:${userId}:${type}`
}

/**
 * Generate cache key for brand/group data
 */
export function getBrandCacheKey(brandId: string, type: string): string {
  return `brand:${brandId}:${type}`
}

export { CACHE_TTL }

