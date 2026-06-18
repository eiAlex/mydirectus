"use client";

import { ArrowLeft, Pause, Play, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { FlowCanvas } from "@/components/flows/flow-canvas";
import { FlowLogs } from "@/components/flows/flow-logs";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

const OPERATION_TYPES = [
  { value: "log", label: "Log" },
  { value: "mail", label: "Mail" },
  { value: "notification", label: "Notification" },
  { value: "request", label: "Request" },
  { value: "exec", label: "Exec" },
  { value: "condition", label: "Condition" },
  { value: "transform", label: "Transform" },
  { value: "trigger-flow", label: "Trigger Flow" },
  { value: "sleep", label: "Sleep" },
] as const;

interface Operation {
  id: string;
  name: string | null;
  type: string;
  key: string;
  position_x: number;
  position_y: number;
  options: Record<string, unknown> | null;
  resolve: string | null;
  reject: string | null;
}

interface Flow {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  status: string;
  trigger: string | null;
  description: string | null;
  options: Record<string, unknown> | null;
  operation: string | null;
  operations: Operation[];
}

export default function FlowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const id = params.id as string;

  const [flow, setFlow] = useState<Flow | null>(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [showAddOperation, setShowAddOperation] = useState(false);
  const [opType, setOpType] = useState<string>("log");
  const [opName, setOpName] = useState("");

  async function fetchFlow() {
    try {
      const res = await fetch(`/api/flows/${id}`);
      if (res.ok) setFlow(await res.json());
    } catch {
      showToast("Erro ao carregar flow", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchFlow();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function toggleStatus() {
    if (!flow) return;
    setToggling(true);
    try {
      const newStatus = flow.status === "active" ? "inactive" : "active";
      const res = await fetch(`/api/flows/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setFlow({ ...flow, status: newStatus });
        showToast(
          newStatus === "active" ? "Flow ativado" : "Flow desativado",
          "success",
        );
      }
    } catch {
      showToast("Erro ao alterar status", "error");
    } finally {
      setToggling(false);
    }
  }

  async function handleDelete() {
    try {
      const res = await fetch(`/api/flows/${id}`, { method: "DELETE" });
      if (res.ok) {
        showToast("Flow excluído", "success");
        router.push("/settings/flows");
      } else {
        showToast("Erro ao excluir flow", "error");
      }
    } catch {
      showToast("Erro ao excluir flow", "error");
    }
  }

  function generateKey(type: string): string {
    const existingOfType = flow?.operations?.filter((op) =>
      op.key.startsWith(type),
    ) || [];
    return `${type}_${existingOfType.length + 1}`;
  }

  async function handleAddOperation() {
    const key = generateKey(opType);
    try {
      const res = await fetch(`/api/operations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          flow: id,
          name: opName || null,
          key,
          type: opType,
          position_x: 0,
          position_y: 0,
          options: {},
        }),
      });
      if (res.ok) {
        showToast("Operação adicionada!", "success");
        setShowAddOperation(false);
        setOpType("log");
        setOpName("");
        await fetchFlow();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.error || "Erro ao criar operação", "error");
      }
    } catch {
      showToast("Erro de conexão ao criar operação", "error");
    }
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={flow?.name || "Flow"} />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-4 flex items-center justify-between">
            <Link
              href="/settings/flows"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Flows
            </Link>
            {flow && (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={toggleStatus}
                  disabled={toggling}
                >
                  {flow.status === "active" ? (
                    <>
                      <Pause size={14} />
                      Desativar
                    </>
                  ) : (
                    <>
                      <Play size={14} />
                      Ativar
                    </>
                  )}
                </Button>
                <Button variant="danger" onClick={() => setShowDelete(true)}>
                  <Trash2 size={14} />
                  Excluir
                </Button>
              </div>
            )}
          </div>

          {loading ? (
            <Loading />
          ) : flow ? (
            <div>
              {flow.description && (
                <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
                  {flow.description}
                </p>
              )}

              <div className="mb-4 flex items-center gap-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    flow.status === "active"
                      ? "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      : "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400"
                  }`}
                >
                  {flow.status === "active" ? "Ativo" : "Inativo"}
                </span>
                {flow.trigger && (
                  <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                    Trigger: {flow.trigger}
                  </span>
                )}
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  {flow.operations?.length || 0} operações
                </span>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 dark:border-gray-700 dark:bg-gray-800">
                <FlowCanvas flow={flow} />
              </div>

              <div className="mt-4">
                <Button onClick={() => setShowAddOperation(true)}>
                  <Plus size={14} />
                  Adicionar Operação
                </Button>
              </div>

              <div className="mt-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <FlowLogs flowId={id} />
              </div>
            </div>
          ) : (
            <p className="text-gray-500">Flow não encontrado</p>
          )}
        </main>
      </div>

      <Dialog
        open={showDelete}
        title="Excluir Flow"
        description={`Tem certeza que deseja excluir "${flow?.name}"? Esta ação não pode ser desfeita.`}
        confirmLabel="Excluir"
        confirmVariant="danger"
        onConfirm={handleDelete}
        onClose={() => setShowDelete(false)}
      />

      {/* Add Operation Modal */}
      {showAddOperation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowAddOperation(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-op-title"
            className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <h3 id="add-op-title" className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Adicionar Operação
              </h3>
              <button
                onClick={() => setShowAddOperation(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Tipo de Operação
                </label>
                <select
                  value={opType}
                  onChange={(e) => setOpType(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                >
                  {OPERATION_TYPES.map((ot) => (
                    <option key={ot.value} value={ot.value}>
                      {ot.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Key
                </label>
                <input
                  type="text"
                  value={generateKey(opType)}
                  disabled
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-400"
                />
                <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                  Gerado automaticamente
                </p>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Nome (opcional)
                </label>
                <input
                  type="text"
                  value={opName}
                  onChange={(e) => setOpName(e.target.value)}
                  placeholder="Ex: Enviar email de boas-vindas"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setShowAddOperation(false)}
              >
                Cancelar
              </Button>
              <Button onClick={handleAddOperation}>
                <Plus size={14} />
                Salvar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
