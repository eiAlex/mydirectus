"use client";

interface DiffChange {
  field: string;
  before: unknown;
  after: unknown;
}

interface DiffViewerProps {
  changes: DiffChange[];
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

export function DiffViewer({ changes }: DiffViewerProps) {
  if (changes.length === 0) {
    return <p className="text-sm text-gray-400">Nenhuma alteração</p>;
  }

  return (
    <div className="space-y-2">
      {changes.map((change) => (
        <div
          key={change.field}
          className="rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div className="border-b border-gray-200 bg-gray-50 px-3 py-1.5 dark:border-gray-700 dark:bg-gray-800">
            <span className="font-mono text-xs font-medium text-gray-600 dark:text-gray-400">
              {change.field}
            </span>
          </div>
          <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-gray-700">
            <div className="px-3 py-2">
              <p className="mb-0.5 text-[10px] uppercase tracking-wide text-red-500">Antes</p>
              <pre className="whitespace-pre-wrap break-all font-mono text-xs text-gray-600 dark:text-gray-400">
                {formatValue(change.before)}
              </pre>
            </div>
            <div className="px-3 py-2">
              <p className="mb-0.5 text-[10px] uppercase tracking-wide text-green-500">Depois</p>
              <pre className="whitespace-pre-wrap break-all font-mono text-xs text-gray-700 dark:text-gray-300">
                {formatValue(change.after)}
              </pre>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
