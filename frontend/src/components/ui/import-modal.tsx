"use client";

import { AlertCircle, Check, FileUp, Upload, X } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";

interface ImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (file: File) => Promise<void>;
  collection: string;
}

type ImportStatus = "idle" | "previewing" | "importing" | "success" | "error";

export function ImportModal({ open, onClose, onImport, collection }: ImportModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Record<string, unknown>[]>([]);
  const [status, setStatus] = useState<ImportStatus>("idle");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setFile(selected);
    setStatus("previewing");
    setError("");

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const text = ev.target?.result as string;
        if (selected.name.endsWith(".json")) {
          const data = JSON.parse(text);
          const items = Array.isArray(data) ? data : [data];
          setPreview(items.slice(0, 5));
        } else if (selected.name.endsWith(".csv")) {
          const lines = text.split("\n").filter(Boolean);
          if (lines.length < 2) {
            setError("CSV vazio ou sem dados");
            setStatus("error");
            return;
          }
          const headers = lines[0].split(",").map((h) => h.trim());
          const rows = lines.slice(1, 6).map((line) => {
            const values = line.split(",");
            const obj: Record<string, unknown> = {};
            headers.forEach((h, i) => { obj[h] = values[i]?.trim(); });
            return obj;
          });
          setPreview(rows);
        } else {
          setError("Formato não suportado. Use JSON ou CSV.");
          setStatus("error");
        }
      } catch {
        setError("Erro ao ler arquivo");
        setStatus("error");
      }
    };
    reader.readAsText(selected);
  }

  async function handleImport() {
    if (!file) return;
    setStatus("importing");
    try {
      await onImport(file);
      setStatus("success");
    } catch {
      setStatus("error");
      setError("Erro durante importação");
    }
  }

  function handleReset() {
    setFile(null);
    setPreview([]);
    setStatus("idle");
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-lg rounded-xl border border-gray-200 bg-white p-6 shadow-2xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Importar para {collection}
          </h3>
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {status === "idle" && (
          <div
            className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-gray-300 p-8 text-center transition-colors hover:border-directus-purple dark:border-gray-600"
            onClick={() => inputRef.current?.click()}
          >
            <Upload size={32} className="text-gray-400" />
            <div>
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Arraste um arquivo ou clique para selecionar
              </p>
              <p className="mt-1 text-xs text-gray-500">JSON ou CSV (máx. 10MB)</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".json,.csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        )}

        {status === "previewing" && preview.length > 0 && (
          <div>
            <div className="mb-3 flex items-center gap-2">
              <FileUp size={16} className="text-directus-purple" />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {file?.name}
              </span>
              <button onClick={handleReset} className="ml-auto text-xs text-gray-500 hover:text-gray-700">
                Trocar arquivo
              </button>
            </div>
            <div className="mb-3 max-h-48 overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-gray-700 dark:bg-gray-900">
              <p className="mb-1 text-xs font-medium text-gray-500">Preview ({preview.length} registros)</p>
              <pre className="text-xs text-gray-600 dark:text-gray-400">
                {JSON.stringify(preview[0], null, 2)}
              </pre>
              {preview.length > 1 && (
                <p className="mt-1 text-xs text-gray-400">
                  e mais {preview.length - 1} registro(s)...
                </p>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={handleReset}>
                Cancelar
              </Button>
              <Button onClick={handleImport}>
                <Upload size={14} />
                Importar
              </Button>
            </div>
          </div>
        )}

        {status === "importing" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-directus-purple border-t-transparent" />
            <p className="text-sm text-gray-600 dark:text-gray-400">Importando...</p>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600 dark:bg-green-900/30">
              <Check size={24} />
            </div>
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Importação concluída!
            </p>
            <Button variant="secondary" onClick={onClose}>
              Fechar
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-900/30">
              <AlertCircle size={24} />
            </div>
            <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
            <Button variant="secondary" onClick={handleReset}>
              Tentar novamente
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
