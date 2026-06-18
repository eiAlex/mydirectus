"use client";

import { Search, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface RelationModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (item: Record<string, unknown>) => void;
  collection: string;
  displayField?: string;
  primaryKeyField?: string;
  title?: string;
}

export function RelationModal({
  open,
  onClose,
  onSelect,
  collection,
  displayField,
  primaryKeyField = "id",
  title,
}: RelationModalProps) {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        limit: "20",
        page: String(page),
      });
      if (search) params.set("search", search);

      const res = await fetch(`/api/items/${collection}?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const newItems = data.data || [];
        if (page === 1) {
          setItems(newItems);
        } else {
          setItems((prev) => [...prev, ...newItems]);
        }
        setHasMore(newItems.length === 20);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [collection, search, page]);

  useEffect(() => {
    if (open) {
      fetchItems();
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setItems([]);
      setSearch("");
      setPage(1);
    }
  }, [open, fetchItems]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} />
      <div className="fixed inset-y-4 right-4 z-50 flex w-full max-w-md flex-col rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {title || `Selecionar de ${collection}`}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-gray-200 px-5 py-3 dark:border-gray-700">
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              ref={inputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar..."
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-4 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 && !loading ? (
            <div className="p-8 text-center text-sm text-gray-400">
              Nenhum item encontrado
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {items.map((item, idx) => {
                const id = String(item[primaryKeyField]);
                const label = displayField
                  ? String(item[displayField] || id)
                  : id;

                return (
                  <button
                    key={`${id}-${idx}`}
                    onClick={() => {
                      onSelect(item);
                      onClose();
                    }}
                    className="flex w-full items-center gap-3 px-5 py-3 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-xs font-medium text-gray-500 dark:bg-gray-600 dark:text-gray-300">
                      {label[0]?.toUpperCase() || "#"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                        {label}
                      </p>
                      <p className="text-xs text-gray-400">{id}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {hasMore && (
            <div className="border-t border-gray-100 p-3 dark:border-gray-700">
              <button
                onClick={() => setPage((p) => p + 1)}
                disabled={loading}
                className="w-full rounded-lg bg-gray-50 py-2 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
              >
                {loading ? "Carregando..." : "Carregar mais"}
              </button>
            </div>
          )}

          {loading && items.length === 0 && (
            <div className="flex items-center justify-center py-8">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-directus-purple border-t-transparent" />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
