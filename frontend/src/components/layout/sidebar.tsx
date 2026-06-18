"use client";

import {
  Activity,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Database,
  FileImage,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Share2,
  Star,
  Table,
  Users,
  Workflow,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { useFavorites } from "@/hooks/use-favorites";
import { useBookmarks } from "@/hooks/use-bookmarks";

import { useAuth } from "@/components/providers";
import { SystemHealth } from "@/components/ui/system-health";

interface Collection {
  collection: string;
  meta: {
    collection: string;
    icon: string | null;
    note: string | null;
    hidden: boolean;
    singleton: boolean;
  } | null;
  schema: {
    name: string;
  } | null;
}

interface CollectionWithCount extends Collection {
  itemCount: number | null;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/collections", label: "Collections", icon: Database },
  { href: "/files", label: "Arquivos", icon: FileImage },
  { href: "/users", label: "Usuários", icon: Users },
  { href: "/insights", label: "Insights", icon: BarChart3 },
  { href: "/shares", label: "Shares", icon: Share2 },
  { href: "/activity", label: "Atividade", icon: Activity },
  { href: "/settings/flows", label: "Flows", icon: Workflow },
  { href: "/settings", label: "Configurações", icon: Settings, excludePrefix: "/settings/flows" },
];

function useCollections() {
  const [collections, setCollections] = useState<CollectionWithCount[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCollections = useCallback(async () => {
    try {
      const res = await fetch("/api/collections");
      if (!res.ok) return;

      const data: Collection[] = await res.json();

      // Filter out system collections (directus_*) and hidden collections
      const userCollections = data.filter(
        (c) => !c.collection.startsWith("directus_") && !c.meta?.hidden
      );

      // Fetch item counts for each collection in parallel
      const withCounts = await Promise.all(
        userCollections.map(async (col) => {
          try {
            const countRes = await fetch(
              `/api/items/${col.collection}?limit=0&page=1`
            );
            if (countRes.ok) {
              const countData = await countRes.json();
              return {
                ...col,
                itemCount: countData.meta?.total_count ?? countData.meta?.filter_count ?? null,
              };
            }
          } catch {
          }
          return { ...col, itemCount: null };
        })
      );

      setCollections(withCounts);
    } catch {
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return { collections, loading };
}

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const router = useRouter();
  const { favorites } = useFavorites();
  const { bookmarks } = useBookmarks();
  const { collections, loading: collectionsLoading } = useCollections();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contentExpanded, setContentExpanded] = useState(true);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-directus-purple font-bold text-white">
            D
          </div>
          <span className="text-lg font-semibold">Directus</span>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="text-gray-400 hover:text-white lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {favorites.length > 0 && (
          <div className="mb-3 border-b border-white/10 pb-3">
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Favoritos
            </p>
            {favorites.map((col) => (
              <Link
                key={col}
                href={`/collections/${col}`}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                  pathname === `/collections/${col}`
                    ? "bg-directus-purple text-white"
                    : "text-gray-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Star size={14} className="text-amber-400" />
                {col}
              </Link>
            ))}
          </div>
        )}
        {bookmarks.length > 0 && (
          <div className="mb-3 border-b border-white/10 pb-3">
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
              Bookmarks
            </p>
            {bookmarks.map((bm) => (
              <Link
                key={bm.id}
                href={bm.collection ? `/collections/${bm.collection}` : "/collections"}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-300 hover:bg-white/5 hover:text-white"
              >
                <Database size={14} className="text-directus-purple-light" />
                {bm.bookmark}
              </Link>
            ))}
          </div>
        )}

        {/* Content (Collections) section */}
        <div className="mb-3 border-b border-white/10 pb-3">
          <button
            onClick={() => setContentExpanded((prev) => !prev)}
            className="mb-1 flex w-full items-center gap-1 px-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500 transition-colors hover:text-gray-300"
          >
            {contentExpanded ? (
              <ChevronDown size={12} />
            ) : (
              <ChevronRight size={12} />
            )}
            Content
          </button>
          {contentExpanded && (
            <div className="space-y-0.5">
              {collectionsLoading ? (
                <div className="px-3 py-2">
                  <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
                </div>
              ) : collections.length === 0 ? (
                <p className="px-3 py-2 text-xs text-gray-500">
                  No collections
                </p>
              ) : (
                collections.map((col) => {
                  const isActive = pathname === `/collections/${col.collection}`;
                  return (
                    <Link
                      key={col.collection}
                      href={`/collections/${col.collection}`}
                      className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors ${
                        isActive
                          ? "bg-directus-purple text-white"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <Table
                          size={14}
                          className={
                            isActive
                              ? "shrink-0 text-white"
                              : "shrink-0 text-directus-purple-light"
                          }
                        />
                        <span className="truncate">{col.collection}</span>
                      </div>
                      {col.itemCount !== null && (
                        <span
                          className={`ml-2 shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none ${
                            isActive
                              ? "bg-white/20 text-white"
                              : "bg-white/10 text-gray-400"
                          }`}
                        >
                          {col.itemCount}
                        </span>
                      )}
                    </Link>
                  );
                })
              )}
            </div>
          )}
        </div>

        {navItems.map((item) => {
          const isActive =
            pathname.startsWith(item.href) &&
            (!item.excludePrefix || !pathname.startsWith(item.excludePrefix));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-directus-purple text-white"
                  : "text-gray-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 px-3 py-4">
        <div className="mb-3 px-3">
          <SystemHealth />
        </div>
        <div className="mb-3 px-3 text-sm text-gray-400">
          {user?.first_name} {user?.last_name}
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-300 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut size={20} />
          Sair
        </button>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-directus-dark p-2 text-white shadow-lg lg:hidden"
        aria-label="Abrir menu de navegação"
        aria-expanded={mobileOpen}
        aria-controls="mobile-sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile sidebar */}
      <aside
        id="mobile-sidebar"
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-directus-dark text-white transition-transform lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Desktop sidebar */}
      <aside aria-label="Navegação principal" className="hidden h-screen w-64 flex-col bg-directus-dark text-white lg:flex">
        {sidebarContent}
      </aside>
    </>
  );
}
