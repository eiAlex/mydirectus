"use client";

interface NumberDisplayProps {
  value: number;
  format?: "number" | "currency" | "percent" | "compact";
  currency?: string;
  locale?: string;
  className?: string;
}

export function NumberDisplay({
  value,
  format = "number",
  currency = "BRL",
  locale = "pt-BR",
  className = "",
}: NumberDisplayProps) {
  let formatted: string;

  switch (format) {
    case "currency":
      formatted = new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      }).format(value);
      break;
    case "percent":
      formatted = new Intl.NumberFormat(locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value / 100);
      break;
    case "compact":
      formatted = new Intl.NumberFormat(locale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(value);
      break;
    default:
      formatted = new Intl.NumberFormat(locale).format(value);
  }

  return <span className={className}>{formatted}</span>;
}
