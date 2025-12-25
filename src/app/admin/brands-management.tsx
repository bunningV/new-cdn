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
import { 
  Building2, 
  Plus, 
  Edit3, 
  Trash2, 
  Search,
  Loader2,
  Users,
  UserCog,
  FileText,
  CheckCircle,
  XCircle
} from "lucide-react"
import { toast } from "sonner"
import { useDateFormatter } from "@/hooks/use-date-formatter"

interface Brand {
  id: string
  name: string
  slug: string
  description?: string | null
  logo?: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    groupBrands: number // Groups this brand belongs to
    files: number
    folders?: number
  }
  groups?: Array<{
    id: string
    name: string
    isActive: boolean
  }> // Group names this brand belongs to
}

interface BrandsManagementProps {
  onStatsChange?: () => void
}

export default function BrandsManagement({ onStatsChange }: BrandsManagementProps) {
  const { formatDate } = useDateFormatter()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    logo: '',
    isActive: true
  })

  // Load brands
  const fetchBrands = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      params.append('page', currentPage.toString())
      params.append('limit', '20')

      const response = await fetch(`/api/admin/brands?${params.toString()}`)
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to load brands')
      }

      const data = await response.json()
      if (data.success && data.data) {
        setBrands(data.data.brands || [])
        setTotal(data.data.pagination?.total || 0)
        setTotalPages(data.data.pagination?.totalPages || 1)
      } else {
        throw new Error('Invalid response format')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load brands')
      console.error('Error loading brands:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBrands()
  }, [currentPage, searchTerm])

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      logo: '',
      isActive: true
    })
    setSelectedBrand(null)
  }

  // Open add dialog
  const openAddDialog = () => {
    resetForm()
    setShowAddDialog(true)
  }

  // Open edit dialog
  const openEditDialog = (brand: Brand) => {
    setSelectedBrand(brand)
    setFormData({
      name: brand.name,
      slug: brand.slug,
      description: brand.description || '',
      logo: brand.logo || '',
      isActive: brand.isActive
    })
    setShowEditDialog(true)
  }

  // Generate slug from name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  // Handle name change and auto-generate slug
  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: prev.slug || generateSlug(name)
    }))
  }

  // Create brand
  const createBrand = async () => {
    try {
      if (!formData.name || !formData.slug) {
        toast.error('Name and slug are required')
        return
      }

      // Validate slug format
      if (!/^[a-z0-9-_]+$/.test(formData.slug)) {
        toast.error('Slug must contain only lowercase letters, numbers, hyphens, and underscores')
        return
      }

      setActionLoading('creating')
      const response = await fetch('/api/admin/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          logo: formData.logo || null,
          isActive: formData.isActive
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create brand')
      }

      toast.success('Brand created successfully')
      setShowAddDialog(false)
      resetForm()
      fetchBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create brand')
      console.error('Create brand error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Update brand
  const updateBrand = async () => {
    if (!selectedBrand) return

    try {
      if (!formData.name) {
        toast.error('Name is required')
        return
      }

      setActionLoading('updating')
      const response = await fetch(`/api/admin/brands/${selectedBrand.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          // Slug is not sent - it's read-only
          description: formData.description || null,
          logo: formData.logo || null,
          isActive: formData.isActive
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update brand')
      }

      toast.success('Brand updated successfully')
      setShowEditDialog(false)
      resetForm()
      fetchBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update brand')
      console.error('Update brand error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Delete brand
  const deleteBrand = async () => {
    if (!selectedBrand) return

    try {
      setActionLoading('deleting')
      const response = await fetch(`/api/admin/brands/${selectedBrand.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete brand')
      }

      toast.success('Brand deleted successfully')
      setShowDeleteDialog(false)
      resetForm()
      fetchBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete brand')
      console.error('Delete brand error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Toggle brand status
  const toggleBrandStatus = async (brand: Brand) => {
    try {
      const response = await fetch(`/api/admin/brands/${brand.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isActive: !brand.isActive
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update brand')
      }

      toast.success(`Brand ${!brand.isActive ? 'activated' : 'deactivated'}`)
      fetchBrands()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update brand status')
    }
  }

  return (
    <div className="space-y-4" dir="ltr">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Brand Management</h2>
          <p className="text-sm text-muted-foreground">
            Manage brands and organizations
          </p>
        </div>
        <Button onClick={openAddDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Brand
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search brands..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value)
                  setCurrentPage(1)
                }}
                className="pl-10"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Brands Table */}
      <Card>
        <CardHeader>
          <CardTitle>Brands ({total})</CardTitle>
          <CardDescription>
            All brands and organizations in the system
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : brands.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No brands found</p>
              <p className="text-sm mt-2">Create your first brand to get started</p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Groups</TableHead>
                    <TableHead>Files</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brands.map((brand) => (
                    <TableRow key={brand.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {brand.logo ? (
                            <img src={brand.logo} alt={brand.name} className="h-8 w-8 rounded" />
                          ) : (
                            <Building2 className="h-8 w-8 text-muted-foreground" />
                          )}
                          <div>
                            <div>{brand.name}</div>
                            {brand.description && (
                              <div className="text-sm text-muted-foreground">
                                {brand.description}
                              </div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {brand.slug}
                        </code>
                      </TableCell>
                      <TableCell>
                        {brand.groups && brand.groups.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {brand.groups.map((group) => (
                              <Badge 
                                key={group.id} 
                                variant={group.isActive ? "secondary" : "outline"}
                                className="text-xs"
                              >
                                {group.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-sm text-muted-foreground">No groups</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          {brand._count?.files || 0}
                        </div>
                      </TableCell>
                      <TableCell>
                        {brand.isActive ? (
                          <Badge variant="default" className="bg-green-600">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="destructive">
                            <XCircle className="h-3 w-3 mr-1" />
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {formatDate(brand.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleBrandStatus(brand)}
                            title={brand.isActive ? 'Deactivate' : 'Activate'}
                          >
                            {brand.isActive ? (
                              <XCircle className="h-4 w-4" />
                            ) : (
                              <CheckCircle className="h-4 w-4" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(brand)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedBrand(brand)
                              setShowDeleteDialog(true)
                            }}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Brand Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Brand</DialogTitle>
            <DialogDescription>
              Add a new brand or organization to the system
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
            <div>
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase() }))}
                placeholder="acme-corp"
              />
              <p className="text-xs text-muted-foreground mt-1">
                URL-friendly identifier (lowercase, numbers, hyphens, underscores only)
              </p>
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Company description"
              />
            </div>
            <div>
              <Label htmlFor="logo">Logo URL</Label>
              <Input
                id="logo"
                value={formData.logo}
                onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">Active</Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddDialog(false)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={createBrand}
                disabled={actionLoading === 'creating'}
              >
                {actionLoading === 'creating' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Brand'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Brand Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Brand</DialogTitle>
            <DialogDescription>
              Update brand information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
            <div>
              <Label htmlFor="edit-slug">Slug</Label>
              <Input
                id="edit-slug"
                value={formData.slug}
                disabled={true}
                placeholder="acme-corp"
                className="bg-muted cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Slug cannot be changed after creation to avoid conflicts in file and folder paths
              </p>
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Company description"
              />
            </div>
            <div>
              <Label htmlFor="edit-logo">Logo URL</Label>
              <Input
                id="edit-logo"
                value={formData.logo}
                onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                placeholder="https://example.com/logo.png"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="edit-isActive">Active</Label>
              <Switch
                id="edit-isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowEditDialog(false)
                  resetForm()
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={updateBrand}
                disabled={actionLoading === 'updating'}
              >
                {actionLoading === 'updating' ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Brand'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Brand</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{selectedBrand?.name}&quot;?
              {selectedBrand && ((selectedBrand._count?.groupBrands || 0) > 0 || (selectedBrand._count?.files || 0) > 0) && (
                <div className="mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded text-sm">
                  <strong>Warning:</strong> This brand is in {selectedBrand._count?.groupBrands || 0} group(s) and has {selectedBrand._count?.files || 0} file(s).
                  You cannot delete a brand with groups or files. Remove it from groups and delete all files first, or set it to inactive instead.
                </div>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false)
                resetForm()
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={deleteBrand}
              disabled={actionLoading === 'deleting' || (selectedBrand && ((selectedBrand._count?.groupBrands || 0) > 0 || (selectedBrand._count?.files || 0) > 0))}
            >
              {actionLoading === 'deleting' ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Brand'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

