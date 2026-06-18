"use client";

const presetColors = [
  "#6644FF", "#3399FF", "#2ECDA7", "#FFC233", "#E35169",
  "#A2B5CD", "#172940", "#FF6B35", "#7C3AED", "#059669",
];

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function ColorPicker({
  label,
  value,
  onChange,
  disabled,
}: ColorPickerProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value || "#6644FF"}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="h-9 w-9 cursor-pointer rounded border border-gray-300 p-0.5"
        />
        <input
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder="#000000"
          className="w-28 rounded-lg border border-gray-300 px-3 py-1.5 font-mono text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
        />
      </div>
      <div className="mt-2 flex gap-1.5">
        {presetColors.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => !disabled && onChange(color)}
            className={`h-5 w-5 rounded-full border-2 transition-transform hover:scale-110 ${
              value === color ? "border-gray-800 dark:border-white" : "border-transparent"
            }`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
    </div>
  );
}
