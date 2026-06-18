"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

interface KanbanViewProps {
  collection: string;
  primaryKeyField: string;
  groupField: string;
  titleField?: string;
  items: Record<string, unknown>[];
  groups: string[];
  onMove?: (itemId: string, newGroup: string) => Promise<void>;
}

export function KanbanView({
  collection,
  primaryKeyField,
  groupField,
  titleField,
  items,
  groups,
  onMove,
}: KanbanViewProps) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const getColumnItems = useCallback(
    (group: string) => items.filter((item) => String(item[groupField]) === group),
    [items, groupField],
  );

  function handleDragStart(e: React.DragEvent, itemId: string) {
    setDragging(itemId);
    e.dataTransfer.setData("text/plain", itemId);
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e: React.DragEvent, group: string) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOver(group);
  }

  function handleDragLeave() {
    setDragOver(null);
  }

  async function handleDrop(e: React.DragEvent, group: string) {
    e.preventDefault();
    const itemId = e.dataTransfer.getData("text/plain");
    setDragging(null);
    setDragOver(null);

    if (onMove && itemId) {
      await onMove(itemId, group);
    }
  }

  const groupColors: Record<number, string> = {
    0: "border-t-blue-500",
    1: "border-t-green-500",
    2: "border-t-amber-500",
    3: "border-t-red-500",
    4: "border-t-purple-500",
    5: "border-t-pink-500",
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {groups.map((group, gi) => {
        const columnItems = getColumnItems(group);
        const isOver = dragOver === group;

        return (
          <div
            key={group}
            className={`flex w-72 flex-shrink-0 flex-col rounded-xl border-t-4 bg-gray-50 dark:bg-gray-800/50 ${
              groupColors[gi % 6]
            } ${isOver ? "ring-2 ring-directus-purple/30" : ""}`}
            onDragOver={(e) => handleDragOver(e, group)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, group)}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {group || "Sem grupo"}
              </h3>
              <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                {columnItems.length}
              </span>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
              {columnItems.map((item) => {
                const id = String(item[primaryKeyField]);
                const title = titleField
                  ? String(item[titleField] || "")
                  : Object.values(item).find((v) => typeof v === "string" && v.length > 0) || id;

                return (
                  <div
                    key={id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, id)}
                    className={`cursor-grab rounded-lg border border-gray-200 bg-white p-3 shadow-sm transition-all hover:shadow-md active:cursor-grabbing dark:border-gray-700 dark:bg-gray-800 ${
                      dragging === id ? "opacity-50" : ""
                    }`}
                  >
                    <Link
                      href={`/collections/${collection}/${id}`}
                      className="block text-sm font-medium text-gray-800 hover:text-directus-purple dark:text-gray-200"
                    >
                      {String(title).slice(0, 60)}
                    </Link>
                    <p className="mt-1 text-xs text-gray-400">#{id}</p>
                  </div>
                );
              })}

              {columnItems.length === 0 && (
                <div className="rounded-lg border-2 border-dashed border-gray-200 p-4 text-center text-xs text-gray-400 dark:border-gray-700">
                  Vazio
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
