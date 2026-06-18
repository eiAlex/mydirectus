"use client";

interface ItemCountBadgeProps {
  total: number;
  filtered: number;
  selected: number;
}

export function ItemCountBadge({ total, filtered, selected }: ItemCountBadgeProps) {
  const isFiltered = filtered !== total;

  return (
    <div className="flex items-center gap-2 text-xs">
      {selected > 0 && (
        <span className="rounded-full bg-directus-purple/10 px-2 py-0.5 font-medium text-directus-purple">
          {selected} selecionado{selected > 1 ? "s" : ""}
        </span>
      )}
      {isFiltered && (
        <span className="text-gray-500">
          {filtered} de {total}
        </span>
      )}
      {!isFiltered && (
        <span className="text-gray-500">
          {total} {total === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );
}
