"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface GeneralSettings {
  theme: string
  language: string
  calendarType: string
  dateFormat: string
  timeFormat: string
  timezone: string
}

export default function GeneralSettingsForm() {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [settings, setSettings] = useState<GeneralSettings>({
    theme: "system",
    language: "en",
    calendarType: "gregorian",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
    timezone: "Asia/Jakarta",
  })

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      setFetching(true)
      const response = await fetch("/api/user/settings")
      if (!response.ok) throw new Error("Failed to load settings")
      
      const data = await response.json()
      console.log('Loaded settings:', data) // Debug log
      
      if (data.settings) {
        setSettings({
          theme: data.settings.theme || "system",
          language: data.settings.language || "ar",
          calendarType: data.settings.calendarType || "gregorian",
          dateFormat: data.settings.dateFormat || "DD/MM/YYYY",
          timeFormat: data.settings.timeFormat || "24h",
          timezone: data.settings.timezone || "Asia/Jakarta",
        })
      }
    } catch (error) {
      console.error('Failed to load settings:', error)
      toast.error("Failed to load settings", {
        description: "Please try again"
      })
    } finally {
      setFetching(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/user/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })

      if (!response.ok) throw new Error("Failed to save settings")

      toast.success("Settings saved successfully", {
        description: "Your changes have been saved successfully"
      })

      // Apply theme immediately
      if (settings.theme) {
        const root = window.document.documentElement
        root.classList.remove('light', 'dark')
        
        if (settings.theme === 'system') {
          const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
          root.classList.add(systemTheme)
        } else {
          root.classList.add(settings.theme)
        }
      }

      // Reload page after a short delay to apply all settings
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    } catch (error) {
      toast.error("Failed to save settings", {
        description: "Please try again"
      })
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8" dir="ltr">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="theme" className="text-sm font-medium">Theme</Label>
          <Select
            value={settings.theme}
            onValueChange={(value) => setSettings({ ...settings, theme: value })}
          >
            <SelectTrigger id="theme" className="text-left h-10">
              <SelectValue placeholder="Select theme" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="system">System</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* <div className="space-y-2">
          <Label htmlFor="language" className="text-sm font-medium">Language</Label>
          <Select
            value={settings.language}
            onValueChange={(value) => setSettings({ ...settings, language: value })}
          >
            <SelectTrigger id="language" className="text-left h-10">
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </div> */}

        <div className="space-y-2">
          <Label htmlFor="calendarType" className="text-sm font-medium">Calendar type</Label>
          <Select
            value={settings.calendarType}
            onValueChange={(value) => setSettings({ ...settings, calendarType: value })}
          >
            <SelectTrigger id="calendarType" className="text-left h-10">
                <SelectValue placeholder="Select calendar type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gregorian">Gregorian</SelectItem>
              <SelectItem value="hijri">Hijri</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateFormat" className="text-sm font-medium">Date format</Label>
          <Select
            value={settings.dateFormat}
            onValueChange={(value) => setSettings({ ...settings, dateFormat: value })}
          >
            <SelectTrigger id="dateFormat" className="text-left h-10">
              <SelectValue placeholder="Select date format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
              <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
              <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timeFormat" className="text-sm font-medium">Time format</Label>
          <Select
            value={settings.timeFormat}
            onValueChange={(value) => setSettings({ ...settings, timeFormat: value })}
          >
            <SelectTrigger id="timeFormat" className="text-left h-10">
              <SelectValue placeholder="Select time format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="12h">12 hours</SelectItem>
              <SelectItem value="24h">24 hours</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="timezone" className="text-sm font-medium">Timezone</Label>
          <Select
            value={settings.timezone}
            onValueChange={(value) => setSettings({ ...settings, timezone: value })}
          >
            <SelectTrigger id="timezone" className="text-left h-10">
                <SelectValue placeholder="Select timezone" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Asia/Jakarta">Jakarta (GMT+7)</SelectItem>
              <SelectItem value="Asia/Riyadh">Riyadh (GMT+3)</SelectItem>
              <SelectItem value="Asia/Dubai">Dubai (GMT+4)</SelectItem>
              <SelectItem value="Africa/Cairo">Cairo (GMT+2)</SelectItem>
              <SelectItem value="Europe/London">London (GMT+0)</SelectItem>
              <SelectItem value="America/New_York">New York (GMT-5)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-start">
        <Button type="submit" disabled={loading} className="px-8">
          {loading ? (
            <>
              <Loader2 className="ml-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save changes"
          )}
        </Button>
      </div>
    </form>
  )
}
