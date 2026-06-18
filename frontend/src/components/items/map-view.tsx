"use client";

import { MapPin } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

interface MapViewProps {
  collection: string;
  primaryKeyField: string;
  latField: string;
  lngField: string;
  titleField?: string;
  items: Record<string, unknown>[];
}

export function MapView({
  collection,
  primaryKeyField,
  latField,
  lngField,
  titleField,
  items,
}: MapViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const geoItems = useMemo(
    () =>
      items.filter(
        (item) => item[latField] != null && item[lngField] != null,
      ),
    [items, latField, lngField],
  );

  const bounds = useMemo(() => {
    if (geoItems.length === 0) return { minLat: 0, maxLat: 0, minLng: 0, maxLng: 0 };
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    for (const item of geoItems) {
      const lat = Number(item[latField]);
      const lng = Number(item[lngField]);
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
    }
    const latPad = (maxLat - minLat) * 0.1 || 0.01;
    const lngPad = (maxLng - minLng) * 0.1 || 0.01;
    return { minLat: minLat - latPad, maxLat: maxLat + latPad, minLng: minLng - lngPad, maxLng: maxLng + lngPad };
  }, [geoItems, latField, lngField]);

  function toSvg(lat: number, lng: number): { x: number; y: number } {
    const latRange = bounds.maxLat - bounds.minLat || 1;
    const lngRange = bounds.maxLng - bounds.minLng || 1;
    return {
      x: ((lng - bounds.minLng) / lngRange) * 760 + 20,
      y: ((bounds.maxLat - lat) / latRange) * 460 + 20,
    };
  }

  if (geoItems.length === 0) {
    return (
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center dark:border-gray-700">
        <MapPin size={32} className="mx-auto text-gray-300" />
        <p className="mt-2 text-sm text-gray-500">
          Nenhum item com coordenadas geográficas encontrado
        </p>
        <p className="mt-1 text-xs text-gray-400">
          Campos esperados: {latField}, {lngField}
        </p>
      </div>
    );
  }

  const selected = geoItems.find(
    (item) => String(item[primaryKeyField]) === selectedId,
  );

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-700">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
          {geoItems.length} ponto{geoItems.length !== 1 ? "s" : ""} no mapa
        </p>
      </div>

      <div className="relative bg-gradient-to-b from-sky-50 to-emerald-50 dark:from-gray-900 dark:to-gray-800">
        <svg viewBox="0 0 800 500" className="w-full" style={{ minHeight: "400px" }}>
          <defs>
            <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="1" stdDeviation="2" floodOpacity="0.2" />
            </filter>
          </defs>
          {geoItems.map((item) => {
            const id = String(item[primaryKeyField]);
            const lat = Number(item[latField]);
            const lng = Number(item[lngField]);
            const pos = toSvg(lat, lng);
            const isSelected = selectedId === id;

            return (
              <g key={id} onClick={() => setSelectedId(isSelected ? null : id)} className="cursor-pointer">
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isSelected ? 10 : 6}
                  fill={isSelected ? "#6644FF" : "#6644FFcc"}
                  stroke="white"
                  strokeWidth={2}
                  filter="url(#shadow)"
                  className="transition-all duration-150"
                />
                {isSelected && (
                  <text
                    x={pos.x}
                    y={pos.y - 16}
                    textAnchor="middle"
                    className="fill-gray-800 text-[11px] font-semibold dark:fill-gray-100"
                  >
                    {titleField ? String(item[titleField] || id).slice(0, 30) : id}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {selected && (
        <div className="border-t border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {titleField ? String(selected[titleField] || "Sem título") : `Item #${selected[primaryKeyField]}`}
              </p>
              <p className="text-xs text-gray-500">
                {Number(selected[latField]).toFixed(5)}, {Number(selected[lngField]).toFixed(5)}
              </p>
            </div>
            <Link
              href={`/collections/${collection}/${selected[primaryKeyField]}`}
              className="rounded-lg bg-directus-purple px-3 py-1.5 text-xs font-medium text-white hover:bg-directus-purple/90"
            >
              Abrir
            </Link>
          </div>
        </div>
      )}

      <div className="max-h-40 overflow-y-auto border-t border-gray-200 p-3 dark:border-gray-700">
        <div className="space-y-1">
          {geoItems.slice(0, 30).map((item) => {
            const id = String(item[primaryKeyField]);
            const title = titleField ? String(item[titleField] || "") : id;
            return (
              <button
                key={id}
                onClick={() => setSelectedId(selectedId === id ? null : id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selectedId === id ? "bg-directus-purple/10 text-directus-purple" : "hover:bg-gray-50 dark:hover:bg-gray-700"
                }`}
              >
                <div className="flex items-center gap-2">
                  <MapPin size={12} className={selectedId === id ? "text-directus-purple" : "text-gray-400"} />
                  <span className="text-gray-800 dark:text-gray-200">
                    {title.slice(0, 40)}
                  </span>
                </div>
                <span className="font-mono text-xs text-gray-400">
                  {Number(item[latField]).toFixed(4)}, {Number(item[lngField]).toFixed(4)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
