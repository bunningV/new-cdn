# MySQL Migration Guide

This document outlines the changes made to migrate Platinum Drive from PostgreSQL to MySQL.

## ✅ Changes Made

### 1. Prisma Schema (`prisma/schema.prisma`)

#### Database Provider
```prisma
// Before (PostgreSQL)
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// After (MySQL)
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

#### Array Type Conversion
```prisma
// Before (PostgreSQL - native array support)
model StorageQuota {
  allowedFileTypes  String[]
}

// After (MySQL - JSON storage)
model StorageQuota {
  allowedFileTypes  Json?    // Changed from String[] to Json? for MySQL compatibility
}
```

### 2. Environment Variables

Update your `.env` file:

```env
# Before (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/platinum_drive"

# After (MySQL)
DATABASE_URL="mysql://user:password@localhost:3306/platinum_drive"
```

### 3. What Works Without Changes

✅ **UUID fields** - Prisma handles UUIDs as strings in MySQL  
✅ **BigInt fields** - MySQL supports BIGINT natively  
✅ **JSON fields** - MySQL 5.7+ supports JSON type  
✅ **Text fields** - MySQL supports TEXT type  
✅ **Relations & Indexes** - All compatible  
✅ **All other data types** - Fully supported

## 🚀 Migration Steps

### Option 1: Fresh Start (Recommended for New Installations)

If you're starting fresh or can recreate your database:

```bash
# 1. Update your .env file with MySQL connection string
DATABASE_URL="mysql://user:password@localhost:3306/platinum_drive"

# 2. Create a new database in MySQL
mysql -u root -p
CREATE DATABASE platinum_drive;
EXIT;

# 3. Generate and run migrations
npx prisma migrate dev --name init_mysql

# 4. Seed the database
npx prisma db seed

# 5. Regenerate Prisma Client
npx prisma generate
```

### Option 2: Migrate Existing Data

If you have existing PostgreSQL data:

1. **Export data from PostgreSQL:**
   ```bash
   pg_dump -U postgres -d platinum_drive --data-only > data.sql
   ```

2. **Convert the SQL file** (manual conversion needed for:
   - `SERIAL` → `AUTO_INCREMENT`
   - `JSONB` → `JSON`
   - `TEXT[]` → `JSON`
   - Constraint names (PostgreSQL uses named constraints, MySQL uses inline)

3. **Create fresh MySQL database:**
   ```bash
   mysql -u root -p
   CREATE DATABASE platinum_drive;
   EXIT;
   ```

4. **Run Prisma migrations:**
   ```bash
   npx prisma migrate dev --name init_mysql
   ```

5. **Import converted data** (after manual conversion)

## 📝 Code Changes Required

### Accessing `allowedFileTypes`

If you access `allowedFileTypes` from `StorageQuota` model:

```typescript
// Before (PostgreSQL - direct array access)
const fileTypes: string[] = storageQuota.allowedFileTypes

// After (MySQL - JSON type casting)
const fileTypes: string[] = (storageQuota.allowedFileTypes as string[]) || []
```

**Note:** Currently, `allowedFileTypes` is stored in `SystemSettings` as JSON, so no code changes are needed in the current implementation.

## 🔍 Verification

After migration, verify everything works:

```bash
# 1. Check Prisma connection
npx prisma db pull

# 2. Open Prisma Studio to view data
npx prisma studio

# 3. Test the application
npm run dev
```

## ⚠️ Important Notes

1. **Data Migration**: Prisma migrations only change schema, not data. You'll need to manually migrate existing data if you have any.

2. **UUIDs**: Work fine - Prisma handles them as strings in MySQL (VARCHAR(36))

3. **BigInt**: Fully supported in MySQL as BIGINT

4. **JSON Fields**: MySQL 5.7+ supports JSON natively with validation

5. **Performance**: MySQL performs well for this use case, though PostgreSQL has some advanced features (like full-text search) that MySQL handles differently.

## 🐛 Troubleshooting

### Connection Issues

```bash
# Test MySQL connection
mysql -u user -p -h localhost -P 3306 platinum_drive
```

### Migration Errors

If you encounter migration errors:

```bash
# Reset migrations (WARNING: This will drop all data)
npx prisma migrate reset

# Or create a fresh migration
npx prisma migrate dev --name fresh_start
```

### Prisma Client Issues

```bash
# Regenerate Prisma Client
npx prisma generate

# Clear Next.js cache
rm -rf .next
```

## 📚 Resources

- [Prisma MySQL Documentation](https://www.prisma.io/docs/concepts/database-connectors/mysql)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Prisma Migration Guide](https://www.prisma.io/docs/guides/migrate-to-prisma)

