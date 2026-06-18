"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const TRIGGERS = [
  { value: "event", label: "Event Hook", description: "Dispara quando um evento específico ocorre" },
  { value: "schedule", label: "Schedule (CRON)", description: "Dispara em intervalos regulares" },
  { value: "hook", label: "Filter Hook", description: "Intercepta e modifica dados antes de salvar" },
  { value: "operation", label: "Another Flow", description: "Disparado por outro flow" },
  { value: "webhook", label: "Webhook", description: "Disparado por requisição HTTP externa" },
  { value: "manual", label: "Manual", description: "Disparado manualmente pelo admin" },
];

export default function CreateFlowPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    status: "active",
    trigger: "event",
    icon: "bolt",
    color: null as string | null,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/flows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description || null,
          status: form.status,
          trigger: form.trigger,
          icon: form.icon,
          color: form.color,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        showToast("Flow criado com sucesso!", "success");
        router.push(`/settings/flows/${data.id || ""}`);
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar flow", "error");
      }
    } catch {
      showToast("Erro ao criar flow", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Novo Flow" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/settings/flows"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Flows
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Configuração do Flow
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
                    placeholder="Ex: Enviar email de boas-vindas"
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Descrição
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    rows={2}
                    placeholder="O que este flow faz?"
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    <option value="active">Ativo</option>
                    <option value="inactive">Inativo</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Trigger
              </h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {TRIGGERS.map((trigger) => (
                  <button
                    key={trigger.value}
                    type="button"
                    onClick={() => setForm({ ...form, trigger: trigger.value })}
                    className={`rounded-lg border p-3 text-left transition-all ${
                      form.trigger === trigger.value
                        ? "border-directus-purple bg-directus-purple/5"
                        : "border-gray-200 hover:border-gray-300 dark:border-gray-600 dark:hover:border-gray-500"
                    }`}
                  >
                    <p className={`text-sm font-medium ${form.trigger === trigger.value ? "text-directus-purple" : "text-gray-900 dark:text-gray-100"}`}>
                      {trigger.label}
                    </p>
                    <p className="mt-0.5 text-xs text-gray-500">{trigger.description}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/settings/flows">
                <Button variant="secondary" type="button">Cancelar</Button>
              </Link>
              <Button type="submit" disabled={saving || !form.name.trim()}>
                {saving ? "Criando..." : "Criar Flow"}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
