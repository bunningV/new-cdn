import MainLayout from "@/components/layout/main-layout"
import { RecentFilesCard } from "@/components/cards/recent-files-card"
import { StorageStatsCard } from "@/components/cards/storage-stats-card"
import { StatsOverviewCard } from "@/components/cards/stats-overview-card"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Upload, FolderPlus, Search, Trash2 } from "lucide-react"
import Link from "next/link"

export default function Page() {
  return (
    <MainLayout>
      <div className="space-y-6" dir="ltr">
        {/* Welcome Header */}
        <div>
          <h1 className="text-3xl font-bold">Welcome to Platinum Drive</h1>
          <p className="text-muted-foreground mt-2">
            Manage your files and folders easily
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button asChild variant="outline" className="h-24 flex-col gap-2">
            <Link href="/files">
              <Upload className="h-6 w-6" />
              <span>Upload files</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-24 flex-col gap-2">
            <Link href="/files">
              <FolderPlus className="h-6 w-6" />
              <span>Create folder</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-24 flex-col gap-2">
            <Link href="/search">
              <Search className="h-6 w-6" />
              <span>Search</span>
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-24 flex-col gap-2">
            <Link href="/trash">
              <Trash2 className="h-6 w-6" />
              <span>Trash</span>
            </Link>
          </Button>
        </div>

        {/* Storage Stats - DISABLED: Using CDN */}
        {/* <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <StorageStatsCard />
          </div>
          <div className="lg:col-span-1">
            <StatsOverviewCard />
          </div>
        </div> */}
        
        {/* Stats Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
          <div className="lg:col-span-1">
            <StatsOverviewCard />
          </div>
          <div className="lg:col-span-3">
            <RecentFilesCard />
          </div>
        </div>
        {/* <RecentFilesCard /> */}
      </div>
    </MainLayout>
  );
}
