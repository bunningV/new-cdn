"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FileUploadZone } from "@/components/shared/file-upload-zone";
import { FileCard } from "@/components/cards/file-card";
import { FolderCard } from "@/components/cards/folder-card";
import { FolderBreadcrumb } from "@/components/layout/folder-breadcrumb";
import { CreateFolderDialog } from "@/components/dialogs/create-folder-dialog";
import { RenameFolderDialog } from "@/components/dialogs/rename-folder-dialog";
import { DeleteFolderDialog } from "@/components/dialogs/delete-folder-dialog";
import { DeleteFileDialog } from "@/components/dialogs/delete-file-dialog";
import { ShareFileDialog } from "@/components/dialogs/share-file-dialog";
import FilePreviewDialog from "@/components/dialogs/file-preview-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  RefreshCw,
  Grid3x3,
  List,
  Loader2,
  FolderPlus,
  Upload,
  Filter,
} from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FilesPageClientProps {
  userId: string;
}

interface FileData {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  createdAt: string;
  storageKey: string;
  folder: {
    id: string;
    name: string;
  } | null;
  owner: {
    id: string;
    name: string | null;
    email: string;
  } | null;
  brand: {
    id: string;
    name: string;
    slug: string;
    groups?: Array<{
      id: string;
      name: string;
      isActive: boolean;
    }>;
  } | null;
}

interface FolderData {
  id: string;
  name: string;
  createdAt: string;
  _count: {
    files: number;
    children: number;
  };
  brand: {
    id: string;
    name: string;
    slug: string;
    groups?: Array<{
      id: string;
      name: string;
      isActive: boolean;
    }>;
  } | null;
}

interface BreadcrumbItem {
  id: string | null;
  name: string;
}

