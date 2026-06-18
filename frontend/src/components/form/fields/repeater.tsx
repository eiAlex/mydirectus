"use client";

import { ChevronDown, ChevronUp, GripVertical, Plus, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";

interface RepeaterField {
  field: string;
  type: string;
  label?: string;
  options?: { value: string; label: string }[];
  required?: boolean;
}

interface RepeaterProps {
  label: string;
  value: Record<string, unknown>[];
  onChange: (value: Record<string, unknown>[]) => void;
  disabled?: boolean;
  fields?: RepeaterField[];
  maxItems?: number;
}

export function Repeater({
  label,
  value = [],
  onChange,
  disabled,
  fields = [],
  maxItems,
}: RepeaterProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  function addItem() {
    if (maxItems && value.length >= maxItems) return;
    const newItem: Record<string, unknown> = {};
    fields.forEach((f) => (newItem[f.field] = ""));
    onChange([...value, newItem]);
    setExpandedIndex(value.length);
  }

  function removeItem(index: number) {
    onChange(value.filter((_, i) => i !== index));
    if (expandedIndex === index) setExpandedIndex(null);
  }

  function updateField(index: number, field: string, val: unknown) {
    const updated = [...value];
    updated[index] = { ...updated[index], [field]: val };
    onChange(updated);
  }

  function moveItem(from: number, to: number) {
    if (to < 0 || to >= value.length) return;
    const reordered = [...value];
    const [moved] = reordered.splice(from, 1);
    reordered.splice(to, 0, moved);
    onChange(reordered);
    setExpandedIndex(to);
  }

  const handleDragEnd = useCallback(() => {
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      const reordered = [...value];
      const [moved] = reordered.splice(dragIndex, 1);
      reordered.splice(overIndex, 0, moved);
      onChange(reordered);
    }
    setDragIndex(null);
    setOverIndex(null);
  }, [dragIndex, overIndex, value, onChange]);

  function getItemLabel(item: Record<string, unknown>, index: number): string {
    const firstField = fields[0];
    if (firstField && item[firstField.field]) return String(item[firstField.field]);
    return `Item ${index + 1}`;
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
        <span className="text-xs text-gray-400">
          {value.length}{maxItems ? ` / ${maxItems}` : ""} item{value.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="space-y-2">
        {value.map((item, idx) => (
          <div
            key={idx}
            draggable={!disabled}
            onDragStart={() => setDragIndex(idx)}
            onDragOver={(e) => { e.preventDefault(); setOverIndex(idx); }}
            onDragEnd={handleDragEnd}
            className={`rounded-lg border transition-all ${
              dragIndex === idx
                ? "border-directus-purple opacity-50"
                : overIndex === idx
                  ? "border-directus-purple/50"
                  : "border-gray-200 dark:border-gray-700"
            } bg-white dark:bg-gray-800`}
          >
            <div className="flex items-center gap-2 px-3 py-2">
              {!disabled && (
                <div className="cursor-grab text-gray-400 active:cursor-grabbing">
                  <GripVertical size={14} />
                </div>
              )}
              <button
                type="button"
                onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                className="flex-1 text-left text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {getItemLabel(item, idx)}
              </button>
              <div className="flex items-center gap-1">
                {!disabled && (
                  <>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx - 1)}
                      disabled={idx === 0}
                      className="rounded p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      <ChevronUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, idx + 1)}
                      disabled={idx === value.length - 1}
                      className="rounded p-1 text-gray-400 hover:text-gray-600 disabled:opacity-30"
                    >
                      <ChevronDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="rounded p-1 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 size={12} />
                    </button>
                  </>
                )}
              </div>
            </div>

            {expandedIndex === idx && (
              <div className="border-t border-gray-100 px-3 py-3 dark:border-gray-700">
                {fields.length > 0 ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {fields.map((field) => (
                      <div key={field.field}>
                        <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                          {field.label || field.field}
                          {field.required && <span className="text-red-500"> *</span>}
                        </label>
                        {field.type === "select" ? (
                          <select
                            value={String(item[field.field] || "")}
                            onChange={(e) => updateField(idx, field.field, e.target.value)}
                            disabled={disabled}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                          >
                            <option value="">—</option>
                            {field.options?.map((opt) => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        ) : field.type === "textarea" ? (
                          <textarea
                            value={String(item[field.field] || "")}
                            onChange={(e) => updateField(idx, field.field, e.target.value)}
                            disabled={disabled}
                            rows={3}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                          />
                        ) : field.type === "boolean" ? (
                          <input
                            type="checkbox"
                            checked={Boolean(item[field.field])}
                            onChange={(e) => updateField(idx, field.field, e.target.checked)}
                            disabled={disabled}
                            className="rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                          />
                        ) : (
                          <input
                            type={field.type === "number" || field.type === "integer" ? "number" : "text"}
                            value={String(item[field.field] || "")}
                            onChange={(e) => updateField(idx, field.field, e.target.value)}
                            disabled={disabled}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <pre className="rounded bg-gray-50 p-2 text-xs text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                    {JSON.stringify(item, null, 2)}
                  </pre>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {!disabled && (!maxItems || value.length < maxItems) && (
        <button
          type="button"
          onClick={addItem}
          className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2.5 text-sm text-gray-500 hover:border-directus-purple hover:text-directus-purple dark:border-gray-600"
        >
          <Plus size={14} />
          Adicionar item
        </button>
      )}
    </div>
  );
}
