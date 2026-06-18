"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

const shortcuts = [
  { keys: "Ctrl+K", description: "Abrir Command Palette" },
  { keys: "Alt+D", description: "Ir para Dashboard" },
  { keys: "Alt+C", description: "Ir para Collections" },
  { keys: "Alt+F", description: "Ir para Arquivos" },
  { keys: "Alt+U", description: "Ir para Usuários" },
  { keys: "Alt+I", description: "Ir para Insights" },
  { keys: "Alt+A", description: "Ir para Atividade" },
  { keys: "Alt+S", description: "Ir para Configurações" },
  { keys: "?", description: "Mostrar atalhos" },
  { keys: "Esc", description: "Fechar modais" },
];

export function ShortcutsHelp() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return;
      }
      if (e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Atalhos de Teclado
          </h2>
          <button
            onClick={() => setOpen(false)}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={18} />
          </button>
        </div>
        <div className="space-y-2">
          {shortcuts.map((shortcut) => (
            <div key={shortcut.keys} className="flex items-center justify-between py-1">
              <span className="text-sm text-gray-600 dark:text-gray-300">{shortcut.description}</span>
              <kbd className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                {shortcut.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
