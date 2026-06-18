"use client";

import { Bold, Code, Italic, Link2, List, ListOrdered, Strikethrough } from "lucide-react";
import { useRef } from "react";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, label, placeholder }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  function execCommand(command: string, val?: string) {
    document.execCommand(command, false, val);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function handleInput() {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function handleLink() {
    const url = prompt("URL do link:");
    if (url) execCommand("createLink", url);
  }

  const tools = [
    { icon: Bold, command: "bold", title: "Negrito" },
    { icon: Italic, command: "italic", title: "Itálico" },
    { icon: Strikethrough, command: "strikeThrough", title: "Tachado" },
    { icon: Code, command: "formatBlock", val: "pre", title: "Código" },
    { icon: List, command: "insertUnorderedList", title: "Lista" },
    { icon: ListOrdered, command: "insertOrderedList", title: "Lista numerada" },
  ];

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="overflow-hidden rounded-lg border border-gray-300 focus-within:border-directus-purple focus-within:ring-1 focus-within:ring-directus-purple dark:border-gray-600">
        <div className="flex items-center gap-0.5 border-b border-gray-200 bg-gray-50 px-2 py-1.5 dark:border-gray-700 dark:bg-gray-800">
          {tools.map((tool) => (
            <button
              key={tool.command}
              type="button"
              onClick={() => execCommand(tool.command, tool.val)}
              className="rounded p-1.5 text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
              title={tool.title}
            >
              <tool.icon size={14} />
            </button>
          ))}
          <button
            type="button"
            onClick={handleLink}
            className="rounded p-1.5 text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            title="Link"
          >
            <Link2 size={14} />
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          dangerouslySetInnerHTML={{ __html: value }}
          className="min-h-[120px] px-3 py-2 text-sm text-gray-900 outline-none dark:bg-gray-700 dark:text-gray-100 [&_a]:text-directus-purple [&_a]:underline [&_pre]:rounded [&_pre]:bg-gray-100 [&_pre]:p-2 [&_pre]:font-mono [&_pre]:text-xs"
          data-placeholder={placeholder}
        />
      </div>
    </div>
  );
}
