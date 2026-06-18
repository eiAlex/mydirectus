"use client";

import { GripVertical } from "lucide-react";
import { useRef, useState } from "react";

interface SortableItem {
  id: string | number;
  [key: string]: unknown;
}

interface SortableListProps {
  items: SortableItem[];
  onReorder: (items: SortableItem[]) => void;
  renderItem: (item: SortableItem, index: number) => React.ReactNode;
}

export function SortableList({ items, onReorder, renderItem }: SortableListProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragItem = useRef<number | null>(null);

  function handleDragStart(index: number) {
    dragItem.current = index;
    setDragIndex(index);
  }

  function handleDragOver(e: React.DragEvent, index: number) {
    e.preventDefault();
    setOverIndex(index);
  }

  function handleDragEnd() {
    if (dragItem.current !== null && overIndex !== null && dragItem.current !== overIndex) {
      const newItems = [...items];
      const [removed] = newItems.splice(dragItem.current, 1);
      newItems.splice(overIndex, 0, removed);
      onReorder(newItems);
    }
    setDragIndex(null);
    setOverIndex(null);
    dragItem.current = null;
  }

  return (
    <div className="space-y-1">
      {items.map((item, index) => (
        <div
          key={item.id}
          draggable
          onDragStart={() => handleDragStart(index)}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragEnd={handleDragEnd}
          className={`flex items-center gap-2 rounded-lg border bg-white px-3 py-2 transition-all ${
            dragIndex === index
              ? "opacity-50 border-directus-purple"
              : overIndex === index
                ? "border-directus-purple border-dashed"
                : "border-gray-200"
          }`}
        >
          <GripVertical
            size={14}
            className="cursor-grab text-gray-400 active:cursor-grabbing"
          />
          <div className="flex-1">{renderItem(item, index)}</div>
        </div>
      ))}
    </div>
  );
}
