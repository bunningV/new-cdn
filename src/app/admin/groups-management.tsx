"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { 
  Users, 
  Plus, 
  Edit3, 
  Trash2, 
  Search,
  Loader2,
  Building2,
  CheckCircle,
  XCircle,
  UserPlus
} from "lucide-react"
import { toast } from "sonner"
import { useDateFormatter } from "@/hooks/use-date-formatter"

interface Group {
  id: string
  name: string
  description?: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    userGroups: number
    groupBrands: number
  }
  groupBrands?: Array<{
    id: string
    brand: {
      id: string
      name: string
      slug: string
    }
  }>
}

interface Brand {
  id: string
  name: string
  slug: string
  isActive: boolean
}

  interface User {
  id: string
  name: string | null
  email: string
  brandIds?: string[] // Brands this user can access in this group (empty = no access)
  brands?: Array<{ id: string; name: string; slug: string }> // Brand details
}

interface GroupsManagementProps {
  onStatsChange?: () => void
}

export default function GroupsManagement({ onStatsChange }: GroupsManagementProps) {
  const { formatDate } = useDateFormatter()
  const [groups, setGroups] = useState<Group[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [availableBrands, setAvailableBrands] = useState<Brand[]>([]) // Brands not in any group
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [groupUsers, setGroupUsers] = useState<User[]>([]) // Users already in the selected group
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [showUsersDialog, setShowUsersDialog] = useState(false)
  const [showRemoveUserDialog, setShowRemoveUserDialog] = useState(false)
  const [showEditUserAccessDialog, setShowEditUserAccessDialog] = useState(false)
  const [userToRemove, setUserToRemove] = useState<{ id: string; name: string; email: string } | null>(null)
  const [userToEdit, setUserToEdit] = useState<User | null>(null)
  const [userAccessFormData, setUserAccessFormData] = useState<string[]>([])
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
    brandIds: [] as string[]
  })

  const [userFormData, setUserFormData] = useState({
    userIds: [] as string[],
    brandIds: [] as string[]
  })

  // Load groups
  const fetchGroups = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (searchTerm) params.append('search', searchTerm)
      params.append('page', currentPage.toString())
      params.append('limit', '20')

      const response = await fetch(`/api/admin/groups?${params.toString()}`)
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to load groups')
      }

      const data = await response.json()
      console.log('Groups API response:', data) // Debug log
      
      if (data.success && data.data) {
        setGroups(data.data.groups || [])
        setTotalPages(data.data.pagination?.totalPages || 1)
      } else {
        console.error('Invalid response format:', data)
        throw new Error('Invalid response format')
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load groups')
      console.error('Error loading groups:', error)
    } finally {
      setLoading(false)
    }
  }

  // Load all brands (for selection)
  const fetchBrands = async () => {
    try {
      const response = await fetch('/api/admin/brands?limit=1000')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data) {
          setBrands(data.data.brands || [])
        }
      }
    } catch (error) {
      console.error('Error loading brands:', error)
    }
  }

  // Load available brands (not in any group)
  const fetchAvailableBrands = async () => {
    try {
      const response = await fetch('/api/admin/brands?limit=1000')
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data) {
          const allBrands = data.data.brands || []
          // Get all brands that are already in groups
          const response2 = await fetch('/api/admin/groups?limit=1000')
          if (response2.ok) {
            const groupsData = await response2.json()
            if (groupsData.success && groupsData.data) {
              const usedBrandIds = new Set<string>()
              groupsData.data.groups.forEach((group: Group) => {
                group.groupBrands?.forEach((gb: any) => {
                  usedBrandIds.add(gb.brand.id)
                })
              })
              // Filter out brands that are already in a group (unless editing current group)
              const available = allBrands.filter((brand: Brand) => {
                if (selectedGroup && formData.brandIds.includes(brand.id)) {
                  return true // Include brands already in this group when editing
                }
                return !usedBrandIds.has(brand.id)
              })
              setAvailableBrands(available)
            } else {
              setAvailableBrands(allBrands)
            }
          } else {
            setAvailableBrands(allBrands)
          }
        }
      }
    } catch (error) {
      console.error('Error loading available brands:', error)
      setAvailableBrands(brands)
    }
  }

  // Load all users (for user assignment)
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/users?limit=1000')
      if (response.ok) {
        const data = await response.json()
        // The users API uses successResponse which returns { users: [...], pagination: {...} } directly
        // (not wrapped in { success: true, data: {...} })
        if (data.users && Array.isArray(data.users)) {
          setAllUsers(data.users)
        } else {
          console.error('Unexpected users response format:', data)
          setAllUsers([])
        }
      } else {
        const error = await response.json()
        console.error('Failed to load users:', error)
        setAllUsers([])
      }
    } catch (error) {
      console.error('Error loading users:', error)
      setAllUsers([])
    }
  }

  // Load users already in the selected group
  const fetchGroupUsers = async (groupId: string) => {
    try {
      const response = await fetch(`/api/admin/groups/${groupId}/users`)
      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data && Array.isArray(data.data.users)) {
          setGroupUsers(data.data.users)
        } else if (data.users && Array.isArray(data.users)) {
          setGroupUsers(data.users)
        } else {
          setGroupUsers([])
        }
      } else {
        setGroupUsers([])
      }
    } catch (error) {
      console.error('Error loading group users:', error)
      setGroupUsers([])
    }
  }

  useEffect(() => {
    fetchGroups()
    fetchBrands()
    fetchUsers()
  }, [currentPage, searchTerm])

  useEffect(() => {
    if (showAddDialog || showEditDialog) {
      fetchAvailableBrands()
    }
  }, [showAddDialog, showEditDialog, selectedGroup])

  useEffect(() => {
    if (showUsersDialog && selectedGroup) {
      // Fetch group users when dialog opens
      fetchGroupUsers(selectedGroup.id)
    } else if (!showUsersDialog) {
      // Clear group users when dialog closes
      setGroupUsers([])
      setUserFormData({ userIds: [], brandIds: [] })
    }
  }, [showUsersDialog, selectedGroup])

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      isActive: true,
      brandIds: []
    })
    setSelectedGroup(null)
  }

  // Open add dialog
  const openAddDialog = () => {
    resetForm()
    setShowAddDialog(true)
  }

  // Open edit dialog
  const openEditDialog = (group: Group) => {
    setSelectedGroup(group)
    setFormData({
      name: group.name,
      description: group.description || '',
      isActive: group.isActive,
      brandIds: group.groupBrands?.map(gb => gb.brand.id) || []
    })
    setShowEditDialog(true)
  }

  // Open users dialog
  const openUsersDialog = (group: Group) => {
    setSelectedGroup(group)
    setUserFormData({
      userIds: [],
      brandIds: group.groupBrands?.map(gb => gb.brand.id) || [] // Default to all brands
    })
    // Use the group parameter directly since setSelectedGroup is async
    fetchGroupUsers(group.id)
    setShowUsersDialog(true)
  }

  // Create group
  const createGroup = async () => {
    if (!formData.name.trim()) {
      toast.error('Group name is required')
      return
    }

    try {
      setActionLoading('creating')
      const response = await fetch('/api/admin/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          isActive: formData.isActive,
          brandIds: formData.brandIds
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create group')
      }

      toast.success('Group created successfully')
      setShowAddDialog(false)
      resetForm()
      fetchGroups()
      fetchAvailableBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to create group')
      console.error('Create group error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Update group
  const updateGroup = async () => {
    if (!selectedGroup || !formData.name.trim()) {
      toast.error('Group name is required')
      return
    }

    try {
      setActionLoading(selectedGroup.id)
      const response = await fetch(`/api/admin/groups/${selectedGroup.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          isActive: formData.isActive,
          brandIds: formData.brandIds
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update group')
      }

      // Check if there are existing users in the group
      const groupWithUsers = await fetch(`/api/admin/groups/${selectedGroup.id}/users`).then(r => r.json())
      const hasUsers = groupWithUsers.success && groupWithUsers.data?.users?.length > 0

      if (hasUsers) {
        toast.success('Group updated successfully. Note: Existing users may need brand access updates.', {
          duration: 5000,
        })
      } else {
        toast.success('Group updated successfully')
      }

      setShowEditDialog(false)
      resetForm()
      fetchGroups()
      fetchAvailableBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update group')
      console.error('Update group error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Delete group
  const deleteGroup = async () => {
    if (!selectedGroup) return

    try {
      setActionLoading(selectedGroup.id)
      const response = await fetch(`/api/admin/groups/${selectedGroup.id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to delete group')
      }

      toast.success('Group deleted successfully')
      setShowDeleteDialog(false)
      resetForm()
      fetchGroups()
      fetchAvailableBrands()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete group')
      console.error('Delete group error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Add users to group
  const addUsersToGroup = async () => {
    if (!selectedGroup || userFormData.userIds.length === 0) {
      toast.error('Please select at least one user')
      return
    }

    try {
      setActionLoading('adding-users')
      const response = await fetch(`/api/admin/groups/${selectedGroup.id}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userIds: userFormData.userIds,
          brandIds: userFormData.brandIds.length > 0 ? userFormData.brandIds : undefined
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to add users to group')
      }

      toast.success('Users added to group successfully')
      setUserFormData({ userIds: [], brandIds: [] })
      // Refresh group users list
      if (selectedGroup) {
        fetchGroupUsers(selectedGroup.id)
      }
      fetchGroups()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add users to group')
      console.error('Add users error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Open remove user confirmation dialog
  const openRemoveUserDialog = (user: { id: string; name: string | null; email: string }) => {
    setUserToRemove({
      id: user.id,
      name: user.name || 'User',
      email: user.email,
    })
    setShowRemoveUserDialog(true)
  }

  // Remove user from group (after confirmation)
  const removeUserFromGroup = async () => {
    if (!selectedGroup || !userToRemove) return

    try {
      setActionLoading(`removing-${userToRemove.id}`)
      const response = await fetch(`/api/admin/groups/${selectedGroup.id}/users?userId=${userToRemove.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to remove user from group')
      }

      toast.success(`${userToRemove.name} removed from group successfully`)
      // Close dialog and reset
      setShowRemoveUserDialog(false)
      setUserToRemove(null)
      // Refresh group users list
      fetchGroupUsers(selectedGroup.id)
      fetchGroups()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove user from group')
      console.error('Remove user error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Open edit user access dialog
  const openEditUserAccessDialog = (user: User) => {
    setUserToEdit(user)
    // Set their current brandIds (empty array means no access)
    setUserAccessFormData(user.brandIds || [])
    setShowEditUserAccessDialog(true)
  }

  // Update user brand access
  const updateUserBrandAccess = async () => {
    if (!selectedGroup || !userToEdit) return

    try {
      setActionLoading(`updating-${userToEdit.id}`)
      const response = await fetch(`/api/admin/groups/${selectedGroup.id}/users`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userToEdit.id,
          brandIds: userAccessFormData.length > 0 ? userAccessFormData : undefined
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update user brand access')
      }

      toast.success(`Brand access updated for ${userToEdit.name || userToEdit.email}`)
      setShowEditUserAccessDialog(false)
      setUserToEdit(null)
      setUserAccessFormData([])
      // Refresh group users list
      fetchGroupUsers(selectedGroup.id)
      fetchGroups()
      onStatsChange?.()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user brand access')
      console.error('Update user access error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-4" dir="ltr">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">Group management</h2>
          <Badge variant="outline">{groups.length} groups</Badge>
        </div>
        
        <Button 
          className="md:w-auto w-full gap-2"
          onClick={openAddDialog}
        >
          <Plus className="h-4 w-4" />
          Create group
        </Button>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm">
        <div className="relative">
          <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search groups..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-8"
          />
        </div>
      </div>

      {/* Groups Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">Name</TableHead>
                  <TableHead className="text-left">Description</TableHead>
                  <TableHead className="text-left">Brands</TableHead>
                  <TableHead className="text-left">Users</TableHead>
                  <TableHead className="text-left">Status</TableHead>
                  <TableHead className="text-left">Created</TableHead>
                  <TableHead className="text-left">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      <p className="mt-2">Loading...</p>
                    </TableCell>
                  </TableRow>
                ) : groups.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <p>No groups found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  groups.map((group) => (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {group.description || '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {group.groupBrands && group.groupBrands.length > 0 ? (
                            group.groupBrands.map((gb) => (
                              <Badge key={gb.id} variant="outline">
                                {gb.brand.name}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">No brands</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {group._count?.userGroups || 0} users
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {group.isActive ? (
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
                        {formatDate(group.createdAt, true)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => openUsersDialog(group)}
                            title="Manage users"
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => openEditDialog(group)}
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                            onClick={() => {
                              setSelectedGroup(group)
                              setShowDeleteDialog(true)
                            }}
                            title="Delete"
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {/* Add Group Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="ltr">
          <DialogHeader>
            <DialogTitle>Create new group</DialogTitle>
            <DialogDescription>
              Create a new group and assign brands to it. Each brand can only belong to one group.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="name">Group name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter group name"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter description (optional)"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label>Assign brands to group</Label>
              <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                {availableBrands.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No available brands (all brands are already in groups)</p>
                ) : (
                  <div className="space-y-2">
                    {availableBrands.map((brand) => (
                      <div key={brand.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`brand-${brand.id}`}
                          checked={formData.brandIds.includes(brand.id)}
                          onCheckedChange={(checked: boolean) => {
                            if (checked) {
                              setFormData({
                                ...formData,
                                brandIds: [...formData.brandIds, brand.id]
                              })
                            } else {
                              setFormData({
                                ...formData,
                                brandIds: formData.brandIds.filter(id => id !== brand.id)
                              })
                            }
                          }}
                        />
                        <Label
                          htmlFor={`brand-${brand.id}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {brand.name} ({brand.slug})
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {formData.brandIds.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formData.brandIds.length} brand(s) selected
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2 text-left">
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label htmlFor="isActive">Active</Label>
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={createGroup} 
                disabled={actionLoading === 'creating'}
                className="flex-1"
              >
                {actionLoading === 'creating' ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create group'
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowAddDialog(false)}
                disabled={actionLoading === 'creating'}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Group Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="ltr">
          <DialogHeader>
            <DialogTitle>Edit group</DialogTitle>
            <DialogDescription>
              Update group details and brand assignments.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="edit-name">Group name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Enter group name"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label htmlFor="edit-description">Description</Label>
              <Input
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Enter description (optional)"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label>Assign brands to group</Label>
              <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                {availableBrands.length === 0 && formData.brandIds.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No available brands</p>
                ) : (
                  <div className="space-y-2">
                    {/* Show currently assigned brands first */}
                    {brands
                      .filter(b => formData.brandIds.includes(b.id))
                      .map((brand) => (
                        <div key={brand.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`edit-brand-${brand.id}`}
                            checked={formData.brandIds.includes(brand.id)}
                            onCheckedChange={(checked: boolean) => {
                              if (checked) {
                                setFormData({
                                  ...formData,
                                  brandIds: [...formData.brandIds, brand.id]
                                })
                              } else {
                                setFormData({
                                  ...formData,
                                  brandIds: formData.brandIds.filter(id => id !== brand.id)
                                })
                              }
                            }}
                          />
                          <Label
                            htmlFor={`edit-brand-${brand.id}`}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {brand.name} ({brand.slug})
                          </Label>
                        </div>
                      ))}
                    {/* Show available brands */}
                    {availableBrands.map((brand) => (
                      <div key={brand.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`edit-brand-${brand.id}`}
                          checked={formData.brandIds.includes(brand.id)}
                          onCheckedChange={(checked: boolean) => {
                            if (checked) {
                              setFormData({
                                ...formData,
                                brandIds: [...formData.brandIds, brand.id]
                              })
                            } else {
                              setFormData({
                                ...formData,
                                brandIds: formData.brandIds.filter(id => id !== brand.id)
                              })
                            }
                          }}
                        />
                        <Label
                          htmlFor={`edit-brand-${brand.id}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {brand.name} ({brand.slug})
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {formData.brandIds.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {formData.brandIds.length} brand(s) selected
                </p>
              )}
            </div>

            <div className="flex items-center space-x-2 text-left">
              <Switch
                id="edit-isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
              />
              <Label htmlFor="edit-isActive">Active</Label>
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={updateGroup} 
                disabled={actionLoading === selectedGroup?.id}
                className="flex-1"
              >
                {actionLoading === selectedGroup?.id ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Save changes'
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowEditDialog(false)}
                disabled={actionLoading === selectedGroup?.id}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Users Dialog */}
      <Dialog open={showUsersDialog} onOpenChange={(open) => {
        setShowUsersDialog(open)
        if (!open) {
          // Reset when dialog closes
          setGroupUsers([])
          setUserFormData({ userIds: [], brandIds: [] })
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="ltr">
          <DialogHeader>
            <DialogTitle>Add users to group</DialogTitle>
            <DialogDescription>
              Select users to add to this group and choose which brands they can access.
              {selectedGroup?.groupBrands && selectedGroup.groupBrands.length > 0 && (
                <span className="block mt-1 text-xs text-muted-foreground">
                  Users must explicitly select brands to gain access. If no brands are selected, users will have NO access to any brands in this group.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2 text-left">
              <Label>Select users *</Label>
              {/* Show users already in group with their brand access */}
              {groupUsers.length > 0 && (
                <div className="mb-4 p-4 bg-muted/50 rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">
                      Users in this group ({groupUsers.length}):
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Click "Edit" to manage brand access
                    </p>
                  </div>
                  <div className="space-y-2">
                    {groupUsers.map((user) => (
                      <div 
                        key={user.id} 
                        className="flex items-start justify-between p-2 bg-background rounded border hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium">
                              {user.name || 'No name'} ({user.email})
                            </span>
                            {(!user.brandIds || user.brandIds.length === 0) && (
                              <Badge variant="destructive" className="text-xs">
                                No access
                              </Badge>
                            )}
                          </div>
                          {user.brands && user.brands.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {user.brands.map((brand) => (
                                <Badge key={brand.id} variant="secondary" className="text-xs">
                                  {brand.name}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {(!user.brands || user.brands.length === 0) && (
                            <span className="text-xs text-muted-foreground">No brand access</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-xs"
                            onClick={() => openEditUserAccessDialog(user)}
                            disabled={actionLoading !== null}
                          >
                            <Edit3 className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                            onClick={() => openRemoveUserDialog(user)}
                            disabled={actionLoading !== null}
                            title="Remove user from group"
                          >
                            <XCircle className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="border rounded-lg p-4 max-h-40 overflow-y-auto">
                {(() => {
                  // Filter out users already in the group
                  const availableUsers = allUsers.filter(
                    (user) => !groupUsers.some((gu) => gu.id === user.id)
                  )
                  
                  if (availableUsers.length === 0) {
                    return (
                      <p className="text-sm text-muted-foreground">
                        {groupUsers.length > 0 
                          ? 'All users are already in this group' 
                          : 'No users available'}
                      </p>
                    )
                  }
                  
                  return (
                    <div className="space-y-2">
                      {availableUsers.map((user) => (
                        <div key={user.id} className="flex items-center space-x-2">
                          <Checkbox
                            id={`user-${user.id}`}
                            checked={userFormData.userIds.includes(user.id)}
                            onCheckedChange={(checked: boolean) => {
                              if (checked) {
                                setUserFormData({
                                  ...userFormData,
                                  userIds: [...userFormData.userIds, user.id]
                                })
                              } else {
                                setUserFormData({
                                  ...userFormData,
                                  userIds: userFormData.userIds.filter(id => id !== user.id)
                                })
                              }
                            }}
                          />
                          <Label
                            htmlFor={`user-${user.id}`}
                            className="text-sm font-normal cursor-pointer"
                          >
                            {user.name || 'No name'} ({user.email})
                          </Label>
                        </div>
                      ))}
                    </div>
                  )
                })()}
              </div>
              {userFormData.userIds.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  {userFormData.userIds.length} user(s) selected
                </p>
              )}
            </div>

            {selectedGroup?.groupBrands && selectedGroup.groupBrands.length > 0 && (
              <div className="space-y-2 text-left">
                <Label>Select brands *</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Users must select at least one brand to gain access. If no brands are selected, users will have NO access.
                </p>
                <div className="border rounded-lg p-4 max-h-40 overflow-y-auto">
                  <div className="space-y-2">
                    {selectedGroup.groupBrands.map((gb) => (
                      <div key={gb.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`user-brand-${gb.brand.id}`}
                          checked={userFormData.brandIds.includes(gb.brand.id)}
                          onCheckedChange={(checked: boolean) => {
                            if (checked) {
                              setUserFormData({
                                ...userFormData,
                                brandIds: [...userFormData.brandIds, gb.brand.id]
                              })
                            } else {
                              setUserFormData({
                                ...userFormData,
                                brandIds: userFormData.brandIds.filter(id => id !== gb.brand.id)
                              })
                            }
                          }}
                        />
                        <Label
                          htmlFor={`user-brand-${gb.brand.id}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {gb.brand.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                {userFormData.brandIds.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {userFormData.brandIds.length} brand(s) selected
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={addUsersToGroup} 
                disabled={actionLoading === 'adding-users'}
                className="flex-1"
              >
                {actionLoading === 'adding-users' ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add users'
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowUsersDialog(false)}
                disabled={actionLoading === 'adding-users'}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit User Access Dialog */}
      <Dialog open={showEditUserAccessDialog} onOpenChange={(open) => {
        setShowEditUserAccessDialog(open)
        if (!open) {
          setUserToEdit(null)
          setUserAccessFormData([])
        }
      }}>
        <DialogContent className="max-w-lg" dir="ltr">
          <DialogHeader>
            <DialogTitle>Edit Brand Access</DialogTitle>
            <DialogDescription>
              Update brand access for {userToEdit?.name || userToEdit?.email || 'this user'} in this group.
              {selectedGroup?.groupBrands && selectedGroup.groupBrands.length > 0 && (
                <span className="block mt-1 text-xs text-muted-foreground">
                  Users must explicitly select brands to gain access. If no brands are selected, the user will have NO access to any brands in this group.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {selectedGroup?.groupBrands && selectedGroup.groupBrands.length > 0 ? (
              <div className="space-y-2 text-left">
                <Label>Select brands *</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Select at least one brand to grant access. If no brands are selected, the user will have NO access.
                </p>
                <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                  <div className="space-y-2">
                    {selectedGroup.groupBrands.map((gb) => (
                      <div key={gb.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`edit-user-brand-${gb.brand.id}`}
                          checked={userAccessFormData.includes(gb.brand.id)}
                          onCheckedChange={(checked: boolean) => {
                            if (checked) {
                              setUserAccessFormData([...userAccessFormData, gb.brand.id])
                            } else {
                              setUserAccessFormData(userAccessFormData.filter(id => id !== gb.brand.id))
                            }
                          }}
                        />
                        <Label
                          htmlFor={`edit-user-brand-${gb.brand.id}`}
                          className="text-sm font-normal cursor-pointer"
                        >
                          {gb.brand.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
                {userAccessFormData.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {userAccessFormData.length} brand(s) selected
                  </p>
                )}
                {userAccessFormData.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    No brands selected - user will have NO access to any brands in this group
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No brands in this group yet. Add brands to the group first.
              </p>
            )}

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={updateUserBrandAccess} 
                disabled={actionLoading !== null || !selectedGroup?.groupBrands || selectedGroup.groupBrands.length === 0}
                className="flex-1"
              >
                {actionLoading !== null ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update Access'
                )}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowEditUserAccessDialog(false)}
                disabled={actionLoading !== null}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent dir="ltr">
          <DialogHeader>
            <DialogTitle>Delete group</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedGroup?.name}"? This will remove all user-group associations and brand-group associations. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-4">
            <Button 
              variant="destructive"
              onClick={deleteGroup}
              disabled={actionLoading === selectedGroup?.id}
              className="flex-1"
            >
              {actionLoading === selectedGroup?.id ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteDialog(false)}
              disabled={actionLoading === selectedGroup?.id}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Remove User Confirmation Dialog */}
      <Dialog open={showRemoveUserDialog} onOpenChange={setShowRemoveUserDialog}>
        <DialogContent dir="ltr" className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove user from group</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove <strong>{userToRemove?.name || userToRemove?.email}</strong> from the group &quot;{selectedGroup?.name}&quot;?
              <br />
              <span className="text-xs text-muted-foreground mt-2 block">
                This will also remove their brand access within this group. This action cannot be undone.
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 pt-4">
            <Button 
              variant="destructive"
              onClick={removeUserFromGroup}
              disabled={actionLoading === `removing-${userToRemove?.id}`}
              className="flex-1"
            >
              {actionLoading === `removing-${userToRemove?.id}` ? (
                <>
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                'Remove user'
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => {
                setShowRemoveUserDialog(false)
                setUserToRemove(null)
              }}
              disabled={actionLoading === `removing-${userToRemove?.id}`}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

