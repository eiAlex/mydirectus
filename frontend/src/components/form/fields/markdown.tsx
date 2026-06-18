"use client";

import { Bold, Code, Eye, EyeOff, Heading2, Italic, Link2, List, ListOrdered, Quote } from "lucide-react";
import { useRef, useState } from "react";

interface MarkdownProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

function renderMarkdown(md: string): string {
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  html = html.replace(/^### (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^## (.+)$/gm, "<h2>$1</h2>");
  html = html.replace(/^# (.+)$/gm, "<h1>$1</h1>");
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*(.+?)\*/g, "<em>$1</em>");
  html = html.replace(/`(.+?)`/g, "<code>$1</code>");
  html = html.replace(/^\&gt; (.+)$/gm, "<blockquote>$1</blockquote>");
  html = html.replace(/^- (.+)$/gm, "<li>$1</li>");
  html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
  html = html.replace(/\n\n/g, "</p><p>");
  html = `<p>${html}</p>`;
  html = html.replace(/<p><\/p>/g, "");

  return html;
}

export function Markdown({ label, value, onChange, disabled }: MarkdownProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showPreview, setShowPreview] = useState(false);

  function wrap(before: string, after: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const newValue =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(newValue);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  }

  function insertAtLine(prefix: string) {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const newValue = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(newValue);
  }

  const toolbar = [
    { icon: Bold, action: () => wrap("**", "**"), title: "Negrito" },
    { icon: Italic, action: () => wrap("*", "*"), title: "Itálico" },
    { icon: Code, action: () => wrap("`", "`"), title: "Código" },
    { icon: Heading2, action: () => insertAtLine("## "), title: "Título" },
    { icon: Quote, action: () => insertAtLine("> "), title: "Citação" },
    { icon: List, action: () => insertAtLine("- "), title: "Lista" },
    { icon: ListOrdered, action: () => insertAtLine("1. "), title: "Lista numerada" },
    { icon: Link2, action: () => wrap("[", "](url)"), title: "Link" },
    { icon: showPreview ? EyeOff : Eye, action: () => setShowPreview(!showPreview), title: showPreview ? "Editar" : "Preview" },
  ];

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="rounded-lg border border-gray-300 focus-within:border-directus-purple focus-within:ring-1 focus-within:ring-directus-purple dark:border-gray-600">
        <div className="flex items-center gap-0.5 border-b border-gray-200 px-2 py-1.5 dark:border-gray-600">
          {toolbar.map((btn, i) => (
            <button
              key={i}
              type="button"
              onClick={btn.action}
              disabled={disabled}
              title={btn.title}
              className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50 dark:hover:bg-gray-700"
            >
              <btn.icon size={14} />
            </button>
          ))}
        </div>
        {showPreview ? (
          <div
            className="prose prose-sm max-w-none px-3 py-2 dark:prose-invert min-h-[200px]"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(value || "") }}
          />
        ) : (
          <textarea
            ref={textareaRef}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            rows={8}
            className="w-full resize-y bg-transparent px-3 py-2 font-mono text-sm outline-none dark:text-gray-100"
            placeholder="Escreva em Markdown..."
          />
        )}
      </div>
    </div>
  );
}
