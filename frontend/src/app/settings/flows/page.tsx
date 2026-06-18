"use client";

import {
  Activity,
  Anchor,
  Calendar,
  Mail,
  Play,
  Plus,
  Workflow,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Operation {
  id: string;
  name: string | null;
  type: string;
  position_x: number;
  position_y: number;
}

interface Flow {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  status: string;
  trigger: string | null;
  description: string | null;
  operations: Operation[];
}

const triggerIcons: Record<string, typeof Zap> = {
  event: Zap,
  schedule: Calendar,
  hook: Anchor,
  operation: Activity,
  webhook: Mail,
  manual: Play,
};

export default function FlowsPage() {
  const { showToast } = useToast();
  const [flows, setFlows] = useState<Flow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchFlows() {
      try {
        const res = await fetch("/api/flows");
        if (res.ok) {
          setFlows(await res.json());
        } else {
          setError(true);
          showToast("Erro ao carregar flows", "error");
        }
      } catch {
        setError(true);
        showToast("Erro de conexão", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchFlows();
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Flows" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">Automações</h2>
              <p className="text-sm text-gray-500">
                Gerencie flows e automações do seu projeto
              </p>
            </div>
            <Link href="/settings/flows/new">
              <Button>
                <Plus size={16} className="mr-1" />
                Novo Flow
              </Button>
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : flows.length > 0 ? (
            <div className="space-y-3">
              {flows.map((flow) => {
                const TriggerIcon = triggerIcons[flow.trigger || ""] || Workflow;
                return (
                  <Link
                    key={flow.id}
                    href={`/settings/flows/${flow.id}`}
                    className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:border-directus-purple hover:shadow-md"
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor:
                          (flow.color || "#6644FF") + "20",
                      }}
                    >
                      <TriggerIcon
                        size={20}
                        style={{ color: flow.color || "#6644FF" }}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-gray-900 group-hover:text-directus-purple">
                          {flow.name}
                        </p>
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                            flow.status === "active"
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {flow.status === "active" ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      {flow.description && (
                        <p className="mt-0.5 text-sm text-gray-500">
                          {flow.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      {flow.trigger && (
                        <span className="rounded bg-gray-50 px-2 py-1">
                          {flow.trigger}
                        </span>
                      )}
                      <span>{flow.operations?.length || 0} operações</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
              <Workflow size={40} className="mx-auto text-gray-300" />
              <p className="mt-2 text-gray-500">Nenhum flow encontrado</p>
              <p className="mt-1 text-xs text-gray-400">
                Crie flows no admin do Directus
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
