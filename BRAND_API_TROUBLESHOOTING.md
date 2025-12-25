# Brand API Troubleshooting

## Issue: `{"error":"Error getting brands"}`

### Possible Causes & Solutions

#### 1. **Next.js Dev Server Needs Restart**

After adding the Brand model and regenerating Prisma Client, you need to restart the dev server:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

**Why:** Next.js caches the Prisma Client, and the new Brand model won't be available until restart.

---

#### 2. **MySQL Case-Insensitive Search**

MySQL doesn't support `mode: "insensitive"` in Prisma queries. This has been fixed in the code, but if you're still seeing errors, check:

**Fixed in:** `src/app/api/admin/brands/route.ts` line 38-42

```typescript
// ❌ Before (PostgreSQL syntax):
where.OR = [
  { name: { contains: search, mode: "insensitive" } },
]

// ✅ After (MySQL compatible):
where.OR = [
  { name: { contains: search } },
]
```

---

#### 3. **Authentication Required**

Make sure you're logged in as an **admin user**:

1. Go to `http://localhost:3000/sign-in`
2. Log in with an admin account
3. Then access `http://localhost:3000/api/admin/brands`

**Check if you're admin:**
```sql
SELECT u.email, r.name as role
FROM User u
JOIN UserRole ur ON u.id = ur.userId
JOIN Role r ON ur.roleId = r.id
WHERE r.name = 'admin';
```

---

#### 4. **Check Server Console**

The error details are now logged to the server console. Check your terminal where `npm run dev` is running for:

```
Get brands error: [actual error message]
Error details: { message: ..., code: ..., meta: ... }
```

---

#### 5. **Verify Brand Table Exists**

```bash
mysql -h 127.0.0.1 -P 33063 -u root -pyour_root_password platinum_drive -e "DESCRIBE Brand;"
```

Should show:
- id (varchar)
- name (varchar)
- slug (varchar, unique)
- description (varchar, nullable)
- logo (varchar, nullable)
- isActive (tinyint)
- createdAt (datetime)
- updatedAt (datetime)

---

#### 6. **Test with Empty Result**

Even with 0 brands, the API should return:

```json
{
  "success": true,
  "data": {
    "brands": [],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 0,
      "totalPages": 0
    }
  }
}
```

If you get an error with 0 brands, there's a query issue.

---

## Quick Fix Steps

1. **Restart Dev Server:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

2. **Verify Prisma Client:**
   ```bash
   npx prisma generate
   ```

3. **Check Database:**
   ```bash
   mysql -h 127.0.0.1 -P 33063 -u root -pyour_root_password platinum_drive -e "SELECT * FROM Brand;"
   ```

4. **Test Endpoint:**
   - Make sure you're logged in as admin
   - Access: `http://localhost:3000/api/admin/brands`
   - Check browser console and server logs for errors

---

## Expected Response Format

**Success:**
```json
{
  "success": true,
  "data": {
    "brands": [...],
    "pagination": {...}
  }
}
```

**Error:**
```json
{
  "error": "Error message",
  "details": "..."
}
```

---

## Still Having Issues?

1. Check the **server console** for detailed error messages
2. Verify you're logged in as **admin**
3. Ensure the **dev server was restarted** after Prisma changes
4. Check if **Brand table exists** in database
5. Verify **Prisma Client was regenerated** (`npx prisma generate`)

