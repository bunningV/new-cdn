import { Separator } from "@/components/ui/separator";
import {
  Share2,
  Link2,
  Lock,
  Copy,
  Clock,
  Eye,
  Download,
  AlertTriangle,
} from "lucide-react";

export function SharedSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Share files</h3>
        <p className="text-muted-foreground leading-relaxed">
          Share your files with others through secure links. Control the expiration date, password, and number of downloads.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Create a share link</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <Link2 className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-blue-700 dark:text-blue-300">
                How to share a file
              </h4>
              <div className="space-y-3">
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">1.</span>
                    <span className="text-sm">
                      Click on (⋮) next to the file you want to share
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">2.</span>
                    <span className="text-sm">Select "Share" from the menu</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">3.</span>
                    <span className="text-sm">
                      Set share settings (expiration date, password, number of downloads)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">4.</span>
                    <span className="text-sm">
                      Click "Create link" - the link will be copied automatically
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">5.</span>
                    <span className="text-sm">
                      Send the link to the person you want via email, WhatsApp, or any other way
                    </span>
                  </div>
                </div>
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-sm">
                    ✅ <strong>Note:</strong> Any person with the link can access the file (if you don't set a password)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Security and control options</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-red-500 pr-4 bg-red-50 dark:bg-red-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">
                  Protection with a password
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Add a password to the link for additional protection
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>How it works:</strong> Any person trying to open the link will be asked to enter the password first. Without the correct password, they will not be able to see or download the file.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-amber-500 pr-4 bg-amber-50 dark:bg-amber-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">
                  Expiration date
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Set the date when the link will stop working automatically
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Example:</strong> If you set the expiration date to 7 days, the link will only work for 7 days. After that, it will show a message to the users saying "Link expired".
                  </p>
                </div>
              </div>  
            </div>
          </div>

          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Download className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                  Download limit
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Set the maximum number of times the file can be downloaded
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Example:</strong> If you set the download limit to 10, after 10 people have downloaded the file, the link will stop working automatically. Useful for limited distribution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Share statistics</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <Eye className="w-6 h-6 text-primary shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3">Track link activity</h4>
              <p className="text-sm text-muted-foreground mb-3">
                For each shared link, you can see the following statistics:
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                <div className="bg-background p-3 rounded border">
                  <p className="font-semibold text-sm mb-1">👁️ Number of views</p>
                  <p className="text-xs text-muted-foreground">
                    How many people opened the link (even if they didn't download the file)
                  </p>
                </div>
                <div className="bg-background p-3 rounded border">
                  <p className="font-semibold text-sm mb-1">📥 Number of downloads</p>
                  <p className="text-xs text-muted-foreground">
                    How many times the file was downloaded through this link
                  </p>
                </div>
                <div className="bg-background p-3 rounded border">
                  <p className="font-semibold text-sm mb-1">📅 Creation date</p>
                  <p className="text-xs text-muted-foreground">
                    When the share link was created
                  </p>
                </div>
                <div className="bg-background p-3 rounded border">
                  <p className="font-semibold text-sm mb-1">
                    ⏰ Expiration date
                  </p>
                  <p className="text-xs text-muted-foreground">
                    When the share link will stop working (if set)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Manage shared links</h3>
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Share2 className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">
                  "Shared links" page
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Go to the "Shared links" section from the sidebar to see all active links
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>What you can do:</strong>
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li>• View a list of all shared files</li>
                    <li>• Copy the link again</li>
                    <li>• View statistics (views and downloads)</li>
                    <li>• Disable or delete the link</li>
                    <li>• Edit the link settings</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-red-500/30 rounded-lg p-4 bg-red-50 dark:bg-red-950">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">
                  Disable or delete link
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  If you don't want the link to work anymore, you can disable or delete it permanently
                </p>
                <div className="bg-background p-3 rounded border space-y-2">
                  <p className="text-sm">
                      <strong>Disable:</strong> The link stops working but remains in your list (can be re-enabled)
                  </p>
                  <p className="text-sm">
                    <strong>Delete:</strong> The link is deleted permanently and cannot be recovered
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Safe sharing tips</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">🔒</span>
              <p className="text-sm">
                <strong>Use a password:</strong> For sensitive files, always set a password on the link
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">⏰</span>
              <p className="text-sm">
                <strong>Set an expiration date:</strong> Don't leave links open forever - set a reasonable expiration date
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📊</span>
              <p className="text-sm">
                <strong>Track statistics:</strong> Track the number of views and downloads
                - If you see strange activity, disable the link
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🗑️</span>
              <p className="text-sm">
                <strong>Clean up old links:</strong> Delete links that you don't need anymore to reduce the risk of unauthorized access
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔢</span>
              <p className="text-sm">
                <strong>Set download limit:</strong> For limited distribution, set a specific number of downloads (like 5 or 10)
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📧</span>
              <p className="text-sm">
              <strong>Share carefully:</strong> Don't send sensitive file links in unencrypted or public messages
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
              How many links can I create?
            </h4>
            <p className="text-sm text-muted-foreground">
              There is no limit to the number of share links. You can create a link for each file you own.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Can I change the link settings after creating it?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, you can change the expiration date, password, and download limit at any time from the "Shared links" page.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              What happens if I delete the original file?
            </h4>
            <p className="text-sm text-muted-foreground">
              When the original file is deleted (moved to trash), all share links associated with it stop working automatically.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Can I know who downloaded the file?
            </h4>
            <p className="text-sm text-muted-foreground">
              Currently, you can only see the total number of downloads, you cannot know who downloaded the file (for privacy protection).
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
