"use client";

import { Activity, Database, HardDrive, Server } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface ServerInfo {
  project: {
    project_name: string;
    project_descriptor: string | null;
    project_logo: string | null;
    project_color: string | null;
    default_language: string;
    public_note: string | null;
  };
  directus?: { version: string };
  node?: { version: string; uptime: number };
  os?: { type: string; version: string; uptime: number; totalmem: number };
}

interface HealthStatus {
  status: string;
  releaseId?: string;
  serviceId?: string;
  checks?: Record<string, { status: string; componentType?: string }[]>;
}

export default function ServerInfoPage() {
  const [info, setInfo] = useState<ServerInfo | null>(null);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/server");
        if (res.ok) {
          const data = await res.json();
          setInfo(data.info);
          setHealth(data.health);
        }
      } catch {
        showToast("Erro ao carregar servidor", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  function formatUptime(seconds: number): string {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  }

  function formatBytes(bytes: number): string {
    const gb = bytes / (1024 * 1024 * 1024);
    return `${gb.toFixed(1)} GB`;
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Server Info" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/settings"
              className="text-sm text-gray-500 hover:text-directus-purple"
            >
              ← Voltar para Settings
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Directus Info */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-2">
                  <Database size={20} className="text-directus-purple" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Directus</h2>
                </div>
                <dl className="space-y-3">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Versão</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.directus?.version || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Projeto</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.project?.project_name || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Idioma Padrão</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.project?.default_language || "—"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Node.js Info */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-2">
                  <Server size={20} className="text-green-600" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Node.js</h2>
                </div>
                <dl className="space-y-3">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Versão</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.node?.version || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Uptime</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.node?.uptime ? formatUptime(info.node.uptime) : "—"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* OS Info */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-2">
                  <HardDrive size={20} className="text-blue-600" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Sistema Operacional</h2>
                </div>
                <dl className="space-y-3">
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Tipo</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.os?.type || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Versão</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.os?.version || "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Uptime</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.os?.uptime ? formatUptime(info.os.uptime) : "—"}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-sm text-gray-500">Memória Total</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {info?.os?.totalmem ? formatBytes(info.os.totalmem) : "—"}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Health */}
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-2">
                  <Activity size={20} className="text-orange-500" />
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Health</h2>
                </div>
                {health ? (
                  <div>
                    <div className="mb-3 flex items-center gap-2">
                      <span
                        className={`inline-block h-3 w-3 rounded-full ${
                          health.status === "ok" ? "bg-green-500" : "bg-red-500"
                        }`}
                      />
                      <span className="text-sm font-medium capitalize text-gray-900 dark:text-gray-100">
                        {health.status}
                      </span>
                    </div>
                    {health.checks && (
                      <div className="space-y-2">
                        {Object.entries(health.checks).map(([name, checks]) => (
                          <div key={name} className="flex items-center justify-between rounded bg-gray-50 px-3 py-2 dark:bg-gray-700">
                            <span className="text-xs text-gray-600 dark:text-gray-300">{name}</span>
                            <span
                              className={`text-xs font-medium ${
                                checks[0]?.status === "up" ? "text-green-600" : "text-red-600"
                              }`}
                            >
                              {checks[0]?.status || "unknown"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Não foi possível obter status de saúde</p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
