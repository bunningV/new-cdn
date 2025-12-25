# FTP Integration Guide for Platinum Drive

This document outlines various approaches to integrate FTP (File Transfer Protocol) functionality into the Platinum Drive project.

## Table of Contents

1. [Overview](#overview)
2. [Integration Approaches](#integration-approaches)
3. [Approach 1: FTP Server with Local Storage](#approach-1-ftp-server-with-local-storage)
4. [Approach 2: FTP as Storage Backend](#approach-2-ftp-as-storage-backend)
5. [Approach 3: FTP Sync Service](#approach-3-ftp-sync-service)
6. [Approach 4: FTP Client Integration](#approach-4-ftp-client-integration)
7. [Implementation Recommendations](#implementation-recommendations)
8. [Security Considerations](#security-considerations)
9. [Code Examples](#code-examples)

---

## Overview

**Current Storage System:**
- Files stored in: `public/uploads/files/{userId}/{filename}`
- Database tracks file metadata (Prisma/MySQL)
- Brand-based access control
- User authentication via NextAuth

**FTP Integration Benefits:**
- Traditional file transfer protocol support
- Bulk file operations
- Integration with existing FTP clients
- Automated file transfers
- Backup and sync capabilities

---

## Integration Approaches

### Comparison Matrix

| Approach | Complexity | Use Case | Pros | Cons |
|----------|-----------|----------|------|------|
| **1. FTP Server (Local)** | Medium | Direct FTP access to files | Simple, real-time access | Requires FTP server setup |
| **2. FTP as Backend** | High | Store files on remote FTP | Centralized storage | Slower, dependency on FTP server |
| **3. FTP Sync Service** | High | Sync between systems | Flexible, non-intrusive | Complex, potential sync issues |
| **4. FTP Client** | Low | Upload via FTP to app | Easy to implement | One-way, limited functionality |

---

## Approach 1: FTP Server with Local Storage

**Concept:** Run an FTP server that accesses the same local file storage as the web application.

### Architecture

```
┌─────────────┐
│  Web App    │───┐
│  (Next.js) │   │
└─────────────┘   │
                  ├──> Local File Storage
┌─────────────┐   │    (public/uploads/)
│  FTP Server │───┘
│  (Node.js)  │
└─────────────┘
```

### Implementation Steps

#### 1. Install Dependencies

```bash
npm install basic-ftp ftpd
# or
npm install @ftpd/ftpd
```

#### 2. Create FTP Server Service

**File:** `src/lib/services/ftp-server.ts`

```typescript
import { Server } from '@ftpd/ftpd'
import { createServer } from 'net'
import prisma from '@/lib/db/prisma'
import { join } from 'path'
import { existsSync, statSync } from 'fs'

interface FTPUser {
  username: string
  password: string
  userId: string
  rootPath: string
}

class PlatinumFTPServer {
  private server: Server
  private port: number

  constructor(port: number = 21) {
    this.port = port
    this.server = new Server({
      getInitialCwd: () => '/',
      getRoot: () => process.cwd(),
    })
  }

  // Authenticate FTP user against database
  async authenticate(username: string, password: string): Promise<FTPUser | null> {
    try {
      // Find user by email (username)
      const user = await prisma.user.findUnique({
        where: { email: username },
        include: { brand: true },
      })

      if (!user || !user.password) {
        return null
      }

      // Verify password (using bcrypt)
      const bcrypt = await import('bcryptjs')
      const isValid = await bcrypt.compare(password, user.password)

      if (!isValid) {
        return null
      }

      // Return user's root directory
      const rootPath = join(process.cwd(), 'public', 'uploads', 'files', user.id)

      return {
        username: user.email,
        password: user.password,
        userId: user.id,
        rootPath,
      }
    } catch (error) {
      console.error('FTP authentication error:', error)
      return null
    }
  }

  // Start FTP server
  async start() {
    this.server.on('client:connected', (connection) => {
      console.log(`FTP client connected: ${connection.remoteAddress}`)

      connection.on('command:user', async (username: string) => {
        connection.username = username
        connection.send(331, 'Password required')
      })

      connection.on('command:pass', async (password: string) => {
        const ftpUser = await this.authenticate(connection.username, password)

        if (!ftpUser) {
          connection.send(530, 'Authentication failed')
          connection.close()
          return
        }

        connection.user = ftpUser
        connection.rootPath = ftpUser.rootPath
        connection.send(230, 'User logged in')
      })

      // Handle file operations
      connection.on('command:retr', async (path: string) => {
        // Check brand-based access
        const canAccess = await this.checkFileAccess(connection.user.userId, path)
        if (!canAccess) {
          connection.send(550, 'File not found or access denied')
          return
        }

        // Stream file
        const filePath = join(connection.rootPath, path)
        if (existsSync(filePath)) {
          connection.send(150, 'Opening data connection')
          // Stream file...
          connection.send(226, 'Transfer complete')
        } else {
          connection.send(550, 'File not found')
        }
      })

      connection.on('command:stor', async (path: string) => {
        // Check write permissions
        const canWrite = await this.checkWriteAccess(connection.user.userId, path)
        if (!canWrite) {
          connection.send(550, 'Permission denied')
          return
        }

        // Handle file upload
        connection.send(150, 'Opening data connection')
        // Receive and save file...
        // Update database...
        connection.send(226, 'Transfer complete')
      })
    })

    this.server.listen(this.port, () => {
      console.log(`FTP server listening on port ${this.port}`)
    })
  }

  // Check if user can access file (brand-based)
  async checkFileAccess(userId: string, filePath: string): Promise<boolean> {
    // Extract file ID or path from FTP path
    // Query database for file
    // Use brand-based access check
    const { canUserAccessFile } = await import('@/lib/utils/brand-access')
    
    // Parse file ID from path or find by storageKey
    const file = await prisma.file.findFirst({
      where: {
        storageKey: { contains: filePath },
      },
    })

    if (!file) return false

    return canUserAccessFile(userId, file.id)
  }

  // Check write permissions
  async checkWriteAccess(userId: string, path: string): Promise<boolean> {
    // Users can write to their own directory
    // Check storage quota
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        usedStorageBytes: true,
        storageQuotaBytes: true,
      },
    })

    if (!user) return false

    // Check quota
    const usagePercent = Number(user.usedStorageBytes) / Number(user.storageQuotaBytes) * 100
    return usagePercent < 100
  }
}

export const ftpServer = new PlatinumFTPServer(2121) // Use non-standard port (21 requires root)
```

#### 3. Start FTP Server

**File:** `src/app/api/ftp/start/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { ftpServer } from '@/lib/services/ftp-server'

export async function POST(request: NextRequest) {
  try {
    await ftpServer.start()
    return NextResponse.json({ 
      success: true, 
      message: 'FTP server started',
      port: 2121 
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
```

#### 4. Environment Configuration

**File:** `.env`

```env
FTP_ENABLED=true
FTP_PORT=2121
FTP_PASSIVE_PORTS=30000-30010
FTP_MAX_CONNECTIONS=10
```

### Pros
- ✅ Direct access to same files as web app
- ✅ Real-time file operations
- ✅ No file duplication
- ✅ Brand-based access control maintained

### Cons
- ❌ Requires FTP server process
- ❌ Port 21 requires root (use 2121)
- ❌ Additional security considerations
- ❌ Need to handle concurrent access

---

## Approach 2: FTP as Storage Backend

**Concept:** Store files on a remote FTP server instead of local storage.

### Architecture

```
┌─────────────┐
│  Web App    │
│  (Next.js)  │
└──────┬──────┘
       │
       ├──> FTP Client Library
       │
       ▼
┌─────────────┐
│ Remote FTP  │
│   Server    │
└─────────────┘
```

### Implementation

#### 1. Install FTP Client

```bash
npm install basic-ftp
```

#### 2. Create FTP Storage Service

**File:** `src/lib/services/ftp-storage.ts`

```typescript
import { Client } from 'basic-ftp'
import { Readable } from 'stream'

interface FTPConfig {
  host: string
  port: number
  user: string
  password: string
  secure: boolean
}

class FTPStorageService {
  private config: FTPConfig

  constructor() {
    this.config = {
      host: process.env.FTP_HOST || 'localhost',
      port: parseInt(process.env.FTP_PORT || '21'),
      user: process.env.FTP_USER || '',
      password: process.env.FTP_PASSWORD || '',
      secure: process.env.FTP_SECURE === 'true',
    }
  }

  // Upload file to FTP server
  async uploadFile(
    localPath: string,
    remotePath: string
  ): Promise<string> {
    const client = new Client()
    
    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure,
      })

      // Create directory structure if needed
      const dirs = remotePath.split('/').slice(0, -1)
      for (const dir of dirs) {
        try {
          await client.ensureDir(dir)
        } catch (error) {
          // Directory might already exist
        }
      }

      // Upload file
      await client.uploadFrom(localPath, remotePath)
      
      return remotePath
    } finally {
      client.close()
    }
  }

  // Download file from FTP server
  async downloadFile(
    remotePath: string,
    localPath: string
  ): Promise<void> {
    const client = new Client()
    
    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure,
      })

      await client.downloadTo(localPath, remotePath)
    } finally {
      client.close()
    }
  }

  // Get file stream for download
  async getFileStream(remotePath: string): Promise<Readable> {
    const client = new Client()
    
    await client.access({
      host: this.config.host,
      port: this.config.port,
      user: this.config.user,
      password: this.config.password,
      secure: this.config.secure,
    })

    return client.downloadToDir(remotePath)
  }

  // Delete file from FTP server
  async deleteFile(remotePath: string): Promise<void> {
    const client = new Client()
    
    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure,
      })

      await client.remove(remotePath)
    } finally {
      client.close()
    }
  }

  // List files in directory
  async listFiles(remotePath: string): Promise<any[]> {
    const client = new Client()
    
    try {
      await client.access({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        secure: this.config.secure,
      })

      return await client.list(remotePath)
    } finally {
      client.close()
    }
  }
}

export const ftpStorage = new FTPStorageService()
```

#### 3. Update File Upload Route

**File:** `src/app/api/files/upload/route.ts` (modify existing)

```typescript
import { ftpStorage } from '@/lib/services/ftp-storage'

// In POST handler, after file processing:
if (process.env.STORAGE_BACKEND === 'ftp') {
  // Upload to FTP server
  const remotePath = `/uploads/files/${user.id}/${uniqueFilename}`
  await ftpStorage.uploadFile(filePath, remotePath)
  
  // Update storageKey to FTP path
  storageKey = remotePath
} else {
  // Use local storage (existing code)
  storageKey = relativePath
}
```

### Pros
- ✅ Centralized file storage
- ✅ Scalable (separate storage server)
- ✅ Easy backup (FTP server handles it)
- ✅ Can use existing FTP infrastructure

### Cons
- ❌ Slower than local storage
- ❌ Dependency on FTP server availability
- ❌ Network latency
- ❌ More complex error handling

---

## Approach 3: FTP Sync Service

**Concept:** Background service that syncs files between local storage and FTP server.

### Architecture

```
┌─────────────┐
│  Web App    │──> Local Storage
│  (Next.js)  │
└─────────────┘
       │
       │ (Background Sync)
       ▼
┌─────────────┐
│ Sync Service│──> FTP Server
└─────────────┘
```

### Implementation

#### 1. Create Sync Service

**File:** `src/lib/services/ftp-sync.ts`

```typescript
import { ftpStorage } from './ftp-storage'
import prisma from '@/lib/db/prisma'
import { readdir, stat } from 'fs/promises'
import { join } from 'path'

class FTPSyncService {
  private syncInterval: NodeJS.Timeout | null = null
  private isSyncing = false

  // Sync single file
  async syncFile(fileId: string): Promise<void> {
    const file = await prisma.file.findUnique({
      where: { id: fileId },
    })

    if (!file) return

    const localPath = join(process.cwd(), 'public', file.storageKey)
    const remotePath = file.storageKey

    try {
      await ftpStorage.uploadFile(localPath, remotePath)
      
      // Update sync status
      await prisma.file.update({
        where: { id: fileId },
        data: {
          metadata: {
            ...(file.metadata as any || {}),
            ftpSynced: true,
            ftpSyncedAt: new Date().toISOString(),
          },
        },
      })
    } catch (error) {
      console.error(`Failed to sync file ${fileId}:`, error)
    }
  }

  // Sync all unsynced files
  async syncAll(): Promise<void> {
    if (this.isSyncing) return
    this.isSyncing = true

    try {
      const unsyncedFiles = await prisma.file.findMany({
        where: {
          deletedAt: null,
          metadata: {
            path: ['ftpSynced'],
            equals: false,
          },
        },
        take: 100, // Batch size
      })

      for (const file of unsyncedFiles) {
        await this.syncFile(file.id)
      }
    } finally {
      this.isSyncing = false
    }
  }

  // Start periodic sync
  start(intervalMs: number = 60000): void {
    if (this.syncInterval) return

    this.syncInterval = setInterval(() => {
      this.syncAll().catch(console.error)
    }, intervalMs)

    console.log(`FTP sync service started (interval: ${intervalMs}ms)`)
  }

  // Stop sync
  stop(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval)
      this.syncInterval = null
    }
  }
}

export const ftpSync = new FTPSyncService()
```

#### 2. API Route to Trigger Sync

**File:** `src/app/api/ftp/sync/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import { ftpSync } from '@/lib/services/ftp-sync'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Check if admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        roles: {
          include: { role: true },
        },
      },
    })

    const isAdmin = user?.roles.some(ur => ur.role.name === 'admin')
    if (!isAdmin) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      )
    }

    // Trigger sync
    await ftpSync.syncAll()

    return NextResponse.json({
      success: true,
      message: 'Sync completed',
    })
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}
```

### Pros
- ✅ Non-intrusive (doesn't affect web app)
- ✅ Can run in background
- ✅ Handles failures gracefully
- ✅ Can sync selectively

### Cons
- ❌ Not real-time
- ❌ Potential sync conflicts
- ❌ Requires monitoring
- ❌ More complex to maintain

---

## Approach 4: FTP Client Integration

**Concept:** Allow users to upload files via FTP client, which are then processed by the web app.

### Implementation

#### 1. FTP Upload Handler

**File:** `src/lib/services/ftp-upload-handler.ts`

```typescript
import { watch } from 'fs'
import { join } from 'path'
import prisma from '@/lib/db/prisma'
import { processUploadedFile } from './file-processor'

class FTPUploadHandler {
  private watchDir: string

  constructor() {
    this.watchDir = join(process.cwd(), 'public', 'uploads', 'ftp-incoming')
  }

  // Watch FTP upload directory
  startWatching(): void {
    // Watch for new files
    watch(this.watchDir, { recursive: true }, async (eventType, filename) => {
      if (eventType === 'rename' && filename) {
        const filePath = join(this.watchDir, filename)
        
        // Wait a bit for file to be fully written
        setTimeout(async () => {
          await this.processFTPFile(filePath, filename)
        }, 1000)
      }
    })
  }

  // Process file uploaded via FTP
  async processFTPFile(filePath: string, filename: string): Promise<void> {
    // Extract user ID from path structure
    // e.g., /ftp-incoming/{userId}/{filename}
    const pathParts = filePath.split('/')
    const userIdIndex = pathParts.indexOf('ftp-incoming') + 1
    const userId = pathParts[userIdIndex]

    if (!userId) {
      console.error('Cannot determine user from FTP path')
      return
    }

    // Process file (similar to web upload)
    await processUploadedFile({
      filePath,
      filename,
      userId,
      source: 'ftp',
    })
  }
}

export const ftpUploadHandler = new FTPUploadHandler()
```

### Pros
- ✅ Simple to implement
- ✅ Uses existing file processing
- ✅ No FTP server needed

### Cons
- ❌ One-way (upload only)
- ❌ Requires file system watching
- ❌ Less control over upload process

---

## Implementation Recommendations

### Recommended Approach: **Approach 1 (FTP Server with Local Storage)**

**Why:**
- Maintains current architecture
- Real-time access
- Brand-based access control
- No file duplication

### Implementation Priority

1. **Phase 1: Basic FTP Server**
   - User authentication
   - File upload/download
   - Directory listing

2. **Phase 2: Access Control**
   - Brand-based file access
   - Permission checks
   - Storage quota enforcement

3. **Phase 3: Advanced Features**
   - Passive mode support
   - Resume broken transfers
   - Bandwidth limiting
   - Connection pooling

### Required Packages

```bash
npm install basic-ftp @types/basic-ftp
# or
npm install @ftpd/ftpd
```

### Environment Variables

```env
# FTP Server Configuration
FTP_ENABLED=true
FTP_PORT=2121
FTP_PASSIVE_MODE=true
FTP_PASSIVE_PORTS=30000-30010
FTP_MAX_CONNECTIONS=50
FTP_TIMEOUT=30000

# FTP Storage (if using Approach 2)
FTP_HOST=ftp.example.com
FTP_USER=username
FTP_PASSWORD=password
FTP_SECURE=false
```

---

## Security Considerations

### 1. Authentication
- Use strong passwords
- Consider FTPS (FTP over SSL/TLS)
- Rate limit login attempts
- Log all FTP access

### 2. Access Control
- Enforce brand-based access
- Check file permissions
- Validate file paths (prevent directory traversal)
- Limit file operations per user

### 3. Network Security
- Use firewall rules
- Consider VPN requirement
- Monitor suspicious activity
- Use non-standard port (2121 instead of 21)

### 4. File Security
- Scan uploaded files for viruses
- Validate file types
- Enforce storage quotas
- Monitor storage usage

---

## Code Examples

### Example: Complete FTP Server Setup

**File:** `src/lib/services/ftp-server-complete.ts`

```typescript
import { Server } from '@ftpd/ftpd'
import prisma from '@/lib/db/prisma'
import { canUserAccessFile } from '@/lib/utils/brand-access'
import { join } from 'path'
import { existsSync, createReadStream, createWriteStream } from 'fs'

export class PlatinumFTPServer {
  private server: Server
  private port: number

  constructor(port: number = 2121) {
    this.port = port
    this.server = new Server()
    this.setupHandlers()
  }

  private setupHandlers() {
    this.server.on('client:connected', (connection) => {
      let authenticatedUser: any = null

      // USER command
      connection.on('command:user', (username: string) => {
        connection.username = username
        connection.send(331, 'Password required')
      })

      // PASS command
      connection.on('command:pass', async (password: string) => {
        const user = await this.authenticate(connection.username, password)
        
        if (!user) {
          connection.send(530, 'Authentication failed')
          connection.close()
          return
        }

        authenticatedUser = user
        connection.send(230, 'User logged in')
      })

      // LIST command
      connection.on('command:list', async (path: string) => {
        if (!authenticatedUser) {
          connection.send(530, 'Not logged in')
          return
        }

        const files = await this.listFiles(authenticatedUser.userId, path)
        connection.send(150, 'Opening data connection')
        // Send file list...
        connection.send(226, 'Transfer complete')
      })

      // RETR command (download)
      connection.on('command:retr', async (path: string) => {
        if (!authenticatedUser) {
          connection.send(530, 'Not logged in')
          return
        }

        const canAccess = await this.checkAccess(authenticatedUser.userId, path)
        if (!canAccess) {
          connection.send(550, 'File not found or access denied')
          return
        }

        const filePath = join(process.cwd(), 'public', path)
        if (existsSync(filePath)) {
          connection.send(150, 'Opening data connection')
          const stream = createReadStream(filePath)
          stream.pipe(connection.dataSocket)
          connection.send(226, 'Transfer complete')
        } else {
          connection.send(550, 'File not found')
        }
      })

      // STOR command (upload)
      connection.on('command:stor', async (path: string) => {
        if (!authenticatedUser) {
          connection.send(530, 'Not logged in')
          return
        }

        // Check quota
        const canWrite = await this.checkQuota(authenticatedUser.userId)
        if (!canWrite) {
          connection.send(552, 'Storage quota exceeded')
          return
        }

        connection.send(150, 'Opening data connection')
        const filePath = join(
          process.cwd(),
          'public',
          'uploads',
          'files',
          authenticatedUser.userId,
          path
        )
        
        const writeStream = createWriteStream(filePath)
        connection.dataSocket.pipe(writeStream)
        
        writeStream.on('finish', async () => {
          // Update database
          await this.recordFileUpload(authenticatedUser.userId, path, filePath)
          connection.send(226, 'Transfer complete')
        })
      })
    })
  }

  private async authenticate(username: string, password: string) {
    // Implementation from earlier example
  }

  private async checkAccess(userId: string, filePath: string): Promise<boolean> {
    // Implementation from earlier example
  }

  private async listFiles(userId: string, path: string) {
    // Get files from database with brand-based access
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { brandId: true },
    })

    const { buildBrandAccessWhere } = await import('@/lib/utils/brand-access')
    const where = buildBrandAccessWhere(userId, user?.brandId || null)

    return prisma.file.findMany({
      where: {
        ...where,
        deletedAt: null,
      },
    })
  }

  async start() {
    this.server.listen(this.port, () => {
      console.log(`FTP server listening on port ${this.port}`)
    })
  }
}
```

---

## Testing FTP Integration

### Test with FTP Client

```bash
# Using command line FTP client
ftp localhost 2121
# Enter username (email) and password

# Commands:
ls          # List files
get file.txt    # Download file
put file.txt    # Upload file
quit        # Disconnect
```

### Test with FileZilla

1. Open FileZilla
2. Connect to: `localhost:2121`
3. Username: User email
4. Password: User password
5. Test upload/download

---

## Summary

**Best Approach:** FTP Server with Local Storage (Approach 1)

**Key Benefits:**
- ✅ Maintains current architecture
- ✅ Real-time file access
- ✅ Brand-based access control
- ✅ No file duplication

**Next Steps:**
1. Install FTP server library
2. Implement authentication
3. Add file operation handlers
4. Test with FTP clients
5. Deploy and monitor

**Estimated Implementation Time:**
- Basic FTP server: 2-3 days
- Access control integration: 1-2 days
- Testing and refinement: 1-2 days
- **Total: 4-7 days**

