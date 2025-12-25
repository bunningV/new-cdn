import { Separator } from "@/components/ui/separator";
import {
  LayoutDashboard,
  FolderOpen,
  Star,
  Share2,
  Clock,
  HardDrive,
  TrendingUp,
  Filter,
} from "lucide-react";

export function HomeSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">
          Home - Dashboard
        </h3>
        <p className="text-muted-foreground leading-relaxed">
          The home page is the first thing you see after logging in. It gives you a comprehensive view of your files, recent activity, and available storage space.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Dashboard components</h3>
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <HardDrive className="w-6 h-6 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Storage space</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  At the top of the page, you will find a progress bar showing the used and remaining storage space
                </p>
                <div className="bg-background p-3 rounded border">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-semibold">Used space</span>
                    <span className="text-muted-foreground">
                      2.5 GB of 5 GB
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{ width: "50%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    💡 When the space is nearing full, you can upgrade your account to get more space
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Recent files</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  A section that displays the latest files you uploaded or modified, for quick access
                </p>
                <div className="bg-background p-3 rounded border space-y-2">
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded flex items-center justify-center">
                      📄
                    </div>
                    <div className="flex-1">
                          <div className="font-semibold">Project report.pdf</div>
                      <div className="text-xs text-muted-foreground">
                        Last 5 minutes
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded flex items-center justify-center">
                      🖼️
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold">Logo image.png</div>
                      <div className="text-xs text-muted-foreground">
                        Last hour
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground pt-2 border-t">
                    This section displays the last 10 files you worked on
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <FolderOpen className="w-6 h-6 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Main folders</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Quick access to your most used folders
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-background p-3 rounded border flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-blue-500" />
                    <span className="text-sm font-medium">Documents</span>
                  </div>
                  <div className="bg-background p-3 rounded border flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium">Images</span>
                  </div>
                  <div className="bg-background p-3 rounded border flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-purple-500" />
                    <span className="text-sm font-medium">Videos</span>
                  </div>
                  <div className="bg-background p-3 rounded border flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-orange-500" />
                    <span className="text-sm font-medium">Work</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <Star className="w-6 h-6 text-primary shrink-0 mt-1" />
              <div>
                <h4 className="font-semibold mb-2">Quick favorites</h4>
                <p className="text-sm text-muted-foreground">
                  The files you starred are displayed here for quick access
                </p>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-muted/30">
            <div className="flex items-start gap-3">
              <Share2 className="w-6 h-6 text-primary shrink-0 mt-1" />
              <div>
                  <h4 className="font-semibold mb-2">Shared with you</h4>
                <p className="text-sm text-muted-foreground">
                  Quick view of the files shared with you
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Top navigation bar</h3>
        <div className="bg-muted p-4 rounded-lg space-y-3">
          <div className="flex items-start gap-3">
            <div className="font-bold text-primary">1.</div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Search bar</h4>
              <p className="text-sm text-muted-foreground">
                You can search for any file or folder by typing its name in the search bar at the top
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="font-bold text-primary">2.</div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Quick upload button</h4>
              <p className="text-sm text-muted-foreground">
                The "Upload file" button allows you to upload new files from any page on the site
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="font-bold text-primary">3.</div>
            <div>
              <h4 className="font-semibold text-sm mb-1">Notifications</h4>
              <p className="text-sm text-muted-foreground">
                The bell icon displays the latest notifications and updates
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="font-bold text-primary">4.</div>
            <div>
              <h4 className="font-semibold text-sm mb-1">User menu</h4>
              <p className="text-sm text-muted-foreground">
                Your profile picture provides quick access to settings, profile, and logout
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Sidebar menu</h3>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="border rounded-lg p-3">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <LayoutDashboard className="w-4 h-4" />
                Home
            </h4>
            <p className="text-xs text-muted-foreground">
              The current page - a general view of everything
            </p>
          </div>
          <div className="border rounded-lg p-3">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <FolderOpen className="w-4 h-4" />
              My files
            </h4>
            <p className="text-xs text-muted-foreground">
              All your files and folders in one place
            </p>
          </div>
          <div className="border rounded-lg p-3">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Star className="w-4 h-4" />
              Favorites
            </h4>
            <p className="text-xs text-muted-foreground">
              The important files you marked with a star
            </p>
          </div>
          <div className="border rounded-lg p-3">
            <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
              <Share2 className="w-4 h-4" />
              Shared with me
            </h4>
            <p className="text-xs text-muted-foreground">
              The files shared with you by others
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Statistics and charts</h3>
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <TrendingUp className="w-6 h-6 text-primary shrink-0" />
            <div>
              <h4 className="font-semibold mb-2">Storage activity</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Some of the accounts you see are charts that show:
              </p>
              <ul className="text-sm space-y-1">
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Amount of data uploaded during the week/month</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Most used file types</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Data growth rate</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">•</span>
                  <span>Sharing activity with others</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Customize the dashboard</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-muted p-4 rounded-lg">
            <Filter className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
                  <h4 className="font-semibold mb-2">Display options</h4>
              <p className="text-sm text-muted-foreground mb-3">
                You can customize how you view your files on the home page:
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Grid view (Grid View) - to view files as cards</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>List view (List View) - to view more details</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <span>Sort by: name, date, size, type</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for maximum benefit</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">💡</span>
              <p className="text-sm">
                <strong>Pin important files:</strong> Click the star next to any file to add it to favorites and it will appear on the home page
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📌</span>
              <p className="text-sm">
                <strong>Organize your folders:</strong> Use folders to organize your files, the most used folders will appear in the quick section
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔔</span>
              <p className="text-sm">
                <strong>Follow notifications:</strong> Regularly check notifications to know who shared files with you or commented on your files
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📊</span>
              <p className="text-sm">
                <strong>Monitor space:</strong> Check your storage space regularly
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
              How to hide or show specific sections in the dashboard?
            </h4>
            <p className="text-sm text-muted-foreground">
              Currently, the dashboard layout is fixed, but you can use the sidebar to navigate directly to the section you want.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Why don't some of my files appear in "Recent files"?
            </h4>
            <p className="text-sm text-muted-foreground">
              This section only displays the last 10 files you uploaded or modified. The older files can be accessed from the "My files" page.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Can I change the page that opens after login?
            </h4>
            <p className="text-sm text-muted-foreground">
              Currently, the home page is the default page after login, providing a comprehensive view of all your activities.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
