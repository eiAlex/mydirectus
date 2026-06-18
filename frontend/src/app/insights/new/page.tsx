"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function CreateDashboardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    icon: "dashboard",
    color: "#6644FF",
    note: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          icon: form.icon || "dashboard",
          color: form.color || null,
          note: form.note || null,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast("Dashboard criado!", "success");
        router.push(`/insights/${data.id || ""}`);
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar dashboard", "error");
      }
    } catch {
      showToast("Erro ao criar dashboard", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Novo Dashboard" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/insights"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Insights
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Configuração do Dashboard
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nome *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Ex: Vendas, Marketing, Operações"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Ícone
                  </label>
                  <input
                    type="text"
                    value={form.icon}
                    onChange={(e) => setForm({ ...form, icon: e.target.value })}
                    placeholder="Nome do ícone Material"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Cor
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      className="h-10 w-10 cursor-pointer rounded border border-gray-300"
                    />
                    <input
                      value={form.color}
                      onChange={(e) => setForm({ ...form, color: e.target.value })}
                      className="w-32 rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Nota
                  </label>
                  <textarea
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    rows={2}
                    placeholder="Descrição do dashboard"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/insights">
                <Button variant="secondary" type="button">Cancelar</Button>
              </Link>
              <Button type="submit" disabled={saving || !form.name.trim()}>
                {saving ? "Criando..." : "Criar Dashboard"}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
