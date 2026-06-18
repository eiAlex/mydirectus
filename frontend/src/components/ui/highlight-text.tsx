"use client";

interface HighlightTextProps {
  text: string;
  query: string;
  className?: string;
  highlightClass?: string;
}

export function HighlightText({
  text,
  query,
  className = "",
  highlightClass = "bg-yellow-200 dark:bg-yellow-700/50 rounded px-0.5",
}: HighlightTextProps) {
  if (!query.trim()) return <span className={className}>{text}</span>;

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className={highlightClass}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </span>
  );
}
