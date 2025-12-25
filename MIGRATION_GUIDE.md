# Prisma Migration Guide

This guide explains how to create and manage database migrations in Platinum Drive using Prisma.

## Overview

This project uses **Prisma** as the ORM with **MySQL** as the database. Migrations are used to version control and apply database schema changes.

## Prerequisites

1. **Database Connection**: Ensure your `.env` file has a valid `DATABASE_URL`:
   ```env
   DATABASE_URL="mysql://user:password@localhost:3306/platinum_drive"
   ```

2. **Prisma CLI**: Already installed via `package.json` dependencies

## Migration Process

### Step 1: Modify the Prisma Schema

Edit `prisma/schema.prisma` to make your desired changes:

```prisma
// Example: Adding a new field to User model
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  // ... existing fields ...
  newField  String?  // Add your new field here
}
```

**Common schema changes:**
- Add/remove fields
- Add/remove models
- Change field types
- Add/remove indexes
- Add/remove relations
- Modify constraints

### Step 2: Create the Migration

Run the migration command:

```bash
npm run db:migrate
```

Or directly with Prisma:

```bash
npx prisma migrate dev --name descriptive_migration_name
```

**What happens:**
1. Prisma compares your current schema with the database
2. Generates a SQL migration file in `prisma/migrations/`
3. Applies the migration to your database
4. Regenerates the Prisma Client

### Step 3: Review the Generated Migration

The migration file will be created at:
```
prisma/migrations/YYYYMMDDHHMMSS_migration_name/migration.sql
```

**Example migration file structure:**
```sql
-- CreateTable
CREATE TABLE `NewModel` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AlterTable
ALTER TABLE `User` ADD COLUMN `newField` VARCHAR(191) NULL;

-- CreateIndex
CREATE INDEX `User_newField_idx` ON `User`(`newField`);
```

### Step 4: Verify the Migration

1. **Check Prisma Studio** (optional):
   ```bash
   npm run db:studio
   ```
   This opens a visual database browser at `http://localhost:5555`

2. **Test your application**:
   ```bash
   npm run dev
   ```

## Available Scripts

From `package.json`:

- `npm run db:migrate` - Create and apply a new migration
- `npm run db:seed` - Seed the database with initial data
- `npm run db:studio` - Open Prisma Studio (database GUI)

## Migration Commands Reference

### Create a New Migration
```bash
# Interactive mode (recommended)
npx prisma migrate dev --name your_migration_name

# Non-interactive (for CI/CD)
npx prisma migrate dev --name your_migration_name --create-only
```

### Apply Migrations (Production)
```bash
# Apply pending migrations
npx prisma migrate deploy
```

### Reset Database (Development Only)
```bash
# ⚠️ WARNING: This will drop all data!
npx prisma migrate reset
```

### Check Migration Status
```bash
# See which migrations have been applied
npx prisma migrate status
```

### Generate Prisma Client
```bash
# Regenerate client after schema changes
npx prisma generate
```

## Migration File Structure

Each migration is stored in its own directory:

```
prisma/migrations/
├── 20251221093150_init_mysql/
│   └── migration.sql
├── 20251221094922_add_brand_model/
│   └── migration.sql
└── migration_lock.toml
```

**Naming Convention:**
- Format: `YYYYMMDDHHMMSS_descriptive_name`
- Example: `20251221094922_add_brand_model`
- The timestamp ensures migrations run in order

## Common Migration Scenarios

### 1. Adding a New Field

**Schema change:**
```prisma
model User {
  // ... existing fields
  phoneNumber String?
}
```

**Generated migration:**
```sql
ALTER TABLE `User` ADD COLUMN `phoneNumber` VARCHAR(191) NULL;
```

### 2. Creating a New Model

**Schema change:**
```prisma
model Category {
  id   String @id @default(uuid())
  name String
}
```

**Generated migration:**
```sql
CREATE TABLE `Category` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Adding a Relation

**Schema change:**
```prisma
model User {
  // ... existing fields
  category   Category? @relation(fields: [categoryId], references: [id])
  categoryId String?
}

