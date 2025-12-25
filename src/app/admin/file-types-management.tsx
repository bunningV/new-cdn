"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { 
  FileType, 
  Plus, 
  Edit3, 
  Trash2, 
  Save,
  X,
  Loader2,
  Shield,
  Image,
  Video,
  FileText,
  Music,
  Archive
} from "lucide-react"
import { toast } from "sonner"

interface FileTypePolicy {
  id: number
  mimeType: string
  extension?: string
  category?: string
  displayName?: string
  isAllowed: boolean
  maxFileSize?: number
  requiresApproval: boolean
  scanOnUpload: boolean
  generatePreview: boolean
  icon?: string
  color?: string
  createdAt: string
  updatedAt: string
}

const categoryIcons = {
  image: Image,
  video: Video,
  document: FileText,
  audio: Music,
  archive: Archive,
  other: FileType
}

const categoryColors = {
  image: 'text-green-600',
  video: 'text-blue-600', 
  document: 'text-orange-600',
  audio: 'text-purple-600',
  archive: 'text-gray-600',
  other: 'text-gray-500'
}

export default function FileTypesManagement() {
  const [fileTypes, setFileTypes] = useState<FileTypePolicy[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showDialog, setShowDialog] = useState(false)
  const [editingType, setEditingType] = useState<FileTypePolicy | null>(null)
  const [saving, setSaving] = useState(false)

  // New/Edit file type form
  const [formData, setFormData] = useState({
    mimeType: '',
    extension: '',
    category: 'other',
    displayName: '',
    isAllowed: true,
    maxFileSize: 100, // MB
    color: '#6b7280'
  })

  // Default file types for quick setup
  const loadDefaultFileTypes = async () => {
    const defaultTypes = [
      // Images
      { mimeType: 'image/jpeg', extension: 'jpg', category: 'image', displayName: 'JPEG Image', maxFileSize: 10, generatePreview: true },
      { mimeType: 'image/png', extension: 'png', category: 'image', displayName: 'PNG Image', maxFileSize: 10, generatePreview: true },
      { mimeType: 'image/gif', extension: 'gif', category: 'image', displayName: 'GIF Image', maxFileSize: 10, generatePreview: true },
      { mimeType: 'image/webp', extension: 'webp', category: 'image', displayName: 'WebP Image', maxFileSize: 10, generatePreview: true },
      
      // Documents
      { mimeType: 'application/pdf', extension: 'pdf', category: 'document', displayName: 'PDF Document', maxFileSize: 50, generatePreview: true },
      { mimeType: 'application/msword', extension: 'doc', category: 'document', displayName: 'Word Document', maxFileSize: 50 },
      { mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', extension: 'docx', category: 'document', displayName: 'Word Document (DOCX)', maxFileSize: 50 },
      { mimeType: 'application/vnd.ms-excel', extension: 'xls', category: 'document', displayName: 'Excel Spreadsheet', maxFileSize: 50 },
      { mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', extension: 'xlsx', category: 'document', displayName: 'Excel Spreadsheet (XLSX)', maxFileSize: 50 },
      { mimeType: 'text/plain', extension: 'txt', category: 'document', displayName: 'Text File', maxFileSize: 10 },
      
      // Audio
      { mimeType: 'audio/mpeg', extension: 'mp3', category: 'audio', displayName: 'MP3 Audio', maxFileSize: 50 },
      { mimeType: 'audio/wav', extension: 'wav', category: 'audio', displayName: 'WAV Audio', maxFileSize: 100 },
      
      // Video
      { mimeType: 'video/mp4', extension: 'mp4', category: 'video', displayName: 'MP4 Video', maxFileSize: 500, generatePreview: true },
      { mimeType: 'video/mpeg', extension: 'mpeg', category: 'video', displayName: 'MPEG Video', maxFileSize: 500 },
      
      // Archives
      { mimeType: 'application/zip', extension: 'zip', category: 'archive', displayName: 'ZIP Archive', maxFileSize: 500 },
      { mimeType: 'application/x-rar-compressed', extension: 'rar', category: 'archive', displayName: 'RAR Archive', maxFileSize: 500 },
    ]

    try {
      setSaving(true)
      let successCount = 0
      let errorCount = 0

      for (const type of defaultTypes) {
        try {
          const response = await fetch('/api/admin/file-types', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...type,
              isAllowed: true,
            })
          })

          if (response.ok) {
            successCount++
          } else {
            const data = await response.json()
            // Ignore duplicate errors
            if (!data.error?.includes('exists')) {
              errorCount++
            }
          }
        } catch (error) {
          errorCount++
        }
      }

      await loadFileTypes()
      
      if (successCount > 0) {
        toast.success(`Added ${successCount} file types successfully`)
      }
      if (errorCount > 0) {
        toast.info(`${errorCount} file types already exist`)
      }
    } catch (error) {
      toast.error('Failed to load default types')
      console.error('Error loading default types:', error)
    } finally {
      setSaving(false)
    }
  }

  // Load file types
  const loadFileTypes = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/file-types')
      if (!response.ok) throw new Error('Failed to load file types')
      
      const data = await response.json()
      setFileTypes(data.fileTypes || [])
    } catch (error) {
      toast.error('Failed to load file types')
      console.error('Error loading file types:', error)
    } finally {
      setLoading(false)
    }
  }

  // Save file type
  const saveFileType = async () => {
    try {
      setSaving(true)
      const url = editingType ? `/api/admin/file-types/${editingType.id}` : '/api/admin/file-types'
      const method = editingType ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          maxFileSize: formData.maxFileSize * 1024 * 1024 // Convert MB to bytes
        })
      })

      if (!response.ok) throw new Error('Failed to save file type')
      
      toast.success(editingType ? 'File type updated' : 'File type added')
      setShowDialog(false)
      resetForm()
      loadFileTypes()
    } catch (error) {
      toast.error('Failed to save file type')
      console.error('Error saving file type:', error)
    } finally {
      setSaving(false)
    }
  }

  // Delete file type
  const deleteFileType = async (id: number) => {
    if (!confirm('Are you sure you want to delete this file type?')) return

    try {
      const response = await fetch(`/api/admin/file-types/${id}`, {
        method: 'DELETE'
      })

        if (!response.ok) throw new Error('Failed to delete file type')
      
      toast.success('File type deleted')
      loadFileTypes()
    } catch (error) {
      toast.error('Failed to delete file type')
    }
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      mimeType: '',
      extension: '',
      category: 'other',
      displayName: '',
      isAllowed: true,
      maxFileSize: 100,
      color: '#6b7280'
    })
    setEditingType(null)
  }

  // Open edit dialog
  const editFileType = (fileType: FileTypePolicy) => {
    setEditingType(fileType)
    setFormData({
      mimeType: fileType.mimeType,
      extension: fileType.extension || '',
      category: fileType.category || 'other',
      displayName: fileType.displayName || '',
      isAllowed: fileType.isAllowed,
      maxFileSize: fileType.maxFileSize ? Math.round(fileType.maxFileSize / (1024 * 1024)) : 100,
      color: fileType.color || '#6b7280'
    })
    setShowDialog(true)
  }

  // Format file size
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Not specified'
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    if (bytes === 0) return '0 Byte'
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  // Get category icon
  const getCategoryIcon = (category?: string) => {
    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || FileType
    const colorClass = categoryColors[category as keyof typeof categoryColors] || 'text-gray-500'
    return <IconComponent className={`h-4 w-4 ${colorClass}`} />
  }

  // Filter file types
  const filteredFileTypes = fileTypes.filter(ft => {
    const matchesSearch = ft.mimeType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (ft.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) || false) ||
                         (ft.extension?.toLowerCase().includes(searchTerm.toLowerCase()) || false)
    
    const matchesCategory = categoryFilter === 'all' || ft.category === categoryFilter
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'allowed' && ft.isAllowed) ||
                         (statusFilter === 'blocked' && !ft.isAllowed)

    return matchesSearch && matchesCategory && matchesStatus
  })

  useEffect(() => {
    loadFileTypes()
  }, [])

  return (
    <div className="space-y-6" dir="ltr">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-left">
          <h2 className="text-xl font-semibold">File types management</h2>
          <p className="text-sm text-muted-foreground">
            Manage allowed file types and upload policies
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={loadDefaultFileTypes} 
            disabled={saving}
            className="gap-2"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <FileType className="h-4 w-4" />
                Load default types
              </>
            )}
          </Button>
          
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button onClick={() => { resetForm(); setShowDialog(true); }} className="gap-2">
                <Plus className="h-4 w-4" />
                Add file type
              </Button>
            </DialogTrigger>
          
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="ltr">
            <DialogHeader className="text-left">
              <DialogTitle className="text-left">
                {editingType ? 'Edit file type' : 'Add new file type'}
              </DialogTitle>
              <DialogDescription className="text-left">
                Select MIME type and upload policies for the file
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mimeType" className="text-left block">MIME type *</Label>
                  <Select value={formData.mimeType} onValueChange={(value) => setFormData(prev => ({ ...prev, mimeType: value }))}>
                    <SelectTrigger className="text-left">
                      <SelectValue placeholder="Select MIME type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Images</SelectLabel>
                        <SelectItem value="image/jpeg">image/jpeg</SelectItem>
                        <SelectItem value="image/png">image/png</SelectItem>
                        <SelectItem value="image/gif">image/gif</SelectItem>
                        <SelectItem value="image/webp">image/webp</SelectItem>
                        <SelectItem value="image/svg+xml">image/svg+xml</SelectItem>
                        <SelectItem value="image/bmp">image/bmp</SelectItem>
                      </SelectGroup>
                      <SelectGroup>
                        <SelectLabel>Videos</SelectLabel>
                        <SelectItem value="video/mp4">video/mp4</SelectItem>
                        <SelectItem value="video/mpeg">video/mpeg</SelectItem>
                        <SelectItem value="video/webm">video/webm</SelectItem>
                        <SelectItem value="video/ogg">video/ogg</SelectItem>
                        <SelectItem value="video/quicktime">video/quicktime</SelectItem>
                      </SelectGroup>
                      <SelectGroup>
                        <SelectLabel>Audio</SelectLabel>
                        <SelectItem value="audio/mpeg">audio/mpeg</SelectItem>
                        <SelectItem value="audio/wav">audio/wav</SelectItem>
                        <SelectItem value="audio/ogg">audio/ogg</SelectItem>
                        <SelectItem value="audio/webm">audio/webm</SelectItem>
                      </SelectGroup>
                      <SelectGroup>
                        <SelectLabel>Documents</SelectLabel>
                        <SelectItem value="application/pdf">application/pdf</SelectItem>
                        <SelectItem value="application/msword">application/msword (.doc)</SelectItem>
                        <SelectItem value="application/vnd.openxmlformats-officedocument.wordprocessingml.document">DOCX</SelectItem>
                        <SelectItem value="application/vnd.ms-excel">Excel (.xls)</SelectItem>
                        <SelectItem value="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet">XLSX</SelectItem>
                        <SelectItem value="application/vnd.ms-powerpoint">PowerPoint (.ppt)</SelectItem>
                        <SelectItem value="application/vnd.openxmlformats-officedocument.presentationml.presentation">PPTX</SelectItem>
                        <SelectItem value="text/plain">text/plain</SelectItem>
                        <SelectItem value="text/csv">text/csv</SelectItem>
                      </SelectGroup>
                      <SelectGroup>
                        <SelectLabel>Archive</SelectLabel>
                        <SelectItem value="application/zip">application/zip</SelectItem>
                        <SelectItem value="application/x-rar-compressed">application/x-rar-compressed</SelectItem>
                        <SelectItem value="application/x-7z-compressed">application/x-7z-compressed</SelectItem>
                        <SelectItem value="application/gzip">application/gzip</SelectItem>
                        <SelectItem value="application/x-tar">application/x-tar</SelectItem>
                        <SelectItem value=" application/x-compressed">application/x-compressed</SelectItem>

                      </SelectGroup>
                      <SelectGroup>
                        <SelectLabel>Other</SelectLabel>
                        <SelectItem value="application/json">application/json</SelectItem>
                        <SelectItem value="application/xml">application/xml</SelectItem>
                        <SelectItem value="text/html">text/html</SelectItem>
                        <SelectItem value="text/css">text/css</SelectItem>
                        <SelectItem value="text/javascript">text/javascript</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="extension" className="text-left block">File extension</Label>
                  <Input
                    id="extension"
                    value={formData.extension}
                    onChange={(e) => setFormData(prev => ({ ...prev, extension: e.target.value }))}
                    placeholder="jpg"
                    className="text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="displayName" className="text-left block">Display name</Label>
                  <Input
                    id="displayName"
                    value={formData.displayName}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                    placeholder="JPEG image"
                    className="text-left"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category" className="text-left block">Category</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger className="text-left">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image">Images</SelectItem>
                      <SelectItem value="video">Videos</SelectItem>
                      <SelectItem value="document">Documents</SelectItem>
                      <SelectItem value="audio">Audio</SelectItem>
                      <SelectItem value="archive">Archive</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxFileSize" className="text-left block">File size limit (MB)</Label>
                <Input
                  id="maxFileSize"
                  type="number"
                  min="1"
                  max="5000"
                  value={formData.maxFileSize}
                  onChange={(e) => setFormData(prev => ({ ...prev, maxFileSize: parseInt(e.target.value) }))}
                  className="text-left"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <Switch
                    checked={formData.isAllowed}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isAllowed: checked }))}
                  />
                  <div className="flex-1 ml-4 text-left">
                    <Label className="text-sm font-medium">Allow upload</Label>
                    <p className="text-xs text-muted-foreground">Allow upload of this file type at the system level</p>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-orange-200 bg-orange-50/50 dark:bg-orange-950/20 p-4 opacity-60">
                  <Switch
                    checked={false}
                    disabled={true}
                  />
                  <div className="flex-1 ml-4 text-left">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-300 text-xs">
                        Disabled
                      </Badge>
                      <Label className="text-sm text-orange-900 dark:text-orange-100 font-medium">Virus scan</Label>
                    </div>
                    <p className="text-xs text-orange-700 dark:text-orange-300">This feature is not available currently</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-start">
                <Button variant="outline" onClick={() => setShowDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={saveFileType} disabled={saving || !formData.mimeType}>
                  {saving ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="ml-2 h-4 w-4" />
                      {editingType ? 'Update' : 'Add'}
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <Input
          placeholder="Search for file types..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm text-left"
        />
        
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-[140px] text-left">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="image">Images</SelectItem>
            <SelectItem value="video">Videos</SelectItem>
            <SelectItem value="document">Documents</SelectItem>
            <SelectItem value="audio">Audio</SelectItem>
            <SelectItem value="archive">Archive</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[120px] text-left">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="allowed">Allowed</SelectItem>
            <SelectItem value="blocked">Blocked</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* File Types Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">Type</TableHead>
                  <TableHead className="text-left">Category</TableHead>
                  <TableHead className="text-left">Status</TableHead>
                  <TableHead className="text-left">File size limit</TableHead>
                  <TableHead className="text-left">Policies</TableHead>
                  <TableHead className="text-left">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      <p className="mt-2">Loading...</p>
                    </TableCell>
                  </TableRow>
                ) : filteredFileTypes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <p>No file types found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredFileTypes.map((fileType) => (
                    <TableRow key={fileType.id}>
                      <TableCell>
                        <div className="text-left">
                          <div className="font-medium">{fileType.displayName || fileType.mimeType}</div>
                          <div className="text-sm text-muted-foreground">{fileType.mimeType}</div>
                          {fileType.extension && (
                            <Badge variant="outline" className="text-xs mt-1">.{fileType.extension}</Badge>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(fileType.category)}
                          <span className="capitalize">{fileType.category || 'Other'}</span>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <Badge 
                        variant={fileType.isAllowed ? "outline" : "destructive"} 
                        className={fileType.isAllowed ? "bg-green-500 text-white" : "bg-red-500"}>
                          {fileType.isAllowed ? 'Allowed' : 'Blocked'}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="text-left">
                        {formatFileSize(fileType.maxFileSize)}
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex gap-1">
                          {fileType.requiresApproval && (
                            <Badge variant="secondary" className="text-xs">
                              <Shield className="h-3 w-3 ml-1" />
                              Approval
                            </Badge>
                          )}
                          {fileType.scanOnUpload && (
                            <Badge variant="secondary" className="text-xs">Scan</Badge>
                          )}
                          {fileType.generatePreview && (
                            <Badge variant="secondary" className="text-xs">Preview</Badge>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => editFileType(fileType)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteFileType(fileType.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}