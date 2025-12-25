# Admin vs SuperAdmin - Role Differentiation

## Overview

This document clarifies the key differences between **Admin** and **SuperAdmin** roles to ensure proper access control and security.

## Role Hierarchy

```
SuperAdmin (Highest - System-wide access)
    ↓
Admin (Brand-restricted admin access)
    ↓
User (Regular user)
    ↓
Guest (Lowest - Limited access)
```

## Key Differences

### 🔐 Admin Role

**Access:**
- ✅ Can access admin panel (`/admin`)
- ✅ Can manage users, brands, groups, settings
- ❌ **Brand-restricted**: Must be in groups to access brands
- ❌ **Cannot see all resources**: Only sees resources from accessible brands
- ❌ **No brand bypass**: Subject to same brand access rules as regular users

**Brand Access:**
- Admin users must be assigned to groups
- Admin users must have brands selected within those groups
- Admin users can only see files/folders from their accessible brands
- If admin has no groups → can only see their own files/folders

**Example:**
```typescript
// Admin user in "Marketing Team" group with access to "Brand A" and "Brand B"
// Can see:
✅ Files from Brand A
✅ Files from Brand B
✅ Own files (regardless of brand)
❌ Files from Brand C (not in accessible brands)
```

### 🚀 SuperAdmin Role

**Access:**
- ✅ Can access admin panel (`/admin`)
- ✅ Can manage users, brands, groups, settings
- ✅ **Brand bypass**: Automatically sees ALL resources from ALL brands
- ✅ **No group assignment needed**: Access is automatic
- ✅ **System-wide management**: Can manage everything

**Brand Access:**
- SuperAdmin automatically has access to ALL brands
- No need to be in groups
- No need to select brands
- Can see files/folders from ALL brands

**Example:**
```typescript
// SuperAdmin user
// Can see:
✅ Files from Brand A
✅ Files from Brand B
✅ Files from Brand C
✅ Files from ALL brands
✅ Own files
```

## Implementation Details

### 1. Admin Panel Access

Both Admin and SuperAdmin can access the admin panel:

```typescript
import { isAdmin } from '@/lib/utils/admin-access'

// Returns true for both admin and superadmin
const canAccessAdmin = await isAdmin(userId)
```

**File**: `src/lib/utils/admin-access.ts`

### 2. Brand Access Check

**Admin:**
```typescript
import { getUserAccessibleBrandIds } from '@/lib/utils/brand-access'

// Returns brands from groups only
const brandIds = await getUserAccessibleBrandIds(userId)
// Example: ['brand-a', 'brand-b'] (from groups)
```

**SuperAdmin:**
```typescript
import { getUserAccessibleBrandIds } from '@/lib/utils/brand-access'

// Returns ALL active brands
const brandIds = await getUserAccessibleBrandIds(userId)
// Example: ['brand-a', 'brand-b', 'brand-c', ...] (all brands)
```

**File**: `src/lib/utils/brand-access.ts`

### 3. File/Folder Access

**Admin:**
```typescript
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'

// Returns brand-filtered where clause
const where = await buildBrandAccessWhere(userId, userBrandId)
// Example: { OR: [{ brandId: { in: ['brand-a', 'brand-b'] } }, { ownerId: userId }] }
```

**SuperAdmin:**
```typescript
import { buildBrandAccessWhere } from '@/lib/utils/brand-access'

// Returns empty where clause (no filter = sees everything)
const where = await buildBrandAccessWhere(userId, userBrandId)
// Example: {} (empty = no restrictions)
```

**File**: `src/lib/utils/brand-access.ts`

### 4. Role Checking Functions

```typescript
import { isAdmin, isRegularAdmin, isSuperAdmin } from '@/lib/utils/admin-access'

// Check if user has admin panel access (admin OR superadmin)
const hasAdminAccess = await isAdmin(userId)

// Check if user is regular admin (admin but NOT superadmin)
const isRegular = await isRegularAdmin(userId)

// Check if user is superadmin
const isSuper = await isSuperAdmin(userId)
```

