"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

interface FieldGroupProps {
  title: string;
  description?: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function FieldGroup({ title, description, defaultOpen = true, children }: FieldGroupProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left"
      >
        <div>
          <h4 className="text-sm font-medium text-gray-800 dark:text-gray-200">{title}</h4>
          {description && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
          )}
        </div>
        <ChevronDown
          size={16}
          className={`text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="border-t border-gray-200 px-4 py-4 dark:border-gray-700">
          {children}
        </div>
      )}
    </div>
  );
}
