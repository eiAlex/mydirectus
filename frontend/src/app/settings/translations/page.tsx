"use client";

import { Languages, Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Translation {
  id: string;
  language: string;
  key: string;
  value: string;
}

export default function TranslationsPage() {
  const [translations, setTranslations] = useState<Translation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [langFilter, setLangFilter] = useState("");
  const [search, setSearch] = useState("");
  const { showToast } = useToast();

  const [form, setForm] = useState({ language: "", key: "", value: "" });

  useEffect(() => {
    fetchTranslations();
  }, []);

  async function fetchTranslations() {
    try {
      const res = await fetch("/api/translations");
      if (res.ok) setTranslations(await res.json());
    } catch {
      showToast("Erro ao carregar traduções", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!form.language || !form.key || !form.value) {
      showToast("Preencha todos os campos", "error");
      return;
    }

    try {
      const res = await fetch("/api/translations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (res.ok) {
        showToast("Tradução criada", "success");
        setShowCreate(false);
        setForm({ language: "", key: "", value: "" });
        fetchTranslations();
      } else {
        showToast("Erro ao criar tradução", "error");
      }
    } catch {
      showToast("Erro ao criar tradução", "error");
    }
  }

  const languages = [...new Set(translations.map((t) => t.language))];

  const filtered = translations.filter((t) => {
    if (langFilter && t.language !== langFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return t.key.toLowerCase().includes(q) || t.value.toLowerCase().includes(q);
    }
    return true;
  });

  const grouped = languages.reduce(
    (acc, lang) => {
      acc[lang] = filtered.filter((t) => t.language === lang);
      return acc;
    },
    {} as Record<string, Translation[]>,
  );

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Traduções" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
                Traduções Customizadas
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gerencie strings traduzidas do seu projeto
              </p>
            </div>
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={14} />
              Nova Tradução
            </Button>
          </div>

          {/* Filter */}
          <div className="mb-4 flex items-center gap-3">
            <select
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            >
              <option value="">Todos os idiomas</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por chave ou valor..."
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500"
            />
            <span className="text-sm text-gray-400">
              {filtered.length} traduções
            </span>
          </div>

          {loading ? (
            <Loading />
          ) : translations.length > 0 ? (
            <div className="space-y-6">
              {Object.entries(grouped).map(([lang, items]) =>
                items.length > 0 ? (
                  <div key={lang}>
                    <h3 className="mb-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                      {lang.toUpperCase()} ({items.length})
                    </h3>
                    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                      <table className="w-full text-sm">
                        <thead className="bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                          <tr>
                            <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                              Chave
                            </th>
                            <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                              Valor
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                          {items.map((t) => (
                            <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                              <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                                {t.key}
                              </td>
                              <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                                {t.value}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Languages size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                Nenhuma tradução customizada encontrada
              </p>
            </div>
          )}

          {/* Create modal */}
          {showCreate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
              <div
                className="fixed inset-0 bg-black/50"
                onClick={() => setShowCreate(false)}
                aria-hidden
              />
              <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Nova Tradução
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Idioma
                    </label>
                    <input
                      type="text"
                      value={form.language}
                      onChange={(e) =>
                        setForm({ ...form, language: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="pt-BR"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Chave
                    </label>
                    <input
                      type="text"
                      value={form.key}
                      onChange={(e) =>
                        setForm({ ...form, key: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="welcome_message"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Valor
                    </label>
                    <input
                      type="text"
                      value={form.value}
                      onChange={(e) =>
                        setForm({ ...form, value: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Bem-vindo ao sistema"
                    />
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setShowCreate(false)}
                  >
                    Cancelar
                  </Button>
                  <Button onClick={handleCreate}>Criar</Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