export default function FilesPageClient({ userId }: FilesPageClientProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [files, setFiles] = useState<FileData[]>([]);
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [loading, setLoading] = useState(true);
  const [groups, setGroups] = useState<Array<{ id: string; name: string; description: string | null; brands: Array<{ id: string; name: string; slug: string }> }>>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [sortBy, setSortBy] = useState<string>("name");
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState<BreadcrumbItem[]>([
    { id: null, name: "Home" },
  ]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const isProcessingUrlChange = useRef(false);

  // Dialog states
  const [createFolderOpen, setCreateFolderOpen] = useState(false);
  const [renameFolderOpen, setRenameFolderOpen] = useState(false);
  const [deleteFolderOpen, setDeleteFolderOpen] = useState(false);
  const [deleteFileOpen, setDeleteFileOpen] = useState(false);
  const [shareFileOpen, setShareFileOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [selectedFile, setSelectedFile] = useState<{
    id: string;
    name: string;
    mimeType?: string;
  } | null>(null);

  // Load user settings and brands on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch("/api/user/settings");
        if (response.ok) {
          const data = await response.json();
          if (data.settings) {
            // Map compact to list since components only support grid/list
            const userViewMode = data.settings.defaultViewMode || "grid";
            setViewMode(
              userViewMode === "compact"
                ? "list"
                : (userViewMode as "grid" | "list")
            );
            setSortBy(data.settings.defaultSortBy || "name");
          }
        }
      } catch (error) {
        console.error("Error loading user settings:", error);
      }
    };

    const loadGroups = async () => {
      try {
        const response = await fetch("/api/user/groups");
        if (response.ok) {
          const data = await response.json();
          setGroups(data.groups || []);
        }
      } catch (error) {
        console.error("Error loading groups:", error);
      }
    };

    loadSettings();
    loadGroups();
  }, []);

  // Fetch files and folders
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      // Build query params for group filter
      // If a group is selected, get all brand IDs from that group
      let brandFilterParam = "";
      if (selectedGroupId !== "all") {
        const selectedGroup = groups.find(g => g.id === selectedGroupId);
        if (selectedGroup && selectedGroup.brands.length > 0) {
          const brandIds = selectedGroup.brands.map(b => b.id).join(",");
          brandFilterParam = `&brandId=${brandIds}`;
        }
      }
      const folderQuery = currentFolderId ? `?parentId=${currentFolderId}` : "?";
      const fileQuery = currentFolderId ? `?folderId=${currentFolderId}` : "?";

      // Fetch folders with cache-busting to ensure fresh data
      const foldersResponse = await fetch(
        `/api/folders${folderQuery}${brandFilterParam}&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (!foldersResponse.ok) throw new Error("Failed to load folders");
      const foldersData = await foldersResponse.json();
      setFolders(foldersData.folders || []);

      // Fetch files with proper pagination (max 100 items per page) and cache-busting
      const filesResponse = await fetch(
        `/api/files${fileQuery}${brandFilterParam}&page=1&limit=100&_t=${Date.now()}`,
        { cache: 'no-store' }
      );
      if (!filesResponse.ok) throw new Error("Failed to load files");
      const filesData = await filesResponse.json();
      setFiles(filesData.files || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  }, [currentFolderId, selectedGroupId, groups]);

  // Read folder from URL on mount
  useEffect(() => {
    const folderParam = searchParams.get("folder");

    // Prevent concurrent processing
    if (isProcessingUrlChange.current) {
      return;
    }

    // Only proceed if the URL folder is different from current state
    if (folderParam && folderParam !== currentFolderId) {
      isProcessingUrlChange.current = true;

      // Clear current data and show loading immediately
      setLoading(true);
      setFiles([]);
      setFolders([]);

      // Fetch folder details and build breadcrumb path
      const buildBreadcrumbPath = async (folderId: string) => {
        try {
          const response = await fetch(`/api/folders/${folderId}`);
          if (!response.ok) throw new Error("Failed to load folder");

          const data = await response.json();
          const folder = data.folder;

          // Build path from root to current folder
          const path: BreadcrumbItem[] = [{ id: null, name: "Home" }];

          // Add full parent chain (already in correct order from API)
          if (folder.parentChain && Array.isArray(folder.parentChain)) {
            folder.parentChain.forEach((parent: { id: string; name: string }) => {
              path.push({ id: parent.id, name: parent.name });
            });
          } else if (folder.parent) {
            // Fallback to single parent if parentChain not available
            path.push({ id: folder.parent.id, name: folder.parent.name });
          }

          // Add current folder (with cycle indicator if cycle detected)
          const currentFolderName = folder.hasCycle 
            ? `${folder.name} (↻)` 
            : folder.name;
          path.push({ id: folder.id, name: currentFolderName });

          // Update both breadcrumb and folderId together
          setBreadcrumbPath(path);
          setCurrentFolderId(folderId);
        } catch (error) {
          console.error("Error building breadcrumb:", error);
          // Fallback to simple breadcrumb
          setBreadcrumbPath([
            { id: null, name: "Home" },
            { id: folderId, name: "Folder" },
          ]);
          setCurrentFolderId(folderId);
        } finally {
          isProcessingUrlChange.current = false;
        }
      };

      buildBreadcrumbPath(folderParam);
    } else if (!folderParam && currentFolderId !== null) {
      isProcessingUrlChange.current = true;

      // Clear data when navigating back to root
      setLoading(true);
      setFiles([]);
      setFolders([]);
      setBreadcrumbPath([{ id: null, name: "Home" }]);
      setCurrentFolderId(null);

      isProcessingUrlChange.current = false;
    }
  }, [searchParams, currentFolderId]);

  useEffect(() => {
    fetchData();
  }, [refreshKey, currentFolderId, selectedGroupId, groups]);

  const handleCreateFolder = () => {
    setCreateFolderOpen(true);
  };

  const handleRenameFolder = (folderId: string, currentName: string) => {
    setSelectedFolder({ id: folderId, name: currentName });
    setRenameFolderOpen(true);
  };

  const handleDeleteFolder = (folderId: string, folderName: string) => {
    setSelectedFolder({ id: folderId, name: folderName });
    setDeleteFolderOpen(true);
  };

  const handleOpenFolder = async (folderId: string) => {
    // Prevent navigation if already navigating or already in this folder
    if (isNavigating || currentFolderId === folderId) {
      return;
    }

    // Navigate using URL - this will trigger the useEffect that reads searchParams
    router.push(`/files?folder=${folderId}`);
  };

  const handleNavigateTo = (folderId: string | null) => {
    // Navigate using URL - if null (root), go to /files, otherwise go to /files?folder=id
    if (folderId === null) {
      router.push("/files");
    } else {
      router.push(`/files?folder=${folderId}`);
    }
  };

  const handleUploadComplete = async (fileId: string) => {
    // Immediately refresh the file list to show the newly uploaded file
    await fetchData();
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleFileDelete = (fileId: string, fileName: string) => {
    setSelectedFile({ id: fileId, name: fileName });
    setDeleteFileOpen(true);
  };

  const handleFileShare = (fileId: string, fileName: string) => {
    setSelectedFile({ id: fileId, name: fileName });
    setShareFileOpen(true);
  };

  const handleFilePreview = (
    fileId: string,
    fileName: string,
    mimeType: string
  ) => {
    setSelectedFile({ id: fileId, name: fileName, mimeType });
    setPreviewOpen(true);
  };

  const handleToggleFileFavorite = async (fileId: string) => {
    try {
      const response = await fetch(`/api/files/${fileId}/favorite`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite");
      }

      const data = await response.json();
      toast.success(data.message);

      // Refresh the file list to show updated favorite status
      handleRefresh();
    } catch (error) {
      console.error("Error toggling favorite:", error);
      toast.error("Failed to update favorite");
    }
  };

  const handleToggleFolderFavorite = async (folderId: string) => {
    try {
      const response = await fetch(`/api/folders/${folderId}/favorite`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to update favorite");
      }

      const data = await response.json();
      toast.success(data.message);

      // Refresh the folder list to show updated favorite status
      handleRefresh();
    } catch (error) {
      console.error("Error toggling folder favorite:", error);
        toast.error("Failed to update favorite");
    }
  };

  const handleDialogSuccess = async () => {
    // Immediately refresh the file list to reflect changes (delete, rename, etc.)
    await fetchData();
  };

  const totalItems = files.length + folders.length;

  return (
    <div className="space-y-4 md:space-y-6" dir="ltr">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">My Files</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Upload and manage your files and folders
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {/* Group Filter */}
          {groups.length > 0 && (
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select
                value={selectedGroupId}
                onValueChange={setSelectedGroupId}
                disabled={loading || !!currentFolderId} // Disable when inside a folder
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by group" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Groups</SelectItem>
                  {groups.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name} ({group.brands.length} brand{group.brands.length !== 1 ? 's' : ''})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {/* Create Folder Button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleCreateFolder}
            className="flex-1 sm:flex-none"
          >
            <FolderPlus className="h-4 w-4 ml-2" />
            <span className="hidden sm:inline">New Folder</span>
            <span className="sm:hidden">Folder</span>
          </Button>

          {/* View Mode Toggle - Hidden on mobile */}
          <div className="hidden sm:flex gap-1 border rounded-lg p-1">
            <Button
              size="sm"
              variant={viewMode === "grid" ? "default" : "ghost"}
              onClick={() => setViewMode("grid")}
              className="h-8 w-8 p-0"
            >
              <Grid3x3 className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant={viewMode === "list" ? "default" : "ghost"}
              onClick={() => setViewMode("list")}
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={loading}
            className="flex-1 sm:flex-none"
          >
            <RefreshCw
              className={`h-4 w-4 ml-2 ${loading ? "animate-spin" : ""}`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>
      </div>

      {/* Breadcrumb Navigation */}
      {breadcrumbPath.length > 1 && (
        <Card>
          <CardContent className="py-3">
            <FolderBreadcrumb
              path={breadcrumbPath}
              onNavigate={handleNavigateTo}
            />
          </CardContent>
        </Card>
      )}

      {/* Files and Folders List */}
      <Card>
        <CardHeader className="p-4 md:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <CardTitle className="text-lg md:text-xl">
                Contents ({totalItems})
              </CardTitle>
              <CardDescription className="text-sm">
                {folders.length > 0 && `${folders.length} folder`}
                {folders.length > 0 && files.length > 0 && " • "}
                {files.length > 0 && `${files.length} file`}
                {totalItems === 0 && "No contents yet"}
              </CardDescription>
            </div>
            <Button
              onClick={() => setUploadDialogOpen(true)}
              size="sm"
              className="w-full sm:w-auto"
            >
              <Upload className="h-4 w-4 ml-2" />
              Upload Files
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-4 md:p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : totalItems === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>No files or folders</p>
              <p className="text-sm mt-2">Create a folder or upload a file to get started</p>
            </div>
          ) : (
            <div className="space-y-6">
              {(() => {
                // Group files and folders by their group
                const groupedItems: Record<string, { groupName: string; folders: FolderData[]; files: FileData[] }> = {}
                const ungroupedItems: { folders: FolderData[]; files: FileData[] } = { folders: [], files: [] }

                // Process folders
                folders.forEach((folder) => {
                  const group = folder.brand?.groups?.[0] // A brand belongs to one group
                  if (group) {
                    if (!groupedItems[group.id]) {
                      groupedItems[group.id] = {
                        groupName: group.name,
                        folders: [],
                        files: [],
                      }
                    }
                    groupedItems[group.id].folders.push(folder)
                  } else {
                    ungroupedItems.folders.push(folder)
                  }
                })

                // Process files
                files.forEach((file) => {
                  const group = file.brand?.groups?.[0] // A brand belongs to one group
                  if (group) {
                    if (!groupedItems[group.id]) {
                      groupedItems[group.id] = {
                        groupName: group.name,
                        folders: [],
                        files: [],
                      }
                    }
                    groupedItems[group.id].files.push(file)
                  } else {
                    ungroupedItems.files.push(file)
                  }
                })

                return (
                  <>
                    {/* Grouped Items */}
                    {Object.entries(groupedItems).map(([groupId, { groupName, folders: groupFolders, files: groupFiles }]) => {
                      const groupTotal = groupFolders.length + groupFiles.length
                      if (groupTotal === 0) return null

                      return (
                        <div key={groupId} className="space-y-3">
                          <div className="flex items-center gap-2 border-b pb-2">
                            <h3 className="text-lg font-semibold">{groupName}</h3>
                            <span className="text-sm text-muted-foreground">
                              ({groupFolders.length} folder{groupFolders.length !== 1 ? 's' : ''} • {groupFiles.length} file{groupFiles.length !== 1 ? 's' : ''})
                            </span>
                          </div>
                          <div
                            className={
                              viewMode === "grid"
                                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4"
                                : "space-y-2"
                            }
                          >
                            {/* Folders in this group */}
                            {groupFolders.map((folder) => (
                              <FolderCard
                                key={folder.id}
                                folder={folder}
                                viewMode={viewMode}
                                onOpen={handleOpenFolder}
                                onDelete={handleDeleteFolder}
                                onRename={handleRenameFolder}
                                onToggleFavorite={handleToggleFolderFavorite}
                              />
                            ))}

                            {/* Files in this group */}
                            {groupFiles.map((file) => (
                              <FileCard
                                key={file.id}
                                file={file}
                                viewMode={viewMode}
                                onDelete={handleFileDelete}
                                onShare={handleFileShare}
                                onPreview={handleFilePreview}
                                onToggleFavorite={handleToggleFileFavorite}
                              />
                            ))}
                          </div>
                        </div>
                      )
                    })}

                    {/* Ungrouped Items (no brand or brand without group) */}
                    {(ungroupedItems.folders.length > 0 || ungroupedItems.files.length > 0) && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 border-b pb-2">
                          <h3 className="text-lg font-semibold">Other</h3>
                          <span className="text-sm text-muted-foreground">
                            ({ungroupedItems.folders.length} folder{ungroupedItems.folders.length !== 1 ? 's' : ''} • {ungroupedItems.files.length} file{ungroupedItems.files.length !== 1 ? 's' : ''})
                          </span>
                        </div>
                        <div
                          className={
                            viewMode === "grid"
                              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 md:gap-4"
                              : "space-y-2"
                          }
                        >
                          {ungroupedItems.folders.map((folder) => (
                            <FolderCard
                              key={folder.id}
                              folder={folder}
                              viewMode={viewMode}
                              onOpen={handleOpenFolder}
                              onDelete={handleDeleteFolder}
                              onRename={handleRenameFolder}
                              onToggleFavorite={handleToggleFolderFavorite}
                            />
                          ))}
                          {ungroupedItems.files.map((file) => (
                            <FileCard
                              key={file.id}
                              file={file}
                              viewMode={viewMode}
                              onDelete={handleFileDelete}
                              onShare={handleFileShare}
                              onPreview={handleFilePreview}
                              onToggleFavorite={handleToggleFileFavorite}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )
              })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CreateFolderDialog
        open={createFolderOpen}
        onOpenChange={setCreateFolderOpen}
        parentFolderId={currentFolderId}
        onSuccess={handleDialogSuccess}
      />

      <RenameFolderDialog
        open={renameFolderOpen}
        onOpenChange={setRenameFolderOpen}
        folderId={selectedFolder?.id || null}
        currentName={selectedFolder?.name || ""}
        onSuccess={handleDialogSuccess}
      />

      <DeleteFolderDialog
        open={deleteFolderOpen}
        onOpenChange={setDeleteFolderOpen}
        folderId={selectedFolder?.id || null}
        folderName={selectedFolder?.name || ""}
        onSuccess={handleDialogSuccess}
      />

      <DeleteFileDialog
        open={deleteFileOpen}
        onOpenChange={setDeleteFileOpen}
        fileId={selectedFile?.id || null}
        fileName={selectedFile?.name || ""}
        onSuccess={handleDialogSuccess}
      />

      <ShareFileDialog
        open={shareFileOpen}
        onOpenChange={setShareFileOpen}
        fileId={selectedFile?.id || null}
        fileName={selectedFile?.name || ""}
        onSuccess={handleDialogSuccess}
      />

      {/* File Preview Dialog */}
      {selectedFile && (
        <FilePreviewDialog
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          fileId={selectedFile.id}
          fileName={selectedFile.name}
          mimeType={selectedFile.mimeType || ""}
        />
      )}

      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <div dir="ltr" className="space-y-4">
            <DialogHeader className="text-left">
              <DialogTitle>Upload Files</DialogTitle>
              <DialogDescription className="text-left">
                Drag and drop files or click to select them
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <FileUploadZone
                folderId={currentFolderId}
                onUploadComplete={handleUploadComplete}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
