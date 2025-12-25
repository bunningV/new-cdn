# Migration SQL to User Page Mapping Guide

## Overview

This document explains how the `User` table migration (lines 1-28) maps to the user interface pages and API endpoints.

## Database Schema (Migration SQL)

```sql
CREATE TABLE `User` (
    `id` VARCHAR(191) NOT NULL,                    -- Primary key
    `email` VARCHAR(191) NOT NULL,                   -- User email (unique)
    `password` VARCHAR(191) NULL,                    -- Hashed password
    `passwordChangedAt` DATETIME(3) NULL,           -- Last password change
    `name` VARCHAR(191) NULL,                        -- Display name
    `emailVerified` DATETIME(3) NULL,                 -- Email verification date
    `image` VARCHAR(191) NULL,                        -- Avatar/profile image URL
    `locale` VARCHAR(191) NOT NULL DEFAULT 'en',    -- Language preference
    `lastLoginAt` DATETIME(3) NULL,                  -- Last login timestamp
    `lastActivityAt` DATETIME(3) NULL,               -- Last activity timestamp
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,        -- Account active status
    `accountStatus` VARCHAR(191) NOT NULL DEFAULT 'active',  -- Status: active/suspended/disabled
    `suspendedAt` DATETIME(3) NULL,                  -- Suspension timestamp
    `suspendedReason` VARCHAR(191) NULL,            -- Reason for suspension
    `suspendedBy` VARCHAR(191) NULL,                -- Admin who suspended
    `storageQuotaBytes` BIGINT NOT NULL DEFAULT 10737418240,  -- 10GB default
    `usedStorageBytes` BIGINT NOT NULL DEFAULT 0,    -- Used storage
    
    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_email_idx`(`email`),
    INDEX `User_isActive_idx`(`isActive`),
    INDEX `User_accountStatus_idx`(`accountStatus`),
    PRIMARY KEY (`id`)
)
```

---

## User Profile Page (`/profile`)

**File**: `src/app/profile/page.tsx`  
**Component**: `src/app/profile/profile-form.tsx`

### Field Mappings

| Database Field | UI Component | Location | Editable |
|---------------|--------------|----------|----------|
| `id` | Hidden (used for API calls) | - | ❌ No |
| `name` | Text Input | Profile Form → Name field | ✅ Yes |
| `email` | Text Input | Profile Form → Email field | ✅ Yes |
| `image` | Avatar Component | Profile Form → Profile Picture | ✅ Yes (upload) |
| `role` | Badge (from UserRole) | Profile Form → Role badge | ❌ No (admin only) |
| `password` | Password Form | Security Tab → Change Password | ✅ Yes |
| `passwordChangedAt` | Hidden (tracked) | - | ❌ No |
| `lastLoginAt` | Login History Tab | Login History component | ❌ No (read-only) |
| `locale` | Not shown in profile | - | ❌ No |
| `emailVerified` | Not shown in profile | - | ❌ No |
| `createdAt` | Not shown in profile | - | ❌ No |
| `updatedAt` | Not shown in profile | - | ❌ No |
| `isActive` | Not shown (admin only) | Admin Panel | ❌ No |
| `accountStatus` | Not shown (admin only) | Admin Panel | ❌ No |
| `storageQuotaBytes` | **DISABLED** (using CDN) | - | ❌ No |
| `usedStorageBytes` | **DISABLED** (using CDN) | - | ❌ No |

### Profile Page Structure

```
/profile
├── General Tab
│   └── ProfileForm Component
│       ├── Avatar (image field)
│       ├── Name Input (name field)
│       ├── Email Input (email field)
│       └── Role Badge (from UserRole table)
│
├── Security Tab
│   └── PasswordForm Component
│       └── Change Password (password field)
│
└── Login History Tab
    └── LoginHistory Component
        └── Shows lastLoginAt (from LoginHistory table)
