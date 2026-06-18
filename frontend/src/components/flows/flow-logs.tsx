"use client";

import { AlertCircle, CheckCircle, Clock, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface FlowLog {
  id: number;
  timestamp: string;
  action: string;
  collection: string | null;
  item: string | null;
  user: { first_name: string | null; last_name: string | null } | null;
}

interface FlowLogsProps {
  flowId: string;
}

export function FlowLogs({ flowId }: FlowLogsProps) {
  const [logs, setLogs] = useState<FlowLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const filter = JSON.stringify({
        _and: [{ action: { _eq: "run" } }, { collection: { _eq: `directus_flows` } }, { item: { _eq: flowId } }],
      });
      const res = await fetch(`/api/activity?limit=20&filter=${encodeURIComponent(filter)}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data.data || []);
      }
    } catch {
    } finally {
      setLoading(false);
    }
  }, [flowId]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-4 text-sm text-gray-400">
        <RefreshCw size={14} className="animate-spin" />
        Carregando logs...
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="py-4 text-center text-sm text-gray-400">
        Nenhuma execução registrada
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Execuções Recentes
        </h4>
        <button
          onClick={fetchLogs}
          className="rounded p-1 text-gray-400 hover:text-directus-purple"
          title="Atualizar"
        >
          <RefreshCw size={14} />
        </button>
      </div>
      <div className="space-y-1">
        {logs.map((log) => (
          <div
            key={log.id}
            className="flex items-center gap-3 rounded-lg border border-gray-100 px-3 py-2 dark:border-gray-700"
          >
            <LogStatusIcon action={log.action} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  {log.action}
                </span>
                {log.user && (
                  <span className="text-xs text-gray-400">
                    por {log.user.first_name || "Sistema"}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Clock size={10} />
              {new Date(log.timestamp).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LogStatusIcon({ action }: { action: string }) {
  if (action === "run") {
    return <CheckCircle size={14} className="text-green-500" />;
  }
  if (action === "error") {
    return <AlertCircle size={14} className="text-red-500" />;
  }
  return <CheckCircle size={14} className="text-gray-400" />;
}
