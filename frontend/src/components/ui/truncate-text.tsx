"use client";

import { useState } from "react";

interface TruncateTextProps {
  text: string;
  maxLength?: number;
  className?: string;
}

export function TruncateText({ text, maxLength = 100, className = "" }: TruncateTextProps) {
  const [expanded, setExpanded] = useState(false);

  if (text.length <= maxLength) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={className}>
      {expanded ? text : `${text.slice(0, maxLength)}...`}
      <button
        onClick={() => setExpanded(!expanded)}
        className="ml-1 text-directus-purple hover:underline"
      >
        {expanded ? "ver menos" : "ver mais"}
      </button>
    </span>
  );
}
