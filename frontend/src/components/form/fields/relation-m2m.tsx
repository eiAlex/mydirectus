"use client";

import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

interface RelationM2MProps {
  value: unknown[];
  onChange: (value: unknown[]) => void;
  junctionCollection: string;
  relatedCollection: string;
  junctionField: string;
  relatedField?: string;
}

interface RelatedItem {
  id: string | number;
  [key: string]: unknown;
}

export function RelationM2M({
  value = [],
  onChange,
  relatedCollection,
  junctionField,
}: RelationM2MProps) {
  const [relatedItems, setRelatedItems] = useState<RelatedItem[]>([]);
  const [loadingRelated, setLoadingRelated] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [available, setAvailable] = useState<RelatedItem[]>([]);

  const currentIds = value
    .map((v) => {
      if (typeof v === "object" && v !== null) {
        return (v as Record<string, unknown>)[junctionField];
      }
      return v;
    })
    .filter(Boolean);

  useEffect(() => {
    if (!relatedCollection || currentIds.length === 0) return;

    async function fetchRelated() {
      setLoadingRelated(true);
      try {
        const ids = currentIds.map((id) =>
          typeof id === "object" ? (id as Record<string, unknown>).id || id : id,
        );
        const res = await fetch(
          `/api/items/${relatedCollection}?filter=${encodeURIComponent(JSON.stringify({ id: { _in: ids } }))}&limit=100`,
        );
        if (res.ok) {
          const data = await res.json();
          setRelatedItems(data.data || []);
        }
      } catch {
      } finally {
        setLoadingRelated(false);
      }
    }
    fetchRelated();
  }, [relatedCollection, value.length]);

  async function openPicker() {
    setShowPicker(true);
    try {
      const res = await fetch(`/api/items/${relatedCollection}?limit=50`);
      if (res.ok) {
        const data = await res.json();
        setAvailable(data.data || []);
      }
    } catch {
    }
  }

  function addItem(item: RelatedItem) {
    const alreadyAdded = currentIds.some((id) => {
      const resolvedId = typeof id === "object" ? (id as Record<string, unknown>).id : id;
      return resolvedId === item.id;
    });
    if (alreadyAdded) return;

    onChange([...value, { [junctionField]: item.id }]);
    setShowPicker(false);
  }

  function removeItem(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  function getDisplayName(item: RelatedItem): string {
    return (
      String(item.name || item.title || item.label || item.id)
    );
  }

  return (
    <div>
      <div className="space-y-1">
        {loadingRelated ? (
          <p className="text-xs text-gray-400">Carregando...</p>
        ) : relatedItems.length > 0 ? (
          relatedItems.map((item, idx) => (
            <div
              key={String(item.id)}
              className="flex items-center justify-between rounded bg-gray-50 px-3 py-1.5"
            >
              <span className="text-sm text-gray-700">
                {getDisplayName(item)}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="text-gray-400 hover:text-red-500"
              >
                <X size={14} />
              </button>
            </div>
          ))
        ) : value.length > 0 ? (
          value.map((v, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between rounded bg-gray-50 px-3 py-1.5"
            >
              <span className="text-sm text-gray-500">
                {JSON.stringify(v)}
              </span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                className="text-gray-400 hover:text-red-500"
              >
                <X size={14} />
              </button>
            </div>
          ))
        ) : (
          <p className="text-xs text-gray-400">Nenhum item relacionado</p>
        )}
      </div>

      <button
        type="button"
        onClick={openPicker}
        className="mt-2 flex items-center gap-1 rounded px-2 py-1 text-xs text-directus-purple hover:bg-directus-purple/5"
      >
        <Plus size={12} />
        Adicionar
      </button>

      {showPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setShowPicker(false)}
            aria-hidden
          />
          <div className="relative z-10 max-h-96 w-full max-w-md overflow-y-auto rounded-xl bg-white p-4 shadow-xl">
            <h4 className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
              Selecionar de {relatedCollection}
            </h4>
            {available.length > 0 ? (
              <div className="space-y-1">
                {available.map((item) => (
                  <button
                    key={String(item.id)}
                    type="button"
                    onClick={() => addItem(item)}
                    className="w-full rounded px-3 py-2 text-left text-sm text-gray-700 hover:bg-directus-purple/5 hover:text-directus-purple"
                  >
                    {getDisplayName(item)}
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-400">Nenhum item disponível</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
