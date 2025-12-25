"use client";

import { useState } from "react";
import {
  File,
  Image as ImageIcon,
  FileText,
  Video,
  Music,
  Archive,
  Download,
  Trash2,
  MoreVertical,
  Eye,
  Share2,
  Star,
} from "lucide-react";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatFileSize, getFileCategory } from "@/lib/utils/file";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/badge";

interface FileCardProps {
  file: {
    id: string;
    name: string;
    size: number;
    mimeType: string;
    createdAt: Date | string;
    storageKey: string;
    isFavorite?: boolean;
    owner?: {
      id: string;
      name: string | null;
      email: string;
    } | null;
    brand?: {
      id: string;
      name: string;
      slug: string;
      groups?: Array<{
        id: string;
        name: string;
        isActive: boolean;
      }>;
    } | null;
  };
  onDelete?: (fileId: string, fileName: string) => void;
  onDownload?: (fileId: string, fileName: string) => void;
  onShare?: (fileId: string, fileName: string) => void;
  onPreview?: (fileId: string, fileName: string, mimeType: string) => void;
  onToggleFavorite?: (fileId: string) => void;
  viewMode?: "grid" | "list";
}

// Get file icon based on category
function getFileIcon(mimeType: string) {
  const category = getFileCategory(mimeType);

  switch (category) {
    case "image":
      return ImageIcon;
    case "document":
      return FileText;
    case "video":
      return Video;
    case "audio":
      return Music;
    case "archive":
      return Archive;
    default:
      return File;
  }
}

// Get file icon color
function getFileIconColor(mimeType: string) {
  const category = getFileCategory(mimeType);

  switch (category) {
    case "image":
      return "text-blue-500";
    case "document":
      return "text-red-500";
    case "video":
      return "text-purple-500";
    case "audio":
      return "text-green-500";
    case "archive":
      return "text-orange-500";
    default:
      return "text-gray-500";
  }
}

