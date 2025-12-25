"use client"

import { useState, useEffect } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Monitor, Smartphone, Tablet, Globe } from "lucide-react"
import { toast } from "sonner"
import { useDateFormatter } from "@/hooks/use-date-formatter"

interface LoginRecord {
  id: string
  ip: string | null
  userAgent: string | null
  device: string | null
  location: string | null
  createdAt: string
  status: 'success' | 'failed'
}

function getDeviceIcon(device: string | null) {
  if (!device) return <Globe className="h-4 w-4" />
  
  const deviceLower = device.toLowerCase()
  if (deviceLower.includes('iphone') || deviceLower.includes('android phone')) {
    return <Smartphone className="h-4 w-4" />
  }
  if (deviceLower.includes('ipad') || deviceLower.includes('tablet')) {
    return <Tablet className="h-4 w-4" />
  }
  if (deviceLower.includes('desktop') || deviceLower.includes('windows') || deviceLower.includes('mac') || deviceLower.includes('linux')) {
    return <Monitor className="h-4 w-4" />
  }
  return <Globe className="h-4 w-4" />
}

interface LoginHistoryProps {
  userId: string
}

export default function LoginHistory({ userId }: LoginHistoryProps) {
  const [loginHistory, setLoginHistory] = useState<LoginRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { formatDateTime } = useDateFormatter()

  useEffect(() => {
    const fetchLoginHistory = async () => {
      setIsLoading(true)
      try {
        const response = await fetch('/api/user/login-history?limit=10')
        const data = await response.json()

        if (!response.ok) {
          toast.error("Failed to load login history", {
            description: data.error || "An error occurred while fetching data"
          })
          return
        }

        setLoginHistory(data.loginHistory || [])
      } catch (error) {
        toast.error("An error occurred", {
          description: "Failed to connect to the server"
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchLoginHistory()
  }, [userId])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 space-x-reverse">
              <Skeleton className="h-8 w-8 rounded" />
              <div className="space-y-2 flex-1">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (loginHistory.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">There is no login history available</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Last {loginHistory.length} attempts</p>
      </div>
      
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Device</TableHead>
              <TableHead className="text-center">User Agent</TableHead>
              <TableHead className="text-center">IP Address</TableHead>
              <TableHead className="text-center">Date and Time</TableHead>
              <TableHead className="text-center">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loginHistory.map((record) => (
              <TableRow key={record.id}>
                <TableCell className="text-center">
                  <div className="flex items-center space-x-2 space-x-reverse">
                    {getDeviceIcon(record.device)}
                    <span className="text-sm">{record.device || 'Unknown Device'}</span>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                    <span className="text-sm">{record.userAgent || 'Not specified'}</span>
                </TableCell>
                <TableCell className="text-center">
                  <code className="text-xs bg-muted px-1 py-0.5 rounded">
                    {record.ip || 'Unknown'}
                  </code>
                </TableCell>
                <TableCell className="text-center">
                  <span className="text-sm">{formatDateTime(record.createdAt)}</span>
                </TableCell>
                <TableCell className="text-center">
                  <Badge 
                    variant={record.status === 'success' ? 'default' : 'destructive'}
                    className="text-xs"
                  >
                    {record.status === 'success' ? 'Success' : 'Failed'}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      <p className="text-xs text-muted-foreground text-center">
          Only the last 10 login attempts are displayed
      </p>
    </div>
  )
}