```

### API Endpoints Used

1. **GET `/api/user/me`** - Fetches current user data
   - Returns: `id`, `name`, `email`, `image`, `roles`, `role`
   - **Note**: Storage fields are commented out (using CDN)

2. **PATCH `/api/user/profile`** - Updates profile
   - Updates: `name`, `email`
   - Validates: Email uniqueness, format

3. **POST `/api/user/upload-avatar`** - Uploads profile image
   - Updates: `image` field
   - Stores: Image file and saves URL to `image` field

---

## Admin Users Management Page (`/admin`)

**File**: `src/app/admin/users-management.tsx`

### Field Mappings

| Database Field | UI Component | Location | Editable |
|---------------|--------------|----------|----------|
| `id` | Hidden (used for operations) | - | ❌ No |
| `name` | Table Cell / Edit Dialog | Users Table → Name column | ✅ Yes |
| `email` | Table Cell / Edit Dialog | Users Table → Email column | ✅ Yes |
| `image` | Avatar (if available) | Users Table → Avatar | ❌ No |
| `isActive` | Status Badge | Users Table → Status column | ✅ Yes (suspend/activate) |
| `accountStatus` | Status Badge | Users Table → Status column | ✅ Yes (admin action) |
| `suspendedAt` | Details Dialog | User Details → Suspended At | ❌ No (read-only) |
| `suspendedReason` | Details Dialog | User Details → Suspension Reason | ❌ No (read-only) |
| `suspendedBy` | Details Dialog | User Details → Suspended By | ❌ No (read-only) |
| `lastLoginAt` | Table Cell | Users Table → Last Login | ❌ No (read-only) |
| `createdAt` | Table Cell | Users Table → Created At | ❌ No (read-only) |
| `storageQuotaBytes` | **REMOVED** (using CDN) | - | ❌ No |
| `usedStorageBytes` | **REMOVED** (using CDN) | - | ❌ No |
| `roles` | Role Badge | Users Table → Role column | ✅ Yes (assign roles) |

### Admin Page Structure

```
/admin
└── Users Management Tab
    ├── Users Table
    │   ├── Name (name)
    │   ├── Email (email)
    │   ├── Status (isActive + accountStatus)
    │   ├── Role (from UserRole)
    │   ├── Last Login (lastLoginAt)
    │   └── Created At (createdAt)
    │
    ├── User Details Dialog
    │   ├── Basic Info (name, email, status, role)
    │   ├── Storage Stats (DISABLED - using CDN)
    │   ├── Account Stats (files, folders count)
    │   └── Suspension Info (suspendedAt, suspendedReason, suspendedBy)
    │
    ├── Edit User Dialog
    │   ├── Name (name)
    │   ├── Email (email)
    │   ├── Role (UserRole assignment)
    │   └── Brand (brandId - from Brand table)
    │
    └── Add User Dialog
        ├── Name (name)
        ├── Email (email)
        ├── Password (password - on creation only)
        ├── Role (UserRole assignment)
        └── Brand (brandId)
```

### API Endpoints Used

1. **GET `/api/admin/users`** - Lists all users
   - Returns: Full user list with roles, status, stats
   - Includes: `isActive`, `accountStatus`, `lastLoginAt`, `createdAt`

2. **PATCH `/api/admin/users/[id]`** - Updates user
   - Updates: `name`, `email`, `brandId`
   - **Note**: Storage quota removed (using CDN)

3. **POST `/api/admin/users/[id]/status`** - Changes user status
   - Updates: `isActive`, `accountStatus`, `suspendedAt`, `suspendedReason`, `suspendedBy`

4. **DELETE `/api/admin/users/[id]`** - Deletes user
   - Soft delete or hard delete based on configuration

---

## Data Flow Examples

### Example 1: User Updates Profile

```
1. User opens /profile page
   ↓
2. GET /api/user/me
   ↓
3. Database Query:
   SELECT id, name, email, image, roles
   FROM User WHERE id = ?
   ↓
4. UI displays: name, email, image, role
   ↓
5. User edits name and email
   ↓
6. PATCH /api/user/profile
   Body: { name: "New Name", email: "new@email.com" }
   ↓
7. Database Update:
   UPDATE User 
   SET name = ?, email = ?, updatedAt = NOW()
   WHERE id = ?
   ↓
8. UI refreshes with new data
```

### Example 2: Admin Suspends User

```
1. Admin opens /admin → Users Management
   ↓
2. GET /api/admin/users
   ↓
3. Database Query:
   SELECT id, name, email, isActive, accountStatus, ...
   FROM User
   ↓
4. UI displays users table with status badges
   ↓
5. Admin clicks "Suspend" on a user
   ↓
