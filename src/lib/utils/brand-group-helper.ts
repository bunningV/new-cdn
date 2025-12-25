import prisma from '@/lib/db/prisma'
import { getCache, setCache, getBrandCacheKey, CACHE_TTL } from '@/lib/utils/cache'

/**
 * Helper function to add group information to files/folders with brands
 * Optimized with caching to reduce database queries
 */
export async function addGroupInfoToBrands<T extends { brandId: string | null; brand?: any }>(
  items: T[]
): Promise<T[]> {
  // Get unique brand IDs
  const brandIds = items
    .filter(item => item.brandId)
    .map(item => item.brandId!)
    .filter((id, index, self) => self.indexOf(id) === index) // Unique

  if (brandIds.length === 0) {
    return items
  }

  // Check cache for each brand's groups
  const groupsByBrand: Record<string, Array<{ id: string; name: string; isActive: boolean }>> = {}
  const uncachedBrandIds: string[] = []

  for (const brandId of brandIds) {
    const cacheKey = getBrandCacheKey(brandId, 'groups')
    const cached = getCache<Array<{ id: string; name: string; isActive: boolean }>>(cacheKey)
    if (cached) {
      groupsByBrand[brandId] = cached
    } else {
      uncachedBrandIds.push(brandId)
    }
  }

  // Fetch groups for uncached brands
  if (uncachedBrandIds.length > 0) {
    const groupBrands = await (prisma as any).groupBrand.findMany({
      where: {
        brandId: { in: uncachedBrandIds },
      },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            isActive: true,
          },
        },
      },
    })

    // Map groups to brands and cache them
    for (const gb of groupBrands) {
      if (!groupsByBrand[gb.brandId]) {
        groupsByBrand[gb.brandId] = []
      }
      groupsByBrand[gb.brandId].push(gb.group)
      
      // Cache the groups for this brand
      const cacheKey = getBrandCacheKey(gb.brandId, 'groups')
      setCache(cacheKey, groupsByBrand[gb.brandId], CACHE_TTL.LONG) // Cache for 30 minutes
    }

    // Cache empty arrays for brands without groups (to avoid repeated queries)
    for (const brandId of uncachedBrandIds) {
      if (!groupsByBrand[brandId]) {
        groupsByBrand[brandId] = []
        const cacheKey = getBrandCacheKey(brandId, 'groups')
        setCache(cacheKey, [], CACHE_TTL.LONG)
      }
    }
  }

  // Add group information to items
  return items.map(item => {
    if (item.brand && item.brand.id) {
      return {
        ...item,
        brand: {
          ...item.brand,
          groups: groupsByBrand[item.brand.id] || [],
        },
      }
    }
    return item
  })
}

