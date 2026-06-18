"use client";

import { X } from "lucide-react";
import Link from "next/link";

interface DetailPanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  editHref?: string;
  children: React.ReactNode;
}

export function DetailPanel({ open, onClose, title, editHref, children }: DetailPanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-40 flex">
      <div
        className="fixed inset-0 bg-black/20"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative ml-auto flex h-full w-96 flex-col border-l border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          <div className="flex items-center gap-2">
            {editHref && (
              <Link
                href={editHref}
                className="rounded px-2.5 py-1 text-xs font-medium text-directus-purple hover:bg-directus-purple/5"
              >
                Editar
              </Link>
            )}
            <button
              onClick={onClose}
              className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X size={16} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

interface DetailFieldProps {
  label: string;
  children: React.ReactNode;
}

export function DetailField({ label, children }: DetailFieldProps) {
  return (
    <div className="py-2">
      <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-0.5 text-sm text-gray-900 dark:text-gray-100">{children}</dd>
    </div>
  );
}
