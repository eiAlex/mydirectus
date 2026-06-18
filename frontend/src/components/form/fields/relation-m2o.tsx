"use client";

import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface RelationM2OProps {
  label: string;
  value: string | number | null;
  onChange: (value: string | number | null) => void;
  relatedCollection: string;
  required?: boolean;
  disabled?: boolean;
}

interface RelatedItem {
  id: string | number;
  [key: string]: unknown;
}

export function RelationM2O({
  label,
  value,
  onChange,
  relatedCollection,
  required,
  disabled,
}: RelationM2OProps) {
  const [options, setOptions] = useState<RelatedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchRelated() {
      try {
        const res = await fetch(
          `/api/items/${relatedCollection}?limit=200`
        );
        if (res.ok) {
          const data = await res.json();
          setOptions(data.data || []);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    if (relatedCollection) {
      fetchRelated();
    }
  }, [relatedCollection]);

  function getDisplayValue(item: RelatedItem): string {
    const displayFields = ["title", "name", "nome", "label", "email", "slug", "first_name"];
    for (const field of displayFields) {
      if (item[field]) return String(item[field]);
    }
    return String(item.id);
  }

  const filteredOptions = useMemo(() => {
    if (!search) return options;
    const q = search.toLowerCase();
    return options.filter((item) =>
      getDisplayValue(item).toLowerCase().includes(q) ||
      String(item.id).includes(q)
    );
  }, [options, search]);

  const showSearch = options.length > 10;

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {showSearch && (
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar opções..."
          className="mb-1 block w-full rounded-lg border border-gray-200 px-3 py-1.5 text-xs focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-500"
        />
      )}
      <select
        value={value ?? ""}
        onChange={(e) => {
          const val = e.target.value;
          onChange(val === "" ? null : val);
        }}
        required={required}
        disabled={disabled || loading}
        className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple disabled:bg-gray-50 disabled:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:disabled:bg-gray-800 dark:disabled:text-gray-500"
      >
        <option value="">
          {loading ? "Carregando..." : error ? "Erro ao carregar" : "Selecione..."}
        </option>
        {filteredOptions.map((item) => (
          <option key={String(item.id)} value={String(item.id)}>
            {getDisplayValue(item)}
          </option>
        ))}
      </select>
      <div className="mt-1 flex items-center justify-between">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {relatedCollection} {!loading && !error && `(${options.length})`}
        </p>
        {value && (
          <Link
            href={`/collections/${relatedCollection}/${value}`}
            className="inline-flex items-center gap-1 text-xs text-directus-purple hover:underline"
          >
            Abrir <ExternalLink size={10} />
          </Link>
        )}
      </div>
    </div>
  );
}
