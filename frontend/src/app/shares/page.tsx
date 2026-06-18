"use client";

import { Copy, Link2, Share2, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Share {
  id: string;
  name: string | null;
  collection: string;
  item: string;
  date_created: string;
  date_start: string | null;
  date_end: string | null;
  times_used: number;
  max_uses: number | null;
  user_created: { first_name: string | null; last_name: string | null } | null;
}

export default function SharesPage() {
  const [shares, setShares] = useState<Share[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchShares() {
      try {
        const res = await fetch("/api/shares");
        if (res.ok) setShares(await res.json());
      } catch {
        showToast("Erro ao carregar compartilhamentos", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchShares();
  }, []);

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/shares/${id}`, { method: "DELETE" });
      if (res.ok) {
        setShares((prev) => prev.filter((s) => s.id !== id));
        showToast("Share removido", "success");
      }
    } catch {
      showToast("Erro ao remover", "error");
    }
  }

  function copyShareLink(id: string) {
    const url = `${window.location.origin}/shared/${id}`;
    navigator.clipboard.writeText(url);
    showToast("Link copiado!", "success");
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Compartilhamentos" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
              Compartilhamentos
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Links públicos de acesso a items específicos
            </p>
          </div>

          {loading ? (
            <Loading />
          ) : shares.length > 0 ? (
            <div className="space-y-3">
              {shares.map((share) => (
                <div
                  key={share.id}
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
                    <Link2 size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {share.name || `Share #${share.id.slice(0, 8)}`}
                      </p>
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                        {share.collection}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
                      <span>Criado em {formatDate(share.date_created)}</span>
                      <span>Usado {share.times_used}x</span>
                      {share.max_uses && (
                        <span>Máx: {share.max_uses}</span>
                      )}
                      {share.date_end && (
                        <span>Expira: {formatDate(share.date_end)}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => copyShareLink(share.id)}
                      className="rounded p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-300"
                      title="Copiar link"
                    >
                      <Copy size={14} />
                    </button>
                    <button
                      onClick={() => handleDelete(share.id)}
                      className="rounded p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                      title="Excluir"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Share2 size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                Nenhum compartilhamento ativo
              </p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Crie shares a partir da edição de items
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
