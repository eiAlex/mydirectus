"use client";

import { Check, ExternalLink, X } from "lucide-react";
import Link from "next/link";

interface CellDisplayProps {
  value: unknown;
  type: string;
  field?: string;
  relation?: { related_collection: string };
}

const statusColors: Record<string, string> = {
  active: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  published: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  concluida: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  concluido: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  agendado: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  pendente: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  pending: "bg-yellow-50 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  em_andamento: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  in_progress: "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  cancelled: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  cancelado: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  cancelada: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  inactive: "bg-gray-50 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  draft: "bg-gray-50 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  archived: "bg-gray-50 text-gray-600 dark:bg-gray-700 dark:text-gray-400",
  suspended: "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  invited: "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
};

function getDisplayValue(obj: Record<string, unknown>): string {
  for (const key of ["nome", "name", "title", "label", "display_name", "filename_download", "subject"]) {
    if (obj[key] && typeof obj[key] === "string") return obj[key] as string;
  }
  for (const val of Object.values(obj)) {
    if (typeof val === "string" && val.length > 0 && val.length < 80) return val;
  }
  if (obj.id !== undefined) return `#${obj.id}`;
  return JSON.stringify(obj);
}

export function CellDisplay({ value, type, field, relation }: CellDisplayProps) {
  if (value === null || value === undefined) {
    return <span className="text-gray-300 dark:text-gray-600">—</span>;
  }

  // Relational object
  if (typeof value === "object" && !Array.isArray(value) && relation) {
    const obj = value as Record<string, unknown>;
    const display = getDisplayValue(obj);
    const id = obj.id ?? obj[Object.keys(obj)[0]];
    return (
      <Link
        href={`/collections/${relation.related_collection}/${id}`}
        className="inline-flex items-center gap-1 text-directus-purple hover:underline"
      >
        {display}
        <ExternalLink size={10} className="opacity-50" />
      </Link>
    );
  }

  // Object without relation info
  if (typeof value === "object" && !Array.isArray(value)) {
    const obj = value as Record<string, unknown>;
    const display = getDisplayValue(obj);
    return <span className="text-gray-700 dark:text-gray-300">{display}</span>;
  }

  // Array (O2M / M2M)
  if (Array.isArray(value)) {
    return (
      <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
        {value.length} item{value.length !== 1 ? "s" : ""}
      </span>
    );
  }

  // Boolean
  if (type === "boolean" || type === "Boolean") {
    return value ? (
      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
        <Check size={10} /> Sim
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-600 dark:bg-red-900/30 dark:text-red-400">
        <X size={10} /> Não
      </span>
    );
  }

  // Status-like fields
  if (field && field.match(/status|state|stage/i) && typeof value === "string") {
    const color = statusColors[value.toLowerCase()] || "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400";
    return (
      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium capitalize ${color}`}>
        {value.replace(/_/g, " ")}
      </span>
    );
  }

  // DateTime
  if (type === "dateTime" || type === "timestamp") {
    try {
      const date = new Date(String(value));
      return (
        <span className="text-gray-600 dark:text-gray-400">
          {date.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      );
    } catch {
      return <span>{String(value)}</span>;
    }
  }

  // Date
  if (type === "date") {
    try {
      const date = new Date(String(value) + "T00:00:00");
      return (
        <span className="text-gray-600 dark:text-gray-400">
          {date.toLocaleDateString("pt-BR")}
        </span>
      );
    } catch {
      return <span>{String(value)}</span>;
    }
  }

  // JSON
  if (type === "json" || type === "JSON") {
    const str = typeof value === "object" ? JSON.stringify(value) : String(value);
    return (
      <span className="rounded bg-gray-100 px-1.5 py-0.5 font-mono text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-400">
        {str.length > 40 ? str.slice(0, 40) + "…" : str}
      </span>
    );
  }

  // UUID
  if (type === "uuid") {
    const str = String(value);
    return (
      <span className="font-mono text-xs text-gray-500" title={str}>
        {str.slice(0, 8)}…
      </span>
    );
  }

  // Currency-like fields
  if (field && field.match(/valor|price|preco|cost|amount|total/i) && (type === "float" || type === "decimal" || type === "integer")) {
    const num = typeof value === "number" ? value : parseFloat(String(value));
    if (!isNaN(num)) {
      return (
        <span className="font-medium text-gray-700 dark:text-gray-300">
          R$ {num.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      );
    }
  }

  // Numeric
  if (type === "integer" || type === "bigInteger" || type === "float" || type === "decimal") {
    return (
      <span className="font-mono text-gray-700 dark:text-gray-300">
        {typeof value === "number" ? value.toLocaleString("pt-BR") : String(value)}
      </span>
    );
  }

  // Email-like
  if (field && field.match(/email/i) && typeof value === "string" && value.includes("@")) {
    return (
      <a href={`mailto:${value}`} className="text-directus-purple hover:underline">
        {value}
      </a>
    );
  }

  // Phone-like
  if (field && field.match(/phone|telefone|cel/i) && typeof value === "string") {
    return (
      <a href={`tel:${value}`} className="text-gray-700 hover:text-directus-purple dark:text-gray-300">
        {value}
      </a>
    );
  }

  // Default string
  const str = String(value);
  if (str.length > 60) {
    return (
      <span className="text-gray-700 dark:text-gray-300" title={str}>
        {str.slice(0, 60)}…
      </span>
    );
  }

  return <span className="text-gray-700 dark:text-gray-300">{str}</span>;
}
