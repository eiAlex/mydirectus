"use client";

import { Download, Upload, Database, Check } from "lucide-react";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function SchemaPage() {
  const { showToast } = useToast();
  const [exporting, setExporting] = useState(false);
  const [applying, setApplying] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const res = await fetch("/api/schema");
      if (res.ok) {
        const data = await res.json();
        const blob = new Blob([JSON.stringify(data, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `schema-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast("Schema exportado!", "success");
      } else {
        showToast("Erro ao exportar schema", "error");
      }
    } catch {
      showToast("Erro ao exportar schema", "error");
    } finally {
      setExporting(false);
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setApplying(true);
    try {
      const text = await file.text();
      const schema = JSON.parse(text);

      const res = await fetch("/api/schema", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(schema),
      });

      if (res.ok) {
        showToast("Schema aplicado com sucesso!", "success");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao aplicar schema", "error");
      }
    } catch {
      showToast("Arquivo JSON inválido", "error");
    } finally {
      setApplying(false);
      e.target.value = "";
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Schema Migration" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-2xl">
            <div className="mb-6">
              <h2 className="text-lg font-medium text-gray-800">
                Schema Snapshot & Migration
              </h2>
              <p className="text-sm text-gray-500">
                Exporte e importe o schema do banco de dados para sincronizar ambientes
              </p>
            </div>

            <div className="space-y-4">
              {/* Export */}
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600">
                    <Download size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">
                      Exportar Schema
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Gera um snapshot JSON com todas as collections, campos e relações.
                      Use para versionamento ou migração entre ambientes.
                    </p>
                    <div className="mt-4">
                      <Button onClick={handleExport} disabled={exporting}>
                        <Download size={14} />
                        {exporting ? "Exportando..." : "Exportar Snapshot"}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Import */}
              <div className="rounded-xl border border-gray-200 bg-white p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <Upload size={20} />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">
                      Aplicar Schema
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Importa um snapshot e aplica as diferenças ao banco atual.
                      O Directus calcula o diff automaticamente.
                    </p>
                    <div className="mt-4">
                      <label
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 ${applying ? "opacity-50" : ""}`}
                      >
                        <Upload size={14} />
                        {applying ? "Aplicando..." : "Selecionar Arquivo"}
                        <input
                          type="file"
                          accept=".json"
                          onChange={handleImport}
                          disabled={applying}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info */}
              <div className="rounded-lg bg-amber-50 px-4 py-3">
                <div className="flex items-start gap-2">
                  <Database size={16} className="mt-0.5 text-amber-600" />
                  <div className="text-sm text-amber-700">
                    <p className="font-medium">Atenção</p>
                    <p className="mt-0.5">
                      Aplicar um schema pode alterar ou remover collections e campos.
                      Faça backup antes de aplicar em produção.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
