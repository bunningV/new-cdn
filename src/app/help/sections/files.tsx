import { Separator } from "@/components/ui/separator";
import {
  FolderPlus,
  File,
  MoreVertical,
  Download,
  Share2,
  Star,
  Trash2,
  Copy,
  Move,
  FileEdit,
  Grid3x3,
  List,
} from "lucide-react";

export function FilesSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-xl font-bold mb-3">File and folder management</h3>
        <p className="text-muted-foreground leading-relaxed">
          The "Files" page is where you manage all your files and folders. You can create new folders, move and copy files, and organize your content in a way that suits you.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Create a new folder</h3>
        <div className="space-y-4">
          <div className="bg-muted p-4 rounded-lg">
            <div className="flex items-start gap-3 mb-3">
              <FolderPlus className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-2">Steps to create a folder</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary">1.</span>
                    <span>Click the "New folder" or "+" button in the toolbar</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary">2.</span>
                    <span>
                      Write a clear name for the folder (like: work documents, family pictures, project 2025)
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-primary">3.</span>
                    <span>Click "Create" - the new folder will appear immediately</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-background p-3 rounded border">
              <p className="text-xs text-muted-foreground">
                💡 <strong>Tip:</strong> Use clear and organized names for folders. You can create folders inside folders for better organization (like: work → projects → project 2025)
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Navigate between folders</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border rounded-lg p-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              <File className="w-4 h-4" />
              Open folders
            </h4>
            <p className="text-sm text-muted-foreground">
              Double click (Double Click) on any folder to open it and view its contents
            </p>
          </div>
          <div className="border rounded-lg p-4">
              <h4 className="font-semibold mb-2">Navigation path (Breadcrumb)</h4>
            <p className="text-sm text-muted-foreground">
              At the top of the page, you will find the current folder path (main › work › projects). Click on any folder to return to it
            </p>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">
          Operations on files and folders
        </h3>
        <div className="space-y-3">
          <div className="border-r-4 border-blue-500 pr-4 bg-blue-50 dark:bg-blue-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <MoreVertical className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <h4 className="font-semibold mb-2 text-blue-700 dark:text-blue-300">
                  Options list
                </h4>
                <p className="text-sm text-muted-foreground">
                  Click the three dots (⋮) next to any file or folder to see all available options
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Download className="w-4 h-4 text-green-600" />
                Download
              </h4>
              <p className="text-xs text-muted-foreground">
                Download the file or folder to your device. Folders are automatically compressed into a ZIP file
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Share2 className="w-4 h-4 text-blue-600" />
                Share
              </h4>
              <p className="text-xs text-muted-foreground">
                Create a share link to send to others or select specific people to share with
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-600" />
                Add to favorites
              </h4>
              <p className="text-xs text-muted-foreground">
                Add a star to important files for quick access from the favorites section
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <FileEdit className="w-4 h-4 text-purple-600" />
                    Rename
              </h4>
              <p className="text-xs text-muted-foreground">
                Change the name of the file or folder. The file extension (.pdf, .jpg) will remain the same
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Copy className="w-4 h-4 text-indigo-600" />
                Copy
              </h4>
              <p className="text-xs text-muted-foreground">
                Create a copy of the file or folder in another location
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Move className="w-4 h-4 text-orange-600" />
                Move
              </h4>
              <p className="text-xs text-muted-foreground">
                Move the file or folder to another location (it will be removed from the current location)
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-red-600" />
                Delete
              </h4>
              <p className="text-xs text-muted-foreground">
                Move the file or folder to the trash. It can be recovered within 30 days
              </p>
            </div>

            <div className="bg-muted p-3 rounded-lg">
              <h4 className="font-semibold text-sm mb-2">File information</h4>
              <p className="text-xs text-muted-foreground">
                View file details: size, creation date, last modification, type
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Different view modes</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="border-2 border-primary/30 rounded-lg p-4 bg-primary/5">
            <div className="flex items-start gap-3">
              <Grid3x3 className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-2">Grid view</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Displays files and folders as large cards with a small preview
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    ✅ <strong>For:</strong> Visual files, quick navigation
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-2 border-primary/30 rounded-lg p-4 bg-primary/5">
            <div className="flex items-start gap-3">
              <List className="w-6 h-6 text-primary shrink-0" />
              <div>
                <h4 className="font-semibold mb-2">List view</h4>
                <p className="text-sm text-muted-foreground mb-3">
                  Displays files in a list with full details (size, creation date, type)
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    ✅ <strong>For:</strong> documents, view details, sorting and filtering
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-3 bg-muted p-3 rounded">
          <p className="text-sm">
            💡 You can switch between view modes from the buttons at the top of the files page
          </p>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Sorting and filtering</h3>
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 p-4 rounded-lg border">
          <h4 className="font-semibold mb-3">Sorting options:</h4>
          <div className="grid gap-2 md:grid-cols-2">
            <div className="bg-background/80 p-3 rounded border">
              <h5 className="font-semibold text-sm mb-1">By name</h5>
              <p className="text-xs text-muted-foreground">
                Alphabetical (A-Z or a-z)
              </p>
            </div>
            <div className="bg-background/80 p-3 rounded border">
              <h5 className="font-semibold text-sm mb-1">By date</h5>
              <p className="text-xs text-muted-foreground">
                Newest first or oldest first
              </p>
            </div>
            <div className="bg-background/80 p-3 rounded border">
              <h5 className="font-semibold text-sm mb-1">By size</h5>
              <p className="text-xs text-muted-foreground">
                Largest to smallest or smallest to largest
              </p>
            </div>
            <div className="bg-background/80 p-3 rounded border">
              <h5 className="font-semibold text-sm mb-1">By type</h5>
              <p className="text-xs text-muted-foreground">
                Group files by type (images, documents...)
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
          <h3 className="text-xl font-bold mb-3">Multiple selection</h3>
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            You can select more than one file or folder at the same time to apply collective operations:
          </p>
          <div className="bg-muted p-4 rounded-lg space-y-3">
            <div className="flex items-start gap-3">
              <span className="font-bold text-primary">1.</span>
              <div>
                <p className="text-sm font-semibold">On the computer</p>
                <p className="text-sm text-muted-foreground">
                  Press Ctrl (or Cmd on Mac) and click on the files you want to select
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-bold text-primary">2.</span>
              <div>
                <p className="text-sm font-semibold">On the mobile phone</p>
                <p className="text-sm text-muted-foreground">
                  Long press on a file, then click on the other files to select them
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-bold text-primary">3.</span>
              <div>
                <p className="text-sm font-semibold">Select all</p>
                <p className="text-sm text-muted-foreground">
                  Use the "Select all" option to select all files in the current folder
                </p>
              </div>
            </div>
          </div>
          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <p className="text-sm font-semibold text-green-700 dark:text-green-300 mb-2">
              Available operations on selected files:
            </p>
            <ul className="text-sm space-y-1 text-muted-foreground">
              <li>• Download all (will be compressed into a single file)</li>
              <li>• Move or copy all selected files</li>
              <li>• Delete all selected files at once</li>
              <li>• Share multiple files with one person</li>
            </ul>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for effective management</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg">📁</span>
              <p className="text-sm">
                <strong>Use clear structure:</strong> Create main folders (work, personal, study) then subfolders inside them
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🏷️</span>
              <p className="text-sm">
                <strong>Clear labels:</strong> Use descriptive names for files
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">⭐</span>
              <p className="text-sm">
                <strong>Use favorites:</strong> Add a star to the files and folders you use frequently
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">🗑️</span>
              <p className="text-sm">
                <strong>Clean regularly:</strong> Delete old or unimportant files to free up space and keep organized
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg">📅</span>
              <p className="text-sm">
                <strong>Add dates to names:</strong> For important documents, add the date in the name (like: report_2025_01_15.pdf)
                the date in the name (like: report_2025_01_15.pdf)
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
              How many folders can I create?
            </h4>
            <p className="text-sm text-muted-foreground">
              There is no limit! You can create unlimited folders within the available storage space.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
                Can I move multiple files at once?
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, select the files you want using Ctrl+Click, then choose "Move" from the menu and select the destination folder.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">
              What happens when I delete a folder containing files?
            </h4>
            <p className="text-sm text-muted-foreground">
              The folder and all its contents are moved to the trash. You can recover them all within 30 days.
            </p>
          </div>
          <div className="border-l-4 border-primary pl-4">
            <h4 className="font-semibold mb-2">Can I download a full folder?</h4>
            <p className="text-sm text-muted-foreground">
              Yes, when you download a folder, all its contents will be compressed into a single ZIP file you can download.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
