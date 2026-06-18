"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

type Status = "connected" | "disconnected" | "offline" | "checking";

export function ConnectionStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    function handleOffline() { setStatus("offline"); }
    function handleOnline() { check(); }

    async function check() {
      if (!navigator.onLine) {
        setStatus("offline");
        return;
      }
      try {
        const res = await fetch("/api/server", { method: "GET" });
        setStatus(res.ok ? "connected" : "disconnected");
      } catch {
        setStatus("disconnected");
      }
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    check();
    const interval = setInterval(check, 30000);
    return () => {
      clearInterval(interval);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (status === "connected" || status === "checking") return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium shadow-lg ${
        status === "offline"
          ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800"
          : "bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-800"
      }`}
    >
      {status === "offline" ? (
        <>
          <WifiOff size={14} />
          Sem conexão com a internet
        </>
      ) : (
        <>
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
          Sem conexão com o servidor
        </>
      )}
    </div>
  );
}
