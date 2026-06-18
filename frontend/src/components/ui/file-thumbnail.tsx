"use client";

import { File, FileImage, FileText, FileVideo, Music } from "lucide-react";

interface FileThumbnailProps {
  id: string;
  type?: string | null;
  title?: string | null;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-20 w-20",
};

function getIconForType(type: string | null | undefined) {
  if (!type) return File;
  if (type.startsWith("image/")) return FileImage;
  if (type.startsWith("video/")) return FileVideo;
  if (type.startsWith("audio/")) return Music;
  if (type.includes("pdf") || type.includes("text")) return FileText;
  return File;
}

export function FileThumbnail({ id, type, title, size = "md" }: FileThumbnailProps) {
  const isImage = type?.startsWith("image/");
  const Icon = getIconForType(type);

  if (isImage) {
    return (
      <div className={`${sizeClasses[size]} overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700`}>
        <img
          src={`/api/files/${id}/download`}
          alt={title || ""}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 text-gray-400 dark:border-gray-700 dark:bg-gray-800`}
      title={title || undefined}
    >
      <Icon size={size === "sm" ? 14 : size === "md" ? 20 : 28} />
    </div>
  );
}
