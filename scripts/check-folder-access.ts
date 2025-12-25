/**
 * Script to check folder access for users
 * Run with: npx tsx scripts/check-folder-access.ts
 */

import prisma from '../src/lib/db/prisma'
import { getUserAccessibleBrandIds, isSuperAdmin, canUserAccessFolder } from '../src/lib/utils/brand-access'

async function checkFolderAccess() {
  try {
    // Get users
    const admin = await prisma.user.findUnique({
      where: { email: 'admin@admin.com' },
      include: {
        roles: {
          include: { role: true }
        },
        userGroups: {
          include: {
            group: {
              include: {
                groupBrands: {
                  include: { brand: true }
                }
              }
            },
            userGroupBrands: {
              include: { brand: true }
            }
          }
        }
      }
    })

    const jane = await prisma.user.findUnique({
      where: { email: 'jane.smith@example.com' },
      include: {
        roles: {
          include: { role: true }
        },
        userGroups: {
          include: {
            group: {
              include: {
                groupBrands: {
                  include: { brand: true }
                }
              }
            },
            userGroupBrands: {
              include: { brand: true }
            }
          }
        }
      }
    })

    if (!admin) {
      console.log('❌ admin@admin.com not found')
      return
    }

    if (!jane) {
      console.log('❌ jane.smith@example.com not found')
      return
    }

    console.log('\n=== ADMIN USER ===')
    console.log(`Email: ${admin.email}`)
    console.log(`Name: ${admin.name}`)
    console.log(`Roles: ${admin.roles.map(r => r.role.name).join(', ')}`)
    const adminIsSuperAdmin = await isSuperAdmin(admin.id)
    console.log(`Is SuperAdmin: ${adminIsSuperAdmin}`)
    const adminBrandIds = await getUserAccessibleBrandIds(admin.id)
    console.log(`Accessible Brand IDs: ${adminBrandIds.join(', ') || 'None'}`)

    console.log('\n=== JANE USER ===')
    console.log(`Email: ${jane.email}`)
    console.log(`Name: ${jane.name}`)
    console.log(`Roles: ${jane.roles.map(r => r.role.name).join(', ')}`)
    const janeIsSuperAdmin = await isSuperAdmin(jane.id)
    console.log(`Is SuperAdmin: ${janeIsSuperAdmin}`)
    const janeBrandIds = await getUserAccessibleBrandIds(jane.id)
    console.log(`Accessible Brand IDs: ${janeBrandIds.join(', ') || 'None'}`)

    // Check groups
    console.log('\n=== JANE\'S GROUPS ===')
    if (jane.userGroups.length === 0) {
      console.log('❌ Jane is not in any groups!')
    } else {
      jane.userGroups.forEach(ug => {
        console.log(`\nGroup: ${ug.group.name} (Active: ${ug.group.isActive})`)
        console.log(`  Group Brands: ${ug.group.groupBrands.map(gb => gb.brand.name).join(', ') || 'None'}`)
        console.log(`  User's Selected Brands: ${ug.userGroupBrands.map(ugb => ugb.brand.name).join(', ') || 'None (has access to all group brands)'}`)
      })
    }

    // Find "gds" folder
    const gdsFolder = await prisma.folder.findFirst({
      where: {
        name: { contains: 'gds' }
      },
      include: {
        brand: true,
        owner: {
          select: {
            email: true,
            name: true
          }
        }
      }
    })

    if (!gdsFolder) {
      console.log('\n❌ "gds" folder not found')
      return
    }

    console.log('\n=== GDS FOLDER ===')
    console.log(`ID: ${gdsFolder.id}`)
    console.log(`Name: ${gdsFolder.name}`)
    console.log(`Owner: ${gdsFolder.owner?.email || 'N/A'} (${gdsFolder.owner?.name || 'N/A'})`)
    console.log(`Brand: ${gdsFolder.brand?.name || 'None'} (ID: ${gdsFolder.brandId || 'null'})`)

    // Check access
    console.log('\n=== ACCESS CHECK ===')
    const adminCanAccess = await canUserAccessFolder(admin.id, gdsFolder.id)
    const janeCanAccess = await canUserAccessFolder(jane.id, gdsFolder.id)
    
    console.log(`Admin can access: ${adminCanAccess ? '✅ YES' : '❌ NO'}`)
    console.log(`Jane can access: ${janeCanAccess ? '✅ YES' : '❌ NO'}`)

    if (!janeCanAccess && gdsFolder.brandId) {
      console.log(`\n⚠️  Issue: Folder has brandId "${gdsFolder.brandId}" but Jane's accessible brands are: ${janeBrandIds.join(', ') || 'None'}`)
      if (janeBrandIds.length === 0) {
        console.log('   → Jane has no accessible brands. She needs to be added to a group with brand access.')
      } else {
        console.log('   → Jane\'s accessible brands don\'t include the folder\'s brand.')
      }
    }

    // List all folders visible to jane
    console.log('\n=== FOLDERS VISIBLE TO JANE ===')
    const { buildBrandAccessWhere } = await import('../src/lib/utils/brand-access')
    const brandAccessWhere = await buildBrandAccessWhere(jane.id, jane.brandId)
    const visibleFolders = await prisma.folder.findMany({
      where: {
        ...brandAccessWhere,
        parentId: null // Root folders
      },
      select: {
        id: true,
        name: true,
        brandId: true,
        ownerId: true,
        brand: {
          select: {
            name: true
          }
        }
      },
      take: 10
    })

    console.log(`Total root folders visible: ${visibleFolders.length}`)
    visibleFolders.forEach(f => {
      console.log(`  - ${f.name} (Brand: ${f.brand?.name || 'None'}, Owner: ${f.ownerId === jane.id ? 'Jane' : 'Other'})`)
    })

  } catch (error) {
    console.error('Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkFolderAccess()

