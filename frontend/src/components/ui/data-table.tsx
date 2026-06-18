"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useState } from "react";

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (item: T) => React.ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyField: string;
  selectable?: boolean;
  selectedKeys?: Set<string>;
  onSelectionChange?: (keys: Set<string>) => void;
  onSort?: (field: string, direction: "asc" | "desc") => void;
  onRowClick?: (item: T) => void;
  sortField?: string;
  sortDirection?: "asc" | "desc";
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  keyField,
  selectable = false,
  selectedKeys,
  onSelectionChange,
  onSort,
  onRowClick,
  sortField,
  sortDirection,
}: DataTableProps<T>) {
  const [internalSort, setInternalSort] = useState<{ field: string; dir: "asc" | "desc" } | null>(
    null,
  );

  const activeSort = sortField ? { field: sortField, dir: sortDirection || "asc" } : internalSort;

  function handleSort(field: string) {
    const newDir = activeSort?.field === field && activeSort.dir === "asc" ? "desc" : "asc";
    if (onSort) {
      onSort(field, newDir);
    } else {
      setInternalSort({ field, dir: newDir });
    }
  }

  const allSelected = data.length > 0 && selectedKeys?.size === data.length;
  const someSelected = (selectedKeys?.size ?? 0) > 0 && !allSelected;

  function handleSelectAll() {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(data.map((item) => String(item[keyField]))));
    }
  }

  function handleSelectRow(key: string) {
    if (!onSelectionChange || !selectedKeys) return;
    const next = new Set(selectedKeys);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    onSelectionChange(next);
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800/50">
          <tr>
            {selectable && (
              <th className="w-10 px-3 py-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={handleSelectAll}
                  className="rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400 ${col.className || ""} ${col.sortable ? "cursor-pointer select-none hover:text-gray-700 dark:hover:text-gray-200" : ""}`}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <span className="inline-flex items-center gap-1">
                  {col.label}
                  {col.sortable && (
                    <span className="text-gray-300 dark:text-gray-600">
                      {activeSort?.field === col.key ? (
                        activeSort.dir === "asc" ? (
                          <ArrowUp size={12} />
                        ) : (
                          <ArrowDown size={12} />
                        )
                      ) : (
                        <ArrowUpDown size={12} />
                      )}
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {data.map((item) => {
            const key = String(item[keyField]);
            const isSelected = selectedKeys?.has(key);
            return (
              <tr
                key={key}
                onClick={() => onRowClick?.(item)}
                className={`transition-colors ${onRowClick ? "cursor-pointer" : ""} ${
                  isSelected
                    ? "bg-directus-purple/5 dark:bg-directus-purple/10"
                    : "hover:bg-gray-50 dark:hover:bg-gray-800/50"
                }`}
              >
                {selectable && (
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={isSelected || false}
                      onChange={() => handleSelectRow(key)}
                      onClick={(e) => e.stopPropagation()}
                      className="rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-gray-700 dark:text-gray-300 ${col.className || ""}`}
                  >
                    {col.render ? col.render(item) : String(item[col.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
