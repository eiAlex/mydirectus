"use client";

interface RelativeTimeProps {
  start: string;
  end?: string;
  className?: string;
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${seconds % 60}s`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
}

export function RelativeTime({ start, end, className = "" }: RelativeTimeProps) {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : new Date();
  const duration = endDate.getTime() - startDate.getTime();

  return (
    <span className={className} title={`${startDate.toLocaleString("pt-BR")} — ${endDate.toLocaleString("pt-BR")}`}>
      {formatDuration(duration)}
    </span>
  );
}
