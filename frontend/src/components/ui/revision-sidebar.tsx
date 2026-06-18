"use client";

import { Clock, History, RotateCcw, X } from "lucide-react";
import { useEffect, useState } from "react";

interface Revision {
  id: string;
  activity: { action: string; timestamp: string; user: string | { first_name: string; last_name: string } } | null;
  delta: Record<string, unknown> | null;
}

interface RevisionSidebarProps {
  open: boolean;
  onClose: () => void;
  collection: string;
  itemId: string;
  onRevert?: (revisionId: string) => void;
}

export function RevisionSidebar({ open, onClose, collection, itemId, onRevert }: RevisionSidebarProps) {
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open) return;
    async function fetchRevisions() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/revisions?filter=${encodeURIComponent(JSON.stringify({ collection: { _eq: collection }, item: { _eq: itemId } }))}&sort=-id&limit=20`,
        );
        if (res.ok) {
          const data = await res.json();
          setRevisions(data.data || data || []);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchRevisions();
  }, [open, collection, itemId]);

  if (!open) return null;

  function formatDate(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getActionLabel(action: string) {
    switch (action) {
      case "create": return "Criado";
      case "update": return "Atualizado";
      case "delete": return "Excluído";
      default: return action;
    }
  }

  function getUserName(user: string | { first_name: string; last_name: string }) {
    if (typeof user === "string") return user.slice(0, 8) + "…";
    return `${user.first_name} ${user.last_name}`.trim();
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      <div
        className="fixed inset-0 bg-black/30"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative ml-auto flex h-full w-80 flex-col border-l border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <History size={16} className="text-directus-purple" />
            <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">Revisões</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-directus-purple border-t-transparent" />
            </div>
          ) : revisions.length > 0 ? (
            <div className="relative space-y-0">
              <div className="absolute left-3 top-2 h-[calc(100%-16px)] w-px bg-gray-200 dark:bg-gray-700" />
              {revisions.map((rev) => (
                <div key={rev.id} className="relative flex gap-3 pb-4 pl-7">
                  <div className="absolute left-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-directus-purple bg-white dark:bg-gray-800" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        {rev.activity ? getActionLabel(rev.activity.action) : "Revisão"}
                      </span>
                      {onRevert && rev.activity?.action === "update" && (
                        <button
                          onClick={() => onRevert(rev.id)}
                          className="rounded p-0.5 text-gray-400 hover:text-directus-purple"
                          title="Reverter para esta revisão"
                        >
                          <RotateCcw size={12} />
                        </button>
                      )}
                    </div>
                    {rev.activity && (
                      <div className="mt-0.5 flex items-center gap-1 text-[11px] text-gray-500">
                        <Clock size={10} />
                        {formatDate(rev.activity.timestamp)}
                        {rev.activity.user && (
                          <span className="ml-1">
                            por {getUserName(rev.activity.user)}
                          </span>
                        )}
                      </div>
                    )}
                    {rev.delta && Object.keys(rev.delta).length > 0 && (
                      <div className="mt-1 rounded bg-gray-50 px-2 py-1 dark:bg-gray-900">
                        {Object.keys(rev.delta).slice(0, 3).map((key) => (
                          <p key={key} className="truncate text-[11px] text-gray-500">
                            <span className="font-medium">{key}</span> alterado
                          </p>
                        ))}
                        {Object.keys(rev.delta).length > 3 && (
                          <p className="text-[11px] text-gray-400">
                            +{Object.keys(rev.delta).length - 3} campo(s)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <History size={24} className="text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-sm text-gray-500">Nenhuma revisão encontrada</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
