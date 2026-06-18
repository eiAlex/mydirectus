"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface InlineEditCellProps {
  value: string;
  onSave: (value: string) => Promise<void>;
  editable?: boolean;
  children: React.ReactNode;
}

export function InlineEditCell({ value, onSave, editable = true, children }: InlineEditCellProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  async function handleSave() {
    if (draft === value) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onSave(draft);
      setEditing(false);
    } catch {
      setDraft(value);
    } finally {
      setSaving(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter") handleSave();
    if (e.key === "Escape") {
      setDraft(value);
      setEditing(false);
    }
  }

  if (!editable || !editing) {
    return (
      <span
        className={editable ? "cursor-pointer rounded px-1 -mx-1 hover:bg-gray-100 dark:hover:bg-gray-700" : ""}
        onDoubleClick={() => editable && setEditing(true)}
      >
        {children}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1">
      <input
        ref={inputRef}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={handleSave}
        disabled={saving}
        className="w-full rounded border border-directus-purple bg-white px-1.5 py-0.5 text-sm outline-none dark:bg-gray-900 dark:text-gray-100"
      />
      <button
        onClick={handleSave}
        className="text-green-600 hover:text-green-700"
        tabIndex={-1}
      >
        <Check size={12} />
      </button>
      <button
        onClick={() => { setDraft(value); setEditing(false); }}
        className="text-red-500 hover:text-red-600"
        tabIndex={-1}
      >
        <X size={12} />
      </button>
    </span>
  );
}
