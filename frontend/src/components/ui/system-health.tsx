"use client";

import { CheckCircle, Clock, Server, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

interface HealthStatus {
  status: "ok" | "warn" | "error";
  latency: number;
}

export function SystemHealth() {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    async function check() {
      const start = Date.now();
      try {
        const res = await fetch("/api/server");
        const latency = Date.now() - start;
        if (res.ok) {
          setHealth({ status: latency > 2000 ? "warn" : "ok", latency });
        } else {
          setHealth({ status: "error", latency });
        }
      } catch {
        setHealth({ status: "error", latency: 0 });
      }
    }
    check();
    const interval = setInterval(check, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!health) return null;

  const statusConfig = {
    ok: { icon: CheckCircle, color: "text-green-500", bg: "bg-green-50 dark:bg-green-900/20", label: "Operacional" },
    warn: { icon: Clock, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-900/20", label: "Lento" },
    error: { icon: XCircle, color: "text-red-500", bg: "bg-red-50 dark:bg-red-900/20", label: "Offline" },
  };

  const config = statusConfig[health.status];
  const Icon = config.icon;

  return (
    <div className={`flex items-center gap-3 rounded-lg ${config.bg} px-3 py-2`}>
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${config.bg}`}>
        <Server size={16} className={config.color} />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-1.5">
          <Icon size={12} className={config.color} />
          <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{config.label}</span>
        </div>
        {health.latency > 0 && (
          <p className="text-[10px] text-gray-500">{health.latency}ms</p>
        )}
      </div>
    </div>
  );
}
