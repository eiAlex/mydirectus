"use client";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function Switch({ checked, onChange, label, disabled = false, size = "md" }: SwitchProps) {
  const trackSize = size === "sm" ? "h-5 w-9" : "h-6 w-11";
  const thumbSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const translateX = size === "sm" ? "translate-x-4" : "translate-x-5";

  return (
    <label className={`inline-flex items-center gap-2 ${disabled ? "opacity-50" : "cursor-pointer"}`}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`relative inline-flex shrink-0 rounded-full border-2 border-transparent transition-colors ${trackSize} ${
          checked ? "bg-directus-purple" : "bg-gray-200 dark:bg-gray-700"
        }`}
      >
        <span
          className={`inline-block rounded-full bg-white shadow transition-transform ${thumbSize} ${
            checked ? translateX : "translate-x-0"
          }`}
        />
      </button>
      {label && (
        <span className="text-sm text-gray-700 dark:text-gray-300">{label}</span>
      )}
    </label>
  );
}
