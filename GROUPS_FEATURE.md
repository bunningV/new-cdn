# Groups Feature Implementation

## Overview

The **Groups** feature allows users to access resources from multiple brands by being assigned to groups. Each group can be associated with multiple brands, and users in that group can access files and folders from selected brands within that group.

## Key Design Principles

1. **Exclusive Brand Membership**: Each brand can only belong to ONE group (enforced by unique constraint)
2. **Fine-Grained Access Control**: When adding a user to a group, you can select which brands within that group the user can access
3. **Integrity**: Brands are assigned to groups first, then users are assigned to groups with specific brand access

## How It Works

### Access Rules (Updated)

Users can access files/folders if:
1. ✅ **They own the resource** (always), OR
2. ✅ **They belong to the same brand** as the resource (direct brand membership), OR
3. ✅ **They are in a group and have been granted access to the resource's brand within that group**, OR
4. ✅ **They have SuperAdmin role** (can access all resources from all brands)

**Important**: When a user is added to a group, you must explicitly select which brands within that group they can access. By default, if no brands are selected, the user will have access to all brands in the group.

### Example Scenario

```
Brand A: "Acme Corp"
Brand B: "Tech Startup"
Brand C: "Design Studio"

Group: "Marketing Team"
  - Associated with: Brand A, Brand B (exclusive - these brands cannot be in other groups)

User: john@example.com
  - Direct brand: Brand A
  - Groups: Marketing Team
    - Brand access in group: Brand A, Brand B (explicitly selected)

User: jane@example.com
  - Direct brand: Brand C
  - Groups: Marketing Team
    - Brand access in group: Brand B only (explicitly selected - no access to Brand A)

John can access:
  ✅ Files from Brand A (direct brand + group access)
  ✅ Files from Brand B (via Marketing Team group - explicitly granted)
  ❌ Files from Brand C (no access)

Jane can access:
  ✅ Files from Brand C (direct brand)
  ✅ Files from Brand B (via Marketing Team group - explicitly granted)
  ❌ Files from Brand A (not granted in group, even though Brand A is in the group)
```

## Database Schema

### New Models

```prisma
model Group {
  id          String      @id @default(uuid())
  name        String
  description String?
  isActive    Boolean     @default(true)
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  groupBrands GroupBrand[]
  userGroups  UserGroup[]
}

model GroupBrand {
  id        String   @id @default(uuid())
  group     Group    @relation(fields: [groupId], references: [id], onDelete: Cascade)
  groupId   String
  brand     Brand    @relation(fields: [brandId], references: [id], onDelete: Cascade)
  brandId   String   @unique // A brand can only belong to ONE group
  createdAt DateTime @default(now())

  @@unique([groupId, brandId])
}

model UserGroup {
  id        String   @id @default(uuid())
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  userId    String
  group     Group    @relation(fields: [groupId], references: [id], onDelete: Cascade)
  groupId   String
  createdAt DateTime @default(now())

  // Relations
  userGroupBrands UserGroupBrand[]

  @@unique([userId, groupId])
}

model UserGroupBrand {
  id        String    @id @default(uuid())
  userGroup UserGroup @relation(fields: [userGroupId], references: [id], onDelete: Cascade)
  userGroupId String
  brand     Brand     @relation(fields: [brandId], references: [id], onDelete: Cascade)
  brandId   String
  createdAt DateTime  @default(now())

  @@unique([userGroupId, brandId])
}
```

### Updated Models

- **Brand**: Added `groupBrands GroupBrand[]` relation
- **User**: Added `userGroups UserGroup[]` relation

## Implementation Details

### 1. Access Control Logic

**File:** `src/lib/utils/brand-access.ts`

#### New Function: `getUserAccessibleBrandIds()`

This function retrieves all brand IDs a user can access:
- Direct brand membership (from `user.brandId`)
- Brands from groups (from `user.userGroups` → `group.groupBrands`)

#### Updated Functions

- **`getUserAccessibleBrandIds()`**: Now only includes brands explicitly granted to the user in groups (via `UserGroupBrand`)
- **`canUserAccessFile()`**: Now checks group membership with explicit brand access
- **`canUserAccessFolder()`**: Now checks group membership with explicit brand access
- **`buildBrandAccessWhere()`**: Now includes only explicitly granted brands from groups

### 2. API Routes

#### Group Management

- **GET** `/api/admin/groups` - List all groups (with pagination, search)
- **POST** `/api/admin/groups` - Create a new group
- **GET** `/api/admin/groups/[id]` - Get a specific group with details
- **PUT** `/api/admin/groups/[id]` - Update a group
- **DELETE** `/api/admin/groups/[id]` - Delete a group

#### User-Group Assignment

- **POST** `/api/admin/groups/[id]/users` - Add users to a group with brand access selection
  - Body: `{ userIds: string[], brandIds?: string[] }`
  - If `brandIds` is not provided, grants access to all brands in the group
  - If `brandIds` is provided, only grants access to those specific brands
- **PATCH** `/api/admin/groups/[id]/users` - Update user's brand access in a group
  - Body: `{ userId: string, brandIds: string[] }`
- **DELETE** `/api/admin/groups/[id]/users?userId=xxx` - Remove a user from a group

### 3. Features

- ✅ Groups can be associated with multiple brands
- ✅ Users can be assigned to multiple groups
- ✅ Access control automatically includes brands from groups
- ✅ SuperAdmin bypasses all restrictions (as before)
- ✅ Direct brand membership still works (backward compatible)
- ✅ Audit logging for all group operations

## Migration

Run the migration to add the new tables:

```bash
npx prisma migrate dev
```

This will create:
- `Group` table
- `GroupBrand` table (many-to-many: Group ↔ Brand)
- `UserGroup` table (many-to-many: User ↔ Group)

## Usage

### Creating a Group

1. Go to Admin Dashboard → Groups
2. Click "Create Group"
3. Enter group name and description
4. Select brands to associate with the group
5. Save

### Assigning Users to Groups

1. Go to Admin Dashboard → Groups
2. Select a group
3. Click "Manage Users"
4. Select users to add to the group
5. **Select which brands within the group each user can access** (or leave empty to grant access to all brands)
6. Save

**Note**: When adding brands to a group, the system will prevent you from adding a brand that already belongs to another group (enforced by unique constraint).

### Assigning Users to Groups (from User Management)

1. Go to Admin Dashboard → Users
2. Edit a user
3. Select groups to assign the user to
4. Save

## Benefits

1. **Flexible Access**: Users can access resources from multiple brands without changing their primary brand
2. **Team Collaboration**: Groups can represent cross-brand teams (e.g., Marketing, Sales)
3. **Backward Compatible**: Existing direct brand assignments continue to work
4. **Scalable**: Easy to add/remove brands from groups or users from groups

## Notes

- **Exclusive Brand Membership**: Each brand can only belong to ONE group (enforced at database level)
- Users can have both a direct brand AND be in groups
- Access is cumulative: direct brand + explicitly granted brands from groups
- When adding a user to a group, you must explicitly select which brands they can access
- If no brands are selected when adding a user to a group, they get access to ALL brands in that group
- Only active groups (`isActive = true`) grant access
- Only active brands (`isActive = true`) in groups grant access
- SuperAdmin role bypasses all brand/group restrictions
- You cannot add a brand to a group if it already belongs to another group

