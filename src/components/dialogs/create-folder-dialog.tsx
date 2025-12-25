'use client'

import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2 } from 'lucide-react'
import { toast } from 'sonner'

interface Brand {
  id: string
  name: string
  slug: string
}

interface CreateFolderDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  parentFolderId: string | null
  onSuccess: () => void
}

export function CreateFolderDialog({
  open,
  onOpenChange,
  parentFolderId,
  onSuccess,
}: CreateFolderDialogProps) {
  const [folderName, setFolderName] = useState('')
  const [selectedBrandId, setSelectedBrandId] = useState<string>('')
  const [brands, setBrands] = useState<Brand[]>([])
  const [loadingBrands, setLoadingBrands] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [parentBrandId, setParentBrandId] = useState<string | null>(null)

  // Fetch user's accessible brands
  useEffect(() => {
    const fetchBrands = async () => {
      if (!open) return
      
      try {
        setLoadingBrands(true)
        const response = await fetch('/api/user/brands')
        if (response.ok) {
          const data = await response.json()
          setBrands(data.brands || [])
          
          // If creating inside a parent folder, get parent's brand
          if (parentFolderId) {
            const folderResponse = await fetch(`/api/folders/${parentFolderId}`)
            if (folderResponse.ok) {
              const folderData = await folderResponse.json()
              const parentBrand = folderData.folder?.brandId
              setParentBrandId(parentBrand || null)
              // Pre-select parent's brand if available
              if (parentBrand && data.brands?.some((b: Brand) => b.id === parentBrand)) {
                setSelectedBrandId(parentBrand)
              }
            }
          }
          
          // If no parent or parent has no brand, pre-select first brand
          if (!parentFolderId && data.brands?.length > 0) {
            setSelectedBrandId(data.brands[0].id)
          }
        }
      } catch (error) {
        console.error('Error fetching brands:', error)
      } finally {
        setLoadingBrands(false)
      }
    }

    if (open) {
      fetchBrands()
    } else {
      // Reset when dialog closes
      setFolderName('')
      setSelectedBrandId('')
      setParentBrandId(null)
    }
  }, [open, parentFolderId])

  // Update selected brand when parent brand changes
  useEffect(() => {
    if (parentBrandId && brands.some(b => b.id === parentBrandId)) {
      setSelectedBrandId(parentBrandId)
    } else if (!parentBrandId && brands.length > 0) {
      setSelectedBrandId(brands[0].id)
    }
  }, [parentBrandId, brands])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!folderName.trim()) {
      toast.error('Folder name is required')
      return
    }

    try {
      setIsCreating(true)
      const response = await fetch('/api/folders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: folderName.trim(),
          parentId: parentFolderId,
          brandId: selectedBrandId || undefined, // Only send if explicitly selected
        }),
      })

      if (!response.ok) {
        throw new Error(response.statusText)
      }

      toast.success('Folder created successfully')
      setFolderName('')
      setSelectedBrandId('')
      setParentBrandId(null)
      onOpenChange(false)
      onSuccess()
    } catch (error) {
      console.error('Error creating folder:', error)
      toast.error('Failed to create folder')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <div dir="ltr" className="space-y-4">
          <DialogHeader className="text-left">
            <DialogTitle className="text-left">Create new folder</DialogTitle>
            <DialogDescription className="text-left">
              Enter the name of the new folder you want to create
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="folder-name" className="text-left">Folder name</Label>
                <Input
                  id="folder-name"
                  placeholder="Example: Documents, Images, Work files"
                  value={folderName}
                  onChange={(e) => setFolderName(e.target.value)}
                  disabled={isCreating}
                  autoFocus
                  dir="ltr"
                  className="text-left"
                />
              </div>
              
              {/* Brand selector - only show for root folders (no parent) */}
              {!parentFolderId && brands.length > 1 && (
                <div className="grid gap-2">
                  <Label htmlFor="folder-brand" className="text-left">Brand</Label>
                  <Select
                    value={selectedBrandId}
                    onValueChange={setSelectedBrandId}
                    disabled={isCreating || loadingBrands}
                  >
                    <SelectTrigger id="folder-brand" className="text-left" dir="ltr">
                      <SelectValue placeholder="Select a brand">
                        {brands.find(b => b.id === selectedBrandId)?.name || 'Select a brand'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {brands.map((brand) => (
                        <SelectItem key={brand.id} value={brand.id}>
                          {brand.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              
              {/* Show brand info for child folders (inherited from parent) */}
              {parentFolderId && parentBrandId && (
                <div className="text-xs text-muted-foreground">
                  Brand: <span className="font-medium">{brands.find(b => b.id === parentBrandId)?.name || 'Inherited from parent'}</span>
                  <span className="block mt-1">This folder will inherit the parent folder's brand.</span>
                </div>
              )}
              
              {/* Show brand info if only one brand (root folder) */}
              {!parentFolderId && brands.length === 1 && (
                <div className="text-xs text-muted-foreground">
                  Brand: <span className="font-medium">{brands[0].name}</span>
                </div>
              )}
            </div>
            <DialogFooter className="flex-row-reverse gap-2 sm:flex-row-reverse">
              <Button type="submit" disabled={isCreating}>
                {isCreating && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
                Create folder
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
            </DialogFooter>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
