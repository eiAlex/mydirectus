"use client";

import { Download, LayoutGrid, LayoutList, Plus, Trash2 } from "lucide-react";
import { SearchInput } from "./search-input";

interface TableToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  layout?: "table" | "grid";
  onLayoutChange?: (layout: "table" | "grid") => void;
  selectedCount?: number;
  onDelete?: () => void;
  onExport?: () => void;
  onCreate?: () => void;
  createLabel?: string;
}

export function TableToolbar({
  search,
  onSearchChange,
  layout,
  onLayoutChange,
  selectedCount = 0,
  onDelete,
  onExport,
  onCreate,
  createLabel = "Novo",
}: TableToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-64">
          <SearchInput value={search} onChange={onSearchChange} placeholder="Buscar..." />
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center gap-2 rounded-lg border border-directus-purple/20 bg-directus-purple/5 px-3 py-1.5">
            <span className="text-xs font-medium text-directus-purple">
              {selectedCount} selecionado{selectedCount > 1 ? "s" : ""}
            </span>
            {onDelete && (
              <button
                onClick={onDelete}
                className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                title="Deletar selecionados"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {onExport && (
          <button
            onClick={onExport}
            className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
            title="Exportar"
          >
            <Download size={16} />
          </button>
        )}

        {layout && onLayoutChange && (
          <div className="flex rounded-lg border border-gray-200 dark:border-gray-700">
            <button
              onClick={() => onLayoutChange("table")}
              className={`rounded-l-lg p-2 ${
                layout === "table"
                  ? "bg-directus-purple/10 text-directus-purple"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <LayoutList size={16} />
            </button>
            <button
              onClick={() => onLayoutChange("grid")}
              className={`rounded-r-lg p-2 ${
                layout === "grid"
                  ? "bg-directus-purple/10 text-directus-purple"
                  : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <LayoutGrid size={16} />
            </button>
          </div>
        )}

        {onCreate && (
          <button
            onClick={onCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-directus-purple px-3 py-2 text-sm font-medium text-white hover:bg-directus-purple-dark"
          >
            <Plus size={14} />
            {createLabel}
          </button>
        )}
      </div>
    </div>
  );
}
