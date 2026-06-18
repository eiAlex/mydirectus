"use client";

import { Download, FileJson, FileSpreadsheet, X } from "lucide-react";
import { useState } from "react";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  collection: string;
  filters?: string;
  search?: string;
  sort?: string;
}

export function ExportDialog({ open, onClose, collection, filters, search, sort }: ExportDialogProps) {
  const [format, setFormat] = useState<"json" | "csv" | "xml">("json");
  const [exporting, setExporting] = useState(false);
  const [limit, setLimit] = useState<"all" | "current">("all");

  if (!open) return null;

  async function handleExport() {
    setExporting(true);
    try {
      const params = new URLSearchParams({ format });
      if (limit === "current") {
        if (filters) params.set("filter", filters);
        if (search) params.set("search", search);
        if (sort) params.set("sort", sort);
      }

      const res = await fetch(`/api/items/${collection}/export?${params.toString()}`);
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${collection}.${format}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        onClose();
      }
    } catch (err) {
      console.error("Erro ao exportar:", err);
    } finally {
      setExporting(false);
    }
  }

  const formats = [
    { id: "json" as const, label: "JSON", icon: FileJson, desc: "JavaScript Object Notation" },
    { id: "csv" as const, label: "CSV", icon: FileSpreadsheet, desc: "Comma Separated Values" },
    { id: "xml" as const, label: "XML", icon: FileJson, desc: "Extensible Markup Language" },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/50" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Exportar {collection}
          </h3>
          <button onClick={onClose} className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X size={18} />
          </button>
        </div>

        <div className="mb-4">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Formato
          </label>
          <div className="grid grid-cols-3 gap-2">
            {formats.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFormat(f.id)}
                className={`flex flex-col items-center gap-1 rounded-lg border p-3 text-center transition-colors ${
                  format === f.id
                    ? "border-directus-purple bg-directus-purple/5 text-directus-purple"
                    : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
                }`}
              >
                <f.icon size={20} />
                <span className="text-xs font-medium">{f.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Escopo
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="radio"
                name="limit"
                checked={limit === "all"}
                onChange={() => setLimit("all")}
                className="text-directus-purple focus:ring-directus-purple"
              />
              Todos os items
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="radio"
                name="limit"
                checked={limit === "current"}
                onChange={() => setLimit("current")}
                className="text-directus-purple focus:ring-directus-purple"
              />
              Filtros atuais
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300"
          >
            Cancelar
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-directus-purple px-4 py-2 text-sm font-medium text-white hover:bg-directus-purple-dark disabled:opacity-50"
          >
            <Download size={14} />
            {exporting ? "Exportando..." : "Exportar"}
          </button>
        </div>
      </div>
    </div>
  );
}
