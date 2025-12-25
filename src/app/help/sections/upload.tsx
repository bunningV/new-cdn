import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileUp,
  FolderUp,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Image,
  FileText,
  Video,
  Music,
  Archive,
  FileCode,
} from "lucide-react";

export function UploadSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">Upload files</h3>
        <p className="text-muted-foreground leading-relaxed">
          Learn how to upload your files to Platinum Drive in different ways, with information on file size limits and supported types.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Upload methods</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border-2 border-primary/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
            <div className="flex items-start gap-3">
              <Upload className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-2">Upload button</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The traditional and most common method
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">1.</span>
                    <span className="text-sm">
                      Click the "Upload" button in the top toolbar
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">2.</span>
                    <span className="text-sm">
                      Select "Upload files" or "Upload folder"
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">3.</span>
                    <span className="text-sm">Select the files from your device</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">4.</span>
                    <span className="text-sm">The upload will start automatically</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-primary/30 rounded-lg p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
            <div className="flex items-start gap-3">
              <FileUp className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-2">
                  Drag & Drop (Drag & Drop)
                </h4>
                <p className="text-sm text-muted-foreground mb-3">
                  The fastest and easiest method
                </p>
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">1.</span>
                    <span className="text-sm">Open the files folder on your device</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">2.</span>
                    <span className="text-sm">Select the files or folders</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">3.</span>
                    <span className="text-sm">
                      Drag them to the browser window and drop them
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary text-sm">4.</span>
                    <span className="text-sm">The upload will start automatically</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 bg-muted p-3 rounded">
          <p className="text-sm">
            💡 <strong>Tip:</strong> Drag & Drop works with full files and folders, and preserves the original organization
          </p>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Upload a full folder</h3>
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <FolderUp className="w-6 h-6 text-green-600 dark:text-green-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                How to upload a folder with all its contents with preserving the file and folder structure
              </h4>
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  You can upload a full folder with preserving the file and folder structure:
                </p>
                <div className="bg-background p-3 rounded border space-y-2">
                  <p className="text-sm">
                    <strong>Method 1:</strong> Click the "Upload" button ← Select "Upload folder" ← Select the folder
                    ← Select the folder
                  </p>
                  <p className="text-sm">
                    <strong>Method 2:</strong> Drag the folder directly to the browser window
                  </p>
                </div>
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded border border-green-300 dark:border-green-700">
                  <p className="text-xs">
                    ✅ <strong>Important feature:</strong> All subfolders and files will be uploaded with the same original organization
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
        <div className="grid gap-3 md:grid-cols-3">
          <div className="border rounded-lg p-3 bg-blue-50 dark:bg-blue-950">
            <div className="flex items-center gap-2 mb-2">
              <Image className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-sm">Images</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              JPG, PNG, GIF, BMP, WebP, SVG
            </p>
          </div>

          <div className="border rounded-lg p-3 bg-purple-50 dark:bg-purple-950">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-5 h-5 text-purple-600" />
              <h4 className="font-semibold text-sm">Documents</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT
            </p>
          </div>

          <div className="border rounded-lg p-3 bg-red-50 dark:bg-red-950">
            <div className="flex items-center gap-2 mb-2">
              <Video className="w-5 h-5 text-red-600" />
              <h4 className="font-semibold text-sm">Videos</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              MP4, AVI, MKV, MOV, WMV, FLV
            </p>
          </div>

          <div className="border rounded-lg p-3 bg-green-50 dark:bg-green-950">
            <div className="flex items-center gap-2 mb-2">
              <Music className="w-5 h-5 text-green-600" />
              <h4 className="font-semibold text-sm">Audio</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              MP3, WAV, AAC, FLAC, OGG
            </p>
          </div>

          <div className="border rounded-lg p-3 bg-amber-50 dark:bg-amber-950">
            <div className="flex items-center gap-2 mb-2">
              <Archive className="w-5 h-5 text-amber-600" />
              <h4 className="font-semibold text-sm">Archives</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              ZIP, RAR, 7Z, TAR, GZ
            </p>
          </div>

          <div className="border rounded-lg p-3 bg-indigo-50 dark:bg-indigo-950">
            <div className="flex items-center gap-2 mb-2">
              <FileCode className="w-5 h-5 text-indigo-600" />
              <h4 className="font-semibold text-sm">Code</h4>
            </div>
            <p className="text-xs text-muted-foreground">
              JS, TS, PY, JAVA, CPP, HTML, CSS
            </p>
          </div>
        </div>
        <div className="mt-3 border-r-4 border-primary pr-4 bg-primary/5 p-3 rounded">
          <p className="text-sm">
            <strong>Note:</strong> You can upload any file type. The types mentioned above are the most common and have integrated preview in the platform.
          </p>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Size and speed limits</h3>
        <div className="space-y-3">
          <div className="border-2 border-amber-500 bg-amber-50 dark:bg-amber-950 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-amber-700 dark:text-amber-300">
                  Upload limits
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-600">•</span>
                    <span>
                      <strong>File size:</strong> Up to 5 GB
                      (Free users) / 20 GB (Premium)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-amber-600">•</span>
                    <span>
                        <strong>Number of files at once:</strong> Up to 100 files
                      (Free users) / Unlimited (Premium)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-amber-600">•</span>
                    <span>
                      <strong>Speed:</strong> Depends on your internet speed and file size
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 p-4 rounded-lg border">
            <h4 className="font-semibold mb-3">Tips for faster upload:</h4>
            <div className="space-y-2 text-sm">
              <p>
                🚀 <strong>Compress large files:</strong> Before uploading many files,
                compress them in a single ZIP file
              </p>
              <p>
                📶 <strong>Strong connection:</strong> Use Wi-Fi instead of mobile data
              </p>
              <p>
                ⏰ <strong>Gradual upload:</strong> For very large files, upload them in batches instead of once
              </p>
              <p>
                  🔄 <strong>Automatic completion:</strong> If the connection is interrupted,
                the upload will continue automatically when the connection is restored
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Upload progress tracking</h3>
          <div className="bg-muted p-4 rounded-lg">
          <p className="text-sm text-muted-foreground mb-4">
            When uploading files, you will see a progress window with the following information:
          </p>
          <div className="grid gap-3">
            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-sm">Progress bar</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Shows the completion percentage of each file (0% - 100%)
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <Upload className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold text-sm">Current speed</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Shows the upload speed in megabytes per second (MB/s)
              </p>
            </div>

            <div className="bg-background p-3 rounded border">
              <div className="flex items-center gap-2 mb-2">
                <FileUp className="w-5 h-5 text-purple-600" />
                <h4 className="font-semibold text-sm">Time remaining</h4>
              </div>
              <p className="text-xs text-muted-foreground">
                Estimation of the time remaining until completion
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Upload states and messages</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1 text-green-700 dark:text-green-300">
                  Upload successful
                </h4>
                <p className="text-xs text-muted-foreground">
                  A green notification will confirm the upload, and you can see it directly in the menu
                </p>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-amber-500 pr-4 bg-amber-50 dark:bg-amber-950 p-3 rounded">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1 text-amber-700 dark:text-amber-300">
                  Uploading...
                </h4>
                <p className="text-xs text-muted-foreground">
                  The file is being uploaded. Do not close the page until the upload is complete
                </p>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-red-500 pr-4 bg-red-50 dark:bg-red-950 p-3 rounded">
            <div className="flex items-start gap-2">
              <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
              <div>
                <h4 className="font-semibold text-sm mb-1 text-red-700 dark:text-red-300">
                    Upload failed
                </h4>
                <p className="text-xs text-muted-foreground mb-2">
                  The upload may fail for the following reasons:
                </p>
                <ul className="text-xs space-y-1 text-muted-foreground">
                  <li>• Internet connection interruption</li>
                  <li>• File size exceeds the allowed limit</li>
                  <li>• Storage space is full</li>
                  <li>• Invalid file name (contains special characters)</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Common problems and solutions</h3>
        <div className="space-y-4">
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">❌ Very slow upload</h4>
            <p className="text-sm text-muted-foreground mb-2">Solutions:</p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Check your internet speed (use speedtest.net)</li>
              <li>• Close other applications that consume internet</li>
              <li>• Try uploading at a different time (peak hours may be slower)</li>
              <li>• Compress the files in a ZIP file before uploading</li>
            </ul>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">❌ "File size is too large"</h4>
            <p className="text-sm text-muted-foreground mb-2">Solutions:</p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Split the file into smaller parts</li>
              <li>• Compress the file using compression programs</li>
              <li>• Reduce the quality of videos/images if they are for personal use</li>
              <li>• Upgrade to a Premium account to increase upload limit (20GB)</li>
            </ul>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">❌ "Storage space is not enough"</h4>
            <p className="text-sm text-muted-foreground mb-2">Solutions:</p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Delete old or unimportant files</li>
              <li>
                • Empty the trash (deleted files consume storage for 30 days)
              </li>
              <li>• Upgrade to a Premium account for larger storage space</li>
            </ul>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-semibold mb-2">❌ Upload stops in the middle</h4>
            <p className="text-sm text-muted-foreground mb-2">Solutions:</p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Do not close the page or browser until the upload is complete</li>
              <li>• If the connection is interrupted, the upload will continue automatically when the connection is restored</li>
              <li>• Try using another browser (Chrome, Firefox, Edge)</li>
              <li>• Check if there are any ad blockers that prevent the upload</li>
            </ul>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Important tips</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">⚡</span>
              <p className="text-sm">
                <strong>Do not close the page:</strong> Keep the browser window open
                until the upload is complete, especially for large files
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔐</span>
              <p className="text-sm">
                <strong>Privacy:</strong> All files are encrypted during upload
                to protect your privacy
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📱</span>
              <p className="text-sm">
                <strong>From the phone:</strong> You can upload images and videos
                directly from the image gallery
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🔄</span>
              <p className="text-sm">
                <strong>Automatic completion:</strong> If the connection is interrupted,
                the upload will continue automatically when the connection is restored
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📊</span>
              <p className="text-sm">
                <strong>Monitor storage space:</strong> Monitor the storage space bar in
                the dashboard to know the remaining space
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
              Can I upload files while browsing the platform?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, you can continue browsing and using the platform while uploading files.
              The upload process will continue in the background.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              What happens if I upload a file with the same name twice?
            </h4>
            <p className="text-sm text-muted-foreground">
              A number will be added to the new name automatically (like: file.pdf, file (1).pdf, file (2).pdf) to avoid replacement.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Is there a limit on the number of files I can upload daily?
            </h4>
            <p className="text-sm text-muted-foreground">
              There is no daily limit. The only limit is the total storage space available in your account (5GB free).
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              Can I upload files from Google Drive or Dropbox directly?
            </h4>
            <p className="text-sm text-muted-foreground">
              Currently, you need to upload the files to your device first and then upload them. The direct linking feature is coming soon!
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
