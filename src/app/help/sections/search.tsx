import {
  Search,
  Filter,
  FileType,
  Calendar,
  HardDrive,
  Folder,
  X,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function SearchSection() {
  return (
    <div className="space-y-6 text-left" dir="ltr">
      <section>
        <h3 className="text-2xl font-bold mb-3">Search for files</h3>
        <p className="text-muted-foreground leading-relaxed">
          Search for your files quickly using the search and filters. Select the file type, date, size and folder to find what you need.
        </p>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Text search</h3>
        <div className="border-2 border-blue-500/30 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950">
          <div className="flex items-start gap-3">
            <Search className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-3 text-blue-700 dark:text-blue-300">
                How to search
              </h4>
              <div className="space-y-3">
                <div className="bg-background/80 p-3 rounded border space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">1.</span>
                    <span className="text-sm">
                      Go to the "Search" page from the sidebar
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">2.</span>
                    <span className="text-sm">
                      Write the file name or part of it in the search field
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">3.</span>
                    <span className="text-sm">
                      Use filters if you want to narrow down the results
                    </span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 text-sm">4.</span>
                    <span className="text-sm">
                      Press Enter or wait a little - the results will appear automatically
                    </span>
                  </div>
                </div>
                <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded border border-blue-300 dark:border-blue-700">
                  <p className="text-sm">
                    <strong>Tip:</strong> The search only works on file names - write any part of the file name and you will find it
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Available filters</h3>
        <div className="space-y-3">
          <div className="border-r-4 border-purple-500 pr-4 bg-purple-50 dark:bg-purple-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <FileType className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-purple-700 dark:text-purple-300">
                    File type filter
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Search by file type: images, documents, videos, audio, archive or any other type
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs mb-1">
                    <strong>Available types:</strong>
                  </p>
                  <ul className="text-xs space-y-1">
                    <li>
                      {" "}
                      <strong>Images:</strong> JPG, PNG, GIF, SVG, WebP, BMP...
                    </li>
                    <li>
                      {" "}
                      <strong>Documents:</strong> PDF, DOCX, TXT, XLSX, PPTX...
                    </li>
                    <li>
                      {" "}
                      <strong>Videos:</strong> MP4, AVI, MKV, MOV, WebM...
                    </li>
                    <li>
                      {" "}
                      <strong>Audio:</strong> MP3, WAV, OGG, FLAC, AAC...
                    </li>
                    <li>
                      {" "}
                      <strong>Archive:</strong> ZIP, RAR, 7Z, TAR, GZ...
                    </li>
                    <li>
                      {" "}
                      <strong>Code:</strong> JS, TS, PY, JAVA, HTML, CSS...
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-green-500 pr-4 bg-green-50 dark:bg-green-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-green-700 dark:text-green-300">
                  Date filter
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Search for files uploaded in a specific time period
                </p>
                <div className="bg-background p-2 rounded border space-y-1">
                  <p className="text-xs">
                    <strong>From date:</strong> Select the start date
                  </p>
                  <p className="text-xs">
                    <strong>To date:</strong> Select the end date
                  </p>
                  <p className="text-xs mt-2">
                      <strong>Example:</strong> To search for files from the last 7 days select from (today - 7 days) to (today)
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-orange-500 pr-4 bg-orange-50 dark:bg-orange-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <HardDrive className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-orange-700 dark:text-orange-300">
                  Size filter
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Search for files by size (in bytes, kilobytes, megabytes or gigabytes)
                </p>
                <div className="bg-background p-2 rounded border space-y-1">
                  <p className="text-xs">
                    <strong>Minimum:</strong> Smallest size to search for
                  </p>
                  <p className="text-xs">
                    <strong>Maximum:</strong> Largest size to search for
                  </p>
                  <p className="text-xs mt-2">
                    <strong>Example:</strong> To search for files between 1 MB and 10 MB set the minimum to 1048576 bytes and the maximum to 10485760 bytes
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-r-4 border-cyan-500 pr-4 bg-cyan-50 dark:bg-cyan-950 p-3 rounded">
            <div className="flex items-start gap-3">
              <Folder className="w-5 h-5 text-cyan-600 dark:text-cyan-400 shrink-0" />
              <div className="flex-1">
                <h4 className="font-semibold mb-2 text-cyan-700 dark:text-cyan-300">
                  Search inside a specific folder
                </h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Restrict the search to a specific folder instead of searching in all your files
                </p>
                <div className="bg-background p-2 rounded border">
                  <p className="text-xs">
                    <strong>How:</strong> Select the folder from the menu and search - only the results inside this folder and subfolders will appear
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Combine filters for precise search</h3>
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 p-4 rounded-lg border">
          <div className="flex items-start gap-3">
            <Filter className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2 text-indigo-700 dark:text-indigo-300">
                Use multiple filters together
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                You can combine multiple filters to get to the files you are searching for
              </p>
              <div className="bg-background/80 p-3 rounded border space-y-3">
                <div>
                  <p className="text-sm font-semibold mb-2">
                      Example 1: Large images from last month
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li> File type: Images</li>
                    <li> Size: Greater than 5 MB</li>
                    <li> Date: Last 30 days</li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">
                    Example 2: PDF documents in the work folder
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li> File type: Documents (PDF)</li>
                    <li> Folder: Work/Projects</li>
                    <li> Search text: "Report"</li>
                  </ul>
                </div>
                <div>
                  <p className="text-sm font-semibold mb-2">
                    Example 3: Small videos from today
                  </p>
                  <ul className="text-sm space-y-1 text-muted-foreground">
                    <li> File type: Video</li>
                    <li> Size: Less than 50 MB</li>
                    <li> Date: Today</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
          <h3 className="text-xl font-bold mb-3">Clear filters</h3>
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-start gap-3">
            <X className="w-6 h-6 text-primary shrink-0" />
            <div className="flex-1">
              <h4 className="font-semibold mb-2">Reset search</h4>
              <p className="text-sm text-muted-foreground mb-3">
                If you want to search again without filters press the "Clear filters" button or the "Reset" button on the search page.
              </p>
              <div className="bg-background p-2 rounded border">
                <p className="text-xs">
                  <strong>When to use it:</strong> When you get very few results or you can't find what you are searching for the filters may be too narrow - clear them and try again.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Tips for effective search</h3>
        <div className="bg-primary/5 p-5 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Be specific:</strong> Use clear keywords. Instead of "image" search for "sea trip" or "2024"
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Use filters:</strong> If you know the file type or approximate date use filters to narrow down the results
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Search in a specific folder:</strong> If you know the file is in a specific folder select it to speed up the search
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Try different words:</strong> If you can't find what you are searching for try different words or parts of the file name
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Pay attention to the size:</strong> If you are searching for a large file (like a video) use the size filter to exclude small files
              </p>
            </div>
            <div className="flex items-start gap-3">
              <span className="text-lg"></span>
              <p className="text-sm">
                <strong>Use favorites:</strong> For files you search for frequently add them to favorites to find them easily
              </p>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      <section>
        <h3 className="text-xl font-bold mb-3">Frequently asked questions</h3>
        <div className="space-y-4">
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">
              Can I search inside the file content (the text inside it)
            </h4>
            <p className="text-sm text-muted-foreground">
              No, the search currently only works on file names. So make sure your files are named clearly and descriptively.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">
              Why don't some files appear in the search results
            </h4>
            <p className="text-sm text-muted-foreground">
              Check that the file has not been deleted (check the trash) and that you are not using too narrow filters. Clear the filters and try again.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">
              Does the search work on files in all folders
            </h4>
            <p className="text-sm text-muted-foreground">
              Yes, the default search searches in all your files regardless of the folder. If you want to search in a specific folder only use the "Folder" filter.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">
              Can I search for files without a clear name
            </h4>
            <p className="text-sm text-muted-foreground">
              Use the date, type or size filters to narrow down. If you remember when you uploaded the file or its type you can find it this way.
            </p>
          </div>
          <div className="border-r-4 border-primary pr-4">
            <h4 className="font-semibold mb-2">
                How to search for large files that consume storage space
            </h4>
            <p className="text-sm text-muted-foreground">
              Use the size filter and select "Minimum" as large (like 100 MB or 1 GB). You will see a list of your largest files. 
            </p>  
          </div>
        </div>
      </section>
    </div>
  )
}
