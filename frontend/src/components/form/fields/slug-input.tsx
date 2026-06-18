"use client";

import { Link2, RefreshCw } from "lucide-react";

interface SlugInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  sourceValue?: string;
  disabled?: boolean;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function SlugInput({
  label,
  value,
  onChange,
  sourceValue,
  disabled,
}: SlugInputProps) {
  function handleGenerate() {
    if (sourceValue) {
      onChange(slugify(sourceValue));
    }
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        <Link2 size={12} className="mr-1 inline text-gray-400" />
        {label}
      </label>
      <div className="flex gap-1">
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(slugify(e.target.value))}
          disabled={disabled}
          placeholder="slug-do-conteudo"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
        />
        {sourceValue && !disabled && (
          <button
            type="button"
            onClick={handleGenerate}
            className="rounded-lg border border-gray-300 px-2.5 text-gray-500 hover:border-directus-purple hover:text-directus-purple dark:border-gray-600"
            title="Gerar a partir do título"
          >
            <RefreshCw size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
