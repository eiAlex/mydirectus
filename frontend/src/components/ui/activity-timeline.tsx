"use client";

import { Edit3, LogIn, Plus, Trash2 } from "lucide-react";

interface ActivityItem {
  id: number;
  action: string;
  collection: string;
  item: string | null;
  timestamp: string;
}

interface ActivityTimelineProps {
  items: ActivityItem[];
}

const actionConfig: Record<string, { icon: typeof Plus; color: string; label: string }> = {
  create: { icon: Plus, color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400", label: "Criou" },
  update: { icon: Edit3, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400", label: "Editou" },
  delete: { icon: Trash2, color: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400", label: "Excluiu" },
  login: { icon: LogIn, color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400", label: "Login" },
};

export function ActivityTimeline({ items }: ActivityTimelineProps) {
  if (items.length === 0) {
    return <p className="text-sm text-gray-500">Nenhuma atividade registrada</p>;
  }

  function formatTime(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="relative space-y-0">
      <div className="absolute left-4 top-2 h-[calc(100%-16px)] w-px bg-gray-200 dark:bg-gray-700" />
      {items.map((item) => {
        const config = actionConfig[item.action] || actionConfig.update;
        const Icon = config.icon;
        return (
          <div key={item.id} className="relative flex gap-3 py-2 pl-9">
            <div className={`absolute left-2 top-3 flex h-5 w-5 items-center justify-center rounded-full ${config.color}`}>
              <Icon size={10} />
            </div>
            <div className="flex-1">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-medium">{config.label}</span>{" "}
                <span className="font-mono text-xs text-gray-500">{item.collection}</span>
                {item.item && (
                  <span className="text-xs text-gray-400"> #{item.item}</span>
                )}
              </p>
              <p className="text-[11px] text-gray-400">{formatTime(item.timestamp)}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
