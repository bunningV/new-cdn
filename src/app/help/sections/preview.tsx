import { Separator } from "@/components/ui/separator";
import {
  Eye,
  Download,
  Share2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCw,
  ChevronLeft,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Code,
  FileQuestion,
} from "lucide-react";

export function PreviewSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">File preview</h3>
        <p className="text-muted-foreground leading-relaxed">
          Preview your files quickly without having to download them. The smart preview supports multiple file types with useful controls.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Open preview</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
            <div className="flex items-start gap-3">
              <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                  Direct click
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The fastest way to preview a file
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm">
                    Click once on the file in the list view, or double-click in the grid view
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-purple-500/30 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
            <div className="flex items-start gap-3">
              <Eye className="w-6 h-6 text-purple-600 dark:text-purple-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">
                  From the options menu
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  For full control of preview options
                </p>
                <div className="bg-background/80 p-3 rounded border">
                  <p className="text-sm">
                    Click (⋮) next to the file ← Select "Preview" or "Open"
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Supported file types</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-blue-500 pr-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <ImageIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                      Images
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Full preview with zoom and resize tools
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Supported types:</strong> JPG, PNG, GIF, WebP, SVG
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-background p-2 rounded">✓ Zoom/Resize</div>
                  <div className="bg-background p-2 rounded">✓ Full screen</div>
                  <div className="bg-background p-2 rounded">✓ Direct download</div>
                  <div className="bg-background p-2 rounded">✓ Share</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-red-500 pr-4 bg-red-50 dark:bg-red-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-red-700 dark:text-red-300">
                  Documents
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Preview PDF and text files in the browser
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Supported types:</strong> PDF, TXT
                  </p>
                </div>
                <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-2 rounded border border-amber-200 dark:border-amber-800">
                  <p className="text-xs text-amber-700 dark:text-amber-400">
                    ⓘ <strong>Note:</strong> Word, Excel, PowerPoint files must be downloaded to open them - cannot be previewed directly
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Video className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                  Videos
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Video player with basic controls
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Supported types:</strong> MP4, WebM, MPEG,
                    QuickTime
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-background p-2 rounded">✓ Play/Pause</div>
                  <div className="bg-background p-2 rounded">
                    ✓ Control the sound
                  </div>
                  <div className="bg-background p-2 rounded">✓ Full screen</div>
                  <div className="bg-background p-2 rounded">✓ Progress bar</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-purple-500 pr-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Music className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">
                  Audio files
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Simple audio player
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Supported types:</strong> MP3, WAV, OGG, WebM
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-background p-2 rounded">✓ Play/Pause</div>
                  <div className="bg-background p-2 rounded">
                    ✓ Control the sound
                  </div>
                  <div className="bg-background p-2 rounded">✓ Progress bar</div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-indigo-500 pr-4 bg-indigo-50 dark:bg-indigo-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Code className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">
                  Programming and text files
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Preview code with syntax highlighting
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>Supported types:</strong> JS, JSX, TS, TSX, Python,
                    Java, C, C++, HTML, CSS, JSON, XML, YAML, Markdown, and more
                  </p>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-background p-2 rounded">✓ Syntax highlighting</div>
                  <div className="bg-background p-2 rounded">
                    ✓ Line numbers
                  </div>
                  <div className="bg-background p-2 rounded">✓ Copy text</div>
                  <div className="bg-background p-2 rounded">
                    ✓ Automatic language detection
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Preview control tools</h3>
        <div className="bg-gradient-to-br from-slate-50 to-gray-50 dark:from-slate-950 dark:to-gray-950 p-4 rounded-lg border">
          <h4 className="font-semibold mb-3">Top toolbar</h4>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <Download className="w-4 h-4 text-green-600" />
                  <h5 className="font-semibold text-sm">Download</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                Direct download to your device
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <Share2 className="w-4 h-4 text-blue-600" />
                <h5 className="font-semibold text-sm">Share</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                Create a sharing link for the file
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <Maximize2 className="w-4 h-4 text-purple-600" />
                <h5 className="font-semibold text-sm">Full screen</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                View the file in full screen
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <ZoomIn className="w-4 h-4 text-amber-600" />
                <h5 className="font-semibold text-sm">Zoom</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                Zoom the image or document (Ctrl + +)
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <ZoomOut className="w-4 h-4 text-amber-600" />
                <h5 className="font-semibold text-sm">Zoom out</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                Zoom out the image or document (Ctrl + -)
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <RotateCw className="w-4 h-4 text-indigo-600" />
                <h5 className="font-semibold text-sm">Rotate</h5>
              </div>
              <p className="text-xs text-muted-foreground">
                Rotate the image 90 degrees (only for images)
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
            <h3 className="text-xl font-bold mb-3">Navigate between files</h3>
        <div className="border-2 border-green-500/30 rounded-lg p-4 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
          <div className="flex items-start gap-3">
            <ChevronRight className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                Sequential preview
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                When you open a file preview, you can navigate to the next or previous files without closing the preview
              </p>
              <div className="grid gap-2 md:grid-cols-2">
                <div className="bg-background p-3 rounded border">
                  <div className="flex items-center gap-2 mb-1">
                    <ChevronRight className="w-4 h-4" />
                    <p className="font-semibold text-sm">Next file</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Press the right arrow or the "Next" button ← (right arrow key)
                  </p>
                </div>
                <div className="bg-background p-3 rounded border">
                  <div className="flex items-center gap-2 mb-1">
                    <ChevronLeft className="w-4 h-4" />
                    <p className="font-semibold text-sm">Previous file</p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Press the left arrow or the "Previous" button ← (left arrow key)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Unsupported files</h3>
        <div className="border-2 border-amber-500 bg-amber-50 dark:bg-amber-950 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <FileQuestion className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">
                What happens with unsupported file types?
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Some file types cannot be previewed directly in the browser (like: ZIP, EXE, RAR)
              </p>
              <div className="bg-background p-3 rounded border space-y-2">
                <p className="text-sm">
                  ✓ The file information will be displayed: name, size, creation date, type
                </p>
                <p className="text-sm">✓ Direct download button to get the file</p>
                <p className="text-sm">✓ Suggestions for file opening programs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Keyboard shortcuts</h3>
        <div className="bg-muted p-4 rounded-lg">
          <h4 className="font-semibold mb-3">Quick preview shortcuts</h4>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="bg-background p-2 rounded border text-sm">
              <strong>Space:</strong> Play/Pause the video or audio
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>Esc:</strong> Close the preview
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>← →:</strong> Navigate between files
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>Ctrl + +/-:</strong> Zoom/Zoom out
            </div>
            <div className="bg-background p-2 rounded border text-sm">
                <strong>F:</strong> Full screen
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>D:</strong> Download the file
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>R:</strong> Rotate the image (only for images)
            </div>
            <div className="bg-background p-2 rounded border text-sm">
              <strong>I:</strong> Show/Hide file information
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Effective preview tips</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">⚡</span>
              <p className="text-sm">
                  <strong>Quick preview:</strong> Press Space (Space) on a specific file for quick preview
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🎬</span>
              <p className="text-sm">
                <strong>For long videos:</strong> Use the arrow keys to advance/delay 5 seconds
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📄</span>
              <p className="text-sm">
                <strong>For long documents:</strong> Use the mouse wheel or scroll bar to navigate between pages
                the scroll bar to navigate between pages
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🖼️</span>
              <p className="text-sm">
                <strong>For images:</strong> Click twice to zoom 100%, click again for automatic fit
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📱</span>
              <p className="text-sm">
                <strong>On mobile:</strong> Use pinch gestures to zoom/zoom out
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">💾</span>
              <p className="text-sm">
                <strong>Data saving:</strong> The preview loads a compressed version -
                download the original file only when needed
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
              Does the preview consume available download space?
            </h4>
            <p className="text-sm text-muted-foreground">
              No, the preview does not count as download. You can preview files freely without consuming the download limit.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Why do some files take a long time to load?
            </h4>
            <p className="text-sm text-muted-foreground">
              Large files (videos +100MB) may take a few seconds to load. The preview starts loading progressively.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                Can I edit the file from the preview?
            </h4>
            <p className="text-sm text-muted-foreground">
              The preview is for viewing only. To edit a file, download it and open it in the appropriate program on your device.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Is the preview available on mobile?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, all preview features are available on mobile with a optimized interface for small screens.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
