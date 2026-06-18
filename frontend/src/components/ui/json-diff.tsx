"use client";

import { Minus, Plus } from "lucide-react";

interface JsonDiffProps {
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export function JsonDiff({ before, after }: JsonDiffProps) {
  const allKeys = new Set([
    ...Object.keys(before || {}),
    ...Object.keys(after || {}),
  ]);

  const changes: { key: string; type: "added" | "removed" | "changed" | "unchanged"; oldVal?: unknown; newVal?: unknown }[] = [];

  for (const key of allKeys) {
    const oldVal = before?.[key];
    const newVal = after?.[key];

    if (oldVal === undefined && newVal !== undefined) {
      changes.push({ key, type: "added", newVal });
    } else if (oldVal !== undefined && newVal === undefined) {
      changes.push({ key, type: "removed", oldVal });
    } else if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
      changes.push({ key, type: "changed", oldVal, newVal });
    } else {
      changes.push({ key, type: "unchanged", oldVal });
    }
  }

  const sortedChanges = changes.sort((a, b) => {
    const order = { changed: 0, added: 1, removed: 2, unchanged: 3 };
    return order[a.type] - order[b.type];
  });

  function formatVal(val: unknown): string {
    if (val === null) return "null";
    if (val === undefined) return "undefined";
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  }

  return (
    <div className="space-y-0.5 rounded-lg border border-gray-200 bg-gray-50 p-3 font-mono text-xs dark:border-gray-700 dark:bg-gray-900">
      {sortedChanges.map(({ key, type, oldVal, newVal }) => {
        if (type === "unchanged") return null;

        return (
          <div key={key}>
            {type === "removed" && (
              <div className="flex items-start gap-2 rounded bg-red-50 px-2 py-1 dark:bg-red-900/20">
                <Minus size={10} className="mt-0.5 shrink-0 text-red-500" />
                <span className="text-red-700 dark:text-red-400">
                  <span className="font-semibold">{key}</span>: {formatVal(oldVal)}
                </span>
              </div>
            )}
            {type === "added" && (
              <div className="flex items-start gap-2 rounded bg-green-50 px-2 py-1 dark:bg-green-900/20">
                <Plus size={10} className="mt-0.5 shrink-0 text-green-500" />
                <span className="text-green-700 dark:text-green-400">
                  <span className="font-semibold">{key}</span>: {formatVal(newVal)}
                </span>
              </div>
            )}
            {type === "changed" && (
              <div className="space-y-0.5">
                <div className="flex items-start gap-2 rounded bg-red-50 px-2 py-1 dark:bg-red-900/20">
                  <Minus size={10} className="mt-0.5 shrink-0 text-red-500" />
                  <span className="text-red-700 dark:text-red-400">
                    <span className="font-semibold">{key}</span>: {formatVal(oldVal)}
                  </span>
                </div>
                <div className="flex items-start gap-2 rounded bg-green-50 px-2 py-1 dark:bg-green-900/20">
                  <Plus size={10} className="mt-0.5 shrink-0 text-green-500" />
                  <span className="text-green-700 dark:text-green-400">
                    <span className="font-semibold">{key}</span>: {formatVal(newVal)}
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
      {sortedChanges.every((c) => c.type === "unchanged") && (
        <p className="text-gray-500">Nenhuma alteração</p>
      )}
    </div>
  );
}
