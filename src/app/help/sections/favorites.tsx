import { Separator } from '@/components/ui/separator'
import { Star, StarOff, Clock, TrendingUp, Filter } from 'lucide-react'

export function FavoritesSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Favorites</h3>
        <p className="text-muted-foreground leading-relaxed">
          Favorites is your quick access to important files and folders. Add a star to any file or folder you need quick access to.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Add a file or folder to favorites</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <Star className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-blue-700 dark:text-blue-300">Add method</h4>
              <div className="space-y-3">
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">1.</span>
                    <span className="text-sm">Click the three dots (...) next to the file or folder</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">2.</span>
                    <span className="text-sm">Select "Add to favorites" from the menu</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">3.</span>
                    <span className="text-sm">A bright star will appear next to the file</span>
                  </div>
                </div>
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-sm">
                     <strong>Quick tip:</strong> You can also click directly on the star icon next to the file to add it to favorites with one click
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Remove from favorites</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <StarOff className="w-6 h-6 text-muted-foreground shrink-0" />
            <div className="flex-1">
                <h4 className="font-semibold mb-2">Remove from favorites</h4>
              <p className="text-sm text-muted-foreground mb-3">
                To remove a file or folder from favorites, click the bright star icon again or select "Remove from favorites" from the menu (...).
              </p>
              <div className="bg-background p-2 rounded border">
                <p className="text-xs">
                  <strong>Note:</strong> Removing a file from favorites does not delete the file - it only removes it from the favorites list.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">View favorites</h3>
        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950 dark:to-yellow-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <Filter className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">Favorites page</h4>
              <p className="text-sm text-muted-foreground mb-3">
                To access all your favorites files in one place, go to the "Favorites" section from the sidebar.
              </p>
              <div className="bg-background/80 p-3 rounded border">
                <p className="text-sm mb-2"><strong>On the favorites page you find:</strong></p>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li> All your favorite files and folders in one place</li>
                  <li> You can open a download or share any file directly</li>
                  <li> You can easily remove files from favorites</li>
                  <li> Files are sorted by addition date (latest first)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">The difference between favorites and recent files</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border-2 border-amber-500/30 rounded-lg p-4 bg-amber-50 dark:bg-amber-950">
            <div className="flex items-center gap-2 mb-3">
              <Star className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <h4 className="font-semibold text-amber-700 dark:text-amber-300">Favorites</h4>
            </div>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li> You add them manually</li>
              <li> They stay in favorites until you remove them</li>
              <li> For important files you need to access regularly</li>
              <li> Like: work contracts, current project files</li>
            </ul>
          </div>

          <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-blue-50 dark:bg-blue-950">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h4 className="font-semibold text-blue-700 dark:text-blue-300">Recent files</h4>
            </div>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li> They appear automatically when you open a file</li>
              <li> They change continuously (last 20 files)</li>
              <li> For files you worked on recently</li>
              <li> Like: files you edited today, pictures you viewed yesterday</li>
            </ul>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Smart uses for favorites</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Important folders:</strong> Add your active project folders to favorites for quick access
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Repeated documents:</strong> The contracts, templates and documents you use frequently
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Current projects:</strong> Files of the project you are currently working on
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Monthly reports:</strong> Reports or files you need to review regularly
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Shared files:</strong> Files you share with your team regularly
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for maximum benefit</h3>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
            <div className="flex-1">
                <h4 className="font-semibold mb-3 text-green-700 dark:text-green-300">Best practices</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p> <strong>Clean regularly:</strong> Periodically review favorites and remove files that are no longer important</p>
                <p> <strong>Use it temporarily:</strong> Add files for a specific project and remove them after the project is completed</p>
                <p> <strong>For folders too:</strong> Don't forget that folders can also be added to favorites</p>
                <p> <strong>Clear labels:</strong> Make sure the names of favorite files are clear to identify them directly</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">How many files can I add to favorites</h4>
            <p className="text-sm text-muted-foreground">
              There is no limit! You can add an unlimited number of files and folders to favorites but it is recommended to only keep the most important for maximum benefit.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">Does favorites take up extra storage space</h4>
            <p className="text-sm text-muted-foreground">
              No, favorites are just a star on the file. The file stays in its original place and does not copy, so you don't need to worry about storage space.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">What happens if you delete a file from favorites</h4>
            <p className="text-sm text-muted-foreground">
              If you delete the same file (moved to trash) it will also disappear from favorites. If you remove it from favorites only, the file stays in its original place.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">Can you sort files in favorites</h4>
            <p className="text-sm text-muted-foreground">
              Currently the files in favorites are sorted by addition date (latest first). You can use the search and filter feature inside the favorites page.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