6. POST /api/admin/users/[id]/status
   Body: { 
     isActive: false, 
     accountStatus: 'suspended',
     suspendedReason: 'Violation of terms',
     suspendedBy: 'admin-user-id'
   }
   ↓
7. Database Update:
   UPDATE User 
   SET isActive = false,
       accountStatus = 'suspended',
       suspendedAt = NOW(),
       suspendedReason = ?,
       suspendedBy = ?
   WHERE id = ?
   ↓
8. UI updates status badge to "Suspended"
```

### Example 3: User Uploads Avatar

```
1. User clicks "Change image" on /profile
   ↓
2. User selects image file
   ↓
3. POST /api/user/upload-avatar
   Body: FormData with image file
   ↓
4. Server saves image to disk/CDN
   ↓
5. Database Update:
   UPDATE User 
   SET image = '/uploads/avatars/user-id.jpg',
       updatedAt = NOW()
   WHERE id = ?
   ↓
6. UI updates avatar component with new image URL
```

---

## Index Usage

The migration creates indexes for performance:

| Index | Purpose | Used In |
|-------|---------|---------|
| `User_email_key` (UNIQUE) | Prevent duplicate emails | Login, Registration, Profile Update |
| `User_email_idx` | Fast email lookups | Login queries, Email verification |
| `User_isActive_idx` | Filter active users | Admin panel, User listing |
| `User_accountStatus_idx` | Filter by status | Admin panel, Suspension queries |

### Query Examples Using Indexes

```sql
-- Uses User_email_idx
SELECT * FROM User WHERE email = 'user@example.com';

-- Uses User_isActive_idx
SELECT * FROM User WHERE isActive = true;

-- Uses User_accountStatus_idx
SELECT * FROM User WHERE accountStatus = 'suspended';
```

---

## Field Status Summary

### ✅ Active Fields (Used in UI)
- `id` - Primary key, used in all queries
- `name` - Displayed and editable in profile
- `email` - Displayed and editable in profile
- `image` - Avatar displayed and uploadable
- `password` - Changeable in security tab
- `isActive` - Shown in admin panel
- `accountStatus` - Shown in admin panel
- `lastLoginAt` - Shown in login history
- `createdAt` - Shown in admin panel
- `suspendedAt` - Shown in admin user details
- `suspendedReason` - Shown in admin user details
- `suspendedBy` - Shown in admin user details

### ⚠️ Disabled Fields (Not Used - CDN Migration)
- `storageQuotaBytes` - **DISABLED** (using CDN, no storage limits)
- `usedStorageBytes` - **DISABLED** (using CDN, no storage tracking)

### 📝 Hidden Fields (Tracked but Not Shown)
- `passwordChangedAt` - Tracked for security but not displayed
- `emailVerified` - Tracked for verification but not shown in profile
- `locale` - Stored but not shown in profile UI
- `updatedAt` - Auto-updated but not displayed

---

## Related Tables

The User table connects to other tables:

1. **UserRole** - Many-to-many relationship
   - Links users to roles (admin, user, guest)
   - Used in: Profile role badge, Admin role assignment

2. **LoginHistory** - One-to-many relationship
   - Tracks login attempts and timestamps
   - Used in: Login History tab

3. **Brand** - Many-to-one relationship (via `brandId`)
   - Links users to brands for access control
   - Used in: Admin user management

4. **File** - One-to-many relationship
   - User's uploaded files
   - Used in: File listings, user stats

5. **Folder** - One-to-many relationship
   - User's folders
   - Used in: Folder listings, user stats

---

## Security Considerations

1. **Password Field**: Never returned in API responses
2. **Email Uniqueness**: Enforced by unique index
3. **Account Status**: Controls access (active/suspended/disabled)
4. **Suspension Tracking**: Records who suspended and why
5. **Role-Based Access**: UserRole table controls permissions

---

## Notes

- **Storage Fields**: `storageQuotaBytes` and `usedStorageBytes` are kept in the database schema but are **not used** in the application (commented out in code) because the system uses CDN for file storage
- **Role Display**: The profile page shows the "primary role" (admin > user > guest priority)
- **Image Storage**: Profile images are stored locally in `/public/uploads/avatars/` or can be stored on CDN
- **Status Management**: Only admins can change `isActive` and `accountStatus` fields

---

**Last Updated**: 2025-01-22

