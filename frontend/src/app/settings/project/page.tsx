"use client";

import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface ProjectSettings {
  project_name: string;
  project_descriptor: string | null;
  project_url: string | null;
  project_color: string | null;
  default_language: string;
}

export default function ProjectSettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<ProjectSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    project_name: "",
    project_descriptor: "",
    project_url: "",
    project_color: "#6644FF",
    default_language: "en-US",
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
          setForm({
            project_name: data.project_name || "",
            project_descriptor: data.project_descriptor || "",
            project_url: data.project_url || "",
            project_color: data.project_color || "#6644FF",
            default_language: data.default_language || "en-US",
          });
        } else {
          showToast("Erro ao carregar configurações", "error");
        }
      } catch {
        showToast("Erro de conexão", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        showToast("Configurações salvas!");
      } else {
        showToast("Erro ao salvar", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Projeto" />
        <main className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <Loading />
          ) : (
            <form onSubmit={handleSave} className="mx-auto max-w-lg space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome do Projeto</label>
                <input
                  value={form.project_name}
                  onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Descrição</label>
                <input
                  value={form.project_descriptor}
                  onChange={(e) => setForm({ ...form, project_descriptor: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">URL do Projeto</label>
                <input
                  type="url"
                  value={form.project_url}
                  onChange={(e) => setForm({ ...form, project_url: e.target.value })}
                  placeholder="https://..."
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cor do Projeto</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={form.project_color}
                    onChange={(e) => setForm({ ...form, project_color: e.target.value })}
                    className="h-10 w-10 cursor-pointer rounded border border-gray-300 dark:border-gray-600"
                  />
                  <input
                    value={form.project_color}
                    onChange={(e) => setForm({ ...form, project_color: e.target.value })}
                    className="block w-32 rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Idioma Padrão</label>
                <select
                  value={form.default_language}
                  onChange={(e) => setForm({ ...form, default_language: e.target.value })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                >
                  <option value="en-US">English</option>
                  <option value="pt-BR">Português (BR)</option>
                  <option value="es-ES">Español</option>
                  <option value="fr-FR">Français</option>
                  <option value="de-DE">Deutsch</option>
                </select>
              </div>

              <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
                <Button type="submit" disabled={saving}>
                  {saving ? "Salvando..." : "Salvar Configurações"}
                </Button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
