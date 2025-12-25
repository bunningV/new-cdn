import { auth } from "@/lib/auth/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import MainLayout from "@/components/layout/main-layout"
import { Settings, Bell, Upload, Lock, FolderOpen } from "lucide-react"
import GeneralSettingsForm from "./general-settings-form"
import NotificationSettingsForm from "./notification-settings-form"
import UploadSettingsForm from "./upload-settings-form"
import FileManagementSettingsForm from "./file-management-settings-form"
import SecuritySettingsForm from "./security-settings-form"

export default async function SettingsPage() {
  const session = await auth()

  if (!session || !session.user) {
    redirect("/sign-in")
  }

  return (
    <MainLayout>
      <div className="w-full space-y-8" dir="ltr">
        <div className="text-left">
          <h1 className="text-4xl font-bold">Settings</h1>
          <p className="text-muted-foreground mt-3 text-lg">
            Manage your settings and preferences
          </p>
        </div>

        <Tabs defaultValue="general" className="space-y-8" dir="ltr">
          <TabsList className="grid w-full grid-cols-5 h-12 p-1">
            <TabsTrigger value="general" className="flex items-center gap-2 text-sm h-10">
              <Settings className="h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2 text-sm h-10">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2 text-sm h-10">
              <Upload className="h-4 w-4" />
              Upload
            </TabsTrigger>
            <TabsTrigger value="files" className="flex items-center gap-2 text-sm h-10">
              <FolderOpen className="h-4 w-4" />
              Files
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2 text-sm h-10">
              <Lock className="h-4 w-4" />
              Security
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <Settings className="h-6 w-6" />
                  General Settings
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Customize the interface, language, and timezone
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <GeneralSettingsForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <Bell className="h-6 w-6" />
                  Notification Settings
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Control how and when you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <NotificationSettingsForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="upload" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <Upload className="h-6 w-6" />
                  Upload Settings
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Control the default settings for file uploads
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <UploadSettingsForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="files" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <FolderOpen className="h-6 w-6" />
                  File Management
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Control how and when you view and manage your files
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <FileManagementSettingsForm />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-8">
            <Card className="p-8" dir="ltr">
              <CardHeader className="pb-6 text-left">
                <CardTitle className="flex items-center gap-3 text-2xl justify-start">
                  <Lock className="h-6 w-6" />
                  Security Settings
                </CardTitle>
                <CardDescription className="text-base text-left">
                  Control your security settings and sessions
                </CardDescription>
              </CardHeader>
              <CardContent className="text-left">
                <SecuritySettingsForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
