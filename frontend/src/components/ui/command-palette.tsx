"use client";

import {
  Activity,
  BarChart3,
  Bell,
  Database,
  FileImage,
  GitBranch,
  Key,
  Search,
  Server,
  Settings,
  Share2,
  Users,
  Workflow,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

interface CommandItem {
  id: string;
  label: string;
  href: string;
  icon: typeof Database;
  section: string;
}

const commands: CommandItem[] = [
  { id: "dashboard", label: "Dashboard", href: "/dashboard", icon: Database, section: "Navegação" },
  { id: "collections", label: "Collections", href: "/collections", icon: Database, section: "Navegação" },
  { id: "files", label: "Arquivos", href: "/files", icon: FileImage, section: "Navegação" },
  { id: "users", label: "Usuários", href: "/users", icon: Users, section: "Navegação" },
  { id: "insights", label: "Insights", href: "/insights", icon: BarChart3, section: "Navegação" },
  { id: "activity", label: "Atividade", href: "/activity", icon: Activity, section: "Navegação" },
  { id: "shares", label: "Compartilhamentos", href: "/shares", icon: Share2, section: "Navegação" },
  { id: "flows", label: "Flows", href: "/settings/flows", icon: Workflow, section: "Configurações" },
  { id: "settings", label: "Configurações", href: "/settings", icon: Settings, section: "Configurações" },
  { id: "data-model", label: "Data Model", href: "/settings/data-model", icon: Database, section: "Configurações" },
  { id: "webhooks", label: "Webhooks", href: "/settings/webhooks", icon: Settings, section: "Configurações" },
  { id: "roles", label: "Roles", href: "/roles", icon: Users, section: "Configurações" },
  { id: "schema", label: "Schema Migration", href: "/settings/schema", icon: GitBranch, section: "Configurações" },
  { id: "server", label: "Server Info", href: "/settings/server", icon: Server, section: "Configurações" },
  { id: "tokens", label: "Access Tokens", href: "/settings/tokens", icon: Key, section: "Configurações" },
  { id: "notifications", label: "Notificações", href: "/notifications", icon: Bell, section: "Navegação" },
  { id: "search", label: "Busca Global", href: "/search", icon: Search, section: "Navegação" },
  { id: "profile", label: "Meu Perfil", href: "/profile", icon: Users, section: "Conta" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dynamicResults, setDynamicResults] = useState<CommandItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (query.length < 3 || !open) {
      setDynamicResults([]);
      return;
    }

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(async () => {
      try {
        const colRes = await fetch("/api/collections");
        if (!colRes.ok) return;
        const cols = await colRes.json();
        const userCols = cols
          .filter((c: { collection: string }) => !c.collection.startsWith("directus_"))
          .slice(0, 5)
          .map((c: { collection: string }) => c.collection);

        const results: CommandItem[] = [];
        for (const col of userCols.slice(0, 3)) {
          const res = await fetch(`/api/items/${col}?search=${encodeURIComponent(query)}&limit=3`);
          if (res.ok) {
            const data = await res.json();
            if (data.data) {
              for (const item of data.data) {
                const pk = item.id || Object.values(item)[0];
                const display = Object.values(item).find((v) => typeof v === "string" && v.length > 0) || String(pk);
                results.push({
                  id: `item-${col}-${pk}`,
                  label: String(display).slice(0, 50),
                  href: `/collections/${col}/${pk}`,
                  icon: Database,
                  section: col,
                });
              }
            }
          }
        }
        setDynamicResults(results);
      } catch {
        // silent
      }
    }, 300);

    return () => {
      if (searchTimeout.current) clearTimeout(searchTimeout.current);
    };
  }, [query, open]);

  const staticFiltered = commands.filter(
    (cmd) =>
      cmd.label.toLowerCase().includes(query.toLowerCase()) ||
      cmd.section.toLowerCase().includes(query.toLowerCase()),
  );

  const filtered = [...staticFiltered, ...dynamicResults];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
        setQuery("");
        setSelectedIndex(0);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
    },
    [],
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  function handleSelect(cmd: CommandItem) {
    router.push(cmd.href);
    setOpen(false);
  }

  function handleInputKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      handleSelect(filtered[selectedIndex]);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[20vh]">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={() => setOpen(false)}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Busca rápida"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
      >
        <div className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <Search size={18} className="text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Buscar páginas, configurações..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400 dark:text-gray-100"
          />
          <kbd className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-500 dark:bg-gray-800 dark:text-gray-400">
            ESC
          </kbd>
        </div>
        <div className="max-h-72 overflow-y-auto py-2">
          {filtered.length > 0 ? (
            filtered.map((cmd, idx) => (
              <button
                key={cmd.id}
                onClick={() => handleSelect(cmd)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                  idx === selectedIndex
                    ? "bg-directus-purple/5 text-directus-purple"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800"
                }`}
              >
                <cmd.icon size={16} className="shrink-0 opacity-60" />
                <span className="flex-1">{cmd.label}</span>
                <span className="text-xs text-gray-400">{cmd.section}</span>
              </button>
            ))
          ) : (
            <p className="px-4 py-6 text-center text-sm text-gray-400">
              Nenhum resultado encontrado
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
