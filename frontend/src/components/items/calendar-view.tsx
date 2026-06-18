"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface CalendarViewProps {
  collection: string;
  primaryKeyField: string;
  dateField: string;
  titleField?: string;
  items: Record<string, unknown>[];
}

export function CalendarView({
  collection,
  primaryKeyField,
  dateField,
  titleField,
  items,
}: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const monthLabel = currentDate.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  const days = useMemo(() => {
    const result: { day: number; items: Record<string, unknown>[] }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayItems = items.filter((item) => {
        const val = String(item[dateField] || "");
        return val.startsWith(dateStr);
      });
      result.push({ day: d, items: dayItems });
    }
    return result;
  }, [items, dateField, year, month, daysInMonth]);

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1));
  }

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1));
  }

  function today() {
    setCurrentDate(new Date());
  }

  const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={prevMonth}
            className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={nextMonth}
            className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            <ChevronRight size={16} />
          </button>
          <h2 className="text-lg font-semibold capitalize text-gray-800 dark:text-gray-200">
            {monthLabel}
          </h2>
        </div>
        <button
          onClick={today}
          className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-800"
        >
          Hoje
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
          {weekDays.map((day) => (
            <div
              key={day}
              className="px-2 py-2 text-center text-xs font-medium text-gray-500 dark:text-gray-400"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {Array.from({ length: firstDayOfWeek }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="min-h-[100px] border-b border-r border-gray-100 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-900/30"
            />
          ))}

          {days.map(({ day, items: dayItems }) => {
            const isToday =
              day === new Date().getDate() &&
              month === new Date().getMonth() &&
              year === new Date().getFullYear();

            return (
              <div
                key={day}
                className={`min-h-[100px] border-b border-r border-gray-100 p-1 dark:border-gray-800 ${
                  isToday ? "bg-directus-purple/5" : "bg-white dark:bg-gray-900"
                }`}
              >
                <span
                  className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                    isToday
                      ? "bg-directus-purple font-medium text-white"
                      : "text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayItems.slice(0, 3).map((item) => {
                    const id = item[primaryKeyField];
                    const title = titleField
                      ? String(item[titleField] || "").slice(0, 20)
                      : String(id);
                    return (
                      <Link
                        key={String(id)}
                        href={`/collections/${collection}/${id}`}
                        className="block truncate rounded bg-directus-purple/10 px-1.5 py-0.5 text-[10px] font-medium text-directus-purple hover:bg-directus-purple/20"
                      >
                        {title}
                      </Link>
                    );
                  })}
                  {dayItems.length > 3 && (
                    <span className="block px-1.5 text-[10px] text-gray-400">
                      +{dayItems.length - 3} mais
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
