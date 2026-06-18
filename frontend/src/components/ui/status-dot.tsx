"use client";

interface StatusDotProps {
  status: "active" | "inactive" | "draft" | "archived" | "invited" | string;
  label?: string;
}

const statusConfig: Record<string, { color: string; label: string }> = {
  active: { color: "bg-green-500", label: "Ativo" },
  inactive: { color: "bg-gray-400", label: "Inativo" },
  draft: { color: "bg-yellow-500", label: "Rascunho" },
  archived: { color: "bg-red-400", label: "Arquivado" },
  invited: { color: "bg-blue-500", label: "Convidado" },
  published: { color: "bg-green-500", label: "Publicado" },
  suspended: { color: "bg-orange-500", label: "Suspenso" },
};

export function StatusDot({ status, label }: StatusDotProps) {
  const config = statusConfig[status] || { color: "bg-gray-400", label: status };
  const displayLabel = label || config.label;

  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-2 w-2 rounded-full ${config.color}`} />
      <span className="text-xs text-gray-600 dark:text-gray-400">{displayLabel}</span>
    </span>
  );
}
