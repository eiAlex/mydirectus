"use client";

import { Check, Minus, X } from "lucide-react";
import { useState } from "react";

export interface Permission {
  id?: number;
  role: string;
  collection: string;
  action: string;
  fields: string[] | null;
}

interface PermissionGridProps {
  roleId: string;
  permissions: Permission[];
  collections: string[];
  onChange: (permissions: Permission[]) => void;
}

const ACTIONS = ["create", "read", "update", "delete"] as const;

type CellState = "full" | "partial" | "none";

export function PermissionGrid({ roleId, permissions, collections, onChange }: PermissionGridProps) {
  const [saving, setSaving] = useState<string | null>(null);

  function getCellState(collection: string, action: string): CellState {
    const perm = permissions.find((p) => p.collection === collection && p.action === action);
    if (!perm) return "none";
    if (perm.fields === null || perm.fields?.includes("*")) return "full";
    return "partial";
  }

  async function togglePermission(collection: string, action: string) {
    const key = `${collection}:${action}`;
    setSaving(key);

    const existing = permissions.find((p) => p.collection === collection && p.action === action);

    try {
      if (existing) {
        const res = await fetch(`/api/permissions/${existing.id}`, { method: "DELETE" });
        if (res.ok) {
          onChange(permissions.filter((p) => p !== existing));
        }
      } else {
        const res = await fetch("/api/permissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            role: roleId,
            collection,
            action,
            fields: ["*"],
          }),
        });
        if (res.ok) {
          const newPerm = await res.json();
          onChange([...permissions, newPerm]);
        }
      }
    } catch {
    } finally {
      setSaving(null);
    }
  }

  function CellIcon({ state }: { state: CellState }) {
    if (state === "full") return <Check size={14} className="text-green-600" />;
    if (state === "partial") return <Minus size={14} className="text-amber-500" />;
    return <X size={14} className="text-gray-300" />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-900">
          <tr>
            <th className="px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              Collection
            </th>
            {ACTIONS.map((action) => (
              <th key={action} className="px-3 py-2.5 text-center text-xs font-semibold uppercase tracking-wide text-gray-500">
                {action === "create" ? "C" : action === "read" ? "R" : action === "update" ? "U" : "D"}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {collections.map((col) => (
            <tr key={col} className="hover:bg-gray-50 dark:hover:bg-gray-800">
              <td className="px-4 py-2 font-mono text-xs text-gray-700 dark:text-gray-300">{col}</td>
              {ACTIONS.map((action) => {
                const state = getCellState(col, action);
                const key = `${col}:${action}`;
                return (
                  <td key={action} className="px-3 py-2 text-center">
                    <button
                      onClick={() => togglePermission(col, action)}
                      disabled={saving === key}
                      className={`inline-flex h-7 w-7 items-center justify-center rounded transition-colors ${
                        saving === key
                          ? "animate-pulse bg-gray-100"
                          : state === "full"
                            ? "bg-green-50 hover:bg-green-100 dark:bg-green-900/20 dark:hover:bg-green-900/40"
                            : state === "partial"
                              ? "bg-amber-50 hover:bg-amber-100 dark:bg-amber-900/20 dark:hover:bg-amber-900/40"
                              : "bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700"
                      }`}
                    >
                      <CellIcon state={state} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
