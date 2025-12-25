import { Separator } from '@/components/ui/separator'
import { Bell, CheckCheck, Trash2, Filter, Eye, EyeOff, Upload, HardDrive, Share2, AlertCircle } from 'lucide-react'

export function NotificationsSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Notifications</h3>
        <p className="text-muted-foreground leading-relaxed">
          Stay informed about everything that happens in your account through the notification system - upload files, share notifications, space limit notifications and more.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Access to notifications</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">How to access</h4>
              <div className="bg-background/80 p-3 rounded border space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">1.</span>
                  <span className="text-sm">Click the bell icon in the top toolbar</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">2.</span>
                  <span className="text-sm">A dropdown menu will appear with the latest notifications</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">3.</span>
                  <span className="text-sm">Click "View all" to see all notifications</span>
                </div>
              </div>
              <div className="mt-2 bg-blue-50 dark:bg-blue-900/20 p-2 rounded border border-blue-200 dark:border-blue-800">
                <p className="text-xs">
                    You will see a red number on the bell icon indicating the number of unread notifications
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Types of notifications</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Upload className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Upload files</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Notification when your files are uploaded successfully
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Example:</strong> "3 files uploaded successfully to the documents folder"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-red-500 pr-4 bg-red-50 dark:bg-red-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <HardDrive className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                    <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">Space limit</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Notification when the storage space is approaching the limit
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Example:</strong> "You have used 90% of the storage space - only 1 GB remaining"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-blue-500 pr-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Share2 className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">Sharing links</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Notification when someone accesses a sharing link you created
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Example:</strong> "The sharing link for the report.pdf was opened - 3 views so far"
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-purple-500 pr-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">File activity</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Updates on files and folders
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Examples:</strong> file modification, file deletion, file move and more
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Notification management</h3>
        <div className="space-y-3">
          <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
            <div className="flex items-start gap-3">
              <CheckCheck className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Mark as read</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Remove the notification from the unread list
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-green-600 text-sm">1.</span>
                    <span className="text-sm"><strong>One notification:</strong> Click the notification to mark it as read automatically</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-green-600 text-sm">2.</span>
                    <span className="text-sm"><strong>All notifications:</strong> Click the "Mark all as read" button at the top of the menu</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
            <div className="flex items-start gap-3">
              <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">Delete notifications</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Delete notifications permanently from the list
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2"><strong>How to delete:</strong></p>
                  <p className="text-sm">
                    Click the "Delete all" button to delete all notifications (read and unread)
                  </p>
                </div>
                <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-2 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                     <strong>Note:</strong> Permanent deletion - cannot recover deleted notifications
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-indigo-500/30 rounded-lg p-4 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
            <div className="flex items-start gap-3">
              <Filter className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">Filter notifications</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  View only specific notifications
                </p>
                <div className="bg-background p-3 rounded border">
                    <p className="text-sm mb-2"><strong>Filter options:</strong></p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded"> All</div>
                    <div className="bg-muted p-2 rounded"> Unread only</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Control notifications</h3>
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3 mb-3">
            <Bell className="w-6 h-6 text-primary shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2">Enable or disable notification types</h4>
              <p className="text-sm text-muted-foreground mb-3">
                You can control the types of notifications you want to receive from the <strong>Settings</strong> page
              </p>
            </div>
          </div>
          <div className="bg-background/80 p-3 rounded border space-y-2">
            <div className="flex items-start gap-2">
              <span className="font-bold text-primary text-sm">1.</span>
              <span className="text-sm">Go to the Settings page and click on the "Notifications settings" section</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-primary text-sm">2.</span>
              <span className="text-sm">Enable or disable each notification type as you wish</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-bold text-primary text-sm">3.</span>
              <span className="text-sm">Save the changes</span>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Useful tips</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Review notifications regularly:</strong> Don't miss any important updates on your files or storage space
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Mark as read:</strong> Keep the notification list organized by marking as read or deleting old ones
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Customize notifications:</strong> Disable types you don't need to reduce clutter
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Pay attention to important notifications:</strong> Especially space limit and security notifications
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
            <h4 className="font-semibold mb-2">How long do notifications stay</h4>
            <p className="text-sm text-muted-foreground">
              Notifications stay until you delete them manually. There is no automatic deletion of old notifications currently.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I recover a notification after deleting it</h4>
            <p className="text-sm text-muted-foreground">
              No, permanent deletion. So be sure before clicking "Delete all".
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Why don't I receive notifications</h4>
            <p className="text-sm text-muted-foreground">
              Check your notification settings - maybe you disabled a specific notification type. Go to the settings and make sure you enable the types you want.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">What is the difference between "Mark as read" and "Delete"</h4>
            <p className="text-sm text-muted-foreground">
              "Mark as read" keeps the notification in the list but removes the red badge. "Delete" permanently removes the notification from the list.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
