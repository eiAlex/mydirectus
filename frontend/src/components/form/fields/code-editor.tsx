"use client";

import { Copy, Maximize2, Minimize2 } from "lucide-react";
import { useRef, useState } from "react";

interface CodeEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  language?: string;
  disabled?: boolean;
  lineNumbers?: boolean;
}

export function CodeEditor({
  label,
  value,
  onChange,
  language = "json",
  disabled,
  lineNumbers = true,
}: CodeEditorProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = (value || "").split("\n");

  async function handleCopy() {
    await navigator.clipboard.writeText(value || "");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Tab") {
      e.preventDefault();
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const newValue = value.slice(0, start) + "  " + value.slice(end);
      onChange(newValue);
      setTimeout(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      }, 0);
    }
  }

  const containerClass = fullscreen
    ? "fixed inset-0 z-50 flex flex-col bg-white dark:bg-gray-900"
    : "";

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between">
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          {language && (
            <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-normal text-gray-500 dark:bg-gray-700 dark:text-gray-400">
              {language}
            </span>
          )}
        </label>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title="Copiar"
          >
            <Copy size={12} />
          </button>
          <button
            type="button"
            onClick={() => setFullscreen(!fullscreen)}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            title={fullscreen ? "Minimizar" : "Expandir"}
          >
            {fullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
          </button>
        </div>
      </div>

      {copied && (
        <span className="text-[10px] text-green-600">Copiado!</span>
      )}

      <div className={`relative overflow-hidden rounded-lg border border-gray-300 bg-gray-900 focus-within:border-directus-purple dark:border-gray-600 ${fullscreen ? "flex-1" : ""}`}>
        <div className="flex h-full">
          {lineNumbers && (
            <div className="select-none border-r border-gray-700 bg-gray-800 px-3 py-3 text-right">
              {lines.map((_, i) => (
                <div key={i} className="font-mono text-xs leading-5 text-gray-500">
                  {i + 1}
                </div>
              ))}
            </div>
          )}
          <textarea
            ref={textareaRef}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled}
            spellCheck={false}
            className={`w-full resize-none bg-transparent px-4 py-3 font-mono text-xs leading-5 text-green-300 outline-none placeholder:text-gray-600 ${fullscreen ? "h-full" : "min-h-[200px]"}`}
            placeholder={`// Escreva ${language} aqui...`}
          />
        </div>
      </div>
    </div>
  );
}
