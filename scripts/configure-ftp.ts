/**
 * Script to configure FTP storage settings
 * Run with: npx tsx scripts/configure-ftp.ts
 */

import prisma from '../src/lib/db/prisma'

const FTP_CONFIG = {
  host: '68.183.83.196',
  username: 'j07mystery',
  password: 'DTnaSFNHjxRFfw2a',
  port: 441,
  root: '', // Empty root - matches Laravel config
  passive: true,
  ssl: false,
  timeout: 30,
  baseUrl: 'https://cdn.it-cg.group', // CDN base URL
}

async function configureFTP() {
  try {
    console.log('Configuring FTP storage...')

    // Upsert FTP configuration in SystemSettings
    const ftpConfig = await prisma.systemSettings.upsert({
      where: { key: 'storage.ftp.config' },
      update: {
        value: FTP_CONFIG,
        category: 'storage',
        description: 'FTP storage configuration for file uploads',
        updatedAt: new Date(),
      },
      create: {
        key: 'storage.ftp.config',
        value: FTP_CONFIG,
        category: 'storage',
        description: 'FTP storage configuration for file uploads',
        isPublic: false,
      },
    })

    console.log('✅ FTP configuration saved successfully!')
    console.log('Configuration:', JSON.stringify(ftpConfig, null, 2))

    // Test FTP connection
    console.log('\nTesting FTP connection...')
    const { createFTPStorage } = await import('../src/lib/services/ftp-storage')
    const ftpStorage = await createFTPStorage()
    
    if (ftpStorage) {
      const isConnected = await ftpStorage.testConnection()
      if (isConnected) {
        console.log('✅ FTP connection test successful!')
      } else {
        console.log('❌ FTP connection test failed!')
      }
    } else {
      console.log('❌ Failed to create FTP storage instance')
    }
  } catch (error) {
    console.error('❌ Error configuring FTP:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

configureFTP()

