"use client";

import { ChevronRight, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const labelMap: Record<string, string> = {
  dashboard: "Dashboard",
  collections: "Collections",
  files: "Arquivos",
  users: "Usuários",
  roles: "Roles",
  insights: "Insights",
  activity: "Atividade",
  shares: "Shares",
  notifications: "Notificações",
  settings: "Configurações",
  profile: "Perfil",
  search: "Busca",
  "data-model": "Data Model",
  flows: "Flows",
  webhooks: "Webhooks",
  translations: "Traduções",
  presets: "Presets",
  schema: "Schema",
  extensions: "Extensões",
  server: "Server Info",
  tokens: "Tokens",
  project: "Projeto",
  new: "Novo",
  "new-field": "Novo Campo",
  relations: "Relations",
  invite: "Convidar",
};

export function Breadcrumb() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length <= 1) return null;

  const crumbs = segments.map((seg, idx) => {
    const href = "/" + segments.slice(0, idx + 1).join("/");
    const label = labelMap[seg] || decodeURIComponent(seg);
    const isLast = idx === segments.length - 1;
    return { href, label, isLast };
  });

  return (
    <nav className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
      <Link href="/dashboard" className="hover:text-directus-purple">
        <Home size={12} />
      </Link>
      {crumbs.map((crumb) => (
        <span key={crumb.href} className="flex items-center gap-1">
          <ChevronRight size={10} className="text-gray-300" />
          {crumb.isLast ? (
            <span className="font-medium text-gray-700 dark:text-gray-200">{crumb.label}</span>
          ) : (
            <Link href={crumb.href} className="hover:text-directus-purple">
              {crumb.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}
