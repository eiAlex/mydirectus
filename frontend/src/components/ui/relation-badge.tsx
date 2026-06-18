"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";

interface RelationBadgeProps {
  collection: string;
  id: string | number;
  label?: string;
}

export function RelationBadge({ collection, id, label }: RelationBadgeProps) {
  return (
    <Link
      href={`/collections/${collection}/${id}`}
      className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700 hover:bg-directus-purple/10 hover:text-directus-purple dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-directus-purple/20"
    >
      {label || String(id)}
      <ExternalLink size={9} className="opacity-50" />
    </Link>
  );
}
