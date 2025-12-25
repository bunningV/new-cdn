"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface SecuritySettings {
  sessionTimeout: number
  requireReauth: boolean
  loginAlerts: boolean
  defaultSharePermission: string
  defaultLinkExpiry: number | null
}

export default function SecuritySettingsForm() {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [settings, setSettings] = useState<SecuritySettings>({
    sessionTimeout: 30,
    requireReauth: false,
    loginAlerts: true,
    defaultSharePermission: "view",
    defaultLinkExpiry: 7,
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
      setSettings({
        sessionTimeout: data.settings?.sessionTimeout || 30,
        requireReauth: data.settings?.requireReauth ?? false,
        loginAlerts: data.settings?.loginAlerts ?? true,
        defaultSharePermission: data.settings?.defaultSharePermission || "view",
        defaultLinkExpiry: data.settings?.defaultLinkExpiry ?? 7,
      })
    } catch (error) {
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
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <Label htmlFor="sessionTimeout" className="text-sm font-medium">Session timeout (in minutes)</Label>
            <Select
              value={settings.sessionTimeout.toString()}
              onValueChange={(value: string) => setSettings({ ...settings, sessionTimeout: parseInt(value) })}
            >
              <SelectTrigger id="sessionTimeout" className="text-left h-10">
                <SelectValue placeholder="Select session timeout" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="120">2 hours</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
                <SelectItem value="0">Never expires automatically</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground text-left">The time before automatic logout when inactive</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="defaultSharePermission" className="text-sm font-medium">Default share permission</Label>
            <Select
              value={settings.defaultSharePermission}
              onValueChange={(value: string) => setSettings({ ...settings, defaultSharePermission: value })}
            >
              <SelectTrigger id="defaultSharePermission" className="text-left h-10">
                  <SelectValue placeholder="Select share permission" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="view">View only</SelectItem>
                <SelectItem value="download">View and download</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground text-left">The default permission when sharing a file</p>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="defaultLinkExpiry" className="text-sm font-medium">Link expiry (in days)</Label>
            <Select
              value={(settings.defaultLinkExpiry ?? 7).toString()}
              onValueChange={(value: string) => setSettings({ ...settings, defaultLinkExpiry: parseInt(value) || null })}
            >
              <SelectTrigger id="defaultLinkExpiry" className="text-left h-10">
                    <SelectValue placeholder="Select expiry time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 day</SelectItem>
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="90">3 months</SelectItem>
                <SelectItem value="0">Never expires</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground text-left">The default expiry time for shared links</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5 bg-primary/5">
            <div className="space-y-0.5 text-left flex-1">
              <Label htmlFor="requireReauth" className="text-sm font-medium">Require reauthentication for sensitive operations</Label>
              <p className="text-xs text-muted-foreground">Request password when changing security settings (it is recommended to enable it)</p>
            </div>
            <Switch
              id="requireReauth"
              checked={settings.requireReauth}
              onCheckedChange={(checked) => setSettings({ ...settings, requireReauth: checked })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5 bg-primary/5">
            <div className="space-y-0.5 text-left flex-1">
              <Label htmlFor="loginAlerts" className="text-sm font-medium">Login alerts</Label>
              <p className="text-xs text-muted-foreground">Notify you when logging in from a new device (it is recommended to enable it)</p>
            </div>
            <Switch
              id="loginAlerts"
              checked={settings.loginAlerts}
              onCheckedChange={(checked) => setSettings({ ...settings, loginAlerts: checked })}
            />
          </div>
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
