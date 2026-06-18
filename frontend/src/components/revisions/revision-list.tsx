"use client";

import { Clock, Edit3, Plus, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { useToast } from "@/components/ui/toast";

interface Revision {
  id: number;
  collection: string;
  item: string;
  data: Record<string, unknown> | null;
  delta: Record<string, unknown> | null;
  activity: {
    action: string;
    timestamp: string;
    user: { first_name: string | null; last_name: string | null } | null;
  } | null;
}

const actionIcons: Record<string, typeof Edit3> = {
  create: Plus,
  update: Edit3,
  delete: Trash2,
};

export function RevisionList({
  collection,
  item,
}: {
  collection: string;
  item: string;
}) {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [reverting, setReverting] = useState(false);
  const { showToast } = useToast();

  async function handleRevert(revision: Revision) {
    if (!revision.data) {
      showToast("Sem dados para reverter", "error");
      return;
    }
    setReverting(true);
    try {
      const res = await fetch(`/api/items/${collection}/${item}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(revision.data),
      });
      if (res.ok) {
        showToast("Item revertido! Recarregue para ver as alterações.", "success");
      } else {
        showToast("Erro ao reverter", "error");
      }
    } catch {
      showToast("Erro ao reverter", "error");
    } finally {
      setReverting(false);
    }
  }

  useEffect(() => {
    async function fetchRevisions() {
      try {
        const res = await fetch(
          `/api/revisions?collection=${collection}&item=${item}&limit=20`,
        );
        if (res.ok) setRevisions(await res.json());
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchRevisions();
  }, [collection, item]);

  function formatTime(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  if (loading) {
    return (
      <div className="py-4 text-center text-sm text-gray-400">
        Carregando revisões...
      </div>
    );
  }

  if (revisions.length === 0) {
    return (
      <div className="py-4 text-center text-sm text-gray-400">
        Nenhuma revisão encontrada
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {revisions.map((rev) => {
        const Icon = actionIcons[rev.activity?.action || ""] || Clock;
        const isExpanded = expanded === rev.id;

        return (
          <div key={rev.id} className="rounded-lg border border-gray-100 bg-white">
            <button
              onClick={() => setExpanded(isExpanded ? null : rev.id)}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded ${
                  rev.activity?.action === "create"
                    ? "bg-green-50 text-green-600"
                    : rev.activity?.action === "delete"
                      ? "bg-red-50 text-red-600"
                      : "bg-blue-50 text-blue-600"
                }`}
              >
                <Icon size={12} />
              </div>
              <div className="flex-1">
                <span className="text-xs font-medium text-gray-700">
                  {rev.activity?.user?.first_name || "Sistema"}
                </span>
                <span className="ml-1 text-xs text-gray-400">
                  {rev.activity?.action}
                </span>
              </div>
              <span className="text-xs text-gray-400">
                {rev.activity?.timestamp ? formatTime(rev.activity.timestamp) : ""}
              </span>
            </button>

            {isExpanded && rev.delta && (
              <div className="border-t border-gray-100 px-3 py-2">
                <pre className="max-h-40 overflow-auto rounded bg-gray-50 p-2 text-xs text-gray-600 dark:bg-gray-900 dark:text-gray-400">
                  {JSON.stringify(rev.delta, null, 2)}
                </pre>
                {rev.data && rev.activity?.action !== "delete" && (
                  <button
                    onClick={() => handleRevert(rev)}
                    disabled={reverting}
                    className="mt-2 inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-directus-purple hover:bg-directus-purple/5 disabled:opacity-50"
                  >
                    <RotateCcw size={11} />
                    {reverting ? "Revertendo..." : "Reverter para este estado"}
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
