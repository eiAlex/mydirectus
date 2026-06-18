"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";

interface FieldPermissionsProps {
  permissionId: number;
  collection: string;
  action: string;
  currentFields: string[] | null;
  onUpdate: (fields: string[] | null) => void;
}

interface FieldInfo {
  field: string;
  type: string;
}

export function FieldPermissions({ permissionId, collection, action, currentFields, onUpdate }: FieldPermissionsProps) {
  const [fields, setFields] = useState<FieldInfo[]>([]);
  const [selectedFields, setSelectedFields] = useState<string[]>(currentFields || []);
  const [allSelected, setAllSelected] = useState(currentFields === null || currentFields?.includes("*"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchFields() {
      try {
        const res = await fetch(`/api/fields/${collection}`);
        if (res.ok) {
          const data = await res.json();
          setFields(data.filter((f: FieldInfo) => !f.field.startsWith("$")));
        }
      } catch {
      } finally {
        setLoading(false);
      }
    }
    fetchFields();
  }, [collection]);

  function toggleAll() {
    if (allSelected) {
      setAllSelected(false);
      setSelectedFields([]);
    } else {
      setAllSelected(true);
      setSelectedFields(fields.map((f) => f.field));
    }
  }

  function toggleField(field: string) {
    if (selectedFields.includes(field)) {
      const next = selectedFields.filter((f) => f !== field);
      setSelectedFields(next);
      setAllSelected(false);
    } else {
      const next = [...selectedFields, field];
      setSelectedFields(next);
      if (next.length === fields.length) setAllSelected(true);
    }
  }

  async function handleSave() {
    const value = allSelected ? ["*"] : selectedFields;
    try {
      const res = await fetch(`/api/permissions/${permissionId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fields: value }),
      });
      if (res.ok) {
        onUpdate(allSelected ? null : selectedFields);
      }
    } catch {
    }
  }

  if (loading) {
    return <div className="animate-pulse rounded bg-gray-100 h-20 dark:bg-gray-700" />;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
          Campos com permissão de <span className="font-bold">{action}</span>
        </p>
        <button
          onClick={toggleAll}
          className="text-xs text-directus-purple hover:underline"
        >
          {allSelected ? "Desmarcar todos" : "Selecionar todos"}
        </button>
      </div>

      <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-gray-200 p-2 dark:border-gray-700">
        {fields.map((field) => {
          const checked = allSelected || selectedFields.includes(field.field);
          return (
            <label
              key={field.field}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded border ${
                  checked
                    ? "border-directus-purple bg-directus-purple text-white"
                    : "border-gray-300 dark:border-gray-600"
                }`}
                onClick={() => toggleField(field.field)}
              >
                {checked && <Check size={10} />}
              </span>
              <span className="text-gray-700 dark:text-gray-300">{field.field}</span>
              <span className="ml-auto text-[10px] text-gray-400">{field.type}</span>
            </label>
          );
        })}
      </div>

      <button
        onClick={handleSave}
        className="rounded-lg bg-directus-purple px-3 py-1.5 text-xs font-medium text-white hover:bg-directus-purple/90"
      >
        Salvar permissões de campos
      </button>
    </div>
  );
}
