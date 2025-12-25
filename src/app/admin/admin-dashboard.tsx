"use client"

import { useState, useEffect } from "react"
import ClientLayout from "@/components/layout/client-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Users, 
  Files, 
  HardDrive, 
  Activity, 
  Settings, 
  FileType, 
  Shield,
  TrendingUp,
  UserCheck,
  UserX,
  Building2,
  UserCog
} from "lucide-react"
import { toast } from "sonner"
import UsersManagement from "./users-management"
import SystemSettings from "./system-settings"
import FileTypesManagement from "./file-types-management"
import BrandsManagement from "./brands-management"
import GroupsManagement from "./groups-management"

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  inactiveUsers: number
  totalFiles: number
  totalStorage: string | bigint
  recentUsers: number
  systemStats: {
    totalQuota: string | bigint
    usedStorage: string | bigint
    storageUtilization: number
  }
}

interface AdminDashboardProps {
  initialStats: DashboardStats
  userRoles: Array<{ role: { name: string } }>
  user: {
    id: string
    name: string | null
    email: string
    avatar: string | null
  }
}

// Format bytes to human readable format
function formatBytes(bytes: string | bigint) {
  const bytesValue = typeof bytes === 'string' ? BigInt(bytes) : bytes
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
  if (bytesValue === BigInt(0)) return '0 Byte'
  const i = Math.floor(Math.log(Number(bytesValue)) / Math.log(1024))
  return Math.round(Number(bytesValue) / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
}

export default function AdminDashboard({ initialStats, userRoles, user }: AdminDashboardProps) {
  const [stats, setStats] = useState<DashboardStats>(initialStats)
  const [loading, setLoading] = useState(false)

  // Refresh dashboard stats
  const refreshStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/dashboard/stats')
      if (!response.ok) throw new Error('Failed to load statistics')
      
      const data = await response.json()
      setStats(data.stats)
    } catch (error) {
      toast.error('Failed to update statistics')
    } finally {
      setLoading(false)
    }
  }

  return (
    <ClientLayout userRoles={userRoles} user={user}>
      <div className="space-y-6" dir="ltr">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Manage users, system, and settings
            </p>
          </div>
          <Button
            onClick={refreshStats}
            disabled={loading}
            variant="outline"
            size="sm"
            className="gap-2"
          >
            {loading ? (
              <>
                <Activity className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Activity className="h-4 w-4" />
                Update statistics
              </>
            )}
          </Button>
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-3">
          {/* Total Users */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3" dir="ltr">
              <CardTitle className="text-base font-semibold">Total users</CardTitle>
              <Users className="h-8 w-8 text-muted-foreground" />
            </CardHeader>
            <CardContent dir="ltr">
              <div className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground mt-1">
                <span className="text-green-600 font-semibold">{stats.recentUsers}</span> new this week
              </p>
            </CardContent>
          </Card>

          {/* Active Users */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3" dir="ltr">
              <CardTitle className="text-base font-semibold">Active users</CardTitle>
              <UserCheck className="h-8 w-8 text-green-600" />
            </CardHeader>
            <CardContent dir="ltr">
              <div className="text-3xl font-bold text-green-600">
                {stats.activeUsers.toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                <span className="text-red-600 font-semibold">{stats.inactiveUsers}</span> inactive
              </p>
            </CardContent>
          </Card>

          {/* Total Files */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3" dir="ltr">
              <CardTitle className="text-base font-semibold">Total files</CardTitle>
              <Files className="h-8 w-8 text-muted-foreground" />
            </CardHeader>
            <CardContent dir="ltr">
              <div className="text-3xl font-bold">{stats.totalFiles.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground mt-1">
                  In the system
              </p>
            </CardContent>
          </Card>

          {/* Storage Usage - DISABLED: Using CDN */}
          {/* <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3" dir="ltr">
              <CardTitle className="text-base font-semibold">Storage usage</CardTitle>
              <HardDrive className="h-8 w-8 text-muted-foreground" />
            </CardHeader>
            <CardContent dir="ltr">
              <div className="text-3xl font-bold">{formatBytes(stats.totalStorage)}</div>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                  <div 
                    className="bg-blue-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${Math.min(stats.systemStats.storageUtilization, 100)}%` }}
                  />
                </div>
                <span className="text-sm text-muted-foreground font-semibold min-w-[36px]">
                  %{stats.systemStats.storageUtilization}
                </span>
              </div>
            </CardContent>
          </Card> */}
        </div>

        {/* Main Content Tabs */}
        <Card>
          <Tabs defaultValue="users" className="w-full" dir="ltr">
            <CardHeader>
              <TabsList className="grid w-full grid-cols-5" dir="ltr">
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Manage users
                </TabsTrigger>
                <TabsTrigger value="groups" className="flex items-center gap-2">
                  <UserCog className="h-4 w-4" />
                  Groups
                </TabsTrigger>
                <TabsTrigger value="brands" className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  Brands
                </TabsTrigger>
                <TabsTrigger value="settings" className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  System settings
                </TabsTrigger>
                <TabsTrigger value="filetypes" className="flex items-center gap-2">
                  <FileType className="h-4 w-4" />
                  File types
                </TabsTrigger>
              </TabsList>
            </CardHeader>
            
            <CardContent>
              <TabsContent value="users" className="space-y-4">
                <UsersManagement onStatsChange={refreshStats} />
              </TabsContent>
              
              <TabsContent value="brands" className="space-y-4">
                <BrandsManagement onStatsChange={refreshStats} />
              </TabsContent>
              
              <TabsContent value="groups" className="space-y-4">
                <GroupsManagement onStatsChange={refreshStats} />
              </TabsContent>
              
              <TabsContent value="settings" className="space-y-4">
                <SystemSettings />
              </TabsContent>
              
              <TabsContent value="filetypes" className="space-y-4">
                <FileTypesManagement />
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </ClientLayout>
  )
}