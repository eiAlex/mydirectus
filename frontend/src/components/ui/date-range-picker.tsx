"use client";

import { Calendar } from "lucide-react";
import { useState } from "react";

interface DateRange {
  from: string;
  to: string;
}

interface DateRangePickerProps {
  value: DateRange | null;
  onChange: (range: DateRange | null) => void;
  label?: string;
}

const presets = [
  { label: "Hoje", days: 0 },
  { label: "Últimos 7 dias", days: 7 },
  { label: "Últimos 30 dias", days: 30 },
  { label: "Últimos 90 dias", days: 90 },
];

export function DateRangePicker({ value, onChange, label }: DateRangePickerProps) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(value?.from || "");
  const [to, setTo] = useState(value?.to || "");

  function applyPreset(days: number) {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - days);

    const fromStr = start.toISOString().split("T")[0];
    const toStr = end.toISOString().split("T")[0];

    setFrom(fromStr);
    setTo(toStr);
    onChange({ from: fromStr, to: toStr });
    setOpen(false);
  }

  function handleApply() {
    if (from && to) {
      onChange({ from, to });
    } else {
      onChange(null);
    }
    setOpen(false);
  }

  function handleClear() {
    setFrom("");
    setTo("");
    onChange(null);
    setOpen(false);
  }

  const displayText = value
    ? `${new Date(value.from + "T00:00:00").toLocaleDateString("pt-BR")} — ${new Date(value.to + "T00:00:00").toLocaleDateString("pt-BR")}`
    : "Selecionar período";

  return (
    <div className="relative">
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:border-directus-purple dark:border-gray-600 dark:text-gray-300"
      >
        <Calendar size={14} className="text-gray-400" />
        {displayText}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-30"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div className="absolute left-0 top-full z-40 mt-1 w-72 rounded-xl border border-gray-200 bg-white p-4 shadow-xl dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-3 flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  onClick={() => applyPreset(preset.days)}
                  className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-directus-purple/10 hover:text-directus-purple dark:bg-gray-700 dark:text-gray-400"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-0.5 block text-xs text-gray-500">De</label>
                <input
                  type="date"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
              <div>
                <label className="mb-0.5 block text-xs text-gray-500">Até</label>
                <input
                  type="date"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-xs focus:border-directus-purple focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
              </div>
            </div>

            <div className="mt-3 flex justify-between">
              <button
                onClick={handleClear}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400"
              >
                Limpar
              </button>
              <button
                onClick={handleApply}
                className="rounded-lg bg-directus-purple px-3 py-1 text-xs font-medium text-white hover:bg-directus-purple/90"
              >
                Aplicar
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
