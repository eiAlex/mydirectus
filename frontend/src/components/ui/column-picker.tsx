"use client";

import { Columns, X } from "lucide-react";
import { useState } from "react";

interface ColumnPickerProps {
  fields: { field: string; type: string }[];
  visible: string[];
  onChange: (visible: string[]) => void;
}

export function ColumnPicker({ fields, visible, onChange }: ColumnPickerProps) {
  const [open, setOpen] = useState(false);

  function toggle(field: string) {
    if (visible.includes(field)) {
      if (visible.length <= 1) return;
      onChange(visible.filter((f) => f !== field));
    } else {
      onChange([...visible, field]);
    }
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs text-gray-600 hover:text-directus-purple dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400"
        title="Selecionar colunas"
      >
        <Columns size={13} />
        Colunas
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute right-0 top-full z-40 mt-1 w-52 rounded-lg border border-gray-200 bg-white p-2 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-gray-500">Colunas visíveis</span>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            </div>
            <div className="max-h-48 space-y-1 overflow-y-auto">
              {fields.map((f) => (
                <label
                  key={f.field}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={visible.includes(f.field)}
                    onChange={() => toggle(f.field)}
                    className="h-3.5 w-3.5 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <span className="truncate text-gray-700 dark:text-gray-300">{f.field}</span>
                  <span className="ml-auto text-[10px] text-gray-400">{f.type}</span>
                </label>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
