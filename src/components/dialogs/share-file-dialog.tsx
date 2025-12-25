'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Loader2, Copy, Check, Link as LinkIcon, Lock } from 'lucide-react'
import { toast } from 'sonner'

interface ShareFileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  fileId: string | null
  fileName: string
  onSuccess?: () => void
}

export function ShareFileDialog({
  open,
  onOpenChange,
  fileId,
  fileName,
  onSuccess,
}: ShareFileDialogProps) {
  const [isCreating, setIsCreating] = useState(false)
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)
  
  // Form state
  const [expiresIn, setExpiresIn] = useState('7d')
  const [password, setPassword] = useState('')
  const [permission, setPermission] = useState('download')
  const [usePassword, setUsePassword] = useState(false)

  const handleCreateLink = async () => {
    if (!fileId) return

    try {
      setIsCreating(true)
      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId,
          expiresIn,
          password: usePassword ? password : null,
          permission,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create share link')
      }

      const data = await response.json()
      setShareUrl(data.sharedLink.shareUrl)
      toast.success('Share link created successfully')
      onSuccess?.()
    } catch (error: any) {
      console.error('Error creating share link:', error)
      toast.error(error.message || 'Failed to create share link')
    } finally {
      setIsCreating(false)
    }
  }

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    toast.success('Share link copied successfully')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleClose = () => {
    setShareUrl('')
    setPassword('')
    setUsePassword(false)
    setExpiresIn('7d')
    setPermission('download')
    setCopied(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <div dir="ltr" className="space-y-6">
          <DialogHeader className="text-left">
            <DialogTitle className="text-left flex items-center gap-2">
              <LinkIcon className="h-5 w-5" />
              Share file
            </DialogTitle>
            <DialogDescription className="text-left">
              Create a share link for &quot;<span className="font-semibold">{fileName}</span>&quot;
            </DialogDescription>
          </DialogHeader>

          {!shareUrl ? (
            <div className="space-y-4">
              {/* Expiration */}
              <div className="space-y-2">
                <Label htmlFor="expiration">Expiration</Label>
                <Select value={expiresIn} onValueChange={setExpiresIn}>
                  <SelectTrigger id="expiration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1h">1 hour</SelectItem>
                    <SelectItem value="1d">1 day</SelectItem>
                    <SelectItem value="7d">7 days</SelectItem>
                    <SelectItem value="30d">30 days</SelectItem>
                    <SelectItem value="never">No expiration</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Permission */}
              <div className="space-y-2">
                <Label>Permissions</Label>
                <RadioGroup value={permission} onValueChange={setPermission}>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <RadioGroupItem value="read" id="read" />
                    <Label htmlFor="read" className="font-normal cursor-pointer">
                      View only (cannot download)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 space-x-reverse">
                    <RadioGroupItem value="download" id="download" />
                    <Label htmlFor="download" className="font-normal cursor-pointer">
                      View and download
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Password Protection */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="usePassword"
                    checked={usePassword}
                    onChange={(e) => setUsePassword(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="usePassword" className="flex items-center gap-2 cursor-pointer">
                    <Lock className="h-4 w-4" />
                    Password protection
                  </Label>
                </div>
                {usePassword && (
                  <Input
                    type="password"
                    placeholder="Enter the password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    dir="ltr"
                  />
                )}
              </div>

              {/* Create Button */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleCreateLink}
                  disabled={isCreating || (usePassword && !password.trim())}
                  className="flex-1"
                >
                  {isCreating && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                  <LinkIcon className="h-4 w-4 ml-2" />
                  Create share link
                </Button>
                <Button
                  variant="outline"
                  onClick={handleClose}
                  disabled={isCreating}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Share URL */}
              <div className="space-y-2">
                <Label>Share link</Label>
                <div className="flex gap-2">
                  <Input
                    value={shareUrl}
                    readOnly
                    dir="ltr"
                    className="font-mono text-sm"
                  />
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={handleCopyLink}
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-green-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Info */}
              <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                <p className="flex items-center justify-between">
                    <span className="text-muted-foreground">Expiration:</span>
                  <span className="font-medium">
                    {expiresIn === 'never' ? 'No expiration' : 
                     expiresIn === '1h' ? '1 hour' :
                     expiresIn === '1d' ? '1 day' :
                     expiresIn === '7d' ? '7 days' : '30 days'}
                  </span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-muted-foreground">Permissions:</span>
                  <span className="font-medium">
                    {permission === 'read' ? 'View only' : 'View and download'}
                  </span>
                </p>
                <p className="flex items-center justify-between">
                  <span className="text-muted-foreground">Password:</span>
                  <span className="font-medium">
                    {usePassword ? '✓ Protected' : '✗ Unprotected'}
                  </span>
                </p>
              </div>

              <Button onClick={handleClose} className="w-full">
                  Done
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
