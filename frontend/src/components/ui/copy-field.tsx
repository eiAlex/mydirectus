"use client";

import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface CopyFieldProps {
  value: string;
  label?: string;
  masked?: boolean;
}

export function CopyField({ value, label, masked = false }: CopyFieldProps) {
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(!masked);

  async function handleCopy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const displayValue = revealed ? value : "•".repeat(Math.min(value.length, 32));

  return (
    <div>
      {label && (
        <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
          {label}
        </label>
      )}
      <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800">
        <code className="flex-1 truncate font-mono text-sm text-gray-700 dark:text-gray-300">
          {displayValue}
        </code>
        {masked && (
          <button
            type="button"
            onClick={() => setRevealed(!revealed)}
            className="shrink-0 rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>
        )}
        <button
          type="button"
          onClick={handleCopy}
          className="shrink-0 rounded p-1 text-gray-400 hover:text-directus-purple"
        >
          {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
}
