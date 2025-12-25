/**
 * FTP Storage Service
 * Handles file uploads to FTP server matching Laravel's Storage::disk('ftp')->put() behavior
 */

import { Client, AccessOptions } from 'basic-ftp'
import { Readable } from 'stream'

export interface FTPConfig {
  host: string
  username: string
  password: string
  port: number
  root?: string
  passive?: boolean
  ssl?: boolean
  timeout?: number
  baseUrl?: string // CDN base URL (e.g., https://cdn.it-cg.group)
}

export class FTPStorageService {
  private config: FTPConfig
  private client: Client

  constructor(config: FTPConfig) {
    this.config = {
      passive: true,
      ssl: false,
      timeout: 30,
      root: '',
      ...config,
      port: config.port || 21,
    }
    
    // Debug: Log config (without password)
    console.log('FTPStorageService initialized with:', {
      host: this.config.host,
      port: this.config.port,
      username: this.config.username,
      baseUrl: this.config.baseUrl,
      passive: this.config.passive
    })
    
    this.client = new Client()
  }

  /**
   * Upload a file buffer to FTP server
   * Matches Laravel's Storage::disk('ftp')->put('uploads', $file) behavior
   * @param buffer - File buffer to upload
   * @param remotePath - Remote path on FTP server (e.g., 'uploads/filename.jpg')
   * @param brandSlug - Brand slug for CDN path (e.g., 'mysterybox')
   * @returns Promise<string> - Full CDN URL
   */
  async uploadFile(buffer: Buffer, remotePath: string, brandSlug?: string | null): Promise<string> {
    let connected = false

    try {
      // Validate config
      if (!this.config.host) {
        throw new Error('FTP host is not configured')
      }
      
      console.log(`[FTP] Connecting to ${this.config.host}:${this.config.port}...`)
      
      // Connect to FTP server
      await this.client.access({
        host: this.config.host,
        user: this.config.username,
        password: this.config.password,
        port: this.config.port,
        secure: this.config.ssl || false,
        secureOptions: this.config.ssl ? {} : undefined,
      } as AccessOptions)
      
      console.log(`[FTP] Connected successfully to ${this.config.host}:${this.config.port}`)

      connected = true

      // Parse the remote path
      // Laravel: Storage::disk('ftp')->put('uploads', $file) creates 'uploads/filename.jpg'
      const pathParts = remotePath.split('/').filter(Boolean)
      const fileName = pathParts.pop()
      if (!fileName) {
        throw new Error('Invalid remote path: filename is required')
      }
      const dirPath = pathParts.join('/')

      // Navigate to root if specified (empty in Laravel config)
      if (this.config.root) {
        try {
          await this.client.cd(this.config.root)
        } catch (error) {
          // Root directory might not exist, try to create it
          const rootParts = this.config.root.split('/').filter(Boolean)
          for (const part of rootParts) {
            try {
              await this.client.cd(part)
            } catch {
              await this.client.send(`MKD ${part}`)
              await this.client.cd(part)
            }
          }
        }
      }

      // Navigate to/create the directory path (e.g., 'uploads')
      if (dirPath) {
        const dirs = dirPath.split('/').filter(Boolean)
        for (const dir of dirs) {
          try {
            await this.client.cd(dir)
          } catch {
            // Directory doesn't exist, create it
            try {
              await this.client.send(`MKD ${dir}`)
              await this.client.cd(dir)
            } catch (mkdError) {
              // If MKD fails, directory might already exist, try cd again
              try {
                await this.client.cd(dir)
              } catch (finalError) {
                throw new Error(`Failed to create/access directory ${dir}: ${finalError instanceof Error ? finalError.message : 'Unknown error'}`)
              }
            }
          }
        }
      }

      // Convert buffer to stream
      const stream = Readable.from(buffer)

      // Upload file
      await this.client.uploadFrom(stream, fileName)

      // Build CDN URL using the actual directory path from remotePath
      // remotePath format: 'uploads/{brandSlug}/{folderName}/{filename}' or 'uploads/{brandSlug}/{filename}'
      // dirPath will be: 'uploads/{brandSlug}/folderName' or 'uploads/{brandSlug}' or empty
      // CDN URL: https://cdn.it-cg.group/mysterybox/uploads/{brandSlug}/{folderName}/{filename}
      // Structure: mysterybox/uploads/{brandSlug}/...
      let cdnPath: string
      if (dirPath) {
        // dirPath is like 'uploads/{brandSlug}/folderName' or 'uploads/{brandSlug}'
        // Prepend 'mysterybox' to match the CDN structure
        cdnPath = `mysterybox/${dirPath}/${fileName}`
      } else {
        // This shouldn't happen with the new structure, but handle it for safety
        const brand = brandSlug || 'mysterybox'
        cdnPath = `mysterybox/uploads/${brand}/${fileName}`
      }

      // Return full CDN URL
      if (this.config.baseUrl) {
        return `${this.config.baseUrl}/${cdnPath}`
      }

      return cdnPath
    } catch (error) {
      console.error('FTP upload error:', error)
      throw new Error(`Failed to upload file to FTP: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      // Close connection
      if (connected) {
        try {
          this.client.close()
        } catch (error) {
          console.error('Error closing FTP connection:', error)
        }
      }
    }
  }

  /**
   * Create a directory on the FTP server
   * @param remotePath - Remote directory path (e.g., 'uploads/newfolder' or 'mysterybox/uploads/newfolder')
   * @returns Promise<string> - Full CDN URL path to the created directory
   */
  async createDirectory(remotePath: string): Promise<string> {
    let connected = false

    try {
      // Connect to FTP server
      await this.client.access({
        host: this.config.host,
        user: this.config.username,
        password: this.config.password,
        port: this.config.port,
        secure: this.config.ssl || false,
        secureOptions: this.config.ssl ? {} : undefined,
      } as AccessOptions)

      connected = true

      // Parse the remote path
      const pathParts = remotePath.split('/').filter(Boolean)
      
      // Navigate to root if specified
      if (this.config.root) {
        try {
          await this.client.cd(this.config.root)
        } catch (error) {
          // Root directory might not exist, try to create it
          const rootParts = this.config.root.split('/').filter(Boolean)
          for (const part of rootParts) {
            try {
              await this.client.cd(part)
            } catch {
              await this.client.send(`MKD ${part}`)
              await this.client.cd(part)
            }
          }
        }
      }

      // Navigate to/create each directory in the path
      for (const dir of pathParts) {
        try {
          await this.client.cd(dir)
        } catch {
          // Directory doesn't exist, create it
          try {
            await this.client.send(`MKD ${dir}`)
            await this.client.cd(dir)
            console.log(`✅ Created FTP directory: ${dir}`)
          } catch (mkdError) {
            // If MKD fails, directory might already exist, try cd again
            try {
              await this.client.cd(dir)
            } catch (finalError) {
              throw new Error(`Failed to create/access directory ${dir}: ${finalError instanceof Error ? finalError.message : 'Unknown error'}`)
            }
          }
        }
      }

      // Build CDN path
      // If path starts with 'mysterybox', use it as-is, otherwise prepend it
      const cdnPath = remotePath.startsWith('mysterybox/') 
        ? remotePath 
        : `mysterybox/uploads/${remotePath}`

      // Return full CDN URL
      if (this.config.baseUrl) {
        return `${this.config.baseUrl}/${cdnPath}`
      }

      return cdnPath
    } catch (error) {
      console.error('FTP create directory error:', error)
      throw new Error(`Failed to create directory on FTP: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      // Close connection
      if (connected) {
        try {
          this.client.close()
        } catch (error) {
          console.error('Error closing FTP connection:', error)
        }
      }
    }
  }

  /**
   * Test FTP connection
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.client.access({
        host: this.config.host,
        user: this.config.username,
        password: this.config.password,
        port: this.config.port,
        secure: this.config.ssl || false,
      } as AccessOptions)
      
      await this.client.pwd()
      this.client.close()
      return true
    } catch (error) {
      console.error('FTP connection test failed:', error)
      return false
    }
  }
}

/**
 * Create FTP storage instance from system settings
 */
export async function createFTPStorage(): Promise<FTPStorageService | null> {
  try {
    const prisma = (await import('@/lib/db/prisma')).default
    const ftpConfig = await prisma.systemSettings.findUnique({
      where: { key: 'storage.ftp.config' }
    })

    if (!ftpConfig || !ftpConfig.value) {
      console.warn('FTP configuration not found in database. Run: npx tsx scripts/configure-ftp.ts')
      return null
    }

    const config = ftpConfig.value as unknown as FTPConfig
    
    // Validate config has required fields
    if (!config.host || !config.username || !config.password) {
      console.error('FTP configuration is incomplete:', config)
      return null
    }
    
    // Log config for debugging (without password)
    console.log('FTP Config loaded:', {
      host: config.host,
      port: config.port,
      username: config.username,
      baseUrl: config.baseUrl
    })
    
    return new FTPStorageService(config)
  } catch (error) {
    console.error('Failed to create FTP storage:', error)
    return null
  }
}

