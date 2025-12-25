# Brand CRUD Implementation Guide

This document provides a detailed explanation of how the Brand CRUD (Create, Read, Update, Delete) functionality was implemented in the Platinum Drive project.

## Table of Contents

1. [Overview](#overview)
2. [Database Schema](#database-schema)
3. [API Routes](#api-routes)
4. [UI Components](#ui-components)
5. [User-Brand Integration](#user-brand-integration)
6. [Brand-Based File Access](#brand-based-file-access)
7. [Testing](#testing)

---

## Overview

The Brand system allows administrators to:
- Create and manage brands/organizations
- Assign users to brands
- Enable automatic file sharing within the same brand
- Control access based on brand membership

**Key Features:**
- Full CRUD operations for brands
- User-brand assignment
- Automatic brand-based file access
- Brand statistics (user count, file count)

---

## Database Schema

### 1. Brand Model

**Location:** `prisma/schema.prisma`

```prisma
model Brand {
  id          String   @id @default(uuid())
  name        String
  slug        String   @unique
  description String?
  logo        String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  users   User[]
  files   File[]
  folders Folder[]

  @@index([slug])
  @@index([isActive])
}
```

**Fields Explanation:**
- `id`: Unique identifier (UUID)
- `name`: Brand/organization name
- `slug`: URL-friendly identifier (unique, lowercase, numbers, hyphens, underscores)
- `description`: Optional brand description
- `logo`: Optional logo URL
- `isActive`: Whether the brand is active (can be deactivated)
- `createdAt`/`updatedAt`: Timestamps
- Relations: `users`, `files`, `folders` - one-to-many relationships

### 2. User Model Updates

**Added to User model:**
```prisma
model User {
  // ... existing fields ...
  brand       Brand?    @relation(fields: [brandId], references: [id], onDelete: SetNull)
  brandId     String?
  // ... existing relations ...
}
```

**Explanation:**
- `brandId`: Optional foreign key to Brand
- `onDelete: SetNull`: If brand is deleted, user's brandId is set to null (not cascade delete)

### 3. File and Folder Model Updates

**Added to File and Folder models:**
```prisma
model File {
  // ... existing fields ...
  brand       Brand?    @relation(fields: [brandId], references: [id], onDelete: SetNull)
  brandId     String?
  // ... existing relations ...
}

model Folder {
  // ... existing fields ...
  brand       Brand?    @relation(fields: [brandId], references: [id], onDelete: SetNull)
  brandId     String?
  // ... existing relations ...
}
```

**Explanation:**
- Files and folders inherit brand from their owner
- Allows brand-based filtering and access control

### 4. Migration Steps

```bash
# 1. Update schema.prisma with Brand model
# 2. Generate migration
npx prisma migrate dev --name add_brand_model

# 3. Regenerate Prisma Client
npx prisma generate
```

---

## API Routes

### 1. List Brands (GET /api/admin/brands)

**Location:** `src/app/api/admin/brands/route.ts`

**Function:** `GET`

**Features:**
- Pagination support
- Search by name or slug
- Returns brand count (users, files)
- Admin-only access

**Request Parameters:**
```
?search=brand_name    # Optional search term
?page=1               # Page number (default: 1)
?limit=50             # Items per page (default: 50)
```

**Response:**
```json
{
  "success": true,
  "data": {
    "brands": [
      {
        "id": "uuid",
        "name": "Brand Name",
        "slug": "brand-slug",
        "description": "Description",
        "logo": "https://...",
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z",
        "_count": {
          "users": 10,
          "files": 25
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

**Key Implementation Details:**
- Uses `prisma.brand.findMany()` with pagination
- Includes `_count` for statistics
- MySQL compatibility: Removed `mode: "insensitive"` from search (not supported in MySQL)
- Admin check via `isAdmin()` helper function

### 2. Create Brand (POST /api/admin/brands)

**Location:** `src/app/api/admin/brands/route.ts`

**Function:** `POST`

**Request Body:**
```json
{
  "name": "Brand Name",
  "slug": "brand-slug",
  "description": "Optional description",
  "logo": "https://example.com/logo.png",
  "isActive": true
}
```

**Validation:**
- `name` and `slug` are required
- Slug must match pattern: `^[a-z0-9-_]+$` (lowercase, numbers, hyphens, underscores)
- Slug must be unique
- Validates brand existence if `brandId` is provided

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "Brand created successfully",
    "brand": { /* brand object */ }
  }
}
```

**Key Implementation Details:**
- Creates audit log entry (`BRAND_CREATED`)
- Validates slug format before creation
- Checks for duplicate slugs
- Returns created brand with all fields

### 3. Get Single Brand (GET /api/admin/brands/[id])

**Location:** `src/app/api/admin/brands/[id]/route.ts`

**Function:** `GET`

**Features:**
- Returns single brand by ID
- Includes user and file counts
- Admin-only access

**Response:**
```json
{
  "success": true,
  "data": {
    "brand": { /* brand object with _count */ }
  }
}
```

### 4. Update Brand (PUT /api/admin/brands/[id])

**Location:** `src/app/api/admin/brands/[id]/route.ts`

**Function:** `PUT`

**Request Body:**
```json
{
  "name": "Updated Name",
  "slug": "updated-slug",
  "description": "Updated description",
  "logo": "https://...",
  "isActive": false
}
```

**Features:**
- Partial updates (only provided fields are updated)
- Validates slug uniqueness (excluding current brand)
- Creates audit log entry (`BRAND_UPDATED`)

**Key Implementation Details:**
- Uses Prisma's `update()` with partial data
- Validates slug format and uniqueness
- Updates `updatedAt` automatically (via `@updatedAt`)

### 5. Delete Brand (DELETE /api/admin/brands/[id])

**Location:** `src/app/api/admin/brands/[id]/route.ts`

**Function:** `DELETE`

**Features:**
- Soft delete prevention (cannot delete if brand has users or files)
- Creates audit log entry (`BRAND_DELETED`)
- Returns error if brand has associated data

**Response (Error):**
```json
{
  "error": "Cannot delete brand with users or files. Set it to inactive instead."
}
```

**Key Implementation Details:**
- Checks `_count.users` and `_count.files` before deletion
- Prevents orphaned data
- Suggests setting `isActive: false` instead

---

## UI Components

### 1. Brand Management Component

**Location:** `src/app/admin/brands-management.tsx`

**Features:**
- List all brands with pagination
- Search functionality
- Create/Edit/Delete dialogs
- Toggle brand active status
- Display brand statistics

**Key Functions:**

#### `fetchBrands()`
```typescript
const fetchBrands = async () => {
  const params = new URLSearchParams()
  if (searchTerm) params.append('search', searchTerm)
  params.append('page', currentPage.toString())
  params.append('limit', '20')

  const response = await fetch(`/api/admin/brands?${params.toString()}`)
  // ... handle response
}
```

**Explanation:**
- Builds query parameters for search and pagination
- Calls GET `/api/admin/brands` endpoint
- Updates state with brands and pagination info

#### `createBrand()`
```typescript
const createBrand = async () => {
  // Validate required fields
  if (!formData.name || !formData.slug) {
    toast.error('Name and slug are required')
    return
  }

  // Validate slug format
  if (!/^[a-z0-9-_]+$/.test(formData.slug)) {
    toast.error('Slug must contain only lowercase letters, numbers, hyphens, and underscores')
    return
  }

  // Call API
  const response = await fetch('/api/admin/brands', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData)
  })
  // ... handle response
}
```

**Explanation:**
- Client-side validation before API call
- Validates slug format (matches server-side validation)
- Shows success/error toast notifications
- Refreshes brand list after creation

#### `generateSlug()`
```typescript
const generateSlug = (name: string) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')      // Remove special chars
    .replace(/[\s_-]+/g, '-')      // Replace spaces/underscores with hyphens
    .replace(/^-+|-+$/g, '')      // Remove leading/trailing hyphens
}
```

**Explanation:**
- Auto-generates slug from brand name
- Converts to lowercase
- Removes special characters
- Normalizes whitespace and separators

### 2. Admin Dashboard Integration

**Location:** `src/app/admin/admin-dashboard.tsx`

**Changes:**
```typescript
// Added import
import BrandsManagement from "./brands-management"

// Added tab
<TabsTrigger value="brands" className="flex items-center gap-2">
  <Building2 className="h-4 w-4" />
  Brands
</TabsTrigger>

// Added tab content
<TabsContent value="brands" className="space-y-4">
  <BrandsManagement onStatsChange={refreshStats} />
</TabsContent>
```

**Explanation:**
- Added "Brands" tab to admin dashboard
- Integrated brand management component
- Passes `onStatsChange` callback for stats refresh

---

## User-Brand Integration

### 1. User API Updates

**Location:** `src/app/api/admin/users/route.ts`

#### GET Users - Include Brand
```typescript
const [users, total] = await Promise.all([
  prisma.user.findMany({
    where,
    include: {
      roles: { include: { role: true } },
      brand: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
    },
  }),
  // ...
])
```

**Explanation:**
- Includes `brand` relation in user queries
- Returns brand info (id, name, slug) with each user

#### POST Create User - Accept Brand
```typescript
const { name, email, password, storageQuotaBytes, role, brandId } = body

// Validate brandId if provided
if (brandId) {
  const brand = await prisma.brand.findUnique({
    where: { id: brandId },
  })
  if (!brand) {
    return errorResponse("Brand not found", 400)
  }
}

// Create user with brandId
const newUser = await prisma.user.create({
  data: {
    name,
    email,
    password: hashedPassword,
    brandId: brandId || null,
    // ... other fields
  },
})
```

**Explanation:**
- Accepts `brandId` in request body
- Validates brand exists before assignment
- Sets `brandId` to `null` if not provided

#### PATCH Update User - Update Brand
```typescript
const { name, email, storageQuotaBytes, role, brandId } = body

// Validate brandId if provided
if (brandId !== undefined) {
  if (brandId) {
    const brand = await prisma.brand.findUnique({
      where: { id: brandId },
    })
    if (!brand) {
      return errorResponse("Brand not found", 400)
    }
  }
}

const updateData: any = {}
if (brandId !== undefined) updateData.brandId = brandId || null
// ... other fields

await prisma.user.update({
  where: { id },
  data: updateData,
})
```

**Explanation:**
- Allows updating user's brand
- Validates brand exists
- Can set brand to `null` (remove brand assignment)

### 2. User Management UI Updates

**Location:** `src/app/admin/users-management.tsx`

#### Brand Selection in Forms

**Add User Dialog:**
```typescript
<div className="space-y-2 text-left">
  <Label htmlFor="add-brand">Brand</Label>
  <Select 
    value={addForm.brandId || "none"} 
    onValueChange={(value) => setAddForm({ 
      ...addForm, 
      brandId: value === "none" ? "" : value 
    })}
  >
    <SelectTrigger id="add-brand">
      <SelectValue placeholder="No brand" />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value="none">No brand</SelectItem>
      {brands.map((brand) => (
        <SelectItem key={brand.id} value={brand.id}>
          {brand.name}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
</div>
```

**Explanation:**
- Uses `"none"` instead of empty string (Select component requirement)
- Converts `"none"` to `""` when saving
- Loads brands on component mount via `fetchBrands()`

#### Brand Display in Table
```typescript
<TableCell>
  {user.brand ? (
    <Badge variant="outline">{user.brand.name}</Badge>
  ) : (
    <span className="text-sm text-muted-foreground">No brand</span>
  )}
</TableCell>
```

**Explanation:**
- Shows brand name as badge if assigned
- Shows "No brand" text if not assigned

---

## Brand-Based File Access

### 1. Brand Access Helper Functions

**Location:** `src/lib/utils/brand-access.ts`

#### `canUserAccessFile()`
```typescript
export async function canUserAccessFile(
  userId: string,
  fileId: string
): Promise<boolean> {
  // Get file with owner's brand
  const file = await prisma.file.findUnique({
    where: { id: fileId },
    select: {
      ownerId: true,
      brandId: true,
      owner: { select: { brandId: true } },
    },
  })

  // User owns the file
  if (file.ownerId === userId) return true

  // Get requesting user's brand
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { brandId: true },
  })

  // Check if same brand
  const fileBrandId = file.brandId || file.owner?.brandId
  return user?.brandId === fileBrandId
}
```

**Explanation:**
- Returns `true` if user owns the file
- Returns `true` if user and file owner are in the same brand
- Returns `false` otherwise

#### `canUserAccessFolder()`
```typescript
export async function canUserAccessFolder(
  userId: string,
  folderId: string
): Promise<boolean> {
  // Similar logic to canUserAccessFile
  // Checks folder ownership and brand membership
}
```

#### `buildBrandAccessWhere()`
```typescript
export function buildBrandAccessWhere(
  userId: string, 
  userBrandId: string | null
): any {
  if (!userBrandId) {
    // No brand = only own files
    return { ownerId: userId }
  }

  // Same brand OR own files
  return {
    OR: [
      { brandId: userBrandId },
      { ownerId: userId },
      { owner: { brandId: userBrandId } },
    ],
  }
}
```

**Explanation:**
- Builds Prisma `where` clause for brand-based filtering
- Users without brand: only see own files
- Users with brand: see files from same brand + own files

### 2. File Upload - Auto Brand Assignment

**Location:** `src/app/api/files/upload/route.ts`

```typescript
// Get user with brand info
const user = await prisma.user.findUnique({
  where: { id: session.user.id },
  select: {
    id: true,
    brandId: true,  // Include brandId
    // ... other fields
  },
})

// Create file with brandId
const fileRecord = await prisma.file.create({
  data: {
    name: file.name,
    ownerId: user.id,
    brandId: user.brandId || null,  // Inherit brand from user
    // ... other fields
  },
})
```

**Explanation:**
- Files automatically inherit brand from uploading user
- If user has no brand, file `brandId` is `null`

### 3. Updated File/Folder Routes

**Routes Updated:**
- `/api/files` - List files (uses `buildBrandAccessWhere`)
- `/api/files/[id]` - Delete file (uses `canUserAccessFile`)
- `/api/files/[id]/download` - Download file (uses `canUserAccessFile`)
- `/api/files/[id]/preview` - Preview file (uses `canUserAccessFile`)
- `/api/files/[id]/favorite` - Toggle favorite (uses `canUserAccessFile`)
- `/api/files/favorites` - List favorites (uses `buildBrandAccessWhere`)
- `/api/files/recent` - Recent files (uses `buildBrandAccessWhere`)
- `/api/folders` - List folders (uses `buildBrandAccessWhere`)
- `/api/folders/[id]` - Get/Update/Delete folder (uses `canUserAccessFolder`)
- `/api/folders/[id]/favorite` - Toggle favorite (uses `canUserAccessFolder`)
- `/api/trash` - List trashed files (uses `buildBrandAccessWhere`)
- `/api/trash/[id]` - Restore/Delete (uses `canUserAccessFile`)
- `/api/search` - Search files (uses `buildBrandAccessWhere`)
- `/api/stats/overview` - Statistics (uses `buildBrandAccessWhere`)

**Example Update Pattern:**
```typescript
// Before
const where = {
  ownerId: session.user.id,
}

// After
const user = await prisma.user.findUnique({
  where: { id: session.user.id },
  select: { brandId: true },
})

const brandAccessWhere = buildBrandAccessWhere(
  session.user.id, 
  user?.brandId || null
)

const where = {
  ...brandAccessWhere,
  // ... other filters
}
```

---

## Testing

### 1. Create Brand Test

```bash
# 1. Create brand via API
curl -X POST http://localhost:3000/api/admin/brands \
  -H "Content-Type: application/json" \
  -H "Cookie: authjs.session-token=..." \
  -d '{
    "name": "Test Brand",
    "slug": "test-brand",
    "description": "Test description",
    "isActive": true
  }'

# Expected: 201 Created with brand object
```

### 2. Assign User to Brand

```bash
# 1. Update user with brandId
curl -X PATCH http://localhost:3000/api/admin/users/{userId} \
  -H "Content-Type: application/json" \
  -H "Cookie: authjs.session-token=..." \
  -d '{
    "brandId": "brand-uuid"
  }'

# Expected: 200 OK with updated user
```

### 3. Test File Access

**Scenario:**
1. User A (Brand X) uploads File 1
2. User B (Brand X) should see File 1
3. User C (Brand Y) should NOT see File 1
4. User A should always see File 1 (owner)

**Test Steps:**
```bash
# 1. User A uploads file
# 2. User B lists files - should see File 1
curl http://localhost:3000/api/files \
  -H "Cookie: authjs.session-token=user-b-token"

# 3. User C lists files - should NOT see File 1
curl http://localhost:3000/api/files \
  -H "Cookie: authjs.session-token=user-c-token"
```

---

## Common Issues and Solutions

### Issue 1: "NextResponse is not defined"

**Solution:** Add `NextResponse` to imports:
```typescript
import { NextRequest, NextResponse } from "next/server"
```

### Issue 2: "Property 'brand' does not exist on PrismaClient"

**Solution:** Regenerate Prisma Client:
```bash
npx prisma generate
rm -rf .next  # Clear Next.js cache
npm run dev   # Restart dev server
```

### Issue 3: "Select.Item must have a value prop that is not an empty string"

**Solution:** Use `"none"` instead of `""`:
```typescript
<SelectItem value="none">No brand</SelectItem>
// Convert back to "" when saving
brandId: value === "none" ? "" : value
```

### Issue 4: Brands not loading in dropdown

**Solution:** Ensure `fetchBrands()` is called:
```typescript
useEffect(() => {
  fetchBrands()
}, [])
```

---

## Summary

The Brand CRUD implementation includes:

1. **Database Layer:**
   - Brand model with relations to User, File, Folder
   - Optional brandId fields with SetNull on delete

2. **API Layer:**
   - Full CRUD endpoints for brands
   - User-brand assignment endpoints
   - Brand-based access control helpers

3. **UI Layer:**
   - Brand management component
   - User-brand selection in user forms
   - Brand display in user table

4. **Access Control:**
   - Automatic file sharing within same brand
   - Brand-based filtering in all file/folder queries
   - Access checks for individual file/folder operations

**Key Benefits:**
- Automatic file sharing within brands
- No need for explicit sharing links
- Centralized brand management
- Scalable for multi-tenant scenarios

