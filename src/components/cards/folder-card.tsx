"use client";

import {
  Folder,
  MoreVertical,
  Edit,
  Trash2,
  FolderOpen,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { cn } from "@/lib/utils/cn";
import { Badge } from "@/components/ui/badge";

interface FolderCardProps {
  folder: {
    id: string;
    name: string;
    createdAt: Date | string;
    isFavorite?: boolean;
    _count?: {
      files: number;
      children: number;
    };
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
  onOpen?: (folderId: string) => void;
  onDelete?: (folderId: string, folderName: string) => void;
  onRename?: (folderId: string, currentName: string) => void;
  onToggleFavorite?: (folderId: string) => void;
  viewMode?: "grid" | "list";
}

export function FolderCard({
  folder,
  onOpen,
  onDelete,
  onRename,
  onToggleFavorite,
  viewMode = "grid",
}: FolderCardProps) {
  const { formatDate } = useDateFormatter();

  const handleOpen = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    onOpen?.(folder.id);
  };

  const handleRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRename?.(folder.id, folder.name);
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleFavorite?.(folder.id);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();

    const fileCount = folder._count?.files || 0;
    const folderCount = folder._count?.children || 0;

    if (fileCount > 0 || folderCount > 0) {
      toast.error("Cannot delete a folder that contains files or subfolders");
      return;
    }

    onDelete?.(folder.id, folder.name);
  };

  const formattedDate = formatDate(folder.createdAt);
  const itemCount =
    (folder._count?.files || 0) + (folder._count?.children || 0);

  if (viewMode === "list") {
    return (
      <div
        className="flex items-center gap-2 sm:gap-4 p-3 sm:p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer group"
        dir="ltr"
        onClick={handleOpen}
      >
        {/* Folder Icon */}
        <div className="shrink-0">
          <Folder className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 group-hover:text-blue-600" />
        </div>

        {/* Folder Info */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm sm:text-base truncate">
            {folder.name}
          </p>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground flex-wrap">
            <span>{itemCount} item</span>
            {(folder.brand?.groups && folder.brand.groups.length > 0) || folder.brand ? (
              <>
                <span className="hidden sm:inline">•</span>
                <div className="flex items-center gap-1 flex-wrap">
                  {folder.brand?.groups && folder.brand.groups.length > 0 && (
                    <>
                      {folder.brand.groups.map((group) => (
                        <Badge key={group.id} variant="secondary" className="text-xs">
                          {group.name}
                        </Badge>
                      ))}
                    </>
                  )}
                  {folder.brand && (
                    <Badge variant="outline" className="text-xs">
                      {folder.brand.name}
                    </Badge>
                  )}
                </div>
              </>
            ) : null}
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">{formattedDate}</span>
          </div>
        </div>

        {/* Actions */}
        <div
          className="flex items-center gap-1 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0 touch-manipulation"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={handleOpen}>
                <FolderOpen className="h-4 w-4 ml-2" />
                Open
              </DropdownMenuItem>
              {onToggleFavorite && (
                <DropdownMenuItem onClick={handleToggleFavorite}>
                  <Star
                    className={cn(
                      "h-4 w-4 ml-2",
                      folder.isFavorite && "fill-yellow-500 text-yellow-500"
                    )}
                  />
                  {folder.isFavorite ? "Remove from favorites" : "Add to favorites"}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={handleRename}>
                <Edit className="h-4 w-4 ml-2" />
                Rename
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete} className="text-red-600">
                <Trash2 className="h-4 w-4 ml-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  }

  // Grid view
  return (
    <div
      className="group relative border rounded-lg p-3 sm:p-4 hover:shadow-md transition-all bg-card cursor-pointer"
      dir="ltr"
      onClick={handleOpen}
    >
      {/* Favorite Star - Top Right */}
      {onToggleFavorite && (
        <button
          onClick={handleToggleFavorite}
          className="absolute top-2 right-2 z-10 p-1 rounded-full hover:bg-muted transition-colors touch-manipulation"
          title={folder.isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <Star
            className={cn(
              "h-4 w-4 sm:h-5 sm:w-5 transition-colors",
              folder.isFavorite
                ? "fill-yellow-500 text-yellow-500"
                : "text-muted-foreground hover:text-yellow-500"
            )}
          />
        </button>
      )}

      {/* Folder Icon */}
      <div className="flex flex-col items-center gap-2 sm:gap-3">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-lg bg-blue-50 dark:bg-blue-950/20 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-900/30 transition-colors">
          <Folder className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500" />
        </div>

        {/* Folder Name */}
        <div className="w-full text-center">
          <p
            className="font-medium text-xs sm:text-sm truncate px-2"
            title={folder.name}
          >
            {folder.name}
          </p>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">
            {itemCount} item
          </p>
          {(folder.brand?.groups && folder.brand.groups.length > 0) || folder.brand ? (
            <div className="flex items-center gap-1 justify-center flex-wrap mt-1">
              {folder.brand?.groups && folder.brand.groups.length > 0 && (
                <>
                  {folder.brand.groups.map((group) => (
                    <Badge key={group.id} variant="secondary" className="text-[10px]">
                      {group.name}
                    </Badge>
                  ))}
                </>
              )}
              {folder.brand && (
                <Badge variant="outline" className="text-[10px]">
                  {folder.brand.name}
                </Badge>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Actions Menu */}
      <div
        className="sm:opacity-0 sm:group-hover:opacity-100 transition-opacity absolute top-2 left-2"
        onClick={(e) => e.stopPropagation()}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 sm:h-8 sm:w-8 p-0 touch-manipulation"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handleOpen}>
              <FolderOpen className="h-4 w-4 ml-2" />
              Open
            </DropdownMenuItem>
            {onToggleFavorite && (
              <DropdownMenuItem onClick={handleToggleFavorite}>
                <Star
                  className={cn(
                    "h-4 w-4 ml-2",
                    folder.isFavorite && "fill-yellow-500 text-yellow-500"
                  )}
                />
                {folder.isFavorite ? "Remove from favorites" : "Add to favorites"}
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleRename}>
              <Edit className="h-4 w-4 ml-2" />
              Rename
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
      </div>
    </div>
  );
}
