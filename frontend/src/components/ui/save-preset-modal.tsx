"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface SavePresetModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (name: string, icon: string) => void;
  collection: string;
}

export function SavePresetModal({ open, onClose, onSave, collection }: SavePresetModalProps) {
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("bookmark");

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(name.trim(), icon);
    setName("");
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
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-directus-purple/10 text-directus-purple">
            <Bookmark size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Salvar Preset
            </h3>
            <p className="text-xs text-gray-500">{collection}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nome do preset
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Items ativos recentes"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                autoFocus
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Ícone
              </label>
              <select
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              >
                <option value="bookmark">Bookmark</option>
                <option value="star">Estrela</option>
                <option value="heart">Coração</option>
                <option value="flag">Bandeira</option>
                <option value="folder">Pasta</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              <Bookmark size={14} />
              Salvar
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
