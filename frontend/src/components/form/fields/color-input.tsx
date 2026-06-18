"use client";

import { Pipette } from "lucide-react";
import { useState } from "react";

const presetColors = [
  "#6644FF", "#3B82F6", "#10B981", "#F59E0B", "#EF4444",
  "#8B5CF6", "#EC4899", "#14B8A6", "#F97316", "#6366F1",
  "#84CC16", "#06B6D4", "#000000", "#6B7280", "#FFFFFF",
];

interface ColorInputProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
}

export function ColorInput({ value, onChange, label, disabled = false }: ColorInputProps) {
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="relative">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled}
            onClick={() => setShowPicker(!showPicker)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gray-300 dark:border-gray-600"
            style={{ backgroundColor: value || "#FFFFFF" }}
          >
            {!value && <Pipette size={14} className="text-gray-400" />}
          </button>
          <input
            type="text"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="#000000"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm font-mono focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          />
        </div>

        {showPicker && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setShowPicker(false)} />
            <div className="absolute left-0 top-full z-50 mt-2 rounded-xl border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
              <div className="grid grid-cols-5 gap-1.5">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      onChange(color);
                      setShowPicker(false);
                    }}
                    className={`h-7 w-7 rounded-md border-2 transition-transform hover:scale-110 ${
                      value === color ? "border-directus-purple" : "border-transparent"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="mt-2 border-t border-gray-200 pt-2 dark:border-gray-700">
                <input
                  type="color"
                  value={value || "#000000"}
                  onChange={(e) => onChange(e.target.value)}
                  className="h-8 w-full cursor-pointer rounded border-0"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
