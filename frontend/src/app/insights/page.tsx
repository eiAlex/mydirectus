"use client";

import { BarChart3, LayoutGrid, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";

interface Dashboard {
  id: string;
  name: string;
  icon: string | null;
  note: string | null;
  color: string | null;
  panels: unknown[];
}

export default function InsightsPage() {
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchDashboards() {
      try {
        const res = await fetch("/api/insights");
        if (res.ok) {
          setDashboards(await res.json());
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboards();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Insights" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">Dashboards</h2>
              <p className="text-sm text-gray-500">
                Visualize métricas e dados do seu projeto
              </p>
            </div>
            <Link href="/insights/new">
              <Button>
                <Plus size={16} className="mr-1" />
                Novo Dashboard
              </Button>
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : error ? (
            <div className="rounded-xl border-2 border-dashed border-red-200 p-12 text-center dark:border-red-800">
              <BarChart3 size={40} className="mx-auto text-red-300 dark:text-red-600" />
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                Não foi possível carregar os dashboards.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-directus-purple hover:underline"
              >
                Tentar novamente
              </button>
            </div>
          ) : dashboards.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {dashboards.map((dash) => (
                <Link
                  key={dash.id}
                  href={`/insights/${dash.id}`}
                  className="group rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-directus-purple hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: (dash.color || "#6644FF") + "20" }}
                    >
                      <BarChart3 size={20} style={{ color: dash.color || "#6644FF" }} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 group-hover:text-directus-purple dark:text-gray-100">
                        {dash.name}
                      </p>
                      {dash.note && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{dash.note}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <LayoutGrid size={12} />
                    {dash.panels?.length || 0} painéis
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <BarChart3 size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhum dashboard encontrado</p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Crie dashboards no admin do Directus
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
