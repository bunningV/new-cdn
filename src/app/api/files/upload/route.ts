import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth/auth'
import prisma from '@/lib/db/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import {
  isValidFileType,
  isValidFileSize,
  generateUniqueFilename,
  sanitizeFilename,
  FILE_SIZE_LIMITS,
} from '@/lib/utils/file'
// DISABLED: Storage warnings - using CDN
// import { checkStorageWarning, notifyStorageWarning, notifyStorageFull } from '@/lib/services/notification'
import { compressImage, isProcessableImage } from '@/lib/utils/image'
import { createFTPStorage } from '@/lib/services/ftp-storage'
// import { createFTPStorage } from '@/lib/services/ftp-storage'

// Configure route segment for large file uploads
export const runtime = 'nodejs'
export const maxDuration = 60 // 60 seconds timeout
export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Get user with settings and brand
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        brandId: true,
        brand: {
          select: {
            id: true,
            slug: true,
          },
        },
        settings: {
          select: {
            defaultUploadFolder: true,
            autoGenerateThumbnails: true,
            compressImages: true,
            deduplicateFiles: true,
          },
        },
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Parse form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    const folderId = formData.get('folderId') as string | null
    const requestBrandId = formData.get('brandId') as string | null
    
    // Debug logging
    console.log('Upload request:', {
      folderId,
      requestBrandId,
      fileName: file?.name
    })

    if (!file) {
      return NextResponse.json(
        { error: 'No file selected' },
        { status: 400 }
      )
    }

    // Validate file type against policy
    const fileTypePolicy = await prisma.fileTypePolicy.findUnique({
      where: { mimeType: file.type }
    })

    // Check if file type has a policy
    if (fileTypePolicy) {
      if (!fileTypePolicy.isAllowed) {
        return NextResponse.json(
          { error: `File type ${file.type} is not allowed` },
          { status: 400 }
        )
      }

      // Check file size against type-specific limit if exists
      if (fileTypePolicy.maxFileSize) {
        // Convert BigInt to number safely
        const maxSizeBytes = Number(fileTypePolicy.maxFileSize)
        
        // Validate that maxFileSize is reasonable (at least 1KB)
        if (maxSizeBytes < 1024) {
          console.warn(`FileTypePolicy for ${file.type} has invalid maxFileSize: ${maxSizeBytes} bytes. Using global limit instead.`)
        } else if (file.size > maxSizeBytes) {
          const maxSizeMB = (maxSizeBytes / (1024 * 1024)).toFixed(2)
          return NextResponse.json(
            { error: `File size must be less than ${maxSizeMB}MB for this type` },
            { status: 400 }
          )
        }
      }
    } else {
      // Fallback to legacy validation if no policy exists
      if (!isValidFileType(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type}` },
          { status: 400 }
        )
      }
    }

    // Get max file size from system settings (global limit)
    const maxFileSizeSetting = await prisma.systemSettings.findUnique({
      where: { key: 'upload.maxFileSize' }
    })
    const maxFileSize = maxFileSizeSetting?.value 
      ? (typeof maxFileSizeSetting.value === 'number' ? maxFileSizeSetting.value : parseInt(String(maxFileSizeSetting.value))) * 1024 * 1024
      : FILE_SIZE_LIMITS.MAX_FILE_SIZE

    // Validate file size against global system settings
    if (!isValidFileSize(file.size, maxFileSize)) {
      return NextResponse.json(
        { error: `File size must be less than ${maxFileSize / 1024 / 1024}MB` },
        { status: 400 }
      )
    }

    /* DISABLED: Storage quota check - using CDN
    // Check storage quota
    const newUsedStorage = Number(user.usedStorageBytes) + file.size
    if (newUsedStorage > Number(user.storageQuotaBytes)) {
      return NextResponse.json(
        { error: 'Storage quota exceeded' },
        { status: 400 }
      )
    }
    */

    // Check for duplicate files if deduplication is enabled
    if (user.settings?.deduplicateFiles) {
      const existingFile = await prisma.file.findFirst({
        where: {
          ownerId: user.id,
          name: file.name,
          size: file.size,
          deletedAt: null,
        },
        select: { id: true, name: true },
      })

      if (existingFile) {
        return NextResponse.json(
          { error: `File "${file.name}" already exists` },
          { status: 409 }
        )
      }
    }

    // Use default folder from settings if no folder is specified
    let targetFolderId = folderId
    if (!targetFolderId && user.settings?.defaultUploadFolder && user.settings.defaultUploadFolder !== '/') {
      // Try to find or create the default folder
      const defaultFolder = await prisma.folder.findFirst({
        where: {
          ownerId: user.id,
          path: user.settings.defaultUploadFolder,
        },
        select: { id: true },
      })
      if (defaultFolder) {
        targetFolderId = defaultFolder.id
      }
    }

    // Verify folder access (brand-based) and get full folder path if folderId is provided
    let folderPath: string[] = []
    let fileBrandId: string | null = null
    let fileBrandSlug: string | null = null
    
    if (targetFolderId) {
      // Use brand-based access check (consistent with folder operations)
      const { canUserAccessFolder } = await import('@/lib/utils/brand-access')
      const canAccess = await canUserAccessFolder(user.id, targetFolderId)
      
      if (!canAccess) {
        return NextResponse.json(
          { error: 'Folder not found or not authorized' },
          { status: 403 }
        )
      }

      // Get folder with brand info
      const folder = await prisma.folder.findUnique({
        where: { id: targetFolderId },
        include: {
          brand: {
            select: {
              id: true,
              slug: true,
            },
          },
        },
      })

      if (folder) {
        // When uploading to a folder, always use the folder's brand
        // (No brand selector shown, so requestBrandId should not be provided)
        fileBrandId = folder.brandId
        fileBrandSlug = folder.brand?.slug || null
        
        // If folder has no brand, fall back to user's accessible brands
        if (!fileBrandId) {
          const { getUserAccessibleBrandIds } = await import('@/lib/utils/brand-access')
          const accessibleBrandIds = await getUserAccessibleBrandIds(user.id)
          
          if (accessibleBrandIds.length > 0) {
            // Use the first accessible brand
            fileBrandId = accessibleBrandIds[0]
            const brand = await prisma.brand.findUnique({
              where: { id: fileBrandId },
              select: { slug: true },
            })
            fileBrandSlug = brand?.slug || null
          }
        }
        
        console.log('Folder upload - using folder brand:', {
          folderBrandId: folder.brandId,
          folderBrandSlug: folder.brand?.slug,
          fileBrandId,
          fileBrandSlug
        })
      }

      // Get full folder path from root to target folder
      const { getFolderPath } = await import('@/lib/utils/folder')
      const { path, hasCycle } = await getFolderPath(targetFolderId)
      folderPath = path

      if (hasCycle) {
        console.warn(`Cycle detected in folder path for folder ${targetFolderId}`)
      }
    } else {
      // No folder specified - use selected brand or fall back to user's first accessible brand
      if (requestBrandId) {
        // User explicitly selected a brand - use it
        fileBrandId = requestBrandId
        const brand = await prisma.brand.findUnique({
          where: { id: fileBrandId },
          select: { slug: true },
        })
        fileBrandSlug = brand?.slug || null
      } else {
        // No brand selected - determine brand from user's accessible brands
        const { getUserAccessibleBrandIds } = await import('@/lib/utils/brand-access')
        const accessibleBrandIds = await getUserAccessibleBrandIds(user.id)
        
        if (accessibleBrandIds.length > 0) {
          // Use the first accessible brand
          fileBrandId = accessibleBrandIds[0]
          const brand = await prisma.brand.findUnique({
            where: { id: fileBrandId },
            select: { slug: true },
          })
          fileBrandSlug = brand?.slug || null
        }
      }
    }

    // Prepare file data
    const bytes = await file.arrayBuffer()
    let buffer: Buffer = Buffer.from(bytes)
    let finalFileSize = file.size

    // Image compression if enabled
    if (user.settings?.compressImages && isProcessableImage(file.type)) {
      try {
        const compressedBuffer = await compressImage(buffer, file.type)
        // Only use compressed version if it's actually smaller
        if (compressedBuffer.length < buffer.length) {
          buffer = Buffer.from(compressedBuffer)
          finalFileSize = compressedBuffer.length
          console.log(`Image compressed: ${file.size} -> ${finalFileSize} bytes`)
        }
      } catch (error) {
        console.error('Image compression failed, using original:', error)
      }
    }

    // Generate unique filename
    const sanitizedName = sanitizeFilename(file.name)
    const uniqueFilename = generateUniqueFilename(sanitizedName)

    // Upload to FTP (matching Laravel's Storage::disk('ftp')->put('uploads', $file))
    let useFTP = true
    let storageKey: string = ''
    let filePath: string | null = null
    let ftpStorage: Awaited<ReturnType<typeof createFTPStorage>> | null = null

    // Try to upload to FTP for all files
    try {
      ftpStorage = await createFTPStorage()
      if (ftpStorage) {
        // Build FTP path: include brand slug and full folder path
        // Structure: uploads/{brandSlug}/{folderPath}/{filename}
        // Sanitize folder names for use in path (remove special characters, spaces, etc.)
        let ftpPath: string
        const brandSlugForPath = fileBrandSlug || 'mysterybox' // Use brand slug or default
        
        if (folderPath.length > 0) {
          // Sanitize each folder name in the path
          const sanitizedPath = folderPath
            .map(name => name.trim().replace(/[^a-zA-Z0-9_-]/g, '_'))
            .filter(name => name.length > 0) // Remove empty names after sanitization
            .join('/')
          
          ftpPath = `uploads/${brandSlugForPath}/${sanitizedPath}/${uniqueFilename}`
        } else {
          ftpPath = `uploads/${brandSlugForPath}/${uniqueFilename}`
        }
        
        // Upload to FTP - stores file in 'uploads/{folderName}/{filename}' or 'uploads/{filename}'
        // Returns CDN URL: https://cdn.it-cg.group/{brandSlug}/uploads/{folderName}/{filename}
        // Use brand slug for CDN path structure: https://cdn.it-cg.group/{brandSlug}/uploads/...
        storageKey = await ftpStorage.uploadFile(buffer, ftpPath, fileBrandSlug || undefined)
        console.log(`✅ File uploaded to FTP: ${storageKey}`)
      } else {
        // FTP not configured, fallback to local storage
        useFTP = false
      }
    } catch (error) {
      console.warn('FTP upload failed, falling back to local storage:', error)
      // Fallback to local storage
      useFTP = false
    }

    // Use local storage if FTP failed or not configured
    if (!useFTP) {
      // Create user directory if not exists
      const userDir = join(process.cwd(), 'public', 'uploads', 'files', user.id)
      if (!existsSync(userDir)) {
        await mkdir(userDir, { recursive: true })
      }

      // Save file to disk
      filePath = join(userDir, uniqueFilename)
      storageKey = `/uploads/files/${user.id}/${uniqueFilename}`
      
      await writeFile(filePath, buffer)
    }

    // NOTE: Thumbnails are generated on-demand via /api/files/[id]/thumbnail
    // No need to upload duplicate thumbnails - they're generated from the original image when requested

    // Create file record in database
    const fileRecord = await prisma.file.create({
      data: {
        name: file.name,
        ownerId: user.id,
        brandId: fileBrandId || null, // Assign brand from folder or user's accessible brands
        folderId: targetFolderId || null,
        size: finalFileSize, // Use the actual saved file size
        mimeType: file.type,
        storageKey: storageKey,
        metadata: {
          originalName: file.name,
          uploadedAt: new Date().toISOString(),
          compressed: user.settings?.compressImages && isProcessableImage(file.type),
          originalSize: file.size,
        },
      },
      include: {
        folder: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    /* DISABLED: Storage tracking - using CDN
    // Update user's used storage (use finalFileSize after compression)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        usedStorageBytes: {
          increment: BigInt(finalFileSize),
        },
      },
    })

    // Check storage usage and send notification if needed
    const warningLevel = await checkStorageWarning(user.id)
    if (warningLevel) {
      if (warningLevel >= 100) {
        await notifyStorageFull(user.id)
      } else {
        await notifyStorageWarning(user.id, warningLevel)
      }
    }
    */

    // Send file uploaded notification
    const { notifyFileUploaded } = await import('@/lib/services/notification')
    await notifyFileUploaded(user.id, file.name, file.size).catch(err =>
      console.error('Failed to send upload notification:', err)
    )

    // Return success response
    return NextResponse.json({
      success: true,
      file: {
        id: fileRecord.id,
        name: fileRecord.name,
        size: fileRecord.size,
        mimeType: fileRecord.mimeType,
        createdAt: fileRecord.createdAt,
        folder: fileRecord.folder,
        url: storageKey,
      },
    })
  } catch (error) {
    console.error('File upload error:', error)
    return NextResponse.json(
      { error: 'File upload failed' },
      { status: 500 }
    )
  }
}
