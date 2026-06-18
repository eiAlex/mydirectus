"use client";

import { ArrowLeft, Puzzle } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Extension {
  name: string;
  bundle: string | null;
  schema: { type: string; local: boolean } | null;
  meta: { enabled: boolean } | null;
}

export default function ExtensionsPage() {
  const [extensions, setExtensions] = useState<Extension[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchExtensions() {
      try {
        const res = await fetch("/api/extensions");
        if (res.ok) setExtensions(await res.json());
      } catch {
        showToast("Erro ao carregar extensões", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchExtensions();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Extensões" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4">
            <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple">
              <ArrowLeft size={14} />
              Voltar para Configurações
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : extensions.length > 0 ? (
            <div className="space-y-2">
              {extensions.map((ext) => (
                <div
                  key={ext.name}
                  className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <Puzzle size={18} className="text-directus-purple" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-gray-100">{ext.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {ext.schema?.type || "extension"}
                        {ext.schema?.local && " • local"}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      ext.meta?.enabled
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {ext.meta?.enabled ? "Ativo" : "Inativo"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Puzzle size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhuma extensão instalada</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
