"use client";

import { ChevronRight } from "lucide-react";
import { useState } from "react";

interface CollapsibleProps {
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function Collapsible({ title, count, defaultOpen = false, children }: CollapsibleProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2 py-2 text-left text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100"
      >
        <ChevronRight
          size={14}
          className={`text-gray-400 transition-transform ${open ? "rotate-90" : ""}`}
        />
        <span>{title}</span>
        {count !== undefined && (
          <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold text-gray-500 dark:bg-gray-700 dark:text-gray-400">
            {count}
          </span>
        )}
      </button>
      {open && <div className="ml-5 mt-1">{children}</div>}
    </div>
  );
}
