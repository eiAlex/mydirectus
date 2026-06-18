"use client";

import { ArrowLeft, Clock, User } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface ActivityDetail {
  id: number;
  action: string;
  collection: string;
  item: string;
  timestamp: string;
  ip: string | null;
  user_agent: string | null;
  user: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
  } | null;
  revisions: number[];
}

interface Revision {
  id: number;
  data: Record<string, unknown> | null;
  delta: Record<string, unknown> | null;
}

export default function ActivityDetailPage() {
  const params = useParams();
  const activityId = params.id as string;

  const [activity, setActivity] = useState<ActivityDetail | null>(null);
  const [revision, setRevision] = useState<Revision | null>(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchActivity() {
      try {
        const res = await fetch(`/api/activity/${activityId}`);
        if (res.ok) {
          const data = await res.json();
          setActivity(data);

          if (data.revisions && data.revisions.length > 0) {
            const revRes = await fetch(`/api/revisions/${data.revisions[0]}`);
            if (revRes.ok) {
              setRevision(await revRes.json());
            }
          }
        }
      } catch {
        showToast("Erro ao carregar atividade", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, [activityId]);

  const actionLabels: Record<string, string> = {
    create: "Criação",
    update: "Atualização",
    delete: "Exclusão",
    login: "Login",
    comment: "Comentário",
  };

  const actionColors: Record<string, string> = {
    create: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    update: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
    delete: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    login: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
    comment: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Detalhe da Atividade" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/activity"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Atividade
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : activity ? (
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <div className="mb-4 flex items-center gap-3">
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${actionColors[activity.action] || actionColors.comment}`}>
                    {actionLabels[activity.action] || activity.action}
                  </span>
                  <span className="text-sm text-gray-500">#{activity.id}</span>
                </div>

                <dl className="space-y-3">
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-gray-400" />
                    <dt className="text-sm text-gray-500">Usuário:</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {activity.user
                        ? `${activity.user.first_name || ""} ${activity.user.last_name || ""} (${activity.user.email})`
                        : "Sistema"}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-gray-400" />
                    <dt className="text-sm text-gray-500">Data:</dt>
                    <dd className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {new Date(activity.timestamp).toLocaleString("pt-BR")}
                    </dd>
                  </div>
                  {activity.collection && (
                    <div className="flex items-center gap-2">
                      <dt className="text-sm text-gray-500">Collection:</dt>
                      <dd>
                        <Link
                          href={`/collections/${activity.collection}/${activity.item}`}
                          className="text-sm font-medium text-directus-purple hover:underline"
                        >
                          {activity.collection} / {activity.item}
                        </Link>
                      </dd>
                    </div>
                  )}
                  {activity.ip && (
                    <div className="flex items-center gap-2">
                      <dt className="text-sm text-gray-500">IP:</dt>
                      <dd className="font-mono text-sm text-gray-700 dark:text-gray-300">{activity.ip}</dd>
                    </div>
                  )}
                </dl>
              </div>

              {revision?.delta && Object.keys(revision.delta).length > 0 && (
                <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                  <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Alterações (Delta)
                  </h3>
                  <div className="space-y-2">
                    {Object.entries(revision.delta).map(([key, value]) => (
                      <div key={key} className="flex items-start justify-between rounded-lg bg-gray-50 px-4 py-2 dark:bg-gray-700">
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{key}</span>
                        <span className="max-w-[300px] truncate font-mono text-sm text-gray-900 dark:text-gray-100">
                          {value === null ? "null" : typeof value === "object" ? JSON.stringify(value) : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500">Atividade não encontrada.</p>
          )}
        </main>
      </div>
    </div>
  );
}
