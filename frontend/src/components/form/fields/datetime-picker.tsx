"use client";

interface DatetimePickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  type?: "datetime-local" | "date" | "time";
}

export function DatetimePicker({
  label,
  value,
  onChange,
  required,
  disabled,
  type = "datetime-local",
}: DatetimePickerProps) {
  const displayValue = value
    ? type === "datetime-local"
      ? value.slice(0, 16)
      : value
    : "";

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <input
        type={type}
        value={displayValue}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        disabled={disabled}
        className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple disabled:bg-gray-50 disabled:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:disabled:bg-gray-800"
      />
    </div>
  );
}
