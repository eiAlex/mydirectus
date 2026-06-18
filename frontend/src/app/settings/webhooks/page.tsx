"use client";

import { Globe, Plus, Trash2, Webhook } from "lucide-react";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface WebhookItem {
  id: string;
  name: string;
  method: string;
  url: string;
  status: string;
  actions: string[];
  collections: string[];
}

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<WebhookItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<WebhookItem | null>(null);
  const { showToast } = useToast();

  const [availableCollections, setAvailableCollections] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: "",
    url: "",
    method: "POST",
    actions: ["create"],
    collections: [] as string[],
  });

  useEffect(() => {
    fetchWebhooks();
  }, []);

  async function fetchWebhooks() {
    try {
      const [hookRes, colRes] = await Promise.all([
        fetch("/api/webhooks"),
        fetch("/api/collections"),
      ]);
      if (hookRes.ok) setWebhooks(await hookRes.json());
      else showToast("Erro ao carregar webhooks", "error");
      if (colRes.ok) {
        const cols = await colRes.json();
        setAvailableCollections(
          cols
            .filter((c: { collection: string }) => !c.collection.startsWith("directus_"))
            .map((c: { collection: string }) => c.collection),
        );
      }
    } catch {
      showToast("Erro ao carregar webhooks", "error");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!form.name || !form.url) {
      showToast("Preencha nome e URL", "error");
      return;
    }

    try {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          url: form.url,
          method: form.method,
          actions: form.actions,
          collections: form.collections.filter(Boolean),
          status: "active",
        }),
      });

      if (res.ok) {
        showToast("Webhook criado", "success");
        setShowCreate(false);
        setForm({ name: "", url: "", method: "POST", actions: ["create"], collections: [] });
        fetchWebhooks();
      } else {
        showToast("Erro ao criar webhook", "error");
      }
    } catch {
      showToast("Erro ao criar webhook", "error");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/webhooks/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Webhook excluído", "success");
        setWebhooks((prev) => prev.filter((w) => w.id !== deleteTarget.id));
      } else {
        showToast("Erro ao excluir", "error");
      }
    } catch {
      showToast("Erro ao excluir", "error");
    } finally {
      setDeleteTarget(null);
    }
  }

  async function toggleStatus(webhook: WebhookItem) {
    const newStatus = webhook.status === "active" ? "inactive" : "active";
    try {
      const res = await fetch(`/api/webhooks/${webhook.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setWebhooks((prev) =>
          prev.map((w) =>
            w.id === webhook.id ? { ...w, status: newStatus } : w,
          ),
        );
      }
    } catch {
      showToast("Erro ao alterar status", "error");
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Webhooks" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">Webhooks</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Envie notificações HTTP quando eventos ocorrerem
              </p>
            </div>
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={14} />
              Novo Webhook
            </Button>
          </div>

          {loading ? (
            <Loading />
          ) : webhooks.length > 0 ? (
            <div className="space-y-3">
              {webhooks.map((webhook) => (
                <div
                  key={webhook.id}
                  className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                    <Globe size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-gray-100">
                        {webhook.name}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          webhook.status === "active"
                            ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                        }`}
                      >
                        {webhook.status === "active" ? "Ativo" : "Inativo"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono font-medium dark:bg-gray-700 dark:text-gray-300">
                        {webhook.method}
                      </span>{" "}
                      {webhook.url}
                    </p>
                    <div className="mt-1 flex gap-2">
                      {webhook.actions?.map((action) => (
                        <span
                          key={action}
                          className="rounded bg-purple-50 px-1.5 py-0.5 text-xs text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
                        >
                          {action}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatus(webhook)}
                      className="rounded px-3 py-1.5 text-xs text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
                    >
                      {webhook.status === "active" ? "Desativar" : "Ativar"}
                    </button>
                    <button
                      onClick={() => setDeleteTarget(webhook)}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Webhook size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhum webhook configurado</p>
            </div>
          )}

          {/* Create modal */}
          {showCreate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-labelledby="webhook-modal-title">
              <div
                className="fixed inset-0 bg-black/50"
                onClick={() => setShowCreate(false)}
                aria-hidden
              />
              <div className="relative z-10 w-full max-w-lg rounded-xl border bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
                <h3 id="webhook-modal-title" className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Novo Webhook
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Nome
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="Meu webhook"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      URL
                    </label>
                    <input
                      type="url"
                      value={form.url}
                      onChange={(e) =>
                        setForm({ ...form, url: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                      placeholder="https://example.com/webhook"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Método
                    </label>
                    <select
                      value={form.method}
                      onChange={(e) =>
                        setForm({ ...form, method: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    >
                      <option value="POST">POST</option>
                      <option value="GET">GET</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Ações
                    </label>
                    <div className="flex gap-3">
                      {["create", "update", "delete"].map((action) => (
                        <label
                          key={action}
                          className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300"
                        >
                          <input
                            type="checkbox"
                            checked={form.actions.includes(action)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setForm({
                                  ...form,
                                  actions: [...form.actions, action],
                                });
                              } else {
                                setForm({
                                  ...form,
                                  actions: form.actions.filter(
                                    (a) => a !== action,
                                  ),
                                });
                              }
                            }}
                            className="rounded border-gray-300 dark:border-gray-600"
                          />
                          {action}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Collections
                    </label>
                    {availableCollections.length > 0 ? (
                      <div className="max-h-32 space-y-1 overflow-y-auto rounded-lg border border-gray-300 p-2 dark:border-gray-600 dark:bg-gray-700">
                        {availableCollections.map((col) => (
                          <label
                            key={col}
                            className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-300"
                          >
                            <input
                              type="checkbox"
                              checked={form.collections.includes(col)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setForm({ ...form, collections: [...form.collections, col] });
                                } else {
                                  setForm({ ...form, collections: form.collections.filter((c) => c !== col) });
                                }
                              }}
                              className="rounded border-gray-300 dark:border-gray-600"
                            />
                            {col}
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">Nenhuma collection disponível</p>
                    )}
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                      Deixe vazio para disparar em todas as collections
                    </p>
                  </div>
                </div>
                <div className="mt-6 flex justify-end gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => setShowCreate(false)}
                  >
                    Cancelar
                  </Button>
                  <Button onClick={handleCreate}>Criar Webhook</Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <Dialog
        open={!!deleteTarget}
        title="Excluir Webhook"
        description={`Tem certeza que deseja excluir "${deleteTarget?.name}"?`}
        confirmLabel="Excluir"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
