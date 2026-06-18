"use client";

import { Download, Move, Trash2, X } from "lucide-react";

interface BulkActionsProps {
  selectedCount: number;
  onClear: () => void;
  onDelete?: () => void;
  onMove?: () => void;
  onExport?: () => void;
}

export function BulkActions({ selectedCount, onClear, onDelete, onMove, onExport }: BulkActionsProps) {
  if (selectedCount === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5 shadow-lg dark:border-gray-700 dark:bg-gray-800">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {selectedCount} selecionado{selectedCount > 1 ? "s" : ""}
      </span>
      <div className="h-4 w-px bg-gray-200 dark:bg-gray-700" />
      <div className="flex items-center gap-1">
        {onMove && (
          <button
            onClick={onMove}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
            title="Mover"
          >
            <Move size={16} />
          </button>
        )}
        {onExport && (
          <button
            onClick={onExport}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
            title="Exportar"
          >
            <Download size={16} />
          </button>
        )}
        {onDelete && (
          <button
            onClick={onDelete}
            className="rounded-lg p-2 text-red-500 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20"
            title="Deletar"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
      <button
        onClick={onClear}
        className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
        title="Limpar seleção"
      >
        <X size={14} />
      </button>
    </div>
  );
}
