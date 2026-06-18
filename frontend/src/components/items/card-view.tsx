"use client";

import { Database, ImageOff } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface CardViewProps {
  items: Record<string, unknown>[];
  collection: string;
  primaryKeyField: string;
  displayFields: { field: string; type: string }[];
}

function CardImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (error) {
    return (
      <div className="flex h-36 items-center justify-center bg-gray-50 dark:bg-gray-700">
        <ImageOff size={24} className="text-gray-300 dark:text-gray-500" />
      </div>
    );
  }

  return (
    <div className="relative h-36 w-full overflow-hidden bg-gray-100 dark:bg-gray-700">
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-200 dark:bg-gray-600" />
      )}
      <img
        src={src}
        alt={alt}
        onError={() => setError(true)}
        onLoad={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-transform group-hover:scale-105 ${loaded ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
}

export function CardView({
  items,
  collection,
  primaryKeyField,
  displayFields,
}: CardViewProps) {
  const titleField = displayFields[0]?.field;
  const subtitleField = displayFields[1]?.field;
  const imageField = displayFields.find(
    (f) => f.type === "uuid" || f.field.includes("image") || f.field.includes("avatar") || f.field.includes("thumbnail"),
  )?.field;

  const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || "http://localhost:8055";

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => {
        const id = item[primaryKeyField];
        const title = titleField ? String(item[titleField] || "") : String(id);
        const subtitle = subtitleField ? String(item[subtitleField] || "") : "";
        const imageId = imageField ? item[imageField] : null;

        return (
          <Link
            key={String(id)}
            href={`/collections/${collection}/${id}`}
            className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:border-directus-purple hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
          >
            {imageId && typeof imageId === "string" ? (
              <CardImage src={`${DIRECTUS_URL}/assets/${imageId}?width=400&height=200&fit=cover`} alt={title} />
            ) : (
              <div className="flex h-24 items-center justify-center bg-gray-50 dark:bg-gray-700">
                <Database size={24} className="text-gray-300 dark:text-gray-500" />
              </div>
            )}
            <div className="p-3">
              <p className="truncate text-sm font-medium text-gray-900 group-hover:text-directus-purple dark:text-gray-100">
                {title || "Sem título"}
              </p>
              {subtitle && (
                <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
                  {subtitle}
                </p>
              )}
              <div className="mt-2 flex flex-wrap gap-1">
                {displayFields.slice(2, 4).map((f) => {
                  const val = item[f.field];
                  if (val == null || val === "") return null;
                  return (
                    <span
                      key={f.field}
                      className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                    >
                      {String(val).slice(0, 20)}
                    </span>
                  );
                })}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
