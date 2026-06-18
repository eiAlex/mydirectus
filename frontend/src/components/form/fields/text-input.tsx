"use client";

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
  prefix?: string;
  suffix?: string;
}

export function TextInput({
  label,
  value,
  onChange,
  required,
  placeholder,
  disabled,
  type = "text",
  prefix,
  suffix,
}: TextInputProps) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      <div className={prefix || suffix ? "flex" : ""}>
        {prefix && (
          <span className="inline-flex items-center rounded-l-lg border border-r-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400">
            {prefix}
          </span>
        )}
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          placeholder={placeholder}
          disabled={disabled}
          className={`block w-full border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple disabled:bg-gray-50 disabled:text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 ${
            prefix && suffix ? "" : prefix ? "rounded-r-lg" : suffix ? "rounded-l-lg" : "rounded-lg"
          }`}
        />
        {suffix && (
          <span className="inline-flex items-center rounded-r-lg border border-l-0 border-gray-300 bg-gray-50 px-3 text-sm text-gray-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-400">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}
