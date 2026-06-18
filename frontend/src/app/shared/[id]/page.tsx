"use client";

import { Eye, Lock, Share2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export default function SharedItemPage() {
  const params = useParams();
  const id = params.id as string;

  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<{
    share: { id: string; collection: string; item: string; name: string | null };
    item: Record<string, unknown>;
  } | null>(null);

  async function handleAccess(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/shared/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: password || null }),
      });

      if (!res.ok) {
        const err = await res.json();
        setError(err.error || "Acesso negado");
        return;
      }

      setData(await res.json());
    } catch {
      setError("Erro ao acessar o conteúdo");
    } finally {
      setLoading(false);
    }
  }

  if (data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <header className="border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-700 dark:bg-gray-800">
          <div className="mx-auto flex max-w-4xl items-center gap-3">
            <Share2 size={20} className="text-directus-purple" />
            <div>
              <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {data.share.name || "Conteúdo Compartilhado"}
              </h1>
              <p className="text-xs text-gray-500">
                {data.share.collection} — #{data.share.item}
              </p>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-4xl p-8">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="space-y-4">
              {Object.entries(data.item).map(([field, value]) => (
                <div key={field}>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {field.replace(/_/g, " ")}
                  </label>
                  <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm text-gray-800 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
                    {renderFieldValue(value)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-gray-400">
            Compartilhado via Directus
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-sm">
        <div className="rounded-xl border border-gray-200 bg-white p-8 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-directus-purple/10">
              <Lock size={24} className="text-directus-purple" />
            </div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
              Conteúdo Compartilhado
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Insira a senha para acessar ou clique em visualizar
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleAccess} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Senha (opcional)
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Deixe em branco se não tem senha"
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              <Eye size={16} className="mr-2" />
              {loading ? "Carregando..." : "Visualizar"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}

function renderFieldValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}
