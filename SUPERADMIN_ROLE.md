# SuperAdmin Role Implementation

## Overview

The **SuperAdmin** role is a special administrative role that has **unrestricted access to all resources across all brands**. Unlike regular admins who are limited by brand membership, SuperAdmin can see and manage everything in the system.

## Key Features

### ✅ Brand Bypass
- **SuperAdmin can access ALL files** from ALL brands
- **SuperAdmin can access ALL folders** from ALL brands
- **No brand selection needed** - sees everything automatically
- **No brand restrictions** in any queries

### ✅ Admin Privileges
- All admin panel access (same as regular admin)
- User management
- System settings
- Brand management
- File type policies
- FTP configuration

### ✅ Role Hierarchy
```
SuperAdmin (Highest)
    ↓
Admin
    ↓
User
    ↓
Guest (Lowest)
```

## Implementation Details

### 1. Role Creation

**File**: `prisma/seed.ts`

The SuperAdmin role is automatically created during database seeding:

```typescript
const defaultRoles = ["superadmin", "admin", "user", "guest"]
```

### 2. Brand Access Functions

**File**: `src/lib/utils/brand-access.ts`

#### `isSuperAdmin(userId)`
Checks if a user has the SuperAdmin role.

#### `canUserAccessFile(userId, fileId)`
- **SuperAdmin**: Always returns `true` (can access all files)
- **Regular users**: Brand-based access check

#### `canUserAccessFolder(userId, folderId)`
- **SuperAdmin**: Always returns `true` (can access all folders)
- **Regular users**: Brand-based access check

#### `buildBrandAccessWhere(userId, userBrandId)`
- **SuperAdmin**: Returns empty object `{}` (no filter = sees everything)
- **Regular users**: Returns brand-filtered where clause

### 3. Admin Access Check

**File**: `src/lib/utils/admin-access.ts`

New shared utility for admin checks:
- `isAdmin(userId)` - Returns true for both `admin` and `superadmin`
- `isSuperAdmin(userId)` - Returns true only for `superadmin`

### 4. Updated Files

#### Brand Access
- ✅ `src/lib/utils/brand-access.ts` - Added SuperAdmin bypass
- ✅ `src/lib/utils/admin-access.ts` - New shared admin utility

#### API Routes (Updated to use shared utility)
- ✅ `src/app/api/admin/users/route.ts`
- ✅ `src/app/api/admin/users/[id]/route.ts`
- ✅ `src/app/api/admin/users/[id]/status/route.ts`
- ✅ `src/app/api/admin/users/[id]/quota/route.ts`
- ✅ `src/app/api/admin/brands/route.ts`
- ✅ `src/app/api/admin/brands/[id]/route.ts`
- ✅ `src/app/api/admin/file-types/route.ts`
- ✅ `src/app/api/admin/file-types/[id]/route.ts`
- ✅ `src/app/api/admin/settings/route.ts`
- ✅ `src/app/api/admin/settings/[key]/route.ts`
- ✅ `src/app/api/admin/ftp/folders/route.ts`
- ✅ `src/app/api/admin/dashboard/stats/route.ts`

#### File/Folder Access
- ✅ `src/app/api/files/route.ts` - SuperAdmin sees all files
- ✅ `src/app/api/folders/route.ts` - SuperAdmin sees all folders
- ✅ `src/app/api/folders/all/route.ts` - SuperAdmin sees all folders
- ✅ `src/app/api/search/route.ts` - SuperAdmin searches all brands
- ✅ `src/app/api/files/favorites/route.ts` - SuperAdmin sees all favorites
- ✅ `src/app/api/files/recent/route.ts` - SuperAdmin sees all recent files
- ✅ `src/app/api/trash/route.ts` - SuperAdmin sees all trash
- ✅ `src/app/api/stats/overview/route.ts` - SuperAdmin sees all stats

#### UI Components
- ✅ `src/app/profile/page.tsx` - Role priority updated
- ✅ `src/app/profile/profile-form.tsx` - Shows "SuperAdmin" badge
- ✅ `src/app/api/user/me/route.ts` - Role priority updated
- ✅ `src/components/layout/app-sidebar.tsx` - Admin check includes SuperAdmin
- ✅ `src/app/admin/page.tsx` - Admin check includes SuperAdmin

## Usage Examples

### Assigning SuperAdmin Role

```typescript
// Via Admin Panel → Users → Edit User → Assign "superadmin" role
// Or via database:
await prisma.userRole.create({
  data: {
    userId: 'user-id',
    roleId: superadminRole.id,
  },
})
```

### Checking SuperAdmin Access

```typescript
import { isSuperAdmin } from '@/lib/utils/admin-access'

const isSuper = await isSuperAdmin(userId)
if (isSuper) {
  // SuperAdmin can access everything
}
```

### Query Behavior

**Regular Admin (with brand):**
```typescript
// Only sees files from their brand
const where = {
  OR: [
    { brandId: 'brand-123' },
    { ownerId: userId }
  ]
}
```

**SuperAdmin:**
```typescript
// Sees ALL files (no filter)
const where = {} // Empty = no restrictions
```

## Benefits

1. **System-Wide Management**: SuperAdmin can manage all brands from one account
2. **No Brand Selection**: Automatically sees everything, no need to switch brands
3. **Troubleshooting**: Can access any file/folder to help users
4. **Audit & Compliance**: Can review all resources across the system
5. **Migration Support**: Can move files between brands if needed

## Security Considerations

1. **Limited Assignment**: Only assign SuperAdmin to trusted system administrators
2. **Audit Logging**: All SuperAdmin actions should be logged
3. **Role Separation**: Regular admins manage their brand, SuperAdmin manages system
4. **Access Control**: SuperAdmin bypasses brand restrictions but still requires authentication

## Role Priority

When a user has multiple roles, the system uses this priority:
1. **superadmin** (4) - Highest
2. **admin** (3)
3. **user** (2)
4. **guest** (1) - Lowest

The highest priority role is displayed in the UI.

## Migration

To add SuperAdmin role to existing database:

```bash
# Run seed to create the role
npm run db:seed

# Or manually:
npx prisma studio
# Navigate to Role table and create:
# - name: "superadmin"
```

## Testing

1. **Create SuperAdmin user**:
   - Assign "superadmin" role via admin panel
   - Or via database directly

2. **Test brand bypass**:
   - Login as SuperAdmin
   - Navigate to Files page
   - Should see files from ALL brands
   - No brand filter needed

3. **Test admin access**:
   - Access admin panel ✅
   - Manage users ✅
   - Manage brands ✅
   - System settings ✅

---

**Status**: ✅ Implementation Complete

**Last Updated**: 2025-01-22

