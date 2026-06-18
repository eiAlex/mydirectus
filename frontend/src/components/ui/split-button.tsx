"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface SplitButtonAction {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
}

interface SplitButtonProps {
  primary: SplitButtonAction;
  actions: SplitButtonAction[];
  disabled?: boolean;
  variant?: "primary" | "secondary";
}

export function SplitButton({ primary, actions, disabled = false, variant = "primary" }: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  const baseClasses = variant === "primary"
    ? "bg-directus-purple text-white hover:bg-directus-purple-dark disabled:opacity-50"
    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300";

  return (
    <div ref={ref} className="relative inline-flex">
      <button
        type="button"
        disabled={disabled}
        onClick={primary.onClick}
        className={`inline-flex items-center gap-1.5 rounded-l-lg px-4 py-2 text-sm font-medium ${baseClasses}`}
      >
        {primary.icon}
        {primary.label}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center rounded-r-lg border-l border-white/20 px-2 py-2 ${baseClasses}`}
      >
        <ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-1 min-w-[160px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => {
                action.onClick();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              {action.icon}
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
