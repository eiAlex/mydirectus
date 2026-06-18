"use client";

import { ArrowLeft, ArrowRight, Link2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Relation {
  collection: string;
  field: string;
  related_collection: string | null;
  meta: {
    one_collection: string | null;
    one_field: string | null;
    many_collection: string | null;
    many_field: string | null;
    junction_field: string | null;
  } | null;
  schema: {
    constraint_name: string | null;
    on_delete: string;
    on_update: string;
  } | null;
}

export default function RelationsPage() {
  const [relations, setRelations] = useState<Relation[]>([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchRelations() {
      try {
        const res = await fetch("/api/relations");
        if (res.ok) {
          const data = await res.json();
          setRelations(Array.isArray(data) ? data : data.data || []);
        }
      } catch {
        showToast("Erro ao carregar relações", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchRelations();
  }, []);

  const userRelations = relations.filter(
    (r) => !r.collection.startsWith("directus_")
  );
  const systemRelations = relations.filter(
    (r) => r.collection.startsWith("directus_")
  );

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Relations" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6">
            <Link
              href="/settings/data-model"
              className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-directus-purple"
            >
              <ArrowLeft size={14} />
              Voltar para Data Model
            </Link>
          </div>

          {loading ? (
            <Loading />
          ) : (
            <div className="space-y-8">
              <div>
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500">
                  User Relations ({userRelations.length})
                </h2>
                {userRelations.length > 0 ? (
                  <div className="space-y-2">
                    {userRelations.map((rel, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white px-5 py-3 dark:border-gray-700 dark:bg-gray-800"
                      >
                        <Link2 size={16} className="text-directus-purple" />
                        <Link
                          href={`/settings/data-model/${rel.collection}`}
                          className="font-medium text-gray-900 hover:text-directus-purple dark:text-gray-100"
                        >
                          {rel.collection}
                        </Link>
                        <span className="text-xs text-gray-400">.{rel.field}</span>
                        <ArrowRight size={14} className="text-gray-400" />
                        {rel.related_collection ? (
                          <Link
                            href={`/settings/data-model/${rel.related_collection}`}
                            className="font-medium text-gray-900 hover:text-directus-purple dark:text-gray-100"
                          >
                            {rel.related_collection}
                          </Link>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                        {rel.schema?.on_delete && (
                          <span className="ml-auto rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-700">
                            ON DELETE {rel.schema.on_delete}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">Nenhuma relação de usuário encontrada.</p>
                )}
              </div>

              {systemRelations.length > 0 && (
                <div>
                  <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
                    System Relations ({systemRelations.length})
                  </h2>
                  <div className="space-y-1">
                    {systemRelations.map((rel, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-3 rounded px-4 py-2 text-sm text-gray-500"
                      >
                        <Link2 size={12} className="text-gray-300" />
                        <span>{rel.collection}.{rel.field}</span>
                        <ArrowRight size={12} className="text-gray-300" />
                        <span>{rel.related_collection || "—"}</span>
                      </div>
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
