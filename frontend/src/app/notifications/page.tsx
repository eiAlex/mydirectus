"use client";

import { Bell, Check, CheckCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Header } from "@/components/layout/header";
import { Sidebar } from "@/components/layout/sidebar";
import { Button } from "@/components/ui/button";
import { Loading } from "@/components/ui/loading";
import { useToast } from "@/components/ui/toast";

interface Notification {
  id: string;
  status: string;
  timestamp: string;
  recipient: string;
  sender: string | null;
  subject: string;
  message: string | null;
  collection: string | null;
  item: string | null;
}

export default function NotificationsPage() {
  const { showToast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">("all");

  useEffect(() => {
    async function fetchNotifications() {
      try {
        const res = await fetch("/api/notifications");
        if (res.ok) {
          const json = await res.json();
          setNotifications(json.data);
        }
      } catch {
        showToast("Erro ao carregar dados", "error");
      } finally {
        setLoading(false);
      }
    }
    fetchNotifications();
  }, []);

  async function markAsRead(id: string) {
    try {
      const res = await fetch(`/api/notifications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "archived" }),
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, status: "archived" } : n)),
        );
      }
    } catch {
      showToast("Erro ao carregar dados", "error");
    }
  }

  async function markAllAsRead() {
    const unread = notifications.filter((n) => n.status !== "archived");
    await Promise.all(unread.map((n) => markAsRead(n.id)));
  }

  function formatDate(timestamp: string) {
    return new Date(timestamp).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  const unreadCount = notifications.filter(
    (n) => n.status !== "archived",
  ).length;

  const filteredNotifications = notifications.filter((n) => {
    if (statusFilter === "unread") return n.status !== "archived";
    if (statusFilter === "read") return n.status === "archived";
    return true;
  });

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title="Notificações" />
        <main className="flex-1 overflow-y-auto p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-800 dark:text-gray-100">
                Notificações
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {unreadCount > 0
                  ? `${unreadCount} não lida${unreadCount > 1 ? "s" : ""}`
                  : "Todas lidas"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-gray-200 dark:border-gray-700">
                {(["all", "unread", "read"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                      statusFilter === s
                        ? "bg-directus-purple text-white"
                        : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    } ${s === "all" ? "rounded-l-lg" : s === "read" ? "rounded-r-lg" : ""}`}
                  >
                    {s === "all" ? "Todas" : s === "unread" ? "Não lidas" : "Lidas"}
                  </button>
                ))}
              </div>
              {unreadCount > 0 && (
                <Button variant="secondary" onClick={markAllAsRead}>
                  <CheckCheck size={14} />
                  Marcar todas como lidas
                </Button>
              )}
            </div>
          </div>

          {loading ? (
            <Loading />
          ) : filteredNotifications.length > 0 ? (
            <div className="space-y-2">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-4 rounded-lg border px-4 py-3 ${
                    notification.status === "archived"
                      ? "border-gray-100 bg-white opacity-60 dark:border-gray-700 dark:bg-gray-800"
                      : "border-directus-purple/20 bg-directus-purple/5 dark:border-directus-purple/30 dark:bg-directus-purple/10"
                  }`}
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-lg ${
                      notification.status === "archived"
                        ? "bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-400"
                        : "bg-directus-purple/10 text-directus-purple"
                    }`}
                  >
                    <Bell size={14} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                      {notification.subject}
                    </p>
                    {notification.message && (
                      <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                        {notification.message}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-gray-400 dark:text-gray-400">
                      {formatDate(notification.timestamp)}
                      {notification.collection && (
                        <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 font-mono dark:bg-gray-700 dark:text-gray-300">
                          {notification.collection}
                        </span>
                      )}
                    </p>
                  </div>
                  {notification.status !== "archived" && (
                    <button
                      onClick={() => markAsRead(notification.id)}
                      className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700 dark:hover:text-gray-200"
                      title="Marcar como lida"
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
              <Bell size={40} className="mx-auto text-gray-300 dark:text-gray-600" />
              <p className="mt-2 text-gray-500 dark:text-gray-400">
                {statusFilter !== "all"
                  ? `Nenhuma notificação ${statusFilter === "unread" ? "não lida" : "lida"}`
                  : "Nenhuma notificação encontrada"}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
