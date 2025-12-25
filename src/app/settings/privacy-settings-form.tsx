"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface PrivacySettings {
  profileVisibility: string
  showOnlineStatus: boolean
  showLastActive: boolean
  allowIndexing: boolean
}

export default function PrivacySettingsForm() {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [settings, setSettings] = useState<PrivacySettings>({
    profileVisibility: "private",
    showOnlineStatus: false,
    showLastActive: false,
    allowIndexing: false,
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
        profileVisibility: data.profileVisibility || "private",
        showOnlineStatus: data.showOnlineStatus ?? false,
        showLastActive: data.showLastActive ?? false,
        allowIndexing: data.allowIndexing ?? false,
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
    <form onSubmit={handleSubmit} className="space-y-8" dir="rtl">
      <div className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="profileVisibility" className="text-sm font-medium">Profile visibility</Label>
          <Select
            value={settings.profileVisibility}
            onValueChange={(value: string) => setSettings({ ...settings, profileVisibility: value })}
          >
            <SelectTrigger id="profileVisibility" className="text-right h-10">
              <SelectValue placeholder="Select profile visibility" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="public">Public - visible to everyone</SelectItem>
              <SelectItem value="friends">Friends only</SelectItem>
              <SelectItem value="private">Private - only visible to you</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground text-right">Control who can see your profile information</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5">
            <div className="space-y-0.5 text-right flex-1">
              <Label htmlFor="showOnlineStatus" className="text-sm font-medium">Show online status</Label>
              <p className="text-xs text-muted-foreground">Allow others to see if you are online</p>
            </div>
            <Switch
              id="showOnlineStatus"
              checked={settings.showOnlineStatus}
              onCheckedChange={(checked) => setSettings({ ...settings, showOnlineStatus: checked })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5">
            <div className="space-y-0.5 text-right flex-1">
              <Label htmlFor="showLastActive" className="text-sm font-medium">Show last active</Label>
              <p className="text-xs text-muted-foreground">Allow others to see your last active time</p>
            </div>
            <Switch
              id="showLastActive"
              checked={settings.showLastActive}
              onCheckedChange={(checked) => setSettings({ ...settings, showLastActive: checked })}
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border p-3.5 md:col-span-2">
            <div className="space-y-0.5 text-right flex-1">
              <Label htmlFor="allowIndexing" className="text-sm font-medium">Allow indexing</Label>
              <p className="text-xs text-muted-foreground">Allow search engines to index your public profile</p>
            </div>
            <Switch
              id="allowIndexing"
              checked={settings.allowIndexing}
              onCheckedChange={(checked) => setSettings({ ...settings, allowIndexing: checked })}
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
