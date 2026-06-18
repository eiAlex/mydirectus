"use client";

import { Database, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { SearchInput } from "@/components/ui/search-input";
import { useToast } from "@/components/ui/toast";

interface SearchResult {
  collection: string;
  items: Record<string, unknown>[];
  primaryKeyField: string;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const { showToast } = useToast();

  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [collections, setCollections] = useState<string[]>([]);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        if (res.ok) {
          const data = await res.json();
          const userCols = data
            .filter((c: { collection: string; meta?: { hidden?: boolean } }) =>
              !c.collection.startsWith("directus_") && !c.meta?.hidden
            )
            .map((c: { collection: string }) => c.collection);
          setCollections(userCols);
        }
      } catch {
        showToast("Erro ao carregar collections", "error");
      }
    }
    fetchCollections();
  }, []);

  const performSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim() || collections.length === 0) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const searches = collections.slice(0, 10).map(async (col) => {
        const fieldsRes = await fetch(`/api/fields/${col}`);
        if (!fieldsRes.ok) return null;
        const fields = await fieldsRes.json();
        const pkField = fields.find((f: { schema?: { is_primary_key?: boolean } }) => f.schema?.is_primary_key);

        const params = new URLSearchParams({
          search: searchQuery,
          limit: "5",
        });

        const res = await fetch(`/api/items/${col}?${params.toString()}`);
        if (!res.ok) return null;
        const data = await res.json();

        if (data.data && data.data.length > 0) {
          return {
            collection: col,
            items: data.data,
            primaryKeyField: pkField?.field || "id",
          };
        }
        return null;
      });

      const searchResults = (await Promise.all(searches)).filter(Boolean) as SearchResult[];
      setResults(searchResults);
    } catch {
      showToast("Erro na busca", "error");
    } finally {
      setLoading(false);
    }
  }, [collections, showToast]);

  useEffect(() => {
    if (initialQuery && collections.length > 0) {
      performSearch(initialQuery);
    }
  }, [initialQuery, collections, performSearch]);

  function handleSearch(value: string) {
    setQuery(value);
    if (value.length >= 2) {
      performSearch(value);
    } else {
      setResults([]);
    }
  }

  const totalResults = results.reduce((sum, r) => sum + r.items.length, 0);

  return (
    <main className="flex-1 overflow-y-auto p-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="mb-2 text-xl font-semibold text-gray-900 dark:text-gray-100">
            Busca Global
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Busque em todas as collections do projeto
          </p>
        </div>

        <div className="mb-6">
          <SearchInput
            value={query}
            onChange={handleSearch}
            placeholder="Buscar em todas as collections..."
          />
        </div>

        {loading ? (
          <Loading />
        ) : results.length > 0 ? (
          <div className="space-y-6">
            <p className="text-sm text-gray-500">
              {totalResults} resultado{totalResults !== 1 ? "s" : ""} em {results.length} collection{results.length !== 1 ? "s" : ""}
            </p>

            {results.map((result) => (
              <div key={result.collection} className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
                <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3 dark:border-gray-700">
                  <Database size={16} className="text-directus-purple" />
                  <Link
                    href={`/collections/${result.collection}`}
                    className="font-medium text-gray-900 hover:text-directus-purple dark:text-gray-100"
                  >
                    {result.collection}
                  </Link>
                  <span className="text-xs text-gray-400">
                    ({result.items.length} resultado{result.items.length !== 1 ? "s" : ""})
                  </span>
                </div>
                <div className="divide-y divide-gray-50 dark:divide-gray-700">
                  {result.items.map((item, idx) => {
                    const id = item[result.primaryKeyField];
                    const displayValues = Object.entries(item)
                      .filter(([key]) => key !== result.primaryKeyField)
                      .slice(0, 3);

                    return (
                      <Link
                        key={idx}
                        href={`/collections/${result.collection}/${id}`}
                        className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700"
                      >
                        <div className="flex items-center gap-3">
                          <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-500 dark:bg-gray-700">
                            {String(id)}
                          </span>
                          <div className="flex gap-3">
                            {displayValues.map(([key, val]) => (
                              <span key={key} className="max-w-[200px] truncate text-sm text-gray-600 dark:text-gray-300">
                                {val != null ? String(val).slice(0, 50) : "—"}
                              </span>
                            ))}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : query.length >= 2 && !loading ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
            <Search size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
            <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhum resultado para &ldquo;{query}&rdquo;</p>
          </div>
        ) : null}
      </div>
    </main>
  );
}

export default function SearchPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Busca" />
        <Suspense fallback={<Loading />}>
          <SearchContent />
        </Suspense>
      </div>
    </div>
  );
}
