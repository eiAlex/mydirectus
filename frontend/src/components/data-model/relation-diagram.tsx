"use client";

import { useEffect, useState } from "react";

interface Relation {
  collection: string;
  field: string;
  related_collection: string;
  meta: {
    one_collection: string;
    many_collection: string;
    one_field: string | null;
    many_field: string;
    junction_field: string | null;
  } | null;
}

interface RelationDiagramProps {
  collections: string[];
}

export function RelationDiagram({ collections }: RelationDiagramProps) {
  const [relations, setRelations] = useState<Relation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelations() {
      try {
        const res = await fetch("/api/relations");
        if (res.ok) setRelations(await res.json());
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchRelations();
  }, []);

  const userRelations = relations.filter(
    (r) =>
      collections.includes(r.collection) ||
      collections.includes(r.related_collection),
  );

  if (loading) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-gray-400">
        Carregando relações...
      </div>
    );
  }

  if (userRelations.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-gray-400">
        Nenhuma relação encontrada
      </div>
    );
  }

  const uniqueCollections = [
    ...new Set([
      ...userRelations.map((r) => r.collection),
      ...userRelations.map((r) => r.related_collection),
    ]),
  ].filter((c) => !c.startsWith("directus_"));

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[600px] space-y-4 p-4">
        <div className="flex flex-wrap gap-3">
          {uniqueCollections.map((col) => {
            const outgoing = userRelations.filter((r) => r.collection === col);
            const incoming = userRelations.filter(
              (r) => r.related_collection === col && r.collection !== col,
            );

            return (
              <div
                key={col}
                className="min-w-[180px] rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="border-b border-gray-100 bg-directus-purple/5 px-3 py-2 dark:border-gray-700">
                  <p className="text-xs font-semibold text-directus-purple">
                    {col}
                  </p>
                </div>
                <div className="space-y-1 p-2">
                  {outgoing.map((r, i) => (
                    <div
                      key={`out-${i}`}
                      className="flex items-center gap-1.5 text-[10px]"
                    >
                      <span className="rounded bg-blue-100 px-1 py-0.5 font-mono text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                        {r.field}
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="font-medium text-gray-600 dark:text-gray-300">
                        {r.related_collection}
                      </span>
                    </div>
                  ))}
                  {incoming.map((r, i) => (
                    <div
                      key={`in-${i}`}
                      className="flex items-center gap-1.5 text-[10px]"
                    >
                      <span className="rounded bg-green-100 px-1 py-0.5 font-mono text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        {r.field}
                      </span>
                      <span className="text-gray-400">←</span>
                      <span className="font-medium text-gray-600 dark:text-gray-300">
                        {r.collection}
                      </span>
                    </div>
                  ))}
                  {outgoing.length === 0 && incoming.length === 0 && (
                    <p className="text-[10px] text-gray-400">
                      Sem relações
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-gray-200 pt-3 dark:border-gray-700">
          <p className="text-xs text-gray-500">
            {userRelations.length} relação(ões) entre {uniqueCollections.length} collection(s)
          </p>
        </div>
      </div>
    </div>
  );
}
