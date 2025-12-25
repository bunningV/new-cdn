# Performance Optimizations

This document outlines the performance optimizations implemented in Platinum Drive.

## 1. Pagination Limits

### Implementation
- **Utility**: `src/lib/utils/pagination.ts`
- **Max Limits**:
  - Files: 100 items per page (default: 50)
  - Folders: 200 items per page (default: 50)
  - Search: 100 items per page (default: 50)

### Benefits
- Prevents loading excessive data in a single request
- Reduces memory usage
- Improves response times
- Better user experience with faster page loads

### Usage
```typescript
import { normalizePagination, getPaginationMeta } from '@/lib/utils/pagination'

const { page, limit, skip } = normalizePagination(
  searchParams.get('page'),
  searchParams.get('limit'),
  PAGINATION_LIMITS.MAX_LIMIT
)
```

## 2. Caching Strategies

### Implementation
- **Utility**: `src/lib/utils/cache.ts`
- **Cache TTL**:
  - SHORT: 1 minute (frequently changing data)
  - MEDIUM: 5 minutes (user-specific data)
  - LONG: 30 minutes (brand/group relationships)
  - VERY_LONG: 1 hour (static data)

### Cached Data
1. **User Accessible Brand IDs** (5 min cache)
   - Reduces repeated database queries for brand access checks
   - Cache key: `user:{userId}:accessibleBrandIds`

2. **Brand Group Information** (30 min cache)
   - Caches group relationships for brands
   - Cache key: `brand:{brandId}:groups`

### Benefits
- Reduces database load
- Faster response times for repeated queries
- Better scalability

### Cache Invalidation
```typescript
import { invalidateCache } from '@/lib/utils/cache'

// Invalidate when user's group membership changes
invalidateCache(`user:${userId}:*`)
```

## 3. Database Query Optimization

### Parallel Queries
Instead of sequential queries, we use `Promise.all()` to run queries in parallel:

```typescript
// Before (sequential)
const totalCount = await prisma.file.count({ where })
const files = await prisma.file.findMany({ where, ... })

// After (parallel)
const [totalCount, files] = await Promise.all([
  prisma.file.count({ where }),
  prisma.file.findMany({ where, ... })
])
```

### Selective Field Queries
Using `select` instead of `include` to fetch only needed fields:

```typescript
// Only select needed fields
select: {
  id: true,
  name: true,
  size: true,
  // ... only what's needed
}
```

### Benefits
- Reduced query time (parallel execution)
- Less data transferred
- Lower memory usage

## 4. API Response Caching

### Cache Headers
Added HTTP cache headers to API responses:

```typescript
return NextResponse.json(data, {
  headers: {
    'Cache-Control': 'private, max-age=30, stale-while-revalidate=60',
  },
})
```

### Benefits
- Browser/CDN caching
- Reduced server load
- Faster subsequent requests

## 5. Recommended Database Indexes

### Current Indexes (from schema.prisma)
- `File`: `ownerId`, `brandId`, `folderId`, `createdAt`, `isFavorite`
- `Folder`: `ownerId`, `brandId`, `parentId`, `isFavorite`
- `User`: `email`, `isActive`, `accountStatus`, `brandId`
- `GroupBrand`: `groupId`, `brandId` (unique)
- `UserGroup`: `userId`, `groupId` (unique)

### Additional Recommended Indexes

```sql
-- For file search queries
CREATE INDEX idx_file_name_search ON File(name(255));
CREATE INDEX idx_file_mimetype ON File(mimeType);

-- For folder hierarchy queries
CREATE INDEX idx_folder_parent_brand ON Folder(parentId, brandId);

-- For user group brand access
CREATE INDEX idx_usergroupbrand_user_brand ON UserGroupBrand(userGroupId, brandId);

-- For login history queries
CREATE INDEX idx_loginhistory_user_date ON LoginHistory(userId, createdAt DESC);
```

## 6. Frontend Optimizations

### Pagination Limits
- Files page: Limited to 100 items per request
- Prevents loading thousands of files at once
- Better initial page load time

### Lazy Loading
- Consider implementing virtual scrolling for large lists
- Load thumbnails on-demand (already implemented)

## 7. Future Optimizations

### High Priority
1. **Redis Cache** (for production)
   - Replace in-memory cache with Redis
   - Better for multi-instance deployments
   - Persistent cache across restarts

2. **Database Connection Pooling**
   - Configure Prisma connection pool
   - Optimize for concurrent requests

3. **CDN Caching**
   - Cache static assets
   - Cache API responses at CDN level

### Medium Priority
1. **Query Result Caching**
   - Cache frequently accessed file/folder lists
   - Invalidate on updates

2. **Batch Operations**
   - Batch file operations
   - Reduce database round trips

3. **Database Read Replicas**
   - Separate read/write operations
   - Scale read capacity

### Low Priority
1. **GraphQL API**
   - Allow clients to request only needed fields
   - Reduce over-fetching

2. **WebSocket Updates**
   - Real-time updates instead of polling
   - Reduce unnecessary requests

## Performance Metrics

### Before Optimizations
- Files API: ~200-500ms (depending on data size)
- Folders API: ~100-300ms
- Brand access checks: ~50-100ms per request

### After Optimizations (Expected)
- Files API: ~100-300ms (with caching: ~50-150ms)
- Folders API: ~50-150ms (with caching: ~30-100ms)
- Brand access checks: ~5-20ms (cached), ~50-100ms (uncached)

## Monitoring

### Recommended Tools
1. **Application Performance Monitoring (APM)**
   - New Relic, Datadog, or Sentry
   - Track query performance
   - Identify slow queries

2. **Database Monitoring**
   - MySQL slow query log
   - Query execution time tracking
   - Index usage analysis

3. **Cache Hit Rate**
   - Monitor cache effectiveness
   - Adjust TTL based on hit rates

## Best Practices

1. **Always use pagination** for list endpoints
2. **Cache expensive queries** (brand access, group info)
3. **Use parallel queries** when possible
4. **Select only needed fields** in queries
5. **Monitor and optimize** slow queries
6. **Set appropriate cache TTLs** based on data volatility
7. **Invalidate cache** when data changes

