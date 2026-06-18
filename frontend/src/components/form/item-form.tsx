"use client";

import { useEffect, useState } from "react";
import { FieldRenderer, FieldMeta } from "./field-renderer";
import { Button } from "@/components/ui/button";
import { evaluateConditions } from "@/lib/evaluate-conditions";

interface ItemFormProps {
  fields: FieldMeta[];
  initialValues?: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  onDelete?: () => void;
  isNew?: boolean;
  loading?: boolean;
  onDirtyChange?: (dirty: boolean) => void;
  formRef?: React.RefObject<HTMLFormElement | null>;
  collection?: string;
  itemId?: string | number;
}

function getFieldWidthClass(width: string | null | undefined): string {
  switch (width) {
    case "half":
      return "col-span-1";
    case "half-left":
      return "col-span-1";
    case "half-right":
      return "col-span-1";
    case "third":
      return "col-span-1 lg:col-span-1";
    case "full":
      return "col-span-full";
    case "fill":
      return "col-span-full";
    default:
      return "col-span-full";
  }
}

export function ItemForm({
  fields,
  initialValues = {},
  onSubmit,
  onDelete,
  isNew = false,
  loading = false,
  onDirtyChange,
  formRef,
  collection,
  itemId,
}: ItemFormProps) {
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [initialKey, setInitialKey] = useState(() => JSON.stringify(initialValues));

  useEffect(() => {
    const key = JSON.stringify(initialValues);
    if (key !== initialKey) {
      setInitialKey(key);
      setValues(initialValues);
      setDirty(false);
      setError("");
      onDirtyChange?.(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues]);

  function handleFieldChange(fieldName: string, value: unknown) {
    setValues((prev) => ({ ...prev, [fieldName]: value }));
    setDirty(true);
    onDirtyChange?.(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const requiredFields = editableFields.filter((f) => f.meta?.required);
    for (const field of requiredFields) {
      const val = values[field.field];
      if (val === null || val === undefined || val === "") {
        setError(`Campo "${field.field}" é obrigatório`);
        return;
      }
    }

    try {
      await onSubmit(values);
      setDirty(false);
      onDirtyChange?.(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar");
    }
  }

  const editableFields = fields.filter((f) => {
    if (f.meta?.hidden) return false;
    if (f.schema?.is_primary_key && f.schema?.has_auto_increment) return false;
    if (f.schema?.is_generated) return false;
    return true;
  });

  const groupedFields = editableFields.reduce(
    (acc, field) => {
      const group = field.meta?.group || "__root__";
      if (!acc[group]) acc[group] = [];
      acc[group].push(field);
      return acc;
    },
    {} as Record<string, FieldMeta[]>,
  );

  const rootFields = groupedFields["__root__"] || [];
  const groups = Object.entries(groupedFields).filter(([key]) => key !== "__root__");

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        {rootFields.map((field) => {
          const cond = evaluateConditions(field.meta?.conditions, values);
          if (cond.hidden) return null;
          return (
            <div key={field.field} className={getFieldWidthClass(field.meta?.width)}>
              <FieldRenderer
                field={field}
                value={values[field.field]}
                onChange={handleFieldChange}
                disabled={cond.readonly}
                collection={collection}
                itemId={itemId}
              />
            </div>
          );
        })}
      </div>

      {groups.map(([groupName, groupFields]) => (
        <details key={groupName} className="mt-6 rounded-lg border border-gray-200 dark:border-gray-700" open>
          <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-gray-700 hover:text-directus-purple dark:text-gray-300">
            {groupName.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
          </summary>
          <div className="grid grid-cols-2 gap-4 px-4 pb-4">
            {groupFields.map((field) => {
              const cond = evaluateConditions(field.meta?.conditions, values);
              if (cond.hidden) return null;
              return (
                <div key={field.field} className={getFieldWidthClass(field.meta?.width)}>
                  <FieldRenderer
                    field={field}
                    value={values[field.field]}
                    onChange={handleFieldChange}
                    disabled={cond.readonly}
                  />
                </div>
              );
            })}
          </div>
        </details>
      ))}

      {editableFields.length === 0 && (
        <p className="text-sm text-gray-500">
          Nenhum campo editável encontrado.
        </p>
      )}

      <div className="mt-6 flex items-center gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
        <Button type="submit" disabled={loading || (!dirty && !isNew)}>
          {loading
            ? "Salvando..."
            : isNew
              ? "Criar Item"
              : "Salvar Alterações"}
        </Button>

        {!isNew && onDelete && (
          <Button type="button" variant="danger" onClick={onDelete}>
            Excluir
          </Button>
        )}

        {dirty && !loading && (
          <span className="text-xs text-amber-600 dark:text-amber-400">
            Alterações não salvas
          </span>
        )}
      </div>
    </form>
  );
}