model Category {
  // ... existing fields
  users User[]
}
```

**Generated migration:**
```sql
ALTER TABLE `User` ADD COLUMN `categoryId` VARCHAR(191) NULL;
CREATE INDEX `User_categoryId_idx` ON `User`(`categoryId`);
ALTER TABLE `User` ADD CONSTRAINT `User_categoryId_fkey` 
  FOREIGN KEY (`categoryId`) REFERENCES `Category`(`id`) 
  ON DELETE SET NULL ON UPDATE CASCADE;
```

### 4. Adding an Index

**Schema change:**
```prisma
model User {
  // ... existing fields
  email String @unique
  
  @@index([email])
  @@index([createdAt])
}
```

**Generated migration:**
```sql
CREATE UNIQUE INDEX `User_email_key` ON `User`(`email`);
CREATE INDEX `User_email_idx` ON `User`(`email`);
CREATE INDEX `User_createdAt_idx` ON `User`(`createdAt`);
```

## Best Practices

### 1. **Descriptive Migration Names**
```bash
# ✅ Good
npx prisma migrate dev --name add_user_phone_number
npx prisma migrate dev --name create_category_model

# ❌ Bad
npx prisma migrate dev --name update
npx prisma migrate dev --name changes
```

### 2. **One Logical Change Per Migration**
- Keep migrations focused on a single feature or change
- Makes it easier to review and rollback if needed

### 3. **Test Migrations Locally First**
- Always test migrations in development before applying to production
- Use `prisma migrate reset` if you need to start over (development only)

### 4. **Review Generated SQL**
- Check the generated `migration.sql` file
- Ensure it matches your expectations
- For complex changes, you may need to edit the SQL manually

### 5. **Backup Before Production Migrations**
- Always backup your production database before running migrations
- Test migrations on a staging environment first

## Troubleshooting

### Migration Conflicts

If you have conflicts with existing migrations:

```bash
# Check migration status
npx prisma migrate status

# If needed, mark migrations as applied (use with caution)
npx prisma migrate resolve --applied migration_name
```

### Database Out of Sync

If your database doesn't match your schema:

```bash
# Pull current database state
npx prisma db pull

# Compare with schema
npx prisma migrate diff
```

### Reset Everything (Development Only)

```bash
# ⚠️ WARNING: This deletes all data!
npx prisma migrate reset

# Then re-seed if needed
npm run db:seed
```

## Example: Complete Migration Workflow

Let's say you want to add a `bio` field to the `User` model:

1. **Edit `prisma/schema.prisma`:**
   ```prisma
   model User {
     // ... existing fields
     bio String? @db.Text
   }
   ```

2. **Create migration:**
   ```bash
   npm run db:migrate
   # When prompted, enter: add_user_bio
   ```

3. **Review the generated file:**
   ```
   prisma/migrations/20251221120000_add_user_bio/migration.sql
   ```

4. **Verify in Prisma Studio:**
   ```bash
   npm run db:studio
   ```

5. **Update your code to use the new field:**
   ```typescript
   const user = await prisma.user.update({
     where: { id: userId },
     data: { bio: "New bio text" }
   });
   ```

## Important Notes

1. **MySQL-Specific Considerations:**
   - Arrays are stored as JSON (e.g., `allowedFileTypes Json?`)
   - UUIDs are stored as VARCHAR(36)
   - Use `@db.Text` for large text fields

2. **Migration Lock:**
   - The `migration_lock.toml` file locks the database provider
   - Don't manually edit this file
   - Current provider: `mysql`

3. **Prisma Client:**
   - Always regenerate after schema changes: `npx prisma generate`
   - The `migrate dev` command does this automatically

4. **Production Deployments:**
   - Use `prisma migrate deploy` in production (not `migrate dev`)
   - This applies migrations without prompting

## Resources

- [Prisma Migration Docs](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma MySQL Guide](https://www.prisma.io/docs/concepts/database-connectors/mysql)
- [Prisma Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

