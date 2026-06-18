"use client";

import { ExternalLink, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface RelationO2MProps {
  collection: string;
  field: string;
  parentId: string | number;
  relatedCollection: string;
  displayField?: string;
  label?: string;
  disabled?: boolean;
}

interface RelatedItem {
  id: string | number;
  [key: string]: unknown;
}

export function RelationO2M({
  parentId,
  relatedCollection,
  field,
  displayField = "name",
  label,
  disabled = false,
}: RelationO2MProps) {
  const [items, setItems] = useState<RelatedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelated() {
      try {
        const res = await fetch(
          `/api/items/${relatedCollection}?filter[${field}][_eq]=${parentId}&fields=id,${displayField}&limit=50`,
        );
        if (res.ok) {
          const data = await res.json();
          setItems(data.data || []);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    if (parentId) fetchRelated();
  }, [parentId, relatedCollection, field, displayField]);

  const [removeError, setRemoveError] = useState<string | null>(null);

  async function removeRelation(itemId: string | number) {
    setRemoveError(null);
    try {
      const res = await fetch(`/api/items/${relatedCollection}/${itemId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: null }),
      });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch {
      setRemoveError("Erro ao remover relação");
    }
  }

  function getDisplay(item: RelatedItem): string {
    return String(item[displayField] || item.id);
  }

  return (
    <div>
      {label && (
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
          <span className="ml-1 text-xs text-gray-400">({items.length})</span>
        </label>
      )}

      {removeError && (
        <p className="mb-1 text-xs text-red-500">{removeError}</p>
      )}

      {loading ? (
        <div className="animate-pulse space-y-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-10 rounded-lg bg-gray-100 dark:bg-gray-700" />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="space-y-1">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-700"
            >
              <span className="flex-1 text-sm text-gray-700 dark:text-gray-300">
                {getDisplay(item)}
              </span>
              <Link
                href={`/collections/${relatedCollection}/${item.id}`}
                className="rounded p-1 text-gray-400 hover:text-directus-purple"
              >
                <ExternalLink size={12} />
              </Link>
              {!disabled && (
                <button
                  type="button"
                  onClick={() => removeRelation(item.id)}
                  className="rounded p-1 text-gray-400 hover:text-red-500"
                  title="Remover relação"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-gray-200 px-3 py-4 text-center text-xs text-gray-400 dark:border-gray-700">
          Nenhum item relacionado
        </p>
      )}

      {!disabled && (
        <Link
          href={`/collections/${relatedCollection}/new?${field}=${parentId}`}
          className="mt-2 flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-500 hover:border-directus-purple hover:text-directus-purple dark:border-gray-600"
        >
          <Plus size={14} />
          Criar novo em {relatedCollection}
        </Link>
      )}
    </div>
  );
}
