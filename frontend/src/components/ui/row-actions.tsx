"use client";

import { Copy, Edit, ExternalLink, MoreHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

interface RowActionsProps {
  editHref: string;
  onDuplicate?: () => void;
  onDelete?: () => void;
}

export function RowActions({ editHref, onDuplicate, onDelete }: RowActionsProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}
        className="rounded p-1 text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
      >
        <MoreHorizontal size={14} />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 top-full z-40 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <Link
              href={editHref}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
              onClick={() => setOpen(false)}
            >
              <Edit size={13} />
              Editar
            </Link>
            <Link
              href={editHref}
              target="_blank"
              className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
              onClick={() => setOpen(false)}
            >
              <ExternalLink size={13} />
              Abrir em nova aba
            </Link>
            {onDuplicate && (
              <button
                onClick={() => { onDuplicate(); setOpen(false); }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                <Copy size={13} />
                Duplicar
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => { onDelete(); setOpen(false); }}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                <Trash2 size={13} />
                Excluir
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
