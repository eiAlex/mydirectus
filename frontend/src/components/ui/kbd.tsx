"use client";

interface KbdProps {
  keys: string[];
}

export function Kbd({ keys }: KbdProps) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {keys.map((key, idx) => (
        <span key={idx}>
          <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-gray-300 bg-gray-100 px-1 font-mono text-[10px] font-medium text-gray-600 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300">
            {key}
          </kbd>
          {idx < keys.length - 1 && <span className="mx-0.5 text-[10px] text-gray-400">+</span>}
        </span>
      ))}
    </span>
  );
}
