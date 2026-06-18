"use client";

import { Star } from "lucide-react";
import { useState } from "react";

interface RatingProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
}

export function Rating({
  label,
  value,
  onChange,
  max = 5,
  disabled,
}: RatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const displayValue = hover ?? value;

  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="flex items-center gap-1">
        {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onClick={() => onChange(star === value ? 0 : star)}
            onMouseEnter={() => !disabled && setHover(star)}
            onMouseLeave={() => setHover(null)}
            className="rounded p-0.5 transition-colors disabled:cursor-not-allowed"
          >
            <Star
              size={20}
              className={
                star <= displayValue
                  ? "fill-amber-400 text-amber-400"
                  : "text-gray-300 dark:text-gray-600"
              }
            />
          </button>
        ))}
        <span className="ml-2 text-sm text-gray-500">
          {value}/{max}
        </span>
      </div>
    </div>
  );
}
