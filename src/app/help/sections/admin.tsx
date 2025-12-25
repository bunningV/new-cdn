import { Separator } from '@/components/ui/separator'
import { Shield, Users, Settings, BarChart3, HardDrive, FileType, Eye, UserX, UserCheck, AlertTriangle, CheckCircle2 } from 'lucide-react'

export function AdminSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Admin Dashboard</h3>
        <p className="text-muted-foreground leading-relaxed">
          Manage the system, users and settings - available only for users with Admin role.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Access to the dashboard</h3>
        <div className="border-2 border-purple-500/30 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
          <div className="flex items-start gap-3">
            <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">Access requirements</h4>
              <p className="text-sm text-muted-foreground mb-3">
                The dashboard is available only for users with "admin" role in the system
              </p>
              <div className="bg-background/80 p-3 rounded border">
                <p className="text-sm mb-2"><strong>How to check permissions:</strong></p>
                <p className="text-sm text-muted-foreground">
                  Permissions are automatically checked from the user's role when accessing any admin page. If you are not an admin, you will see the message "Insufficient permissions".
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Admin features available</h3>
        <div className="space-y-3">
          <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
            <div className="flex items-start gap-3">
              <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">Statistics dashboard</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  View comprehensive statistics about the system and users
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <p className="text-sm font-semibold mb-2">Available data:</p>
                  <ul className="text-sm space-y-1">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span>Total users and active users</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span>Total files and storage usage</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span>New users and last login operations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                      <span>Most users using storage</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-2 bg-blue-50 dark:bg-blue-900/20 p-2 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-xs">
                     <strong>API:</strong> GET /api/admin/dashboard/stats
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
            <div className="flex items-start gap-3">
              <Users className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">User management</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  View and edit user accounts and permissions
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-3">
                  <div>
                    <p className="text-sm font-semibold mb-2">Available capabilities:</p>
                    <div className="grid gap-2">
                      <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded border">
                        <p className="text-sm"><strong> View user list:</strong> with search and filtering by status and role</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded border">
                        <p className="text-sm"><strong> Edit user data:</strong> name, email, role, status</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded border">
                        <p className="text-sm"><strong> Suspend/enable accounts:</strong> change accountStatus</p>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded border">
                        <p className="text-sm"><strong> Manage storage quota:</strong> change storage quota for users</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-2 bg-green-50 dark:bg-green-900/20 p-2 rounded border border-green-200 dark:border-green-800">
                  <p className="text-xs">
                      <strong>APIs:</strong> GET/POST /api/admin/users, PATCH /api/admin/users/[id], PATCH /api/admin/users/[id]/status, PATCH /api/admin/users/[id]/quota
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-amber-500/30 rounded-lg p-4 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950">
            <div className="flex items-start gap-3">
              <FileType className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">File types management</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Manage allowed file types
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2"><strong>Available capabilities:</strong></p>
                  <ul className="text-sm space-y-1">
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>View allowed file types list</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Add or delete new file types</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Edit current file types settings</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-2 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-xs">
                     <strong>APIs:</strong> GET/POST /api/admin/file-types, PATCH/DELETE /api/admin/file-types/[id]
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-indigo-500/30 rounded-lg p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
            <div className="flex items-start gap-3">
              <Settings className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">System settings</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Manage general system settings
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2"><strong>Available capabilities:</strong></p>
                  <ul className="text-sm space-y-1">
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>View all system settings</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                        <span>Edit specific setting value</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-primary"></span>
                      <span>Add new system settings</span>
                    </li>
                  </ul>
                </div>
                <div className="mt-2 bg-indigo-50 dark:bg-indigo-900/20 p-2 rounded border border-indigo-200 dark:border-indigo-800">
                  <p className="text-xs">
                     <strong>APIs:</strong> GET/POST /api/admin/settings, PATCH /api/admin/settings/[key]
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">User status management</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="border-2 border-green-500/30 rounded-lg p-4 bg-green-50 dark:bg-green-950">
            <div className="flex items-start gap-3">
              <UserCheck className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Enable account</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Reactivate a suspended or disabled account
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Status:</strong> accountStatus = "active"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-red-500/30 rounded-lg p-4 bg-red-50 dark:bg-red-950">
            <div className="flex items-start gap-3">
              <UserX className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">Suspend account</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Temporarily suspend an account with the ability to log the reason
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Statuses:</strong> "suspended", "disabled"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for admins</h3>
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950 p-5 rounded-lg border">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Check permissions regularly:</strong> Review the list of users with admin permissions regularly
              </p>
            </div>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Monitor storage usage:</strong> Track users who are consuming large amounts of storage
              </p>
            </div>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                    <strong>Document changes:</strong> When suspending an account, log the reason in the suspendedReason field
              </p>
            </div>
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Use search and filtering:</strong> to easily find specific users in large lists
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">How do I get admin permissions</h4>
            <p className="text-sm text-muted-foreground">
              You must be granted the "admin" role by another admin through user management. Users cannot grant themselves admin permissions.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">What happens when a user account is suspended</h4>
            <p className="text-sm text-muted-foreground">
              The user is logged out immediately and will not be able to log in until the admin reactivates the account. Their files remain intact.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I delete a user permanently</h4>
            <p className="text-sm text-muted-foreground">
              Currently the UI only supports suspension. Permanent deletion may require manual database actions.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">How many admins are allowed</h4>
            <p className="text-sm text-muted-foreground">
              There is no limit - there can be multiple users with admin role but it is recommended to have at least one for security reasons.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
