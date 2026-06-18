"use client";

import { useState } from "react";

interface JsonEditorProps {
  label: string;
  value: unknown;
  onChange: (value: unknown) => void;
  required?: boolean;
  disabled?: boolean;
}

export function JsonEditor({
  label,
  value,
  onChange,
  required,
  disabled,
}: JsonEditorProps) {
  const [text, setText] = useState(() =>
    value != null ? JSON.stringify(value, null, 2) : ""
  );
  const [error, setError] = useState("");

  function handleChange(newText: string) {
    setText(newText);
    if (!newText.trim()) {
      setError("");
      onChange(null);
      return;
    }
    try {
      const parsed = JSON.parse(newText);
      setError("");
      onChange(parsed);
    } catch {
      setError("JSON inválido");
    }
  }

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        disabled={disabled}
        rows={6}
        spellCheck={false}
        className={`block w-full rounded-lg border px-3 py-2 font-mono text-sm shadow-sm focus:outline-none focus:ring-1 disabled:bg-gray-50 disabled:text-gray-500 dark:disabled:bg-gray-800 dark:text-gray-100 dark:bg-gray-800 ${
          error
            ? "border-red-300 focus:border-red-500 focus:ring-red-500 dark:border-red-600"
            : "border-gray-300 focus:border-directus-purple focus:ring-directus-purple dark:border-gray-600"
        }`}
      />
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  );
}
