"use client";

import {
  Edit3,
  ExternalLink,
  Filter,
  LogIn,
  Plus,
  Trash2,
  Activity as ActivityIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";

interface ActivityUser {
  first_name: string | null;
  last_name: string | null;
  email: string | null;
}

interface ActivityItem {
  id: number;
  action: string;
  collection: string;
  item: string | null;
  timestamp: string;
  user: ActivityUser | null;
  ip: string | null;
  comment: string | null;
}

const actionIcons: Record<string, typeof Edit3> = {
  create: Plus,
  update: Edit3,
  delete: Trash2,
  login: LogIn,
};

const actionLabels: Record<string, string> = {
  create: "Criou",
  update: "Atualizou",
  delete: "Excluiu",
  login: "Login",
  comment: "Comentou",
};

const actionColors: Record<string, string> = {
  create: "text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-900/30",
  update: "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30",
  delete: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-900/30",
  login: "text-purple-600 bg-purple-50 dark:text-purple-400 dark:bg-purple-900/30",
};

export default function ActivityPage() {
  const { showToast } = useToast();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionFilter, setActionFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const limit = 50;

  useEffect(() => {
    async function fetchActivity() {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (actionFilter) params.set("filter[action][_eq]", actionFilter);
        if (search) params.set("search", search);
        const res = await fetch(`/api/activity?${params.toString()}`);
        if (res.ok) {
          const json = await res.json();
          setActivities(json.data);
          setTotal(json.total);
        }
      } catch {
        showToast("Erro ao carregar dados", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchActivity();
  }, [page, actionFilter, search]);

  function formatDate(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getUserName(user: ActivityUser | null) {
    if (!user) return "Sistema";
    if (user.first_name || user.last_name) {
      return `${user.first_name || ""} ${user.last_name || ""}`.trim();
    }
    return user.email || "Desconhecido";
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Atividade" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-200">
                Registro de Atividades
              </h2>
              <p className="text-sm text-gray-500">
                Histórico de ações realizadas no sistema
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-56">
                <SearchInput value={search} onChange={setSearch} placeholder="Buscar..." />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`rounded-lg p-2 transition-colors ${showFilters ? "bg-directus-purple/10 text-directus-purple" : "text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
              >
                <Filter size={18} />
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="mb-4 flex flex-wrap gap-2">
              {["", "create", "update", "delete", "login"].map((action) => (
                <button
                  key={action}
                  onClick={() => { setActionFilter(action); setPage(1); }}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    actionFilter === action
                      ? "bg-directus-purple text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300"
                  }`}
                >
                  {action ? actionLabels[action] || action : "Todos"}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            <Loading />
          ) : activities.length > 0 ? (
            <>
              <div className="space-y-2">
                {activities.map((activity) => {
                  const Icon = actionIcons[activity.action] || ActivityIcon;
                  const colorClass =
                    actionColors[activity.action] ||
                    "text-gray-600 bg-gray-50";

                  return (
                    <div
                      key={activity.id}
                      className="flex items-center gap-4 rounded-lg border border-gray-100 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
                    >
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-lg ${colorClass}`}
                      >
                        <Icon size={14} />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-800 dark:text-gray-200">
                          <span className="font-medium">
                            {getUserName(activity.user)}
                          </span>{" "}
                          <span className="text-gray-500">
                            {actionLabels[activity.action] || activity.action}
                          </span>{" "}
                          {activity.collection && (
                            <Link
                              href={`/collections/${activity.collection}`}
                              className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-mono text-gray-600 hover:bg-directus-purple/10 hover:text-directus-purple dark:bg-gray-700 dark:text-gray-400"
                            >
                              {activity.collection}
                            </Link>
                          )}
                          {activity.item && activity.collection && activity.action !== "delete" && (
                            <Link
                              href={`/collections/${activity.collection}/${activity.item}`}
                              className="ml-1 inline-flex items-center gap-0.5 text-xs text-directus-purple hover:underline"
                            >
                              #{activity.item}
                              <ExternalLink size={9} />
                            </Link>
                          )}
                          {activity.item && activity.action === "delete" && (
                            <span className="ml-1 text-xs text-gray-400 line-through">
                              #{activity.item}
                            </span>
                          )}
                        </p>
                        {activity.comment && (
                          <p className="mt-0.5 text-xs text-gray-500">
                            {activity.comment}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {formatDate(activity.timestamp)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
              <ActivityIcon size={40} className="mx-auto text-gray-300" />
              <p className="mt-2 text-gray-500">Nenhuma atividade encontrada</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
