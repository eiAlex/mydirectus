"use client";

import { Eye } from "lucide-react";
import Link from "next/link";

interface GalleryViewProps {
  items: Record<string, unknown>[];
  collection: string;
  primaryKeyField: string;
  imageField?: string;
  titleField?: string;
  subtitleField?: string;
}

export function GalleryView({
  items,
  collection,
  primaryKeyField,
  imageField,
  titleField,
  subtitleField,
}: GalleryViewProps) {
  const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  function getImageUrl(item: Record<string, unknown>): string | null {
    if (!imageField) return null;
    const value = item[imageField];
    if (!value) return null;
    if (typeof value === "string") {
      if (value.startsWith("http")) return value;
      return `${directusUrl}/assets/${value}?width=400&height=300&fit=cover`;
    }
    return null;
  }

  function getTitle(item: Record<string, unknown>): string {
    if (titleField && item[titleField]) return String(item[titleField]);
    return String(item[primaryKeyField] || "—");
  }

  function getSubtitle(item: Record<string, unknown>): string | null {
    if (subtitleField && item[subtitleField]) return String(item[subtitleField]);
    return null;
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => {
        const id = String(item[primaryKeyField]);
        const imageUrl = getImageUrl(item);
        const title = getTitle(item);
        const subtitle = getSubtitle(item);

        return (
          <Link
            key={id}
            href={`/collections/${collection}/${id}`}
            className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-900">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={title}
                  onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-300 dark:text-gray-600">
                  <Eye size={32} />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div className="px-3 py-2.5">
              <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                {title}
              </p>
              {subtitle && (
                <p className="mt-0.5 truncate text-xs text-gray-500">{subtitle}</p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
