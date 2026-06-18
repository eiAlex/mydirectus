"use client";

import { X } from "lucide-react";

interface FilterChip {
  key: string;
  label: string;
  value: string;
}

interface FilterChipsProps {
  filters: FilterChip[];
  onRemove: (key: string) => void;
  onClear: () => void;
}

export function FilterChips({ filters, onRemove, onClear }: FilterChipsProps) {
  if (filters.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => (
        <span
          key={filter.key}
          className="inline-flex items-center gap-1 rounded-full border border-directus-purple/20 bg-directus-purple/5 px-2.5 py-1 text-xs font-medium text-directus-purple"
        >
          <span className="text-directus-purple/60">{filter.label}:</span>
          {filter.value}
          <button
            onClick={() => onRemove(filter.key)}
            className="ml-0.5 rounded-full p-0.5 hover:bg-directus-purple/10"
          >
            <X size={10} />
          </button>
        </span>
      ))}
      <button
        onClick={onClear}
        className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
      >
        Limpar filtros
      </button>
    </div>
  );
}
