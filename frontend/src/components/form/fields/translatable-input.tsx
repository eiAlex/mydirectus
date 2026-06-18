"use client";

import { Globe } from "lucide-react";
import { useState } from "react";

interface TranslatableInputProps {
  value: Record<string, string>;
  onChange: (value: Record<string, string>) => void;
  label?: string;
  languages?: string[];
}

const DEFAULT_LANGUAGES = ["pt-BR", "en-US", "es"];

export function TranslatableInput({
  value,
  onChange,
  label,
  languages = DEFAULT_LANGUAGES,
}: TranslatableInputProps) {
  const [activeLang, setActiveLang] = useState(languages[0]);

  function handleChange(text: string) {
    onChange({ ...value, [activeLang]: text });
  }

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          <Globe size={12} className="mr-1 inline text-gray-400" />
          {label}
        </label>
      )}
      <div className="overflow-hidden rounded-lg border border-gray-300 focus-within:border-directus-purple focus-within:ring-1 focus-within:ring-directus-purple dark:border-gray-600">
        <div className="flex border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setActiveLang(lang)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                activeLang === lang
                  ? "border-b-2 border-directus-purple text-directus-purple"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400"
              }`}
            >
              {lang}
              {value[lang] && <span className="ml-1 text-green-500">●</span>}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={value[activeLang] || ""}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={`Texto em ${activeLang}`}
          className="w-full border-none px-3 py-2 text-sm outline-none dark:bg-gray-700 dark:text-gray-100"
        />
      </div>
    </div>
  );
}
