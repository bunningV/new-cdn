import { Separator } from '@/components/ui/separator'
import { Lightbulb, Star, Zap, Target, TrendingUp, Shield, FolderTree, Search, Share2, Clock, HardDrive, FileText } from 'lucide-react'

export function TipsSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Tips and tricks for best use</h3>
        <p className="text-muted-foreground leading-relaxed">
          Discover smart ways to maximize the benefits of Platinum Drive and organize your files efficiently.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">File organization</h3>
        <div className="space-y-3">
          <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
            <div className="flex items-start gap-3">
              <FolderTree className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">Use logical folder structure</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Create main folders based on content type or project, then subfolders for details
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm font-semibold mb-2">Example:</p>
                  <div className="text-xs space-y-1 font-mono">
                    <div> Work</div>
                    <div className="mr-4"> Projects</div>
                    <div className="mr-8"> Project 2024</div>
                    <div className="mr-4"> Reports</div>
                    <div> Personal</div>
                    <div className="mr-4"> Images</div>
                    <div className="mr-4"> Documents</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-amber-500/30 rounded-lg p-4 bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950">
            <div className="flex items-start gap-3">
              <FileText className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">Use clear file names</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Clear file names make searching and quick understanding easier
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-red-50 dark:bg-red-900/30 p-2 rounded border border-red-200">
                        <p className="font-semibold text-red-700 dark:text-red-400 mb-1"> Bad names</p>
                      <p className="text-xs">doc1.pdf</p>
                      <p className="text-xs">image.jpg</p>
                    </div>
                    <div className="bg-green-50 dark:bg-green-900/30 p-2 rounded border border-green-200">
                      <p className="font-semibold text-green-700 dark:text-green-400 mb-1"> Good names</p>
                      <p className="text-xs">report_december_2024.pdf</p>
                      <p className="text-xs">company_logo_final.jpg</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Space management</h3>
        <div className="space-y-3">
          <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
            <div className="flex items-start gap-3">
              <HardDrive className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Monitor space consumption regularly</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Check the storage space used from the personal file page
                </p>
                <div className="bg-background p-3 rounded border">
                  <div className="space-y-2 text-sm">
                    <p> Enable space limit notifications from settings</p>
                    <p> Delete large unnecessary files</p>
                    <p> Use image compression from upload settings</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-red-500/30 rounded-lg p-4 bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">Clean the trash</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Deleted files still occupy space until they are permanently deleted from the trash
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm">
                       Files are automatically deleted after 30 days but you can delete them manually before to free up space
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Effective search</h3>
        <div className="border-2 border-indigo-500/30 rounded-lg p-4 bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950">
          <div className="flex items-start gap-3">
            <Search className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">Use advanced search features</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Search supports file and folder names in Arabic and English
              </p>
              <div className="bg-background/80 p-3 rounded border space-y-2">
                <div className="space-y-2">
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded">
                    <p className="text-sm"><strong> Tip:</strong> Search for file type (PDF, JPG, etc)</p>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded">
                    <p className="text-sm"><strong> Tip:</strong> Use search filters to narrow down results</p>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-900/30 p-2 rounded">
                    <p className="text-sm"><strong> Tip:</strong> Search works instantly while typing</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Secure sharing</h3>
        <div className="space-y-3">
          <div className="border-2 border-purple-500/30 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
            <div className="flex items-start gap-3">
              <Share2 className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">Share wisely</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Strong sharing links - use them with caution
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span className="text-sm">Use "View only" permission for sensitive files</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                          <span className="text-sm">Review old sharing links and delete unused ones</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                    <span className="text-sm">Check the number of views for shared links</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Favorites and quick access</h3>
        <div className="border-2 border-yellow-500/30 rounded-lg p-4 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950">
          <div className="flex items-start gap-3">
            <Star className="w-6 h-6 text-yellow-600 dark:text-yellow-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-yellow-700 dark:text-yellow-300">Use favorites for important files</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Add files and folders you use frequently to favorites
              </p>
              <div className="bg-background p-3 rounded border">
                <div className="space-y-2 text-sm">
                  <p> Click the star to add a file to favorites</p>
                  <p> Access favorites from the sidebar</p>
                  <p> Remove from favorites with one click</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Security tips</h3>
        <div className="bg-gradient-to-br from-red-50 to-rose-50 dark:from-red-950 dark:to-rose-950 p-5 rounded-lg border border-red-200 dark:border-red-800">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Change password regularly:</strong> at least every 3-6 months
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Review login log:</strong> to ensure there are no suspicious logins
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                <strong>Enable login alerts:</strong> to receive notifications when new logins occur
              </p>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <p className="text-sm">
                  <strong>Do not share login data:</strong> with anyone or any other site
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Quick tips</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="bg-primary/5 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Quick upload</h4>
                <p className="text-sm text-muted-foreground">
                  Drag and drop files directly into the files page
                </p>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Keyboard shortcuts</h4>
                <p className="text-sm text-muted-foreground">
                  Use Tab to navigate and Enter to open and Delete to delete
                </p>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Performance improvement</h4>
                <p className="text-sm text-muted-foreground">
                  Enable image compression from settings to speed up uploads
                </p>
              </div>
            </div>
          </div>

          <div className="bg-primary/5 p-4 rounded-lg border">
            <div className="flex items-start gap-3">
              <Lightbulb className="w-5 h-5 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-1">Backup</h4>
                <p className="text-sm text-muted-foreground">
                  Backup important files to your device as well
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Best practices</h3>
        <div className="space-y-3">
          <div className="border-l-4 border-blue-500 pl-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <h4 className="font-semibold mb-2">For individuals</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
                <li> Organize your files by projects or dates</li>
              <li> Use favorites for files you are currently working on</li>
              <li> Delete duplicate files regularly</li>
            </ul>
          </div>

          <div className="border-l-4 border-green-500 pl-4 bg-green-50 dark:bg-green-950 p-3 rounded">
              <h4 className="font-semibold mb-2">For teams</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li> Agree on a uniform file naming system</li>
              <li> Use shared folders for collective projects</li>
              <li> Review sharing permissions regularly</li>
            </ul>
          </div>

          <div className="border-l-4 border-purple-500 pl-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
              <h4 className="font-semibold mb-2">For companies</h4>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li> Use a structured folder hierarchy by departments</li>
              <li> Monitor space consumption by each department</li>
              <li> Enable all available security features</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  )
}
