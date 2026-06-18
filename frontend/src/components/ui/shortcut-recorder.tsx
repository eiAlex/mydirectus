"use client";

import { useState } from "react";

interface ShortcutRecorderProps {
  value: string;
  onChange: (shortcut: string) => void;
  placeholder?: string;
}

export function ShortcutRecorder({ value, onChange, placeholder = "Pressione um atalho..." }: ShortcutRecorderProps) {
  const [recording, setRecording] = useState(false);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!recording) return;
    e.preventDefault();

    const parts: string[] = [];
    if (e.ctrlKey || e.metaKey) parts.push("Ctrl");
    if (e.altKey) parts.push("Alt");
    if (e.shiftKey) parts.push("Shift");

    const key = e.key;
    if (!["Control", "Alt", "Shift", "Meta"].includes(key)) {
      parts.push(key.length === 1 ? key.toUpperCase() : key);
      const shortcut = parts.join("+");
      onChange(shortcut);
      setRecording(false);
    }
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onClick={() => setRecording(true)}
      onBlur={() => setRecording(false)}
      className={`cursor-pointer rounded-lg border px-3 py-2 text-sm transition-colors ${
        recording
          ? "border-directus-purple bg-directus-purple/5 ring-1 ring-directus-purple"
          : "border-gray-300 hover:border-gray-400 dark:border-gray-600"
      }`}
    >
      {recording ? (
        <span className="animate-pulse text-directus-purple">Gravando...</span>
      ) : value ? (
        <kbd className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs dark:bg-gray-700">
          {value}
        </kbd>
      ) : (
        <span className="text-gray-400">{placeholder}</span>
      )}
    </div>
  );
}
