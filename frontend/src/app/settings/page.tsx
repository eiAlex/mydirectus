"use client";

import { Bookmark, Database, GitBranch, Globe, Key, Languages, Lock, Puzzle, Server, Shield, Webhook, Workflow } from "lucide-react";
import Link from "next/link";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";

const settingsItems = [
  { href: "/settings/project", label: "Projeto", description: "Nome, cor e configurações gerais", icon: Globe },
  { href: "/settings/data-model", label: "Data Model", description: "Collections e campos", icon: Database },
  { href: "/roles", label: "Roles & Permissões", description: "Gerenciar acesso e roles", icon: Shield },
  { href: "/settings/policies", label: "Access Policies", description: "Políticas granulares de controle de acesso", icon: Lock },
  { href: "/settings/flows", label: "Flows", description: "Automação e workflows", icon: Workflow },
  { href: "/settings/webhooks", label: "Webhooks", description: "Notificações HTTP para eventos", icon: Webhook },
  { href: "/settings/translations", label: "Traduções", description: "Traduções customizadas de conteúdo", icon: Languages },
  { href: "/settings/presets", label: "Presets", description: "Layouts salvos e bookmarks", icon: Bookmark },
  { href: "/settings/schema", label: "Schema Migration", description: "Exportar e aplicar snapshots", icon: GitBranch },
  { href: "/settings/extensions", label: "Extensões", description: "Extensões instaladas", icon: Puzzle },
  { href: "/settings/server", label: "Server Info", description: "Informações do servidor e saúde", icon: Server },
  { href: "/settings/tokens", label: "Access Tokens", description: "Token estático para acesso à API", icon: Key },
];

export default function SettingsPage() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Configurações" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mx-auto max-w-2xl space-y-2">
            {settingsItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-4 rounded-xl border border-gray-200 bg-white px-5 py-4 transition-all hover:border-directus-purple hover:shadow-sm dark:border-gray-700 dark:bg-gray-800"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-directus-purple-light text-directus-purple">
                  <item.icon size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-900 group-hover:text-directus-purple dark:text-gray-100">
                    {item.label}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
