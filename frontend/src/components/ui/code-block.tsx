"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CodeBlockProps {
  code: string;
  language?: string;
  showCopy?: boolean;
}

export function CodeBlock({ code, language, showCopy = true }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="group relative overflow-hidden rounded-lg border border-gray-200 bg-gray-900 dark:border-gray-700">
      {language && (
        <div className="flex items-center justify-between border-b border-gray-700 px-3 py-1.5">
          <span className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
            {language}
          </span>
        </div>
      )}
      <pre className="overflow-x-auto p-3 text-xs text-gray-100">
        <code>{code}</code>
      </pre>
      {showCopy && (
        <button
          onClick={handleCopy}
          className="absolute right-2 top-2 rounded p-1.5 text-gray-400 opacity-0 transition-opacity hover:bg-gray-700 hover:text-gray-200 group-hover:opacity-100"
          title="Copiar"
        >
          {copied ? <Check size={12} className="text-green-400" /> : <Copy size={12} />}
        </button>
      )}
    </div>
  );
}
