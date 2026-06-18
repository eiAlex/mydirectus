"use client";

import { useEffect, useState } from "react";

interface RevisionDiffProps {
  revisionId: number;
}

interface RevisionData {
  id: number;
  activity: {
    action: string;
    timestamp: string;
    user: { first_name: string | null; last_name: string | null } | null;
  } | null;
  delta: Record<string, unknown> | null;
  data: Record<string, unknown> | null;
}

export function RevisionDiff({ revisionId }: RevisionDiffProps) {
  const [revision, setRevision] = useState<RevisionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRevision() {
      try {
        const res = await fetch(`/api/revisions/${revisionId}`);
        if (res.ok) {
          setRevision(await res.json());
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchRevision();
  }, [revisionId]);

  if (loading) {
    return <div className="animate-pulse space-y-2 p-3">
      <div className="h-3 w-24 rounded bg-gray-200" />
      <div className="h-3 w-full rounded bg-gray-200" />
    </div>;
  }

  if (!revision || !revision.delta) {
    return <p className="p-3 text-xs text-gray-400">Sem dados de alteração</p>;
  }

  const entries = Object.entries(revision.delta);

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-xs text-gray-500">
        <span className="font-medium">
          {revision.activity?.user?.first_name || "Sistema"}
        </span>
        <span className="text-gray-300">·</span>
        <span>
          {revision.activity?.timestamp
            ? new Date(revision.activity.timestamp).toLocaleString("pt-BR")
            : ""}
        </span>
      </div>

      <div className="space-y-1">
        {entries.map(([field, newValue]) => (
          <div
            key={field}
            className="rounded border border-gray-100 bg-gray-50 px-3 py-2 dark:border-gray-700 dark:bg-gray-800"
          >
            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
              {field}
            </span>
            <div className="mt-1 flex items-start gap-2">
              <span className="inline-block rounded bg-green-100 px-1.5 py-0.5 font-mono text-xs text-green-700 dark:bg-green-900/30 dark:text-green-400">
                {formatValue(newValue)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatValue(value: unknown): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";
  if (typeof value === "object") return JSON.stringify(value).slice(0, 100);
  return String(value).slice(0, 100);
}
