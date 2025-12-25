/**
 * Script to fix folders with null brandId
 * Assigns brandId based on owner's accessible brands
 * Run with: npx tsx scripts/fix-null-brand-folders.ts
 */

import prisma from '../src/lib/db/prisma'
import { getUserAccessibleBrandIds } from '../src/lib/utils/brand-access'

async function fixNullBrandFolders() {
  try {
    console.log('Finding folders with null brandId...')
    
    // Find all folders with null brandId
    const foldersWithNullBrand = await prisma.folder.findMany({
      where: {
        brandId: null,
        ownerId: { not: null } // Only folders with owners
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
            name: true
          }
        },
        parent: {
          select: {
            brandId: true
          }
        }
      }
    })

    console.log(`Found ${foldersWithNullBrand.length} folders with null brandId`)

    let fixed = 0
    let skipped = 0

    for (const folder of foldersWithNullBrand) {
      let brandId: string | null = null

      // Strategy 1: If folder has a parent, use parent's brand
      if (folder.parentId && folder.parent?.brandId) {
        brandId = folder.parent.brandId
        console.log(`\n📁 ${folder.name} (${folder.owner?.email})`)
        console.log(`   → Using parent's brand: ${brandId}`)
      } else {
        // Strategy 2: Use owner's first accessible brand
        if (folder.ownerId) {
          const accessibleBrandIds = await getUserAccessibleBrandIds(folder.ownerId)
          if (accessibleBrandIds.length > 0) {
            brandId = accessibleBrandIds[0]
            console.log(`\n📁 ${folder.name} (${folder.owner?.email})`)
            console.log(`   → Using owner's accessible brand: ${brandId}`)
          } else {
            console.log(`\n⚠️  ${folder.name} (${folder.owner?.email})`)
            console.log(`   → Owner has no accessible brands, skipping...`)
            skipped++
            continue
          }
        }
      }

      if (brandId) {
        // Update folder with brandId
        await prisma.folder.update({
          where: { id: folder.id },
          data: { brandId }
        })
        fixed++
        console.log(`   ✅ Updated folder brandId`)
      }
    }

    console.log(`\n\n📊 Summary:`)
    console.log(`   Fixed: ${fixed}`)
    console.log(`   Skipped: ${skipped}`)
    console.log(`   Total: ${foldersWithNullBrand.length}`)

  } catch (error) {
    console.error('Error fixing folders:', error)
  } finally {
    await prisma.$disconnect()
  }
}

fixNullBrandFolders()

