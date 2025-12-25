import { Metadata } from "next"
import MainLayout from "@/components/layout/main-layout"
import NotificationsClient from "./notifications-client"

export const metadata: Metadata = {
  title: "Notifications - Platinum Drive",
  description: "View and manage all your notifications",
}

export default function NotificationsPage() {
  return (
    <MainLayout>
      <NotificationsClient />
    </MainLayout>
  )
}
