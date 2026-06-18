"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function CreateRolePage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    icon: "supervised_user_circle",
    admin_access: false,
    app_access: true,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("/api/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description || null,
          icon: form.icon,
          admin_access: form.admin_access,
          app_access: form.app_access,
        }),
      });

      if (res.ok) {
        showToast("Role criada com sucesso!", "success");
        router.push("/roles");
      } else {
        const data = await res.json();
        showToast(data.error || "Erro ao criar role", "error");
      }
    } catch {
      showToast("Erro ao criar role", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Nova Role" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/roles"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Roles
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mx-auto max-w-xl space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                Configuração da Role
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
                    placeholder="Ex: Editor, Viewer, Manager"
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
                    placeholder="Descreva as responsabilidades desta role"
                    rows={3}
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
                    className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
              <h3 className="mb-3 text-sm font-semibold text-gray-900 dark:text-gray-100">
                Permissões de Acesso
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="app_access"
                    checked={form.app_access}
                    onChange={(e) => setForm({ ...form, app_access: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="app_access" className="text-sm text-gray-700 dark:text-gray-300">
                    Acesso ao App (pode acessar o painel admin)
                  </label>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="admin_access"
                    checked={form.admin_access}
                    onChange={(e) => setForm({ ...form, admin_access: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-directus-purple focus:ring-directus-purple"
                  />
                  <label htmlFor="admin_access" className="text-sm text-gray-700 dark:text-gray-300">
                    Acesso Admin (permissões totais, ignora restrições)
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/roles">
                <Button variant="secondary" type="button">Cancelar</Button>
              </Link>
              <Button type="submit" disabled={saving || !form.name.trim()}>
                {saving ? "Criando..." : "Criar Role"}
              </Button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
