"use client";

import { Bookmark, LayoutGrid, List, Table } from "lucide-react";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Preset {
  id: number;
  bookmark: string | null;
  collection: string | null;
  layout: string | null;
  search: string | null;
  user: string | null;
  role: string | null;
}

const layoutIcons: Record<string, typeof Table> = {
  tabular: Table,
  cards: LayoutGrid,
  list: List,
};

export default function PresetsPage() {
  const [presets, setPresets] = useState<Preset[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchPresets() {
      try {
        const res = await fetch("/api/presets");
        if (res.ok) setPresets(await res.json());
      } catch {
        showToast("Erro ao carregar presets", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchPresets();
  }, []);

  const bookmarks = presets.filter((p) => p.bookmark);
  const defaults = presets.filter((p) => !p.bookmark);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Presets & Bookmarks" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
              Presets & Bookmarks
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Layouts salvos e bookmarks de collections
            </p>
          </div>

          {loading ? (
            <Loading />
          ) : presets.length > 0 ? (
            <div className="space-y-8">
              {bookmarks.length > 0 && (
                <div>
                  <h3 className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                    Bookmarks ({bookmarks.length})
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {bookmarks.map((preset) => {
                      const LayoutIcon =
                        layoutIcons[preset.layout || ""] || Bookmark;
                      return (
                        <div
                          key={preset.id}
                          className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                        >
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                            <Bookmark size={16} />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                              {preset.bookmark}
                            </p>
                            <div className="mt-0.5 flex items-center gap-2 text-xs text-gray-400 dark:text-gray-400">
                              {preset.collection && (
                                <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono dark:bg-gray-700 dark:text-gray-300">
                                  {preset.collection}
                                </span>
                              )}
                              {preset.layout && (
                                <span className="flex items-center gap-1">
                                  <LayoutIcon size={10} />
                                  {preset.layout}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {defaults.length > 0 && (
                <div>
                  <h3 className="mb-3 text-sm font-medium text-gray-600 dark:text-gray-400">
                    Presets Padrão ({defaults.length})
                  </h3>
                  <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:border-gray-700 dark:bg-gray-900">
                        <tr>
                          <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                            Collection
                          </th>
                          <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                            Layout
                          </th>
                          <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-400">
                            Escopo
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {defaults.map((preset) => (
                          <tr key={preset.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                            <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">
                              {preset.collection || "—"}
                            </td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-300">
                              {preset.layout || "tabular"}
                            </td>
                            <td className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
                              {preset.user
                                ? "Usuário"
                                : preset.role
                                  ? "Role"
                                  : "Global"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Bookmark size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhum preset encontrado</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
