"use client";

import { Check, Cloud, CloudOff, Loader2 } from "lucide-react";

interface AutosaveIndicatorProps {
  status: "idle" | "saving" | "saved" | "error";
}

export function AutosaveIndicator({ status }: AutosaveIndicatorProps) {
  if (status === "idle") return null;

  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      {status === "saving" && (
        <>
          <Loader2 size={12} className="animate-spin text-gray-400" />
          <span className="text-gray-400">Salvando...</span>
        </>
      )}
      {status === "saved" && (
        <>
          <Check size={12} className="text-green-500" />
          <span className="text-green-600 dark:text-green-400">Salvo</span>
        </>
      )}
      {status === "error" && (
        <>
          <CloudOff size={12} className="text-red-500" />
          <span className="text-red-600 dark:text-red-400">Erro ao salvar</span>
        </>
      )}
    </span>
  );
}
