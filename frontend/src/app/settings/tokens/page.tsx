"use client";

import { Copy, Eye, EyeOff, Key, RefreshCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

export default function AccessTokensPage() {
  const { showToast } = useToast();
  const [staticToken, setStaticToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showToken, setShowToken] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function fetchToken() {
      try {
        const res = await fetch("/api/tokens");
        if (res.ok) {
          const data = await res.json();
          setStaticToken(data.token);
        }
      } catch {
        showToast("Erro ao carregar token", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchToken();
  }, []);

  function generateToken(): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 64; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  async function handleGenerate() {
    const newToken = generateToken();
    await saveToken(newToken);
  }

  async function handleRevoke() {
    await saveToken(null);
  }

  async function saveToken(value: string | null) {
    setSaving(true);
    try {
      const res = await fetch("/api/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: value }),
      });
      if (res.ok) {
        setStaticToken(value);
        showToast(value ? "Token gerado com sucesso" : "Token revogado", "success");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao salvar token", "error");
      }
    } catch {
      showToast("Erro ao salvar token", "error");
    } finally {
      setSaving(false);
    }
  }

  function copyToken() {
    if (staticToken) {
      navigator.clipboard.writeText(staticToken);
      showToast("Token copiado!", "success");
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Access Tokens" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/settings"
              className="text-sm text-gray-500 hover:text-directus-purple dark:text-gray-400"
            >
              ← Voltar para Settings
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="max-w-2xl">
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-2">
                  <Key size={20} className="text-directus-purple" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Static Token
                  </h2>
                </div>

                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                  O static token permite acesso direto à API sem necessidade de login.
                  Use com cuidado — qualquer pessoa com este token tem acesso com suas permissões.
                </p>

                {staticToken ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 dark:border-gray-600 dark:bg-gray-700">
                      <code className="flex-1 font-mono text-sm text-gray-800 dark:text-gray-200">
                        {showToken ? staticToken : "•".repeat(40)}
                      </code>
                      <button
                        onClick={() => setShowToken(!showToken)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        title={showToken ? "Esconder" : "Mostrar"}
                      >
                        {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button
                        onClick={copyToken}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        title="Copiar"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={handleGenerate}
                        disabled={saving}
                        variant="secondary"
                      >
                        <RefreshCw size={14} className="mr-1" />
                        Regenerar
                      </Button>
                      <button
                        onClick={handleRevoke}
                        disabled={saving}
                        className="flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 size={14} />
                        Revogar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">Nenhum token estático configurado.</p>
                    <Button onClick={handleGenerate} disabled={saving}>
                      <Key size={14} className="mr-1" />
                      Gerar Token
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
