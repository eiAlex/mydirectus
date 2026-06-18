"use client";

import { useEffect, useState } from "react";

interface TimeAgoProps {
  date: string | Date;
  className?: string;
}

function getTimeAgo(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);

  if (seconds < 60) return "agora mesmo";
  if (minutes === 1) return "1 minuto atrás";
  if (minutes < 60) return `${minutes} minutos atrás`;
  if (hours === 1) return "1 hora atrás";
  if (hours < 24) return `${hours} horas atrás`;
  if (days === 1) return "ontem";
  if (days < 7) return `${days} dias atrás`;
  if (weeks === 1) return "1 semana atrás";
  if (weeks < 4) return `${weeks} semanas atrás`;
  if (months === 1) return "1 mês atrás";
  if (months < 12) return `${months} meses atrás`;
  return date.toLocaleDateString("pt-BR");
}

export function TimeAgo({ date, className = "" }: TimeAgoProps) {
  const [text, setText] = useState("");

  useEffect(() => {
    const d = typeof date === "string" ? new Date(date) : date;
    setText(getTimeAgo(d));

    const interval = setInterval(() => {
      setText(getTimeAgo(d));
    }, 60000);

    return () => clearInterval(interval);
  }, [date]);

  const fullDate = (typeof date === "string" ? new Date(date) : date).toLocaleString("pt-BR");

  return (
    <time dateTime={typeof date === "string" ? date : date.toISOString()} title={fullDate} className={className}>
      {text}
    </time>
  );
}
