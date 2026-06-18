"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useRef, useState } from "react";

interface SelectMultipleProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: { value: string; label: string }[];
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export function SelectMultiple({
  label,
  value = [],
  onChange,
  options,
  required,
  disabled,
  placeholder = "Selecione...",
}: SelectMultipleProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter(
    (opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase()) ||
      opt.value.toLowerCase().includes(search.toLowerCase()),
  );

  function toggle(optValue: string) {
    if (value.includes(optValue)) {
      onChange(value.filter((v) => v !== optValue));
    } else {
      onChange([...value, optValue]);
    }
  }

  function removeTag(optValue: string) {
    onChange(value.filter((v) => v !== optValue));
  }

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      <button
        type="button"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
        className="flex w-full items-center justify-between rounded-lg border border-gray-300 px-3 py-2 text-left text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple disabled:bg-gray-50 dark:border-gray-600 dark:bg-gray-700"
      >
        <div className="flex flex-1 flex-wrap gap-1">
          {value.length > 0 ? (
            value.map((v) => {
              const opt = options.find((o) => o.value === v);
              return (
                <span
                  key={v}
                  className="inline-flex items-center gap-1 rounded bg-directus-purple/10 px-1.5 py-0.5 text-xs text-directus-purple"
                >
                  {opt?.label || v}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(v);
                    }}
                    className="hover:text-red-500"
                  >
                    <X size={10} />
                  </button>
                </span>
              );
            })
          ) : (
            <span className="text-gray-400">{placeholder}</span>
          )}
        </div>
        <ChevronDown size={14} className="text-gray-400" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-10"
            onClick={() => setOpen(false)}
          />
          <div className="absolute z-20 mt-1 w-full rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
            <div className="border-b border-gray-100 px-3 py-2 dark:border-gray-700">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar..."
                className="w-full bg-transparent text-sm outline-none dark:text-gray-100"
                autoFocus
              />
            </div>
            <div className="max-h-48 overflow-y-auto py-1">
              {filtered.length > 0 ? (
                filtered.map((opt) => {
                  const isSelected = value.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggle(opt.value)}
                      className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm transition-colors ${
                        isSelected
                          ? "bg-directus-purple/5 text-directus-purple"
                          : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                      }`}
                    >
                      <div
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          isSelected
                            ? "border-directus-purple bg-directus-purple"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {isSelected && <Check size={10} className="text-white" />}
                      </div>
                      {opt.label}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-2 text-xs text-gray-400">Nenhuma opção</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
