import { Separator } from "@/components/ui/separator";
import {
  Trash2,
  RotateCcw,
  XCircle,
  Clock,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Filter,
  Calendar,
} from "lucide-react";

export function TrashSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Trash</h3>
        <p className="text-muted-foreground leading-relaxed">
          Deleted files do not disappear immediately - they are stored in the trash for 30 days. You can recover them or permanently delete them.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Move files to trash</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
            <div className="flex items-start gap-3">
              <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">
                  Delete a file or folder
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-red-600">1.</span>
                    <span>Click the three dots (⋮) next to the file</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-red-600">2.</span>
                    <span>Select "Delete" from the menu</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-red-600">3.</span>
                    <span>Confirm the deletion in the pop-up window</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-amber-500/30 rounded-lg p-4 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">
                  Important note
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>⚠️ Deleted files remain in the trash for 30 days</p>
                  <p>⚠️ After 30 days, they are permanently deleted automatically</p>
                  <p>⚠️ Deleting a folder deletes all its contents</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Access the trash</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <Trash2 className="w-6 h-6 text-muted-foreground shrink-0" />
            <div className="flex-1">
                <h4 className="font-semibold mb-3">View deleted files</h4>
              <div className="bg-background p-3 rounded border mb-3">
                <p className="text-sm">
                  Click "Trash" from the sidebar to view all deleted files and folders
                </p>
              </div>
              <div className="grid gap-2 md:grid-cols-3 text-sm">
                <div className="bg-background p-2 rounded border">
                  <p className="font-semibold text-xs mb-1">File name</p>
                  <p className="text-xs text-muted-foreground">
                    The original name before deletion
                  </p>
                </div>
                <div className="bg-background p-2 rounded border">
                  <p className="font-semibold text-xs mb-1">Deletion date</p>
                  <p className="text-xs text-muted-foreground">
                    When it was moved to the trash
                  </p>
                </div>
                <div className="bg-background p-2 rounded border">
                  <p className="font-semibold text-xs mb-1">Permanent deletion</p>
                  <p className="text-xs text-muted-foreground">
                    When it will be deleted automatically
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Recover files</h3>
        <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
          <div className="flex items-start gap-3">
            <RotateCcw className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-green-700 dark:text-green-300">
                Recover a deleted file
              </h4>
              <div className="space-y-3">
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2">
                      <strong>Method 1: Recover one file</strong>
                  </p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>1. Open the trash</p>
                      <p>2. Click the three dots (⋮) next to the file</p>
                    <p>3. Select "Recover"</p>
                    <p>4. The file will be restored to its original location immediately</p>
                  </div>
                </div>

                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>Method 2: Recover multiple files</strong>
                  </p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>1. Select the files you want to recover (Ctrl+Click)</p>
                    <p>2. Click the "Recover selected" button at the top</p>
                    <p>3. All files will be restored to their original locations</p>
                  </div>
                </div>

                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded border border-green-300 dark:border-green-700">
                  <p className="text-sm">
                    ✅ <strong>Note:</strong> The recovered file will be returned to the same folder
                    it was in before deletion
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Final deletion</h3>
        <div className="space-y-3">
          <div className="border-2 border-red-500 bg-red-50 dark:bg-red-950 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">
                  ⚠️ Final deletion - cannot be undone
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Final deletion permanently removes the file and cannot be recovered in any way
                </p>
                <div className="bg-background p-3 rounded border space-y-2">
                  <p className="text-sm">
                    <strong>To permanently delete a file:</strong>
                  </p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>1. Open the trash</p>
                    <p>2. Click the three dots (⋮) next to the file</p>
                    <p>3. Select "Permanent delete"</p>
                    <p>4. Confirm the deletion in the warning message</p>
                  </div>
                </div>
                <div className="mt-3 bg-red-100 dark:bg-red-900/30 p-2 rounded border border-red-300 dark:border-red-700">
                  <p className="text-sm font-semibold">
                    🚨 Warning: This operation cannot be undone. Check before final deletion!
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-purple-500/30 rounded-lg p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
            <div className="flex items-start gap-3">
              <Trash2 className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">
                    Empty the trash
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Delete all files from the trash at once
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    Click the "Empty trash" button at the top of the page
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-400 font-semibold">
                    ⚠️ All files will be permanently deleted immediately
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Retention period and automatic deletion</h3>
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <Clock className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-blue-700 dark:text-blue-300">
                The 30 day system
              </h4>
              <div className="space-y-3">
                <div className="bg-background/80 p-3 rounded border">
                  <h5 className="font-semibold text-sm mb-2">How does it work?</h5>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>• When a file is deleted, it is moved to the trash</p>
                    <p>• It stays in the trash for exactly 30 days</p>
                    <p>• After 30 days, it is permanently deleted automatically</p>
                    <p>• You can recover it at any time during the 30 days</p>
                  </div>
                </div>

                <div className="grid gap-2 md:grid-cols-3 text-sm">
                  <div className="bg-background p-2 rounded border border-green-500">
                    <p className="font-semibold text-xs text-green-700 dark:text-green-300 mb-1">
                      Day 1-10
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Safe - enough time to recover
                    </p>
                  </div>
                  <div className="bg-background p-2 rounded border border-amber-500">
                    <p className="font-semibold text-xs text-amber-700 dark:text-amber-300 mb-1">
                      Day 11-25
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Good - time is still available
                    </p>
                  </div>
                  <div className="bg-background p-2 rounded border border-red-500">
                    <p className="font-semibold text-xs text-red-700 dark:text-red-300 mb-1">
                          Day 26-30
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Warning - final deletion is near
                    </p>
                  </div>
                </div>

                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-sm">
                    💡 <strong>Tip:</strong> Regularly check the trash to recover what you need or permanently delete what you don't need
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Storage space</h3>
        <div className="border rounded-lg p-4 bg-muted">
          <div className="flex items-start gap-3">
            <HardDrive className="w-6 h-6 text-primary shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3">
                Does the trash consume my storage space?
              </h4>
              <div className="space-y-3">
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>Yes</strong> - The files in the trash still consume storage space
                  </p>
                  <p className="text-sm text-muted-foreground">
                    If your storage is full, empty the trash to free up space
                  </p>
                </div>

                <div className="bg-green-50 dark:bg-green-950 p-3 rounded border border-green-500">
                  <p className="text-sm font-semibold text-green-700 dark:text-green-300 mb-2">
                    How to free up space quickly?
                  </p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <p>1. Open the trash</p>
                    <p>2. Sort the files by size (largest first)</p>
                    <p>3. Delete the large files you don't need permanently</p>
                    <p>4. Or click "Empty trash" to delete everything</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Filter and sort the trash</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Filter className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">
                  Search filters
                </h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• By file type (images, documents, videos)</p>
                  <p>• By size (large, small)</p>
                  <p>• By deletion date (last 5 days)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                  Sorting options
                </h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• By deletion date (newest/oldest)</p>
                  <p>• By name (alphabetically)</p>
                  <p>• By size (largest/smallest)</p>
                  <p>• By final deletion date</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Important tips</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">🔍</span>
              <p className="text-sm">
                <strong>Regularly check the trash:</strong> Every week, check the trash to recover what you forgot or delete what you don't need
                المهملات لاسترجاع ما نسيته أو حذف ما لا تحتاجه
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">💾</span>
              <p className="text-sm">
                <strong>Free up space:</strong> If your storage is full, the first step:
                Empty the trash
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">⚠️</span>
              <p className="text-sm">
                <strong>Watch out for files close to deletion:</strong> The trash shows
                a warning for files that will be deleted in the next 5 days
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📁</span>
              <p className="text-sm">
                <strong>Deleted folders:</strong>
                folders are also deleted. Recovering a folder recovers everything
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔐</span>
              <p className="text-sm">
                <strong>Privacy:</strong> The files in the trash are only yours -
                no one can access them even if they were shared before
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔄</span>
              <p className="text-sm">
                <strong>Recover multiple:</strong> You can select multiple files and recover them
                at once to save time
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
            <h4 className="font-semibold mb-2">
              Can I disable automatic deletion after 30 days?
            </h4>
            <p className="text-sm text-muted-foreground">
              No, the 30 day period is fixed. But you can recover the files at any time
              during this period, or permanently delete them before that.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              What happens if I delete a shared file?
            </h4>
            <p className="text-sm text-muted-foreground">
              If you are the owner of the file and delete it, it is moved to your trash and disappears from all shared people. If you recover it, it returns to everyone.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I see who deleted the file?</h4>
            <p className="text-sm text-muted-foreground">
              Currently, you can only see the total number of deletions, you cannot know who deleted the file (for privacy protection).
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                Is final deletion free up space immediately?
            </h4>
            <p className="text-sm text-muted-foreground">
              No, final deletion does not free up space immediately. The space is freed up when the file is permanently deleted.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
