# Brand-Based File Access Control

## 🏢 Overview

This project now supports **brand-based (organization-based) file access control**. Users belonging to the same brand can access each other's files, making it perfect for team collaboration within organizations.

---

## 🎯 How It Works

### Access Rules

Users can access files if:
1. ✅ **They own the file** (uploaded it themselves), OR
2. ✅ **They belong to the same brand** as the file owner

### Example Scenario

```
Brand: "Acme Corp"
├── User A (john@acme.com) - Uploads "project-plan.pdf"
├── User B (jane@acme.com) - Can view/download "project-plan.pdf" ✅
└── User C (bob@acme.com) - Can view/download "project-plan.pdf" ✅

Brand: "Tech Startup"
└── User D (alice@techstartup.com) - Cannot access "project-plan.pdf" ❌
```

---

## 📊 Database Schema

### Brand Model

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
  
  users       User[]
  files       File[]
  folders     Folder[]
}
```

### User Model (Updated)

```prisma
model User {
  // ... existing fields
  brandId  String?
  brand    Brand?  @relation(fields: [brandId], references: [id])
}
```

### File Model (Updated)

```prisma
model File {
  // ... existing fields
  brandId  String?
  brand    Brand?  @relation(fields: [brandId], references: [id])
}
```

### Folder Model (Updated)

```prisma
model Folder {
  // ... existing fields
  brandId  String?
  brand    Brand?  @relation(fields: [brandId], references: [id])
}
```

---

## 🔧 Implementation Details

### Helper Functions

Located in `src/lib/utils/brand-access.ts`:

#### `canUserAccessFile(userId, fileId)`
Checks if a user can access a specific file based on brand membership.

```typescript
const canAccess = await canUserAccessFile(userId, fileId)
// Returns true if:
// - User owns the file, OR
// - User and file owner belong to same brand
```

#### `canUserAccessFolder(userId, folderId)`
Checks if a user can access a specific folder based on brand membership.

#### `buildBrandAccessWhere(userId, userBrandId)`
Builds a Prisma where clause that filters files/folders by brand membership.

---

## 🔄 Updated API Routes

### File Listing (`/api/files`)

**Before:**
```typescript
where: {
  ownerId: session.user.id,  // Only own files
}
```

**After:**
```typescript
const brandAccessWhere = buildBrandAccessWhere(userId, userBrandId)
where: {
  ...brandAccessWhere,  // Files from same brand OR own files
  deletedAt: null,
}
```

### File Download (`/api/files/[id]/download`)

**Before:**
```typescript
if (file.ownerId !== session.user.id) {
  return 403 Forbidden
}
```

**After:**
```typescript
const canAccess = await canUserAccessFile(session.user.id, fileId)
if (!canAccess) {
  return 403 Forbidden
}
```

### File Preview (`/api/files/[id]/preview`)

Same brand-based access check as download.

---

## 🚀 Migration Steps

### 1. Run Migration

```bash
npx prisma migrate dev
```

This will:
- Create `Brand` table
- Add `brandId` to `User`, `File`, and `Folder` tables
- Add indexes for performance

### 2. Create Brands

You'll need to create brands and assign users to them:

```typescript
// Create a brand
const brand = await prisma.brand.create({
  data: {
    name: "Acme Corp",
    slug: "acme-corp",
    description: "Acme Corporation",
  },
})

// Assign user to brand
await prisma.user.update({
  where: { id: userId },
  data: { brandId: brand.id },
})
```

### 3. Assign Existing Files to Brands

For existing files, you can assign them to the owner's brand:

```typescript
// Get all users with brands
const users = await prisma.user.findMany({
  where: { brandId: { not: null } },
  select: { id: true, brandId: true },
})

// Update their files
for (const user of users) {
  await prisma.file.updateMany({
    where: { ownerId: user.id },
    data: { brandId: user.brandId },
  })
}
```

---

## 📝 Usage Examples

### Creating a Brand

```typescript
const brand = await prisma.brand.create({
  data: {
    name: "My Company",
    slug: "my-company",
    description: "My awesome company",
  },
})
```

### Assigning User to Brand

```typescript
await prisma.user.update({
  where: { id: userId },
  data: { brandId: brand.id },
})
```

### Querying Files by Brand

```typescript
// Get all files from user's brand
const files = await prisma.file.findMany({
  where: {
    brandId: user.brandId,
    deletedAt: null,
  },
})
```

### Checking Access

```typescript
import { canUserAccessFile } from '@/lib/utils/brand-access'

const canAccess = await canUserAccessFile(userId, fileId)
if (canAccess) {
  // Allow access
} else {
  // Deny access
}
```

---

## 🔒 Security Considerations

### ✅ Security Features

1. **Brand Isolation**: Users can only see files from their own brand
2. **Owner Fallback**: Users can always access their own files, even without a brand
3. **Null Brand Safety**: Users without brands can only access their own files
4. **File Ownership**: Original owner is always tracked

### ⚠️ Important Notes

1. **Brand Assignment**: Users must be explicitly assigned to brands
2. **File Brand Assignment**: Files inherit brand from owner, but can be overridden
3. **Migration**: Existing files won't have brands until you assign them

---

## 🎨 UI Considerations

You may want to add:

1. **Brand Management UI** - Admin panel to create/manage brands
2. **Brand Assignment** - UI to assign users to brands
3. **Brand Indicator** - Show which brand a file belongs to
4. **Brand Filter** - Filter files by brand (for admins)

---

## 🔄 Backward Compatibility

### Users Without Brands

- Users without `brandId` can only access their own files (same as before)
- This maintains backward compatibility

### Files Without Brands

- Files without `brandId` are only accessible by their owner
- You should assign brands to files during migration

---

## 📚 Related Files

- **Schema**: `prisma/schema.prisma`
- **Helper Functions**: `src/lib/utils/brand-access.ts`
- **File Routes**: `src/app/api/files/**`
- **Migration**: `prisma/migrations/*_add_brand_model/`

---

## ✅ Summary

✅ **Brand-based access is now implemented!**

- Users in the same brand can access each other's files
- Users can still access their own files (even without a brand)
- Secure by default - brand isolation enforced
- Backward compatible - users without brands work as before

**Next Steps:**
1. Run the migration
2. Create brands for your organizations
3. Assign users to brands
4. Optionally assign existing files to brands