export function FileCard({
  file,
  onDelete,
  onDownload,
  onShare,
  onPreview,
  onToggleFavorite,
  viewMode = "grid",
}: FileCardProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { formatDate } = useDateFormatter();

  const FileIcon = getFileIcon(file.mimeType);
  const iconColor = getFileIconColor(file.mimeType);

  const handlePreview = () => {
    onPreview?.(file.id, file.name, file.mimeType);
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const response = await fetch(`/api/files/${file.id}/download`);

      if (!response.ok) {
        throw new Error("Failed to download file");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("File downloaded successfully");
      onDownload?.(file.id, file.name);
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to download file");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = () => {
    onDelete?.(file.id, file.name);
  };

  const handleShare = () => {
    onShare?.(file.id, file.name);
  };

  const handleToggleFavorite = () => {
    onToggleFavorite?.(file.id);
  };

  const formattedDate = formatDate(file.createdAt);

  if (viewMode === "list") {
    return (
      <div
        className="flex items-center gap-2 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-accent transition-colors"
        dir="ltr"
      >
        {/* File Icon */}
        <div className="shrink-0">
          <FileIcon className={cn("h-6 w-6 sm:h-8 sm:w-8", iconColor)} />
        </div>

        {/* File Info */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm sm:text-base truncate">
            {file.name}
          </p>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground flex-wrap">
            <span>{formatFileSize(file.size)}</span>
           
            {(file.brand?.groups && file.brand.groups.length > 0) || file.brand ? (
              <>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center gap-1 flex-wrap">
                  {file.brand?.groups && file.brand.groups.length > 0 && (
                    <>
                      {file.brand.groups.map((group) => (
                        <Badge key={group.id} variant="secondary" className="text-xs">
                          {group.name}
                        </Badge>
                      ))}
                    </>
                  )}
                  {file.brand && (
                    <Badge variant="outline" className="text-xs">
                      {file.brand.name}
                    </Badge>
                  )}
                </div>
              </>
            ) : null}
             {file.owner && (
              <>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">
                  Uploaded by {file.owner.name || file.owner.email}
                </span>
              </>
            )}
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">{formattedDate}</span>
          </div>
        </div>

        {/* Actions - Show dropdown on mobile, individual buttons on desktop */}
        <div className="flex items-center gap-1 shrink-0">
          {/* Mobile: Only show dropdown menu */}
          <div className="sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handlePreview}>
                  <Eye className="h-4 w-4 ml-2" />
                  Preview
                </DropdownMenuItem>
                {onToggleFavorite && (
                  <DropdownMenuItem onClick={handleToggleFavorite}>
                    <Star
                      className={cn(
                        "h-4 w-4 ml-2",
                        file.isFavorite && "fill-yellow-500 text-yellow-500"
                      )}
                    />
                    {file.isFavorite ? "Remove from favorites" : "Add to favorites"}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  onClick={handleDownload}
                  disabled={isDownloading}
                >
                  <Download className="h-4 w-4 ml-2" />
                  Download
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShare}>
                  <Share2 className="h-4 w-4 ml-2" />
                  Share
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleDelete}
                  className="text-red-600"
                >
                  <Trash2 className="h-4 w-4 ml-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Desktop: Show individual buttons */}
          <div className="hidden sm:flex items-center gap-1">
            <Button size="sm" variant="ghost" onClick={handlePreview}>
              <Eye className="h-4 w-4" />
            </Button>
            {onToggleFavorite && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleToggleFavorite}
                title={
                  file.isFavorite ? "Remove from favorites" : "Add to favorites"
                }
              >
                <Star
                  className={cn(
                    "h-4 w-4",
                    file.isFavorite && "fill-yellow-500 text-yellow-500"
                  )}
                />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div
      className="group relative border rounded-lg p-3 sm:p-4 hover:shadow-md transition-all bg-card"
      dir="ltr"
    >
      {/* Favorite Star - Top Right */}
      {onToggleFavorite && (
        <button
          onClick={handleToggleFavorite}
          className="absolute top-2 right-2 z-10 p-1 rounded-full hover:bg-muted transition-colors touch-manipulation"
          title={file.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            className={cn(
              "h-4 w-4 sm:h-5 sm:w-5 transition-colors",
              file.isFavorite
                ? "fill-yellow-500 text-yellow-500"
                : "text-muted-foreground hover:text-yellow-500"
            )}
          />
        </button>
      )}

      {/* File Icon */}
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-muted flex items-center justify-center">
          <FileIcon className={cn("h-6 w-6 sm:h-8 sm:w-8", iconColor)} />
        </div>

        {/* File Name */}
        <div className="w-full text-center">
          <p
            className="font-medium text-xs sm:text-sm truncate px-2"
            title={file.name}
          >
            {file.name}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">
            {formatFileSize(file.size)}
          </p>
         
          {(file.brand?.groups && file.brand.groups.length > 0) || file.brand ? (
            <div className="flex items-center gap-1 justify-center flex-wrap mt-1">
              {file.brand?.groups && file.brand.groups.length > 0 && (
                <>
                  {file.brand.groups.map((group) => (
                    <Badge key={group.id} variant="secondary" className="text-[10px]">
                      {group.name}
                    </Badge>
                  ))}
                </>
              )}
              {file.brand && (
                <Badge variant="outline" className="text-[10px]">
                  {file.brand.name}
                </Badge>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Actions Menu - Always visible on mobile, hover on desktop */}
      <div className="absolute top-2 left-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 touch-manipulation"
            >
              <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePreview}>
              <Eye className="h-4 w-4 ml-2" />
              Preview
            </DropdownMenuItem>
            {onToggleFavorite && (
              <DropdownMenuItem onClick={handleToggleFavorite}>
                <Star
                  className={cn(
                    "h-4 w-4 ml-2",
                    file.isFavorite && "fill-yellow-500 text-yellow-500"
                  )}
                />
                  {file.isFavorite ? "Remove from favorites" : "Add to favorites"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleDownload} disabled={isDownloading}>
              <Download className="h-4 w-4 ml-2" />
              Download
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleShare}>
              <Share2 className="h-4 w-4 ml-2" />
              Share
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-red-600">
              <Trash2 className="h-4 w-4 ml-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Date Footer */}
      <div className="mt-2 sm:mt-3 pt-2 sm:pt-3 border-t text-[10px] sm:text-xs text-muted-foreground text-center">
      
        {formattedDate}
        {file.owner && (
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-0.5">
              by {file.owner.name || file.owner.email.split('@')[0]}
            </p>
          )}
      </div>
    </div>
  );
}
