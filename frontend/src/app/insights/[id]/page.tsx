"use client";

import { ArrowLeft, Edit2, Plus, RefreshCw, Settings, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { PanelCard } from "@/components/panels/panel-card";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Panel {
  id: string;
  name: string | null;
  icon: string | null;
  color: string | null;
  type: string;
  position_x: number;
  position_y: number;
  width: number;
  height: number;
  options: Record<string, unknown> | null;
  note: string | null;
}

interface Dashboard {
  id: string;
  name: string;
  icon: string | null;
  note: string | null;
  color: string | null;
  panels: Panel[];
}

const PANEL_TYPES = [
  { value: "metric", label: "Métrica", description: "Exibe um valor numérico agregado" },
  { value: "list", label: "Lista", description: "Lista de items de uma collection" },
  { value: "label", label: "Texto", description: "Texto estático ou nota" },
  { value: "bar-chart", label: "Gráfico de Barras", description: "Visualização em barras" },
  { value: "line-chart", label: "Gráfico de Linhas", description: "Visualização temporal" },
  { value: "pie-chart", label: "Gráfico de Pizza", description: "Proporções por categoria" },
  { value: "time-series", label: "Série Temporal", description: "Dados ao longo do tempo" },
];

export default function DashboardDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const { showToast } = useToast();

  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [newPanel, setNewPanel] = useState({
    name: "",
    type: "metric",
    width: 1,
    height: 1,
    color: "#6644FF",
    collection: "",
    function: "count",
    field: "",
  });

  useEffect(() => {
    fetchDashboard();
  }, [id]);

  async function fetchDashboard() {
    try {
      const res = await fetch(`/api/insights/${id}`);
      if (res.ok) {
        const data = await res.json();
        setDashboard(data);
        setNameInput(data.name || "");
      }
    } catch {
      showToast("Erro ao carregar painel", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveName() {
    try {
      const res = await fetch(`/api/insights/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameInput }),
      });
      if (res.ok) {
        setDashboard((prev) => prev ? { ...prev, name: nameInput } : prev);
        showToast("Nome atualizado");
      }
    } catch {
      showToast("Erro ao atualizar", "error");
    }
    setEditingName(false);
  }

  async function handleAddPanel() {
    if (!newPanel.name) {
      showToast("Nome do painel é obrigatório", "error");
      return;
    }

    try {
      const panelData = {
        dashboard: id,
        name: newPanel.name,
        type: newPanel.type,
        width: newPanel.width,
        height: newPanel.height,
        color: newPanel.color,
        position_x: 1,
        position_y: (dashboard?.panels?.length || 0) + 1,
        options: {
          collection: newPanel.collection || undefined,
          function: newPanel.function,
          field: newPanel.field || undefined,
        },
      };

      const res = await fetch(`/api/insights/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(panelData),
      });

      if (res.ok) {
        showToast("Painel adicionado!", "success");
        setShowAddPanel(false);
        setNewPanel({ name: "", type: "metric", width: 1, height: 1, color: "#6644FF", collection: "", function: "count", field: "" });
        fetchDashboard();
      } else {
        showToast("Erro ao criar painel", "error");
      }
    } catch {
      showToast("Erro ao criar painel", "error");
    }
  }

  async function handleDeletePanel(panelId: string) {
    try {
      const res = await fetch(`/api/insights/${id}?panelId=${panelId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDashboard((prev) =>
          prev ? { ...prev, panels: prev.panels.filter((p) => p.id !== panelId) } : prev,
        );
        showToast("Painel removido");
      }
    } catch {
      showToast("Erro ao remover", "error");
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={dashboard?.name || "Dashboard"} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/insights"
                className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
              >
                <ArrowLeft size={14} />
                Voltar
              </Link>
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSaveName()}
                    className="rounded-lg border border-gray-300 px-3 py-1 text-sm focus:border-directus-purple focus:outline-none"
                    autoFocus
                  />
                  <button onClick={handleSaveName} className="text-xs text-directus-purple">
                    Salvar
                  </button>
                  <button onClick={() => setEditingName(false)} className="text-xs text-gray-500">
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditingName(true)}
                  className="inline-flex items-center gap-1 text-gray-400 hover:text-directus-purple"
                  title="Renomear"
                >
                  <Edit2 size={12} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRefreshKey((k) => k + 1)}
                className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50 hover:text-directus-purple"
                title="Atualizar dados"
              >
                <RefreshCw size={14} />
              </button>
              <Button onClick={() => setShowAddPanel(true)}>
                <Plus size={14} className="mr-1" />
                Adicionar Painel
              </Button>
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : dashboard ? (
            <>
              {dashboard.note && (
                <p className="mb-4 text-sm text-gray-500">{dashboard.note}</p>
              )}

              {dashboard.panels?.length > 0 ? (
                <div key={refreshKey} className="grid grid-cols-4 gap-4 auto-rows-[140px]">
                  {dashboard.panels.map((panel) => (
                    <div
                      key={panel.id}
                      className="group relative"
                      style={{
                        gridColumn: `span ${Math.min(panel.width || 1, 4)}`,
                        gridRow: `span ${Math.min(panel.height || 1, 4)}`,
                      }}
                    >
                      <PanelCard panel={panel} />
                      <button
                        onClick={() => handleDeletePanel(panel.id)}
                        className="absolute right-2 top-2 hidden rounded bg-red-500 p-1 text-white opacity-0 transition-opacity group-hover:block group-hover:opacity-100"
                        title="Remover painel"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
                  <Settings size={32} className="mx-auto text-gray-300" />
                  <p className="mt-2 text-gray-500">Nenhum painel neste dashboard</p>
                  <button
                    onClick={() => setShowAddPanel(true)}
                    className="mt-3 text-sm text-directus-purple hover:underline"
                  >
                    Adicionar primeiro painel
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-500">Dashboard não encontrado</p>
          )}
        </main>
      </div>

      {showAddPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50" onClick={() => setShowAddPanel(false)} />
          <div className="relative z-10 w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">Novo Painel</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                <input
                  type="text"
                  value={newPanel.name}
                  onChange={(e) => setNewPanel({ ...newPanel, name: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  placeholder="Meu painel"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
                <div className="grid grid-cols-2 gap-2">
                  {PANEL_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setNewPanel({ ...newPanel, type: t.value })}
                      className={`rounded-lg border p-2 text-left text-sm transition-colors ${
                        newPanel.type === t.value
                          ? "border-directus-purple bg-directus-purple/5 text-directus-purple"
                          : "border-gray-200 text-gray-600 hover:border-gray-300 dark:border-gray-700 dark:text-gray-400"
                      }`}
                    >
                      <p className="font-medium">{t.label}</p>
                      <p className="text-xs opacity-70">{t.description}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Largura (colunas)</label>
                  <select
                    value={newPanel.width}
                    onChange={(e) => setNewPanel({ ...newPanel, width: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Altura (linhas)</label>
                  <select
                    value={newPanel.height}
                    onChange={(e) => setNewPanel({ ...newPanel, height: Number(e.target.value) })}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Collection (fonte de dados)</label>
                <input
                  type="text"
                  value={newPanel.collection}
                  onChange={(e) => setNewPanel({ ...newPanel, collection: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  placeholder="Nome da collection"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cor</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={newPanel.color}
                    onChange={(e) => setNewPanel({ ...newPanel, color: e.target.value })}
                    className="h-8 w-8 cursor-pointer rounded border border-gray-300"
                  />
                  <input
                    type="text"
                    value={newPanel.color}
                    onChange={(e) => setNewPanel({ ...newPanel, color: e.target.value })}
                    className="w-24 rounded-lg border border-gray-300 px-2 py-1 font-mono text-xs dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowAddPanel(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAddPanel}>Criar Painel</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
