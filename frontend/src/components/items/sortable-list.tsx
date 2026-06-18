"use client";

import { GripVertical } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef, useState } from "react";

interface SortableItem {
  id: string;
  [key: string]: unknown;
}

interface SortableListProps {
  items: SortableItem[];
  collection: string;
  primaryKeyField: string;
  displayField: string;
  sortField: string;
  onReorder: (orderedIds: string[]) => Promise<void>;
}

export function SortableList({
  items,
  collection,
  primaryKeyField,
  displayField,
  sortField,
  onReorder,
}: SortableListProps) {
  const [orderedItems, setOrderedItems] = useState(items);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [overIdx, setOverIdx] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);

  const handleDragStart = useCallback((idx: number) => {
    setDraggingIdx(idx);
    dragRef.current = idx;
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, idx: number) => {
    e.preventDefault();
    setOverIdx(idx);
  }, []);

  const handleDrop = useCallback(
    async (targetIdx: number) => {
      const sourceIdx = dragRef.current;
      if (sourceIdx === null || sourceIdx === targetIdx) {
        setDraggingIdx(null);
        setOverIdx(null);
        return;
      }

      const newItems = [...orderedItems];
      const [moved] = newItems.splice(sourceIdx, 1);
      newItems.splice(targetIdx, 0, moved);
      setOrderedItems(newItems);
      setDraggingIdx(null);
      setOverIdx(null);

      const orderedIds = newItems.map((item) => String(item[primaryKeyField]));
      await onReorder(orderedIds);
    },
    [orderedItems, primaryKeyField, onReorder],
  );

  return (
    <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-2 dark:border-gray-700 dark:bg-gray-800">
      {orderedItems.map((item, idx) => {
        const id = String(item[primaryKeyField]);
        const label = String(item[displayField] || id);

        return (
          <div
            key={id}
            draggable
            onDragStart={() => handleDragStart(idx)}
            onDragOver={(e) => handleDragOver(e, idx)}
            onDrop={() => handleDrop(idx)}
            onDragEnd={() => {
              setDraggingIdx(null);
              setOverIdx(null);
            }}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${
              draggingIdx === idx ? "opacity-50" : ""
            } ${overIdx === idx ? "border-t-2 border-directus-purple" : "border-t-2 border-transparent"} hover:bg-gray-50 dark:hover:bg-gray-700`}
          >
            <span className="cursor-grab text-gray-400 active:cursor-grabbing">
              <GripVertical size={14} />
            </span>
            <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-500 dark:bg-gray-700">
              {(item[sortField] as number) ?? idx + 1}
            </span>
            <Link
              href={`/collections/${collection}/${id}`}
              className="flex-1 text-sm text-gray-800 hover:text-directus-purple dark:text-gray-200"
            >
              {label}
            </Link>
          </div>
        );
      })}
    </div>
  );
}
