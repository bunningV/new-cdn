'use client'

import { usePathname } from "next/navigation"
import { ReactNode, useEffect } from "react"

export function MaintenanceChecker({ children }: { children: ReactNode }) {
  const pathname = usePathname()

  useEffect(() => {
    // Don't check on maintenance page itself
    if (pathname === '/maintenance') {
      return
    }

    // Check maintenance mode
    const checkMaintenance = async () => {
      try {
        const response = await fetch('/api/maintenance/check')
        
        // Check if response is OK and is JSON
        if (!response.ok) {
          return // Silently fail if not OK
        }
        
        const contentType = response.headers.get('content-type')
        if (!contentType || !contentType.includes('application/json')) {
          return // Not JSON, probably HTML redirect - ignore
        }
        
        const data = await response.json()
        
        if (data.maintenanceMode && !data.isAdmin) {
          window.location.href = '/maintenance'
        }
      } catch (error) {
        // Silently ignore errors - don't spam console
        if (error instanceof SyntaxError) {
          // JSON parse error - likely got HTML instead, ignore
          return
        }
        console.error('Error checking maintenance mode:', error)
      }
    }

    checkMaintenance()
  }, [pathname])

  return <>{children}</>
}
