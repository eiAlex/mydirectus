"use client";

import { File, Film, FileText, Image as ImageIcon, Music } from "lucide-react";
import Link from "next/link";

interface FileItem {
  id: string;
  title: string | null;
  filename_download: string;
  type: string;
  filesize: number;
  uploaded_on: string;
}

interface FileGridProps {
  files: FileItem[];
  directusUrl: string;
}

export function FileGrid({ files, directusUrl }: FileGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {files.map((file) => (
        <Link
          key={file.id}
          href={`/files/${file.id}`}
          className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:border-directus-purple hover:shadow-md"
        >
          <div className="flex h-32 items-center justify-center bg-gray-50">
            {file.type?.startsWith("image/") ? (
              <img
                src={`${directusUrl}/assets/${file.id}?width=200&height=200&fit=cover`}
                alt={file.title || file.filename_download}
                className="h-full w-full object-cover"
              />
            ) : (
              <FileTypeIcon type={file.type} />
            )}
          </div>
          <div className="p-3">
            <p className="truncate text-sm font-medium text-gray-800 group-hover:text-directus-purple">
              {file.title || file.filename_download}
            </p>
            <p className="mt-0.5 text-xs text-gray-400">
              {formatFileSize(file.filesize)}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function FileTypeIcon({ type }: { type: string }) {
  const className = "text-gray-300";
  const size = 40;

  if (type?.startsWith("image/")) return <ImageIcon size={size} className={className} />;
  if (type?.startsWith("video/")) return <Film size={size} className={className} />;
  if (type?.startsWith("audio/")) return <Music size={size} className={className} />;
  if (type?.includes("pdf") || type?.includes("text")) return <FileText size={size} className={className} />;
  return <File size={size} className={className} />;
}

function formatFileSize(bytes: number): string {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}
