"use client";

import { Globe } from "lucide-react";
import { useState } from "react";

import { getAvailableLocales } from "@/lib/i18n";
import { useI18n } from "@/hooks/use-i18n";

export function LanguageSelector() {
  const { locale, changeLocale } = useI18n();
  const [open, setOpen] = useState(false);
  const locales = getAvailableLocales();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700"
      >
        <Globe size={14} />
        <span className="text-xs">{locale.split("-")[0].toUpperCase()}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-50 mt-1 w-40 rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800">
            {locales.map((loc) => (
              <button
                key={loc.code}
                onClick={() => {
                  changeLocale(loc.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center px-3 py-1.5 text-left text-sm ${
                  locale === loc.code
                    ? "bg-directus-purple/5 text-directus-purple"
                    : "text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700"
                }`}
              >
                {loc.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
