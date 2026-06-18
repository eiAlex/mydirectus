"use client";

import { useState } from "react";

import { Button } from "./button";

interface BulkEditModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (field: string, value: string) => void;
  fields: { field: string; type: string }[];
  count: number;
}

export function BulkEditModal({
  open,
  onClose,
  onApply,
  fields,
  count,
}: BulkEditModalProps) {
  const [selectedField, setSelectedField] = useState("");
  const [fieldValue, setFieldValue] = useState("");

  if (!open) return null;

  function handleApply() {
    if (!selectedField) return;
    onApply(selectedField, fieldValue);
    setSelectedField("");
    setFieldValue("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
        aria-hidden
      />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <h3 className="mb-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
          Edição em Massa
        </h3>
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Atualizar {count} item{count > 1 ? "s" : ""} selecionado{count > 1 ? "s" : ""}
        </p>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Campo
            </label>
            <select
              value={selectedField}
              onChange={(e) => setSelectedField(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            >
              <option value="">Selecionar campo...</option>
              {fields.map((f) => (
                <option key={f.field} value={f.field}>
                  {f.field}
                </option>
              ))}
            </select>
          </div>

          {selectedField && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Novo valor
              </label>
              <input
                type="text"
                value={fieldValue}
                onChange={(e) => setFieldValue(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                placeholder="Valor para aplicar a todos..."
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={handleApply} disabled={!selectedField}>
            Aplicar a {count} item{count > 1 ? "s" : ""}
          </Button>
        </div>
      </div>
    </div>
  );
}
