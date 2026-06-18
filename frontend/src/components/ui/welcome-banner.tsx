"use client";

import { ArrowRight, Database, FileImage, Settings, Users, X, Zap } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const DISMISSED_KEY = "directus_welcome_dismissed";

interface QuickLink {
  icon: typeof Database;
  label: string;
  description: string;
  href: string;
}

const quickLinks: QuickLink[] = [
  { icon: Database, label: "Collections", description: "Gerencie seus dados", href: "/collections" },
  { icon: FileImage, label: "Arquivos", description: "Upload e organização", href: "/files" },
  { icon: Users, label: "Usuários", description: "Controle de acesso", href: "/users" },
  { icon: Zap, label: "Flows", description: "Automações", href: "/settings/flows" },
  { icon: Settings, label: "Data Model", description: "Estrutura do banco", href: "/settings/data-model" },
];

export function WelcomeBanner({ userName }: { userName?: string | null }) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    setDismissed(localStorage.getItem(DISMISSED_KEY) === "true");
  }, []);

  function handleDismiss() {
    localStorage.setItem(DISMISSED_KEY, "true");
    setDismissed(true);
  }

  if (dismissed) return null;

  return (
    <div className="mb-6 overflow-hidden rounded-xl border border-directus-purple/20 bg-gradient-to-br from-directus-purple/5 to-purple-50 p-6 dark:from-directus-purple/10 dark:to-gray-800">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Bem-vindo{userName ? `, ${userName}` : ""}! 👋
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Este é seu painel de administração Directus. Aqui estão alguns atalhos para começar:
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="rounded p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          title="Fechar"
        >
          <X size={16} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex flex-col items-center gap-2 rounded-lg bg-white/80 p-3 text-center transition-all hover:bg-white hover:shadow-sm dark:bg-gray-800/80 dark:hover:bg-gray-800"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-directus-purple/10 text-directus-purple transition-transform group-hover:scale-110">
              <link.icon size={18} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-700 dark:text-gray-300">{link.label}</p>
              <p className="text-[10px] text-gray-500">{link.description}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link
          href="/settings"
          className="inline-flex items-center gap-1 text-xs font-medium text-directus-purple hover:underline"
        >
          Explorar configurações
          <ArrowRight size={10} />
        </Link>
        <span className="text-xs text-gray-400">•</span>
        <button
          onClick={handleDismiss}
          className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
        >
          Não mostrar novamente
        </button>
      </div>
    </div>
  );
}
