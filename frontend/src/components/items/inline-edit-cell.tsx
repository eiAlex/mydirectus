"use client";

import { Check, Pencil, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface InlineEditCellProps {
  value: unknown;
  fieldType: string;
  onSave: (newValue: unknown) => Promise<void>;
  displayValue?: string;
}

export function InlineEditCell({
  value,
  fieldType,
  onSave,
  displayValue,
}: InlineEditCellProps) {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(String(value ?? ""));
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    try {
      let parsed: unknown = editValue;
      if (fieldType === "integer" || fieldType === "bigInteger") {
        parsed = parseInt(editValue, 10);
        if (isNaN(parsed as number)) parsed = null;
      } else if (fieldType === "float" || fieldType === "decimal") {
        parsed = parseFloat(editValue);
        if (isNaN(parsed as number)) parsed = null;
      } else if (fieldType === "boolean") {
        parsed = editValue === "true" || editValue === "1";
      } else if (editValue === "") {
        parsed = null;
      }

      await onSave(parsed);
      setEditing(false);
    } catch {
      // keep editing on error
    } finally {
      setSaving(false);
    }
  }, [editValue, fieldType, onSave]);

  const handleCancel = useCallback(() => {
    setEditValue(String(value ?? ""));
    setEditing(false);
  }, [value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") handleSave();
      if (e.key === "Escape") handleCancel();
    },
    [handleSave, handleCancel],
  );

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          ref={inputRef}
          type={getInputType(fieldType)}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleCancel}
          disabled={saving}
          className="w-full min-w-[80px] rounded border border-directus-purple bg-white px-2 py-0.5 text-xs focus:outline-none dark:bg-gray-700 dark:text-gray-100"
        />
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleSave}
          disabled={saving}
          className="rounded p-0.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20"
        >
          <Check size={12} />
        </button>
        <button
          onMouseDown={(e) => e.preventDefault()}
          onClick={handleCancel}
          className="rounded p-0.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          <X size={12} />
        </button>
      </div>
    );
  }

  return (
    <div className="group/cell flex items-center gap-1">
      <span className="truncate">{displayValue ?? String(value ?? "—")}</span>
      <button
        onClick={() => setEditing(true)}
        className="hidden rounded p-0.5 text-gray-300 hover:text-directus-purple group-hover/cell:inline-block"
        title="Editar"
      >
        <Pencil size={10} />
      </button>
    </div>
  );
}

function getInputType(fieldType: string): string {
  switch (fieldType) {
    case "integer":
    case "bigInteger":
    case "float":
    case "decimal":
      return "number";
    case "date":
      return "date";
    case "time":
      return "time";
    case "timestamp":
    case "dateTime":
      return "datetime-local";
    default:
      return "text";
  }
}
