"use client";

import { ArrowRight, BarChart3, Clock, Database, Layers, Package, Table } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";
import { useRecentCollections } from "@/hooks/use-recent-collections";

interface Collection {
  collection: string;
  meta: {
    collection: string;
    icon: string | null;
    note: string | null;
    hidden: boolean;
    singleton: boolean;
  } | null;
  schema: {
    name: string;
  } | null;
}

interface CollectionItemCount {
  collection: string;
  count: number;
  loading: boolean;
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [itemCounts, setItemCounts] = useState<Record<string, CollectionItemCount>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { recent } = useRecentCollections();
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        if (res.ok) {
          const data = await res.json();
          const userCollections = data.filter(
            (c: Collection) => !c.collection.startsWith("directus_")
          );
          setCollections(userCollections);

          // Initialize counts as loading
          const initialCounts: Record<string, CollectionItemCount> = {};
          userCollections.forEach((c: Collection) => {
            initialCounts[c.collection] = {
              collection: c.collection,
              count: 0,
              loading: true,
            };
          });
          setItemCounts(initialCounts);

          // Fetch item counts for each collection
          userCollections.forEach(async (col: Collection) => {
            try {
              const countRes = await fetch(
                `/api/items/${col.collection}?limit=0&meta=total_count`
              );
              if (countRes.ok) {
                const countData = await countRes.json();
                const totalCount = countData?.meta?.total_count ?? 0;
                setItemCounts((prev) => ({
                  ...prev,
                  [col.collection]: {
                    collection: col.collection,
                    count: totalCount,
                    loading: false,
                  },
                }));
              } else {
                setItemCounts((prev) => ({
                  ...prev,
                  [col.collection]: {
                    collection: col.collection,
                    count: 0,
                    loading: false,
                  },
                }));
              }
            } catch {
              setItemCounts((prev) => ({
                ...prev,
                [col.collection]: {
                  collection: col.collection,
                  count: 0,
                  loading: false,
                },
              }));
            }
          });
        }
      } catch {
        showToast("Erro ao carregar coleções", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchCollections();
  }, []);

  const filtered = collections.filter(
    (c) =>
      c.collection.toLowerCase().includes(search.toLowerCase()) ||
      c.meta?.note?.toLowerCase().includes(search.toLowerCase())
  );

  const recentCollections = recent.filter((r) =>
    collections.some((c) => c.collection === r)
  );

  const totalItems = Object.values(itemCounts).reduce(
    (sum, ic) => sum + ic.count,
    0
  );
  const countsLoading = Object.values(itemCounts).some((ic) => ic.loading);
  const totalCollections = collections.length;
  const singletonCount = collections.filter((c) => c.meta?.singleton).length;
  const hiddenCount = collections.filter((c) => c.meta?.hidden).length;

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Collections" />
        <main className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <Loading />
          ) : (
            <>
              {/* Stats Cards */}
              <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#6644FF]/10">
                      <Layers size={20} className="text-[#6644FF]" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Total de Collections
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {totalCollections}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                      <Package size={20} className="text-emerald-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Total de Itens
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {countsLoading ? (
                          <span className="inline-block h-6 w-16 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                        ) : (
                          totalItems.toLocaleString("pt-BR")
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                      <Database size={20} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Singletons
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {singletonCount}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10">
                      <BarChart3 size={20} className="text-rose-500" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Collections Ocultas
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                        {hiddenCount}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Resumo do Sistema */}
              <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
                <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Resumo do Sistema
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Média de itens por collection
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                      {countsLoading ? (
                        <span className="inline-block h-5 w-12 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
                      ) : totalCollections > 0 ? (
                        Math.round(totalItems / totalCollections).toLocaleString("pt-BR")
                      ) : (
                        "0"
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Collection com mais itens
                    </p>
                    <p className="mt-1 text-xl font-bold text-[#6644FF]">
                      {countsLoading ? (
                        <span className="inline-block h-5 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
                      ) : (
                        (() => {
                          const sorted = Object.values(itemCounts).sort(
                            (a, b) => b.count - a.count
                          );
                          return sorted.length > 0 && sorted[0].count > 0
                            ? sorted[0].collection
                            : "—";
                        })()
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-700/50">
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Collections acessadas recentemente
                    </p>
                    <p className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                      {recentCollections.length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Search and Filter */}
              <div className="mb-4 flex items-center justify-between">
                <div className="w-full max-w-xs">
                  <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Filtrar collections..."
                  />
                </div>
                <span className="text-sm text-gray-500">
                  {filtered.length} collection{filtered.length !== 1 ? "s" : ""}
                </span>
              </div>

              {/* Recent Collections */}
              {recentCollections.length > 0 && !search && (
                <div className="mb-6">
                  <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-gray-400">
                    <Clock size={12} />
                    Acessadas recentemente
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentCollections.map((col) => (
                      <Link
                        key={col}
                        href={`/collections/${col}`}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:border-[#6644FF] hover:text-[#6644FF] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                      >
                        {col}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Collections Grid */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((col) => (
                  <Link
                    key={col.collection}
                    href={`/collections/${col.collection}`}
                    className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-[#6644FF] hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:hover:border-[#6644FF]"
                  >
                    <div>
                      <div className="mb-3 flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#6644FF]/10">
                          <Table size={16} className="text-[#6644FF]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="truncate font-medium text-gray-900 dark:text-gray-100">
                            {col.collection}
                          </p>
                        </div>
                      </div>
                      {col.meta?.note && (
                        <p className="mb-3 line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                          {col.meta.note}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-700">
                      <div className="flex items-center gap-2">
                        {col.meta?.singleton && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                            Singleton
                          </span>
                        )}
                        {col.meta?.hidden && (
                          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-700 dark:text-gray-400">
                            Oculta
                          </span>
                        )}
                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                          {itemCounts[col.collection]?.loading ? (
                            <span className="inline-block h-4 w-8 animate-pulse rounded bg-gray-200 dark:bg-gray-600" />
                          ) : (
                            `${itemCounts[col.collection]?.count.toLocaleString("pt-BR") ?? "0"} itens`
                          )}
                        </span>
                      </div>
                      <ArrowRight
                        size={16}
                        className="text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#6644FF]"
                      />
                    </div>
                  </Link>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
                  <Database
                    size={40}
                    className="mx-auto text-gray-300 dark:text-gray-600"
                  />
                  <p className="mt-3 text-gray-500">
                    {search
                      ? "Nenhuma collection corresponde à busca"
                      : "Nenhuma collection encontrada"}
                  </p>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
