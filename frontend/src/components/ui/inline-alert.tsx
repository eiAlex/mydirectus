"use client";

import { AlertCircle, CheckCircle, Info, XCircle } from "lucide-react";
import type { ReactNode } from "react";

interface InlineAlertProps {
  variant?: "info" | "success" | "warning" | "error";
  title?: string;
  children: ReactNode;
}

const variants = {
  info: {
    container: "border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-900/20",
    icon: <Info size={16} className="text-blue-500" />,
    title: "text-blue-800 dark:text-blue-300",
    text: "text-blue-700 dark:text-blue-400",
  },
  success: {
    container: "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20",
    icon: <CheckCircle size={16} className="text-green-500" />,
    title: "text-green-800 dark:text-green-300",
    text: "text-green-700 dark:text-green-400",
  },
  warning: {
    container: "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20",
    icon: <AlertCircle size={16} className="text-amber-500" />,
    title: "text-amber-800 dark:text-amber-300",
    text: "text-amber-700 dark:text-amber-400",
  },
  error: {
    container: "border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20",
    icon: <XCircle size={16} className="text-red-500" />,
    title: "text-red-800 dark:text-red-300",
    text: "text-red-700 dark:text-red-400",
  },
};

export function InlineAlert({ variant = "info", title, children }: InlineAlertProps) {
  const config = variants[variant];

  return (
    <div className={`flex gap-3 rounded-lg border p-3 ${config.container}`}>
      <div className="shrink-0 pt-0.5">{config.icon}</div>
      <div>
        {title && <p className={`text-sm font-medium ${config.title}`}>{title}</p>}
        <div className={`text-sm ${config.text}`}>{children}</div>
      </div>
    </div>
  );
}
