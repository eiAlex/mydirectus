"use client";

import { Database, GitFork, Plus, Table } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { RelationDiagram } from "@/components/data-model/relation-diagram";
import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";

interface Collection {
  collection: string;
  meta: {
    icon: string | null;
    note: string | null;
    hidden: boolean;
    singleton: boolean;
    system: boolean;
  } | null;
  schema: { name: string } | null;
}

export default function DataModelPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDiagram, setShowDiagram] = useState(false);

  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const res = await fetch("/api/collections");
        if (res.ok) {
          setCollections(await res.json());
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    fetchCollections();
  }, []);

  const userCollections = collections.filter(
    (c) => !c.collection.startsWith("directus_")
  );
  const systemCollections = collections.filter(
    (c) => c.collection.startsWith("directus_")
  );

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Data Model" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">Collections</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Gerencie a estrutura do seu banco de dados
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setShowDiagram(!showDiagram)}>
                <GitFork size={16} className="mr-1" />
                {showDiagram ? "Lista" : "Relações"}
              </Button>
              <Link href="/settings/data-model/new">
                <Button>
                  <Plus size={16} className="mr-1" />
                  Nova Collection
                </Button>
              </Link>
            </div>
          </div>

          {error && !loading && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              Erro ao carregar collections. Verifique suas permissões.
            </div>
          )}

          {loading ? (
            <Loading />
          ) : showDiagram ? (
            <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
              <RelationDiagram collections={userCollections.map((c) => c.collection)} />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-2">
                {userCollections.map((col) => (
                  <Link
                    key={col.collection}
                    href={`/settings/data-model/${col.collection}`}
                    className="group flex items-center justify-between rounded-lg border border-gray-200 bg-white px-5 py-4 transition-all hover:border-directus-purple hover:shadow-sm dark:border-gray-700 dark:bg-gray-800"
                  >
                    <div className="flex items-center gap-3">
                      <Table size={18} className="text-directus-purple" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">{col.collection}</p>
                        {col.meta?.note && (
                          <p className="text-sm text-gray-500 dark:text-gray-400">{col.meta.note}</p>
                        )}
                      </div>
                    </div>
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
                    </div>
                  </Link>
                ))}

                {userCollections.length === 0 && (
                  <div className="rounded-xl border-2 border-dashed border-gray-200 p-8 text-center dark:border-gray-700">
                    <Database size={32} className="mx-auto text-gray-300 dark:text-gray-600" />
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Nenhuma collection criada</p>
                  </div>
                )}
              </div>

              {systemCollections.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-400">
                    System Collections
                  </h3>
                  <div className="space-y-1">
                    {systemCollections.map((col) => (
                      <Link
                        key={col.collection}
                        href={`/settings/data-model/${col.collection}`}
                        className="flex items-center gap-3 rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-700/50"
                      >
                        <Table size={14} className="text-gray-400" />
                        {col.collection}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
