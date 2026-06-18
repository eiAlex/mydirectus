"use client";

import {
  Activity,
  ArrowRight,
  Calendar,
  Clock,
  Database,
  DollarSign,
  FileImage,
  Package,
  PawPrint,
  Plus,
  Search,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Sparkline } from "@/components/ui/sparkline";
import { WelcomeBanner } from "@/components/ui/welcome-banner";

interface Collection {
  collection: string;
  meta: {
    collection: string;
    icon: string | null;
    note: string | null;
    hidden: boolean;
    singleton: boolean;
  } | null;
}

interface Stats {
  collections: number;
  users: number;
  files: number;
  activity: number;
}

interface RecentActivity {
  id: number;
  action: string;
  collection: string;
  timestamp: string;
  user: { first_name: string | null; last_name: string | null } | null;
}

interface CollectionCount {
  collection: string;
  count: number;
}

interface Agendamento {
  id: number;
  data_hora: string;
  status: string;
  pet_id: { nome?: string } | number | null;
  servico_id: { nome?: string } | number | null;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [collections, setCollections] = useState<Collection[]>([]);
  const [stats, setStats] = useState<Stats>({
    collections: 0,
    users: 0,
    files: 0,
    activity: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [collectionCounts, setCollectionCounts] = useState<CollectionCount[]>([]);
  const [todayAgendamentos, setTodayAgendamentos] = useState<Agendamento[]>([]);
  const [activityCounts, setActivityCounts] = useState<number[]>([]);
  const [vendasTotal, setVendasTotal] = useState(0);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [colRes, usersRes, filesRes, activityRes] = await Promise.all([
          fetch("/api/collections"),
          fetch("/api/users?limit=1"),
          fetch("/api/files?limit=1"),
          fetch("/api/activity?limit=10&sort=-timestamp"),
        ]);

        if (colRes.ok) {
          const data = await colRes.json();
          const visible = data.filter(
            (c: Collection) =>
              c.meta && !c.meta.hidden && !c.collection.startsWith("directus_"),
          );
          setCollections(visible);
          setStats((prev) => ({ ...prev, collections: visible.length }));

          const counts: CollectionCount[] = [];
          for (const col of visible.slice(0, 10)) {
            try {
              const countRes = await fetch(`/api/items/${col.collection}?limit=0&meta=total_count`);
              if (countRes.ok) {
                const countData = await countRes.json();
                counts.push({ collection: col.collection, count: countData.meta?.total_count ?? 0 });
              }
            } catch { /* skip */ }
          }
          setCollectionCounts(counts);
        }

        if (usersRes.ok) {
          const data = await usersRes.json();
          setStats((prev) => ({ ...prev, users: data.total || data.length || 0 }));
        }

        if (filesRes.ok) {
          const data = await filesRes.json();
          setStats((prev) => ({ ...prev, files: data.total || data.length || 0 }));
        }

        if (activityRes.ok) {
          const data = await activityRes.json();
          setRecentActivity(data.data || []);
          setStats((prev) => ({ ...prev, activity: data.total || 0 }));

          const activities = data.data || [];
          const last7 = [0, 0, 0, 0, 0, 0, 0];
          for (const act of activities) {
            const daysAgo = Math.floor((Date.now() - new Date(act.timestamp).getTime()) / 86400000);
            if (daysAgo < 7) last7[6 - daysAgo]++;
          }
          setActivityCounts(last7);
        }

        try {
          const today = new Date().toISOString().split("T")[0];
          const agRes = await fetch(`/api/items/agendamentos?filter[data_hora][_gte]=${today}T00:00:00&filter[data_hora][_lte]=${today}T23:59:59&fields=*,pet_id.nome,servico_id.nome&sort=data_hora&limit=10`);
          if (agRes.ok) {
            const agData = await agRes.json();
            setTodayAgendamentos(agData.data || []);
          }
        } catch { /* skip */ }

        try {
          const vendasRes = await fetch(`/api/items/vendas?filter[status][_eq]=concluida&aggregate[sum]=valor_total`);
          if (vendasRes.ok) {
            const vendasData = await vendasRes.json();
            const sum = vendasData.data?.[0]?.sum?.valor_total;
            if (sum) setVendasTotal(Number(sum));
          }
        } catch { /* skip */ }
      } catch {
        setFetchError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const statCards = [
    { label: "Collections", value: stats.collections, icon: Database, href: "/collections", color: "text-directus-purple bg-directus-purple-light" },
    { label: "Usuários", value: stats.users, icon: Users, href: "/users", color: "text-blue-600 bg-blue-50" },
    { label: "Arquivos", value: stats.files, icon: FileImage, href: "/files", color: "text-green-600 bg-green-50" },
    { label: "Atividades", value: stats.activity, icon: Activity, href: "/activity", color: "text-orange-600 bg-orange-50" },
  ];

  const collectionIcons: Record<string, typeof Database> = {
    clientes: Users,
    pets: PawPrint,
    servicos: Clock,
    agendamentos: Calendar,
    produtos: Package,
    vendas: ShoppingCart,
    categorias: Database,
  };

  function timeAgo(timestamp: string) {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "agora";
    if (minutes < 60) return `${minutes}min`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.floor(hours / 24)}d`;
  }

  function getCount(col: string) {
    return collectionCounts.find((c) => c.collection === col)?.count ?? 0;
  }

  const totalItems = collectionCounts.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Dashboard" />
        <main className="flex-1 overflow-y-auto p-8">
          {fetchError && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              Erro ao carregar dados do dashboard. Verifique sua conexão.
            </div>
          )}
          {loading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-20 rounded-xl bg-gray-200 dark:bg-gray-700" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-700" />
                ))}
              </div>
              <div className="h-16 rounded-xl bg-gray-200 dark:bg-gray-700" />
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 rounded-lg bg-gray-200 dark:bg-gray-700" />
                  ))}
                </div>
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-14 rounded-lg bg-gray-200 dark:bg-gray-700" />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              <WelcomeBanner userName={user?.first_name} />

              {/* Stats cards */}
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((stat) => (
                  <Link
                    key={stat.label}
                    href={stat.href}
                    className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-lg ${stat.color}`}
                    >
                      <stat.icon size={22} />
                    </div>
                    <div>
                      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                        {stat.value}
                      </p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="mb-8 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
                <h3 className="mb-3 text-sm font-medium text-gray-500 dark:text-gray-400">Ações Rápidas</h3>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/collections/clientes/new"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <Plus size={14} />
                    Novo Cliente
                  </Link>
                  <Link
                    href="/collections/agendamentos/new"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <Calendar size={14} />
                    Novo Agendamento
                  </Link>
                  <Link
                    href="/collections/vendas/new"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <ShoppingCart size={14} />
                    Nova Venda
                  </Link>
                  <Link
                    href="/collections/pets/new"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <PawPrint size={14} />
                    Novo Pet
                  </Link>
                  <Link
                    href="/files"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <FileImage size={14} />
                    Upload Arquivo
                  </Link>
                  <Link
                    href="/search"
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 transition-colors hover:border-directus-purple hover:text-directus-purple dark:border-gray-600 dark:text-gray-300 dark:hover:border-directus-purple"
                  >
                    <Search size={14} />
                    Busca Global
                  </Link>
                </div>
              </div>

              {/* Business Metrics */}
              {(vendasTotal > 0 || totalItems > 0) && (
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                      <DollarSign size={20} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        R$ {vendasTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-gray-500">Total em vendas</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-purple-50 text-directus-purple">
                      <TrendingUp size={20} />
                    </div>
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                          {totalItems}
                        </p>
                        <p className="text-xs text-gray-500">Total de registros</p>
                      </div>
                      {activityCounts.length > 1 && (
                        <Sparkline data={activityCounts} width={60} height={24} />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <Calendar size={20} />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                        {todayAgendamentos.length}
                      </p>
                      <p className="text-xs text-gray-500">Agendamentos hoje</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Today's Appointments */}
              {todayAgendamentos.length > 0 && (
                <div className="mb-8">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Agenda de Hoje
                    </h3>
                    <Link
                      href="/collections/agendamentos"
                      className="text-xs text-directus-purple hover:underline"
                    >
                      Ver todos
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {todayAgendamentos.map((ag) => (
                      <div
                        key={ag.id}
                        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800"
                      >
                        <div className={`h-2 w-2 rounded-full ${
                          ag.status === "concluido" ? "bg-green-500" :
                          ag.status === "em_andamento" ? "bg-blue-500" :
                          ag.status === "cancelado" ? "bg-red-500" :
                          "bg-amber-500"
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                            {typeof ag.pet_id === "object" && ag.pet_id?.nome ? ag.pet_id.nome : `Pet #${ag.pet_id}`}
                          </p>
                          <p className="truncate text-xs text-gray-500">
                            {typeof ag.servico_id === "object" && ag.servico_id?.nome ? ag.servico_id.nome : "Serviço"}
                          </p>
                        </div>
                        <span className="text-xs font-medium text-gray-500">
                          {new Date(ag.data_hora).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Recent activity */}
                {recentActivity.length > 0 && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Atividade Recente
                      </h3>
                      <Link
                        href="/activity"
                        className="text-xs text-directus-purple hover:underline"
                      >
                        Ver tudo
                      </Link>
                    </div>
                    <div className="space-y-1">
                      {recentActivity.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between rounded-lg bg-white px-4 py-2.5 border border-gray-100 dark:border-gray-700 dark:bg-gray-800"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                item.action === "create"
                                  ? "bg-green-500"
                                  : item.action === "delete"
                                    ? "bg-red-500"
                                    : "bg-blue-500"
                              }`}
                            />
                            <span className="text-sm text-gray-700 dark:text-gray-300">
                              {item.user?.first_name || "Sistema"}{" "}
                              <span className="text-gray-400">{item.action}</span>{" "}
                              <span className="font-mono text-xs text-gray-500">
                                {item.collection}
                              </span>
                            </span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {timeAgo(item.timestamp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Collections with counts */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Collections
                    </h3>
                    <Link
                      href="/collections"
                      className="text-xs text-directus-purple hover:underline"
                    >
                      Ver todas
                    </Link>
                  </div>

                  <div className="space-y-1">
                    {collections.slice(0, 7).map((col) => {
                      const Icon = collectionIcons[col.collection] || Database;
                      const count = getCount(col.collection);
                      return (
                        <Link
                          key={col.collection}
                          href={`/collections/${col.collection}`}
                          className="group flex items-center justify-between rounded-lg border border-gray-100 bg-white px-4 py-3 transition-all hover:border-directus-purple/30 hover:shadow-sm dark:border-gray-700 dark:bg-gray-800"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-directus-purple/10 text-directus-purple">
                              <Icon size={16} />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {col.collection}
                              </p>
                              {col.meta?.note && (
                                <p className="text-[11px] text-gray-500">{col.meta.note}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                              {count}
                            </span>
                            <ArrowRight
                              size={14}
                              className="text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-directus-purple"
                            />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
