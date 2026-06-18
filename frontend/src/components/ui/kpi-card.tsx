"use client";

import type { ReactNode } from "react";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  color?: "purple" | "blue" | "green" | "amber" | "red";
}

const colorMap = {
  purple: "from-directus-purple/10 to-directus-purple/5 border-directus-purple/20",
  blue: "from-blue-50 to-blue-25 border-blue-200 dark:from-blue-900/20 dark:to-blue-900/10 dark:border-blue-800",
  green: "from-green-50 to-green-25 border-green-200 dark:from-green-900/20 dark:to-green-900/10 dark:border-green-800",
  amber: "from-amber-50 to-amber-25 border-amber-200 dark:from-amber-900/20 dark:to-amber-900/10 dark:border-amber-800",
  red: "from-red-50 to-red-25 border-red-200 dark:from-red-900/20 dark:to-red-900/10 dark:border-red-800",
};

const iconColorMap = {
  purple: "text-directus-purple",
  blue: "text-blue-600 dark:text-blue-400",
  green: "text-green-600 dark:text-green-400",
  amber: "text-amber-600 dark:text-amber-400",
  red: "text-red-600 dark:text-red-400",
};

export function KpiCard({ title, value, subtitle, icon, color = "purple" }: KpiCardProps) {
  return (
    <div
      className={`rounded-xl border bg-gradient-to-br p-5 ${colorMap[color]}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
          {subtitle && (
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
        {icon && <div className={`${iconColorMap[color]}`}>{icon}</div>}
      </div>
    </div>
  );
}
