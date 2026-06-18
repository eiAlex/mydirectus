"use client";

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Image,
  Italic,
  Link,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  Underline,
  Undo,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

interface WysiwygProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  toolbar?: "full" | "basic";
}

export function Wysiwyg({
  value,
  onChange,
  placeholder = "Digite aqui...",
  minHeight = 200,
  toolbar = "full",
}: WysiwygProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showSource, setShowSource] = useState(false);
  const [sourceValue, setSourceValue] = useState("");

  const execCommand = useCallback(
    (command: string, arg?: string) => {
      document.execCommand(command, false, arg);
      if (editorRef.current) {
        onChange(editorRef.current.innerHTML);
      }
    },
    [onChange],
  );

  function handleInput() {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }

  function insertLink() {
    const url = prompt("URL do link:");
    if (url) {
      execCommand("createLink", url);
    }
  }

  function insertImage() {
    const url = prompt("URL da imagem:");
    if (url) {
      execCommand("insertImage", url);
    }
  }

  function insertTable() {
    const html =
      '<table border="1" style="border-collapse:collapse;width:100%"><tr><td style="padding:8px;border:1px solid #ddd">&nbsp;</td><td style="padding:8px;border:1px solid #ddd">&nbsp;</td><td style="padding:8px;border:1px solid #ddd">&nbsp;</td></tr><tr><td style="padding:8px;border:1px solid #ddd">&nbsp;</td><td style="padding:8px;border:1px solid #ddd">&nbsp;</td><td style="padding:8px;border:1px solid #ddd">&nbsp;</td></tr></table>';
    execCommand("insertHTML", html);
  }

  function insertHR() {
    execCommand("insertHorizontalRule");
  }

  function toggleSource() {
    if (!showSource) {
      setSourceValue(value || "");
      setShowSource(true);
    } else {
      onChange(sourceValue);
      setShowSource(false);
    }
  }

  const fullToolbar = [
    { type: "button" as const, icon: Undo, command: "undo", title: "Desfazer" },
    { type: "button" as const, icon: Redo, command: "redo", title: "Refazer" },
    { type: "separator" as const },
    { type: "button" as const, icon: Bold, command: "bold", title: "Negrito" },
    { type: "button" as const, icon: Italic, command: "italic", title: "Itálico" },
    { type: "button" as const, icon: Underline, command: "underline", title: "Sublinhado" },
    { type: "button" as const, icon: Strikethrough, command: "strikeThrough", title: "Riscado" },
    { type: "separator" as const },
    { type: "button" as const, icon: Heading1, command: "formatBlock", arg: "h1", title: "Título 1" },
    { type: "button" as const, icon: Heading2, command: "formatBlock", arg: "h2", title: "Título 2" },
    { type: "button" as const, icon: Heading3, command: "formatBlock", arg: "h3", title: "Título 3" },
    { type: "separator" as const },
    { type: "button" as const, icon: List, command: "insertUnorderedList", title: "Lista" },
    { type: "button" as const, icon: ListOrdered, command: "insertOrderedList", title: "Lista numerada" },
    { type: "button" as const, icon: Quote, command: "formatBlock", arg: "blockquote", title: "Citação" },
    { type: "button" as const, icon: Code, command: "formatBlock", arg: "pre", title: "Bloco de código" },
    { type: "separator" as const },
    { type: "button" as const, icon: AlignLeft, command: "justifyLeft", title: "Alinhar à esquerda" },
    { type: "button" as const, icon: AlignCenter, command: "justifyCenter", title: "Centralizar" },
    { type: "button" as const, icon: AlignRight, command: "justifyRight", title: "Alinhar à direita" },
    { type: "separator" as const },
    { type: "button" as const, icon: Subscript, command: "subscript", title: "Subscrito" },
    { type: "button" as const, icon: Superscript, command: "superscript", title: "Sobrescrito" },
    { type: "separator" as const },
    { type: "action" as const, icon: Link, action: insertLink, title: "Inserir link" },
    { type: "action" as const, icon: Image, action: insertImage, title: "Inserir imagem" },
    { type: "action" as const, icon: Table, action: insertTable, title: "Inserir tabela" },
    { type: "action" as const, icon: Minus, action: insertHR, title: "Linha horizontal" },
  ];

  const basicToolbar = [
    { type: "button" as const, icon: Bold, command: "bold", title: "Negrito" },
    { type: "button" as const, icon: Italic, command: "italic", title: "Itálico" },
    { type: "button" as const, icon: Underline, command: "underline", title: "Sublinhado" },
    { type: "separator" as const },
    { type: "button" as const, icon: Heading2, command: "formatBlock", arg: "h2", title: "Título" },
    { type: "button" as const, icon: List, command: "insertUnorderedList", title: "Lista" },
    { type: "button" as const, icon: ListOrdered, command: "insertOrderedList", title: "Lista numerada" },
    { type: "separator" as const },
    { type: "action" as const, icon: Link, action: insertLink, title: "Inserir link" },
  ];

  const toolbarItems = toolbar === "full" ? fullToolbar : basicToolbar;

  return (
    <div className="rounded-lg border border-gray-300 focus-within:border-directus-purple focus-within:ring-1 focus-within:ring-directus-purple dark:border-gray-600">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 px-2 py-1.5 dark:border-gray-700">
        {toolbarItems.map((item, idx) => {
          if (item.type === "separator") {
            return (
              <div
                key={`sep-${idx}`}
                className="mx-1 h-4 w-px bg-gray-200 dark:bg-gray-700"
              />
            );
          }
          if (item.type === "action") {
            return (
              <button
                key={item.title}
                type="button"
                onClick={item.action}
                title={item.title}
                className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
              >
                <item.icon size={14} />
              </button>
            );
          }
          return (
            <button
              key={item.command + (item.arg || "")}
              type="button"
              onClick={() => execCommand(item.command!, item.arg)}
              title={item.title}
              className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200"
            >
              <item.icon size={14} />
            </button>
          );
        })}
        <div className="ml-auto">
          <button
            type="button"
            onClick={toggleSource}
            title="Ver código fonte"
            className={`rounded px-2 py-1 text-xs font-mono ${
              showSource
                ? "bg-directus-purple text-white"
                : "text-gray-500 hover:bg-gray-100 dark:text-gray-400"
            }`}
          >
            {"</>"}
          </button>
        </div>
      </div>

      {showSource ? (
        <textarea
          value={sourceValue}
          onChange={(e) => setSourceValue(e.target.value)}
          className="w-full bg-gray-50 px-3 py-2 font-mono text-xs text-gray-700 outline-none dark:bg-gray-900 dark:text-gray-300"
          style={{ minHeight: `${minHeight}px` }}
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          onInput={handleInput}
          dangerouslySetInnerHTML={{ __html: value || "" }}
          data-placeholder={placeholder}
          className="prose prose-sm max-w-none px-3 py-2 text-sm outline-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)] dark:prose-invert dark:text-gray-100"
          style={{ minHeight: `${minHeight}px` }}
        />
      )}
    </div>
  );
}