**File**: `src/lib/utils/admin-access.ts`

## Use Cases

### When to Use Admin Role

- **Brand Managers**: Users who manage a specific brand or set of brands
- **Department Heads**: Users who need admin privileges but only for their department's brands
- **Limited Scope**: When you want admin access but with brand restrictions

**Example:**
```
User: marketing@company.com
Role: Admin
Groups: "Marketing Team" (Brands: "Brand A", "Brand B")
Access: Can manage users, but only sees resources from Brand A and Brand B
```

### When to Use SuperAdmin Role

- **System Administrators**: Users who manage the entire system
- **IT Support**: Users who need to troubleshoot across all brands
- **Audit & Compliance**: Users who need to review all resources
- **Migration Support**: Users who need to move resources between brands

**Example:**
```
User: admin@company.com
Role: SuperAdmin
Groups: None (not needed)
Access: Can manage everything, sees all resources from all brands
```

## Security Considerations

### ⚠️ Important Notes

1. **Limited SuperAdmin Assignment**: Only assign SuperAdmin to trusted system administrators
2. **Audit Logging**: All SuperAdmin actions should be logged for security
3. **Role Separation**: Regular admins manage their brands, SuperAdmin manages the system
4. **Access Control**: SuperAdmin bypasses brand restrictions but still requires authentication

### Best Practices

1. **Default to Admin**: When in doubt, assign Admin role instead of SuperAdmin
2. **Group Assignment**: Always assign Admin users to groups with appropriate brand access
3. **Regular Review**: Periodically review SuperAdmin assignments
4. **Principle of Least Privilege**: Give users the minimum access they need

## Code Examples

### Checking Role in API Routes

```typescript
import { isAdmin, isSuperAdmin } from '@/lib/utils/admin-access'

export async function GET(request: NextRequest) {
  const session = await auth()
  
  // Check admin panel access (both admin and superadmin)
  if (!(await isAdmin(session.user.id))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
  }
  
  // If you need to differentiate behavior:
  const isSuper = await isSuperAdmin(session.user.id)
  if (isSuper) {
    // SuperAdmin: Show all data
    const data = await prisma.file.findMany()
  } else {
    // Regular Admin: Show only accessible brands
    const brandAccessWhere = await buildBrandAccessWhere(session.user.id, null)
    const data = await prisma.file.findMany({ where: brandAccessWhere })
  }
}
```

### Checking Role in UI Components

```typescript
import { isSuperAdmin } from '@/lib/utils/admin-access'

export default async function FilesPage() {
  const session = await auth()
  const isSuper = await isSuperAdmin(session.user.id)
  
  return (
    <div>
      {isSuper && (
        <Badge>SuperAdmin - Full System Access</Badge>
      )}
      {/* ... */}
    </div>
  )
}
```

## Testing

### Test Admin Role

1. Create user with "admin" role
2. Assign user to a group with specific brands
3. Verify user can access admin panel ✅
4. Verify user can only see files from accessible brands ✅
5. Verify user cannot see files from other brands ❌

### Test SuperAdmin Role

1. Create user with "superadmin" role
2. Do NOT assign user to any groups
3. Verify user can access admin panel ✅
4. Verify user can see files from ALL brands ✅
5. Verify user can manage all resources ✅

## Summary

| Feature | Admin | SuperAdmin |
|---------|-------|------------|
| Admin Panel Access | ✅ | ✅ |
| Brand Restrictions | ✅ (Must be in groups) | ❌ (No restrictions) |
| See All Brands | ❌ | ✅ |
| Group Assignment Required | ✅ | ❌ |
| System-Wide Management | ❌ | ✅ |
| Brand Bypass | ❌ | ✅ |

**Key Takeaway**: Admin = Brand-restricted admin access, SuperAdmin = System-wide unrestricted access.

