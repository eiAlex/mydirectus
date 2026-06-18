"use client";

interface StatusIndicatorProps {
  status: string;
  statusMap?: Record<string, { label: string; color: string }>;
  size?: "sm" | "md";
}

const defaultStatusMap: Record<string, { label: string; color: string }> = {
  published: { label: "Publicado", color: "bg-green-500" },
  draft: { label: "Rascunho", color: "bg-amber-500" },
  archived: { label: "Arquivado", color: "bg-gray-400" },
  active: { label: "Ativo", color: "bg-green-500" },
  inactive: { label: "Inativo", color: "bg-gray-400" },
  suspended: { label: "Suspenso", color: "bg-red-500" },
  invited: { label: "Convidado", color: "bg-blue-500" },
};

export function StatusIndicator({ status, statusMap, size = "md" }: StatusIndicatorProps) {
  const map = statusMap || defaultStatusMap;
  const config = map[status] || { label: status, color: "bg-gray-400" };

  const dotSize = size === "sm" ? "h-1.5 w-1.5" : "h-2 w-2";
  const textSize = size === "sm" ? "text-[10px]" : "text-xs";

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`${dotSize} rounded-full ${config.color}`} />
      <span className={`${textSize} font-medium text-gray-600 dark:text-gray-400`}>
        {config.label}
      </span>
    </span>
  );
}
