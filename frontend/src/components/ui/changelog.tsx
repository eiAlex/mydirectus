"use client";

import { GitCommit } from "lucide-react";

interface ChangelogEntry {
  id: string;
  version: string;
  date: string;
  changes: string[];
  type: "feature" | "fix" | "improvement" | "breaking";
}

interface ChangelogProps {
  entries: ChangelogEntry[];
}

const typeConfig = {
  feature: { label: "Novo", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" },
  fix: { label: "Correção", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" },
  improvement: { label: "Melhoria", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" },
  breaking: { label: "Breaking", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
};

export function Changelog({ entries }: ChangelogProps) {
  return (
    <div className="space-y-6">
      {entries.map((entry) => {
        const config = typeConfig[entry.type];
        return (
          <div key={entry.id} className="relative pl-8">
            <div className="absolute left-0 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700">
              <GitCommit size={12} className="text-gray-500" />
            </div>
            {entries.indexOf(entry) < entries.length - 1 && (
              <div className="absolute bottom-0 left-2.5 top-7 w-px bg-gray-200 dark:bg-gray-700" />
            )}
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                {entry.version}
              </span>
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${config.color}`}>
                {config.label}
              </span>
              <span className="text-xs text-gray-400">
                {new Date(entry.date).toLocaleDateString("pt-BR")}
              </span>
            </div>
            <ul className="mt-1.5 space-y-0.5">
              {entry.changes.map((change, idx) => (
                <li key={idx} className="text-sm text-gray-600 dark:text-gray-400">
                  • {change}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
