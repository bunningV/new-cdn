import { Separator } from '@/components/ui/separator'
import { Settings, Palette, Globe, Calendar, Clock, Bell, Upload, HardDrive, Zap } from 'lucide-react'

export function SettingsSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Settings</h3>
        <p className="text-muted-foreground leading-relaxed">
          Customize your experience in Platinum Drive through the interface, language, notifications and upload settings.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Access to settings</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <Settings className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div>
              <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">How to access</h4>
              <div className="bg-background/80 p-3 rounded border space-y-2">
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">1.</span>
                  <span className="text-sm">Click your profile picture in the top bar</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-bold text-blue-600 text-sm">2.</span>
                  <span className="text-sm">Select "Settings" from the dropdown menu</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Interface settings</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-purple-500 pr-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Palette className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">Appearance (Theme)</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Choose the appearance that suits your eyes and time of use
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2"><strong>Available options:</strong></p>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded text-center"> Light</div>
                    <div className="bg-muted p-2 rounded text-center"> Dark</div>
                    <div className="bg-muted p-2 rounded text-center"> Automatic</div>
                  </div>
                </div>
                <div className="mt-2 bg-blue-50 dark:bg-blue-900/20 p-2 rounded border border-blue-200 dark:border-blue-800">
                  <p className="text-xs">
                    ℹ <strong>Automatic:</strong> The appearance changes according to the operating system time (light day, dark night)
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                    <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">Language</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Language of the interface and notifications
                </p>
                <div className="bg-background p-3 rounded border">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded"> Arabic (ar)</div>
                    <div className="bg-muted p-2 rounded"> English (en)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Date and time settings</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-amber-500 pr-4 bg-amber-50 dark:bg-amber-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div className="flex-1">
                  <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">Calendar type</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Choose the calendar system used to display dates
                </p>
                <div className="bg-background p-3 rounded border">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded"> Gregorian (Gregorian)</div>
                    <div className="bg-muted p-2 rounded"> Hijri (Hijri)</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-blue-500 pr-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">Date format</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  How you want to display dates in the system
                </p>
                <div className="bg-background p-3 rounded border">
                    <p className="text-sm mb-2"><strong>Examples:</strong></p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="bg-muted p-2 rounded">DD/MM/YYYY  26/10/2025</div>
                    <div className="bg-muted p-2 rounded">MM/DD/YYYY  10/26/2025</div>
                    <div className="bg-muted p-2 rounded">YYYY-MM-DD  2025-10-26</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-indigo-500 pr-4 bg-indigo-50 dark:bg-indigo-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">Time format</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Time display system
                </p>
                <div className="bg-background p-3 rounded border">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-muted p-2 rounded"> 12 hours (AM/PM)</div>
                    <div className="bg-muted p-2 rounded"> 24 hours</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-cyan-500 pr-4 bg-cyan-50 dark:bg-cyan-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Globe className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-cyan-700 dark:text-cyan-300">Timezone</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Select your timezone to display times accurately
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2"><strong>Examples:</strong></p>
                  <div className="space-y-1 text-sm text-muted-foreground">
                    <div className="bg-muted p-2 rounded"> Asia/Jakarta</div>
                    <div className="bg-muted p-2 rounded"> Asia/Riyadh</div>
                    <div className="bg-muted p-2 rounded"> Asia/Dubai</div>
                    <div className="bg-muted p-2 rounded"> Africa/Cairo</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Notifications settings</h3>
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3 mb-3">
            <Bell className="w-6 h-6 text-primary shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2">Control notifications</h4>
              <p className="text-sm text-muted-foreground mb-3">
                Enable or disable notifications based on activity type
              </p>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="bg-background p-3 rounded border">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-semibold text-sm">Upload files</h5>
                <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded">Enabled by default</span>
              </div>
              <p className="text-xs text-muted-foreground">
                  Notification when upload is complete
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-semibold text-sm">Storage limit</h5>
                <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded">Enabled by default</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Notification when approaching the storage limit
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-semibold text-sm">Shared links</h5>
                <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded">Enabled by default</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Notification when someone accesses a shared link
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-semibold text-sm">File activity</h5>
                <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded">Enabled by default</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Updates on files and folders
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Upload settings</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-orange-500 pr-4 bg-orange-50 dark:bg-orange-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Upload className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-orange-700 dark:text-orange-300">Default upload folder</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  The folder where files will be uploaded automatically
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm">
                    <strong>Default value:</strong> Main folder (/)
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    You can change it to any folder you want
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-pink-500 pr-4 bg-pink-50 dark:bg-pink-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-pink-600 dark:text-pink-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-pink-700 dark:text-pink-300">Auto generate thumbnails</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Generate small thumbnails for faster upload
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm">
                    <strong>Enabled by default</strong> - It is recommended to keep it enabled for better performance
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-violet-500 pr-4 bg-violet-50 dark:bg-violet-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <HardDrive className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-violet-700 dark:text-violet-300">Image compression</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Automatically reduce image size when uploading to save space
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                      <strong>Disabled by default</strong>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enabling compression may slightly reduce image quality in exchange for space savings
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-teal-500 pr-4 bg-teal-50 dark:bg-teal-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Upload className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-teal-700 dark:text-teal-300">Prevent duplicate files</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Detect and prevent uploading the same file more than once
                </p>
                <div className="bg-background p-3 rounded border">
                  <p className="text-sm mb-2">
                    <strong>Enabled by default</strong> - It provides storage space
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ℹ Detection is based on file content (hash) not just the name
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Save changes</h3>
        <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
          <p className="text-sm text-muted-foreground mb-3">
            After modifying any setting, click the <strong>"Save changes"</strong> button at the bottom of the page to apply the new settings.
          </p>
          <div className="bg-background p-3 rounded border">
            <p className="text-xs">
               <strong>Tip:</strong> Some settings (like language and appearance) may need to reload the page to apply fully
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">What happens if I change the language</h4>
            <p className="text-sm text-muted-foreground">
              All text in the interface, menus and notifications will change to the new language. You may need to reload the page.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
              <h4 className="font-semibold mb-2">Can I reset the default settings</h4>  
            <p className="text-sm text-muted-foreground">
              You can change each setting manually to the default values shown beside each option. There is no "Reset to default" button currently.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Does image compression affect existing files</h4>
            <p className="text-sm text-muted-foreground">
              No, image compression only affects new files you upload. Existing files remain unchanged.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Why do I need to select the timezone</h4>
            <p className="text-sm text-muted-foreground">
              To display upload times, last modified dates and notification times correctly according to your timezone. Without it you may see inaccurate times.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
