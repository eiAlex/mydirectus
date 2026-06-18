"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";

export interface Filter {
  field: string;
  operator: string;
  value: string;
}

interface FilterBarProps {
  filters: Filter[];
  onChange: (filters: Filter[]) => void;
  fields: { field: string; type: string }[];
}

const OPERATORS = [
  { value: "_eq", label: "igual a" },
  { value: "_neq", label: "diferente de" },
  { value: "_contains", label: "contém" },
  { value: "_starts_with", label: "começa com" },
  { value: "_gt", label: "maior que" },
  { value: "_lt", label: "menor que" },
  { value: "_gte", label: "maior ou igual" },
  { value: "_lte", label: "menor ou igual" },
  { value: "_null", label: "é nulo" },
  { value: "_nnull", label: "não é nulo" },
];

export function FilterBar({ filters, onChange, fields }: FilterBarProps) {
  const [showAdd, setShowAdd] = useState(false);

  function addFilter() {
    if (fields.length === 0) return;
    onChange([...filters, { field: fields[0].field, operator: "_eq", value: "" }]);
    setShowAdd(false);
  }

  function updateFilter(index: number, updates: Partial<Filter>) {
    const updated = filters.map((f, i) =>
      i === index ? { ...f, ...updates } : f
    );
    onChange(updated);
  }

  function removeFilter(index: number) {
    onChange(filters.filter((_, i) => i !== index));
  }

  return (
    <div className="space-y-2">
      {filters.map((filter, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <select
            value={filter.field}
            onChange={(e) => updateFilter(idx, { field: e.target.value })}
            className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          >
            {fields.map((f) => (
              <option key={f.field} value={f.field}>
                {f.field}
              </option>
            ))}
          </select>

          <select
            value={filter.operator}
            onChange={(e) => updateFilter(idx, { operator: e.target.value })}
            className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          >
            {OPERATORS.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>

          {!["_null", "_nnull"].includes(filter.operator) && (
            <input
              type="text"
              value={filter.value}
              onChange={(e) => updateFilter(idx, { value: e.target.value })}
              placeholder="Valor"
              className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          )}

          <button
            onClick={() => removeFilter(idx)}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500 dark:hover:bg-gray-700"
          >
            <X size={16} />
          </button>
        </div>
      ))}

      {showAdd ? (
        <div className="flex gap-2">
          <button
            onClick={addFilter}
            className="rounded-lg bg-directus-purple px-3 py-1.5 text-sm text-white hover:bg-directus-purple-dark"
          >
            Adicionar
          </button>
          <button
            onClick={() => setShowAdd(false)}
            className="rounded-lg px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
          >
            Cancelar
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-gray-500 hover:bg-gray-100 hover:text-directus-purple dark:text-gray-400 dark:hover:bg-gray-700"
        >
          <Plus size={14} />
          Filtro
        </button>
      )}
    </div>
  );
}
