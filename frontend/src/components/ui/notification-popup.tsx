"use client";

import { Bell, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useNotificationsPolling } from "@/hooks/use-notifications-polling";

export function NotificationPopup() {
  const { latestNotification, clearLatest } = useNotificationsPolling();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (latestNotification) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        clearLatest();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [latestNotification, clearLatest]);

  if (!visible || !latestNotification) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 w-80 animate-in slide-in-from-bottom-4 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-directus-purple/10 text-directus-purple">
          <Bell size={14} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
            {latestNotification.subject}
          </p>
          {latestNotification.message && (
            <p className="mt-0.5 truncate text-xs text-gray-500 dark:text-gray-400">
              {latestNotification.message}
            </p>
          )}
          <Link
            href="/notifications"
            className="mt-1 inline-block text-xs text-directus-purple hover:underline"
            onClick={() => { setVisible(false); clearLatest(); }}
          >
            Ver notificações
          </Link>
        </div>
        <button
          onClick={() => { setVisible(false); clearLatest(); }}
          className="rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
