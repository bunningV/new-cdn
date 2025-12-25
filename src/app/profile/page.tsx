import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import ProfileForm from "./profile-form"
import PasswordForm from "./password-form"
import LoginHistory from "./login-history"
import { User, Shield, History } from "lucide-react"
import MainLayout from "@/components/layout/main-layout"
import prisma from "@/lib/db/prisma"

export default async function ProfilePage() {
  const session = await auth()

  if (!session || !session.user) {
    redirect("/sign-in")
  }

  // Fetch current user data directly from database to get fresh data including roles
  let userData = {
    id: session.user.id || "",
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: 'user'
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        roles: {
          include: {
            role: true
          }
        }
      }
    })

    if (user) {
      const roleNames = user.roles.map(ur => ur.role.name)
      
      // Determine primary role with priority: superadmin > admin > user > guest
      const rolePriority: Record<string, number> = {
        'superadmin': 4,
        'admin': 3,
        'user': 2,
        'guest': 1,
      }
      
      const primaryRole = roleNames.length > 0
        ? roleNames.reduce((prev, curr) => {
            const prevPriority = rolePriority[prev.toLowerCase()] || 0
            const currPriority = rolePriority[curr.toLowerCase()] || 0
            return currPriority > prevPriority ? curr : prev
          })
        : 'user'
      
      userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: primaryRole
      }
    }
  } catch (error) {
    console.log('Failed to fetch user data from database, using session data')
  }

  return (
    <MainLayout>
      <div className="w-full space-y-8" dir="ltr">
        <div className="text-left">
          <h1 className="text-4xl font-bold">Profile</h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Manage your account information and security settings
          </p>
        </div>

        <Tabs defaultValue="general" className="space-y-8" dir="ltr">
          <TabsList className="grid w-full grid-cols-3 h-12 p-1">
            <TabsTrigger value="general" className="flex items-center gap-2 text-sm h-10">
              <User className="h-4 w-4" />
              General information
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2 text-sm h-10">
              <Shield className="h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2 text-sm h-10">
              <History className="h-4 w-4" />
              Login history
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <User className="h-6 w-6" />
                  Personal information
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Update your basic account information
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <ProfileForm user={userData} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <Shield className="h-6 w-6" />
                  Change password
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Update your password to protect your account
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <PasswordForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <History className="h-6 w-6" />
                  Login attempts
                </CardTitle>
                <CardDescription className="text-base text-left">
                  View your last login attempts
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <LoginHistory userId={session.user.id} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}