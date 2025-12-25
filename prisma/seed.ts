import prisma from "@/lib/db/prisma"
import bcrypt from "bcryptjs"

/**
 * Initialize default roles in the database
 * This should be run during app initialization or as a seed script
 */
export async function initializeRoles() {
  const defaultRoles = ["superadmin", "admin", "user", "guest"]

  for (const roleName of defaultRoles) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName },
    })
  }

  console.log("✅ Default roles initialized")
}

/**
 * Seed users in the database
 */
export async function seedUsers() {
  console.log("Creating users...")

  const users = [
    {
      email: "admin@cgg.holdings",
      password: "password",
      name: "Super Admin",
      roleName: "superadmin",
    },
    {
      email: "admin@admin.com",
      password: "admin123",
      name: "Admin",
      roleName: "admin",
    },
    {
      email: "john.doe@example.com",
      password: "Test1234",
      name: "John Doe",
      roleName: "user",
    },
    {
      email: "jane.smith@example.com",
      password: "Test1234",
      name: "Jane Smith",
      roleName: "user",
    },
  ]

  // Get all roles
  const superadminRole = await prisma.role.findUnique({ where: { name: "superadmin" } })
  const adminRole = await prisma.role.findUnique({ where: { name: "admin" } })
  const userRole = await prisma.role.findUnique({ where: { name: "user" } })
  const guestRole = await prisma.role.findUnique({ where: { name: "guest" } })

  if (!superadminRole || !adminRole || !userRole || !guestRole) {
    throw new Error("Roles not found. Run initializeRoles first.")
  }

  for (const userData of users) {
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    })

    if (existingUser) {
      // Update existing user to ensure email is verified
      await prisma.user.update({
        where: { email: userData.email },
        data: { emailVerified: new Date() },
      })
      console.log(`⏭️  User ${userData.email} already exists, ensuring email is verified...`)
      
      // Check if user has the correct role, update if needed
      const existingRoles = await prisma.userRole.findMany({
        where: { userId: existingUser.id },
        include: { role: true },
      })
      
      const hasCorrectRole = existingRoles.some(ur => ur.role.name === userData.roleName)
      if (!hasCorrectRole) {
        // Remove old roles and assign correct role
        await prisma.userRole.deleteMany({
          where: { userId: existingUser.id },
        })
        
        // Assign correct role
        let roleToAssign
        switch (userData.roleName) {
          case "superadmin":
            roleToAssign = superadminRole
            break
          case "admin":
            roleToAssign = adminRole
            break
          case "guest":
            roleToAssign = guestRole
            break
          default:
            roleToAssign = userRole
        }
        
        await prisma.userRole.create({
          data: {
            userId: existingUser.id,
            roleId: roleToAssign.id,
          },
        })
        console.log(`✅ Updated role for ${userData.email} to ${userData.roleName}`)
      }
      continue
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12)

    // Create user with email verified (for local development)
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        password: hashedPassword,
        name: userData.name,
        emailVerified: new Date(), // Auto-verify for seeded users
      },
    })

    // Assign role based on roleName
    let roleToAssign
    switch (userData.roleName) {
      case "superadmin":
        roleToAssign = superadminRole
        break
      case "admin":
        roleToAssign = adminRole
        break
      case "guest":
        roleToAssign = guestRole
        break
      default:
        roleToAssign = userRole
    }
    
    await prisma.userRole.create({
      data: {
        userId: user.id,
        roleId: roleToAssign.id,
      },
    })

    console.log(`✅ Created user: ${userData.email} (${userData.roleName})`)
  }

  console.log("✅ Users seeded successfully")
}

/**
 * Seed script - run with: npx tsx prisma/seed.ts
 */
async function main() {
  console.log("🌱 Starting database seed...")
  console.log("")

  // Initialize roles
  await initializeRoles()
  console.log("")

  // Seed users
  await seedUsers()
  console.log("")

  console.log("🎉 Database seed completed!")
}

main()
  .catch((e) => {
    console.error("Error during seed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
