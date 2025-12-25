"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

interface FileManagementSettings {
  defaultSortBy: string
  defaultViewMode: string
  autoDeleteTrashed: number
}

export default function FileManagementSettingsForm() {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [settings, setSettings] = useState<FileManagementSettings>({
    defaultSortBy: "modified",
    defaultViewMode: "grid",
    autoDeleteTrashed: 30,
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
        defaultSortBy: data.settings?.defaultSortBy || "modified",
        defaultViewMode: data.settings?.defaultViewMode || "grid",
        autoDeleteTrashed: data.settings?.autoDeleteTrashed || 30,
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="defaultSortBy" className="text-sm font-medium">Default sort</Label>
          <Select
            value={settings.defaultSortBy}
            onValueChange={(value: string) => setSettings({ ...settings, defaultSortBy: value })}
          >
            <SelectTrigger id="defaultSortBy" className="text-left h-10">
              <SelectValue placeholder="Select sort method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name"></SelectItem>
              <SelectItem value="modified">Modified</SelectItem>
              <SelectItem value="created">Created</SelectItem>
              <SelectItem value="size">Size</SelectItem>
              <SelectItem value="type">Type</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground text-left">How do you want to sort your files by default</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="defaultViewMode" className="text-sm font-medium">Default view</Label>
          <Select
            value={settings.defaultViewMode}
            onValueChange={(value: string) => setSettings({ ...settings, defaultViewMode: value })}
          >
            <SelectTrigger id="defaultViewMode" className="text-left h-10">
              <SelectValue placeholder="Select view mode" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="grid">Grid</SelectItem>
              <SelectItem value="list">List</SelectItem>
              <SelectItem value="compact">Compact</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground text-left">How do you want to view your files by default</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="autoDeleteTrashed" className="text-sm font-medium">Retention period for deleted files</Label>
          <Input
            id="autoDeleteTrashed"
            type="number"
            min="1"
            max="365"
            value={settings.autoDeleteTrashed}
            onChange={(e) => setSettings({ ...settings, autoDeleteTrashed: parseInt(e.target.value) || 30 })}
            className="text-left h-10"
          />
          <p className="text-xs text-muted-foreground text-left">Number of days before deleting files from the trash permanently</p>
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
            "Save Changes"
          )}
        </Button>
      </div>
    </form>
  )
}
