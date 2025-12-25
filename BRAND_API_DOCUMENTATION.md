# Brand Management API Documentation

## 📍 API Endpoints

### Base URL
All brand management endpoints are under `/api/admin/brands` and require **admin authentication**.

---

## 🔐 Authentication

All endpoints require:
- Valid session (user must be logged in)
- Admin role (`role.name === "admin"`)

---

## 📋 Endpoints

### 1. **Get All Brands**

**GET** `/api/admin/brands`

**Query Parameters:**
- `search` (optional) - Search by name or slug
- `page` (optional) - Page number (default: 1)
- `limit` (optional) - Items per page (default: 50)

**Example Request:**
```bash
GET /api/admin/brands?search=acme&page=1&limit=20
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "brands": [
      {
        "id": "uuid",
        "name": "Acme Corp",
        "slug": "acme-corp",
        "description": "Acme Corporation",
        "logo": "https://example.com/logo.png",
        "isActive": true,
        "createdAt": "2024-01-01T00:00:00.000Z",
        "updatedAt": "2024-01-01T00:00:00.000Z",
        "_count": {
          "users": 10,
          "files": 150
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

---

### 2. **Create Brand**

**POST** `/api/admin/brands`

**Request Body:**
```json
{
  "name": "Acme Corp",
  "slug": "acme-corp",
  "description": "Acme Corporation",  // optional
  "logo": "https://example.com/logo.png",  // optional
  "isActive": true  // optional, default: true
}
```

**Required Fields:**
- `name` - Brand name
- `slug` - URL-friendly identifier (lowercase, alphanumeric, hyphens, underscores only)

**Example Request:**
```bash
curl -X POST /api/admin/brands \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corp",
    "slug": "acme-corp",
    "description": "Acme Corporation"
  }'
```

**Example Response:**
```json
{
  "success": true,
  "message": "Brand created successfully",
  "data": {
    "brand": {
      "id": "uuid",
      "name": "Acme Corp",
      "slug": "acme-corp",
      "description": "Acme Corporation",
      "logo": null,
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400` - Missing required fields or invalid slug format
- `400` - Slug already exists
- `403` - Not an admin

---

### 3. **Get Single Brand**

**GET** `/api/admin/brands/[id]`

**Example Request:**
```bash
GET /api/admin/brands/123e4567-e89b-12d3-a456-426614174000
```

**Example Response:**
```json
{
  "success": true,
  "data": {
    "brand": {
      "id": "uuid",
      "name": "Acme Corp",
      "slug": "acme-corp",
      "description": "Acme Corporation",
      "logo": "https://example.com/logo.png",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z",
      "_count": {
        "users": 10,
        "files": 150,
        "folders": 25
      },
      "users": [
        {
          "id": "user-uuid",
          "name": "John Doe",
          "email": "john@acme.com",
          "createdAt": "2024-01-01T00:00:00.000Z"
        }
      ]
    }
  }
}
```

---

### 4. **Update Brand**

**PUT** `/api/admin/brands/[id]`

**Request Body:**
```json
{
  "name": "Acme Corporation",  // optional
  "slug": "acme-corporation",  // optional
  "description": "Updated description",  // optional
  "logo": "https://example.com/new-logo.png",  // optional
  "isActive": false  // optional
}
```

**Example Request:**
```bash
curl -X PUT /api/admin/brands/123e4567-e89b-12d3-a456-426614174000 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corporation",
    "isActive": false
  }'
```

**Example Response:**
```json
{
  "success": true,
  "message": "Brand updated successfully",
  "data": {
    "brand": {
      "id": "uuid",
      "name": "Acme Corporation",
      "slug": "acme-corp",
      "description": "Updated description",
      "isActive": false,
      "updatedAt": "2024-01-02T00:00:00.000Z"
    }
  }
}
```

**Error Responses:**
- `400` - Invalid slug format or slug already exists
- `404` - Brand not found
- `403` - Not an admin

---

### 5. **Delete Brand**

**DELETE** `/api/admin/brands/[id]`

**Example Request:**
```bash
DELETE /api/admin/brands/123e4567-e89b-12d3-a456-426614174000
```

**Example Response:**
```json
{
  "success": true,
  "message": "Brand deleted successfully"
}
```

**Error Responses:**
- `400` - Brand has users or files (cannot delete)
- `404` - Brand not found
- `403` - Not an admin

**Note:** Brands with users or files cannot be deleted. Set `isActive: false` instead, or remove all users/files first.

---

## 🔗 Related Endpoints

### Assign User to Brand

Use the user management endpoint to assign users to brands:

**PUT** `/api/admin/users/[id]`

```json
{
  "brandId": "brand-uuid"
}
```

---

## 📝 Usage Examples

### Create a Brand via JavaScript

```typescript
const response = await fetch('/api/admin/brands', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'My Company',
    slug: 'my-company',
    description: 'My awesome company',
  }),
})

const data = await response.json()
console.log(data.data.brand)
```

### List All Brands

```typescript
const response = await fetch('/api/admin/brands')
const data = await response.json()
console.log(data.data.brands)
```

### Update Brand

```typescript
const response = await fetch(`/api/admin/brands/${brandId}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Updated Name',
    isActive: true,
  }),
})
```

### Delete Brand

```typescript
const response = await fetch(`/api/admin/brands/${brandId}`, {
  method: 'DELETE',
})
```

---

## ✅ Summary

**URLs:**
- **List/Create Brands:** `GET/POST /api/admin/brands`
- **Get/Update/Delete Brand:** `GET/PUT/DELETE /api/admin/brands/[id]`

**Access:** Admin only (requires admin role)

**Authentication:** Required (via session)

