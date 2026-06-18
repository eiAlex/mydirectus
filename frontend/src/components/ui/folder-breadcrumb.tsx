"use client";

import { ChevronRight, Home } from "lucide-react";

interface FolderBreadcrumbItem {
  label: string;
  id: string | null;
}

interface FolderBreadcrumbProps {
  items: FolderBreadcrumbItem[];
  onNavigate: (id: string | null) => void;
}

export function FolderBreadcrumb({ items, onNavigate }: FolderBreadcrumbProps) {
  return (
    <nav className="flex items-center gap-1 text-sm">
      <button
        onClick={() => onNavigate(null)}
        className="flex items-center gap-1 rounded px-1.5 py-0.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
      >
        <Home size={14} />
        <span>Raiz</span>
      </button>
      {items.map((item, idx) => (
        <span key={item.id ?? idx} className="flex items-center gap-1">
          <ChevronRight size={14} className="text-gray-300 dark:text-gray-600" />
          <button
            onClick={() => onNavigate(item.id)}
            className="rounded px-1.5 py-0.5 text-gray-600 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100"
          >
            {item.label}
          </button>
        </span>
      ))}
    </nav>
  );
}
