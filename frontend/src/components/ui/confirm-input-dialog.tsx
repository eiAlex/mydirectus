"use client";

import { AlertTriangle } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface ConfirmInputDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText: string;
  loading?: boolean;
}

export function ConfirmInputDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  loading = false,
}: ConfirmInputDialogProps) {
  const [input, setInput] = useState("");

  if (!open) return null;

  const canConfirm = input === confirmText;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canConfirm) {
      onConfirm();
      setInput("");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-sm rounded-xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/30">
            <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          </div>
        </div>

        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400">{description}</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="mb-1 block text-xs text-gray-500 dark:text-gray-400">
              Digite <span className="font-bold text-red-600">{confirmText}</span> para confirmar
            </label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={confirmText}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              autoFocus
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => { onClose(); setInput(""); }}>
              Cancelar
            </Button>
            <Button type="submit" variant="danger" disabled={!canConfirm || loading}>
              {loading ? "Excluindo..." : "Confirmar Exclusão"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
