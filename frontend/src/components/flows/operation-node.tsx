"use client";

import {
  Activity,
  Code,
  Filter,
  GitBranch,
  Mail,
  MessageSquare,
  Send,
  Webhook,
} from "lucide-react";

interface Operation {
  id: string;
  name: string | null;
  type: string;
  key: string;
  position_x: number;
  position_y: number;
  options: Record<string, unknown> | null;
}

const operationIcons: Record<string, typeof Activity> = {
  log: MessageSquare,
  mail: Mail,
  notification: Send,
  "exec-child": Code,
  request: Webhook,
  condition: GitBranch,
  filter: Filter,
};

export function OperationNode({
  operation,
  isFirst,
}: {
  operation: Operation;
  isFirst?: boolean;
}) {
  const Icon = operationIcons[operation.type] || Activity;

  return (
    <div
      className={`relative rounded-lg border bg-white p-3 shadow-sm transition-all hover:shadow-md dark:bg-gray-800 ${
        isFirst
          ? "border-directus-purple ring-2 ring-directus-purple/20"
          : "border-gray-200 dark:border-gray-700"
      }`}
      style={{ minWidth: 180 }}
    >
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded bg-gray-100 dark:bg-gray-700">
          <Icon size={14} className="text-gray-600 dark:text-gray-300" />
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
            {operation.name || operation.key}
          </p>
          <p className="text-xs text-gray-400">{operation.type}</p>
        </div>
      </div>
    </div>
  );
}
