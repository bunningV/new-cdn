"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useDateFormatter } from "@/hooks/use-date-formatter"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  Ban, 
  CheckCircle, 
  UserCheck, 
  UserX,
  MoreHorizontal,
  Loader2,
  Eye
} from "lucide-react"
import { toast } from "sonner"

interface User {
  id: string
  name: string
  email: string
  isActive: boolean
  status: string
  accountStatus?: 'active' | 'suspended' | 'disabled'
  suspendedAt?: string | null
  suspendedReason?: string | null
  lastLoginAt?: string | null
  createdAt: string
  avatarUrl?: string | null
  roles: Array<{ 
    id: number
    userId: string
    roleId: number
    role: { 
      id: number
      name: string 
    } 
  }>
  storageQuota: {
    quotaBytes: number
    usedBytes: number
    utilization: number
  }
  stats: {
    filesCount: number
    foldersCount: number
  }
  groups?: Array<{
    id: string
    name: string
  }> | null
}

interface UsersManagementProps {
  onStatsChange: () => void
}

export default function UsersManagement({ onStatsChange }: UsersManagementProps) {
  const { formatDate } = useDateFormatter()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [roleFilter, setRoleFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [showUserDialog, setShowUserDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    storageQuotaGB: 10,
    role: 'user'
  })
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    password: '',
    storageQuotaGB: 10,
    role: 'user'
  })

  // Format bytes
  const formatBytes = (bytes: string | bigint | number) => {
    const bytesValue = typeof bytes === 'string' ? BigInt(bytes) : typeof bytes === 'number' ? BigInt(bytes) : bytes
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    if (bytesValue === BigInt(0)) return '0 Byte'
    const i = Math.floor(Math.log(Number(bytesValue)) / Math.log(1024))
    return Math.round(Number(bytesValue) / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i]
  }

  // Fetch groups
  const fetchGroups = async () => {
    try {
      const response = await fetch('/api/admin/groups?limit=1000')
      // Groups are now managed from the Groups page only
    } catch (error) {
      console.error('Error loading groups:', error)
    }
  }

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        search: searchTerm,
        status: statusFilter,
        role: roleFilter
      })

      const response = await fetch(`/api/admin/users?${params}`)
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || errorData.message || 'Failed to load users')
      }

      const data = await response.json()
      // Handle both response formats: { users, pagination } or { success: true, data: { users, pagination } }
      const users = data.users || data.data?.users || []
      const pagination = data.pagination || data.data?.pagination || {}
      setUsers(users)
      setTotalPages(pagination.pages || 1)
    } catch (error) {
      toast.error('Failed to load users')
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  // Update user status
  const updateUserStatus = async (userId: string, status: 'active' | 'suspended' | 'disabled', reason?: string) => {
    try {
      setActionLoading(userId)
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          accountStatus: status,
          isActive: status === 'active',
          suspendedReason: reason 
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to update user status')
      }

      toast.success('User status updated successfully')
      fetchUsers()
      onStatsChange()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user status')
      console.error('Update status error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Update user details
  const updateUser = async () => {
    if (!selectedUser) return
    
    try {
      setActionLoading(selectedUser.id)
      const response = await fetch(`/api/admin/users/${selectedUser.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editForm.name,
          email: editForm.email,
          storageQuotaBytes: editForm.storageQuotaGB * 1024 * 1024 * 1024,
          role: editForm.role
        })
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Failed to update user details')
      }

      toast.success('User details updated successfully')
      setShowEditDialog(false)
      fetchUsers()
      onStatsChange()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update user details')
      console.error('Update user error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Open edit dialog
  const openEditDialog = (user: User) => {
    setSelectedUser(user)
    setEditForm({
      name: user.name || '',
      email: user.email,
      storageQuotaGB: Math.round(user.storageQuota.quotaBytes / (1024 * 1024 * 1024)),
      role: user.roles[0]?.role?.name || 'user'
    })
    setShowEditDialog(true)
  }

  // Create new user
  const createUser = async () => {
    try {
      // Validate form
      if (!addForm.name || !addForm.email || !addForm.password) {
        toast.error('All fields are required')
        return
      }

      if (addForm.password.length < 6) {
        toast.error('Password must be at least 6 characters')
        return
      }

      setActionLoading('creating')
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addForm.name,
          email: addForm.email,
          password: addForm.password,
          storageQuotaBytes: addForm.storageQuotaGB * 1024 * 1024 * 1024,
          role: addForm.role
        })
      })

      if (!response.ok) {
        const error = await response.json()
        const errorMessage = error.error || error.message || 'Failed to add user'
        console.error('Create user error:', error)
        throw new Error(errorMessage)
      }

      toast.success('User added successfully')
      setShowAddDialog(false)
      // Reset form
      setAddForm({
        name: '',
        email: '',
        password: '',
        storageQuotaGB: 10,
        role: 'user'
      })
      fetchUsers()
      onStatsChange()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add user')
      console.error('Create user error:', error)
    } finally {
      setActionLoading(null)
    }
  }

  // Get status badge
  const getStatusBadge = (user: User) => {
    const status = user.status || user.accountStatus
    if (!user.isActive || status !== 'active') {
      return <Badge variant="destructive">Inactive</Badge>
    }
    return <Badge variant="default" className="bg-green-600">Active</Badge>
  }

  // Get role badge
  const getRoleBadge = (roles: Array<{ id: number; role: { name: string } }>) => {
    const roleName = roles[0]?.role?.name || 'user'
    const lowerRoleName = roleName.toLowerCase()
    
    if (lowerRoleName === 'superadmin') {
      return <Badge variant="default" className="bg-purple-600">SuperAdmin</Badge>
    } else if (lowerRoleName === 'admin') {
      return <Badge variant="default">Admin</Badge>
    } else {
      return <Badge variant="secondary">User</Badge>
    }
  }

  useEffect(() => {
    fetchGroups()
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [currentPage, searchTerm, statusFilter, roleFilter])

  return (
    <div className="space-y-4" dir="ltr">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold">User management</h2>
          <Badge variant="outline">{users.length} users</Badge>
        </div>
        
        <Button 
          className="md:w-auto w-full gap-2"
          onClick={() => setShowAddDialog(true)}
        >
          <Plus className="h-4 w-4" />
          Add new user
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="flex-1 max-w-sm">
          <div className="relative">
            <Search className="absolute right-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-8"
            />
          </div>
        </div>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
          </SelectContent>
        </Select>

        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="superadmin">SuperAdmin</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
            <SelectItem value="user">User</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-left">User</TableHead>
                  <TableHead className="text-left">Groups</TableHead>
                  <TableHead className="text-left">Status</TableHead>
                  <TableHead className="text-left">Role</TableHead>
                  <TableHead className="text-left">Storage</TableHead>
                  <TableHead className="text-left">Files</TableHead>
                  <TableHead className="text-left">Last login</TableHead>
                  <TableHead className="text-left">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                      <p className="mt-2">Loading...</p>
                    </TableCell>
                  </TableRow>
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      <p>No users found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium text-left">{user.name || 'Not specified'}</div>
                          <div className="text-sm text-muted-foreground text-left">{user.email}</div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {user.groups && user.groups.length > 0 ? (
                            user.groups.map((group: any) => (
                              <Badge key={group.id} variant="outline">{group.name}</Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">No groups</span>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>{getStatusBadge(user)}</TableCell>
                      
                      <TableCell>{getRoleBadge(user.roles)}</TableCell>
                      
                      <TableCell>
                        <div className="text-left">
                          <div className="text-sm">{formatBytes(user.storageQuota.usedBytes)}</div>
                          <div className="text-xs text-muted-foreground">
                          Limit {formatBytes(user.storageQuota.quotaBytes)} (%{user.storageQuota.utilization})
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell className="text-left">{user.stats.filesCount}</TableCell>
                      
                      <TableCell className="text-left">
                        {user.lastLoginAt ? (
                          <div className="text-sm">
                            <div>{formatDate(user.lastLoginAt, true)}</div>
                          </div>
                        ) : (
                          'No login recorded'
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <TooltipProvider>
                          <div className="flex items-center gap-1">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => {
                                    setSelectedUser(user)
                                    setShowUserDialog(true)
                                  }}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>View details</TooltipContent>
                            </Tooltip>
                            
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  className="h-8 w-8 p-0"
                                  onClick={() => openEditDialog(user)}
                                >
                                  <Edit3 className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>Edit</TooltipContent>
                            </Tooltip>
                            
                            {user.isActive ? (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                    onClick={() => updateUserStatus(user.id, 'suspended', 'User suspended from dashboard')}
                                    disabled={actionLoading === user.id}
                                  >
                                    {actionLoading === user.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <Ban className="h-4 w-4" />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Suspend user</TooltipContent>
                              </Tooltip>
                            ) : (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50"
                                    onClick={() => updateUserStatus(user.id, 'active')}
                                    disabled={actionLoading === user.id}
                                  >
                                    {actionLoading === user.id ? (
                                      <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                      <CheckCircle className="h-4 w-4" />
                                    )}
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>Enable user</TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TooltipProvider>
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

      {/* User Details Dialog */}
      <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="ltr">
          <DialogHeader>
            <DialogTitle className="text-left">User details</DialogTitle>
            <DialogDescription className="text-left">
              Detailed information about the user and their statistics
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="text-left">
                  <Label>Name</Label>
                  <p className="text-sm font-medium">{selectedUser.name || 'Not specified'}</p>
                </div>
                <div className="text-left">
                  <Label>Email</Label>
                  <p className="text-sm font-medium">{selectedUser.email}</p>
                </div>
                <div className="text-left">
                  <Label>Status</Label>
                  <div className="mt-1">{getStatusBadge(selectedUser)}</div>
                </div>
                <div className="text-left">
                  <Label>Role</Label>
                  <div className="mt-1">{getRoleBadge(selectedUser.roles)}</div>
                </div>
              </div>

              {/* Storage Stats */}
              <div className="text-left">
                <Label>Storage statistics</Label>
                <div className="mt-2 p-4 border rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm text-left">
                    <div>
                      <span className="text-muted-foreground">Used space:</span>
                      <p className="font-medium">{formatBytes(selectedUser.storageQuota.usedBytes)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Total space:</span>
                      <p className="font-medium">{formatBytes(selectedUser.storageQuota.quotaBytes)}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Usage percentage:</span>
                      <p className="font-medium">%{selectedUser.storageQuota.utilization}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Stats */}
              <div className="text-left">
                <Label>Activity statistics</Label>
                <div className="mt-2 grid grid-cols-2 gap-4">
                  <div className="p-3 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedUser.stats.filesCount}</div>
                    <p className="text-xs text-muted-foreground">File</p>
                  </div>
                  <div className="p-3 border rounded-lg text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedUser.stats.foldersCount}</div>
                    <p className="text-xs text-muted-foreground">Folder</p>
                  </div>
                </div>
              </div>

              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4 text-sm text-left">
                <div>
                  <Label>Creation date</Label>
                  <p className="font-medium">{formatDate(selectedUser.createdAt)}</p>
                </div>
                <div>
                  <Label>Last login</Label>
                  <p className="font-medium">
                    {selectedUser.lastLoginAt ? 
                      formatDate(selectedUser.lastLoginAt) : 
                      'No login recorded'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md" dir="ltr">
          <DialogHeader>
            <DialogTitle className="text-left">Edit user details</DialogTitle>
            <DialogDescription className="text-left">
              Edit user details and permissions
            </DialogDescription>
          </DialogHeader>
          
          {selectedUser && (
            <div className="space-y-4 py-4">
              <div className="space-y-2 text-left">
                <Label htmlFor="edit-name">Name</Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  placeholder="Enter user name"
                  className="text-left"
                />
              </div>

              <div className="space-y-2 text-left">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  placeholder="Enter email"
                  className="text-left"
                />
              </div>

              <div className="space-y-2 text-left">
                <Label htmlFor="edit-quota">Storage capacity (GB)</Label>
                <Input
                  id="edit-quota"
                  type="number"
                  min="1"
                  value={editForm.storageQuotaGB}
                  onChange={(e) => setEditForm({ ...editForm, storageQuotaGB: parseInt(e.target.value) || 10 })}
                  className="text-left"
                />
              </div>

              <div className="space-y-2 text-left">
                <Label htmlFor="edit-role">Role</Label>
                <Select value={editForm.role} onValueChange={(value) => setEditForm({ ...editForm, role: value })}>
                  <SelectTrigger id="edit-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="superadmin">SuperAdmin</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 text-left">
                <Label>Groups (Read-only)</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  To manage group assignments, go to Admin → Groups. Users get brand access through their groups.
                </p>
                <div className="border rounded-lg p-4 max-h-60 overflow-y-auto">
                  {selectedUser?.groups && selectedUser.groups.length > 0 ? (
                    <div className="space-y-2">
                      {selectedUser.groups.map((group: any) => (
                        <div key={group.id} className="flex items-center space-x-2">
                          <Badge variant="outline">{group.name}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No groups assigned</p>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={updateUser} 
                  disabled={actionLoading === selectedUser.id}
                  className="flex-1"
                >
                  {actionLoading === selectedUser.id ? (
                    <>
                      <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save changes'
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowEditDialog(false)}
                  disabled={actionLoading === selectedUser.id}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Add User Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md" dir="ltr">
          <DialogHeader>
            <DialogTitle className="text-left">Add new user</DialogTitle>
            <DialogDescription className="text-left">
              Enter the details of the new user
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2 text-left">
              <Label htmlFor="add-name">Name *</Label>
              <Input
                id="add-name"
                value={addForm.name}
                onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                placeholder="Enter user name"
                className="text-left"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label htmlFor="add-email">Email *</Label>
              <Input
                id="add-email"
                type="email"
                value={addForm.email}
                onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                placeholder="Enter email"
                className="text-left"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label htmlFor="add-password">Password *</Label>
              <Input
                id="add-password"
                type="password"
                value={addForm.password}
                onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                placeholder="Enter password (at least 6 characters)"
                className="text-left"
              />
            </div>

            <div className="space-y-2 text-left">
                <Label htmlFor="add-quota">Storage capacity (GB)</Label>
              <Input
                id="add-quota"
                type="number"
                min="1"
                value={addForm.storageQuotaGB}
                onChange={(e) => setAddForm({ ...addForm, storageQuotaGB: parseInt(e.target.value) || 10 })}
                className="text-left"
              />
            </div>

            <div className="space-y-2 text-left">
              <Label htmlFor="add-role">Role</Label>
              <Select value={addForm.role} onValueChange={(value) => setAddForm({ ...addForm, role: value })}>
                <SelectTrigger id="add-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="user">User</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="superadmin">SuperAdmin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 text-left">
              <Label>Groups</Label>
              <p className="text-xs text-muted-foreground mb-2">
                Groups are managed from Admin → Groups. After creating a user, add them to groups from the Groups page where you can also select which brands they can access.
              </p>
              <div className="border rounded-lg p-4 bg-muted/50">
                <p className="text-sm text-muted-foreground">
                  Go to Groups page to assign this user to groups after creation.
                </p>
              </div>
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                onClick={createUser} 
                disabled={actionLoading === 'creating'}
                className="flex-1"
              >
                {actionLoading === 'creating' ? (
                  <>
                    <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add user'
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
    </div>
  )
}