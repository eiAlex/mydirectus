"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";

interface MapPickerProps {
  value: { lat: number; lng: number } | null;
  onChange: (value: { lat: number; lng: number } | null) => void;
  label?: string;
}

export function MapPicker({ value, onChange, label }: MapPickerProps) {
  const [lat, setLat] = useState(value?.lat?.toString() || "");
  const [lng, setLng] = useState(value?.lng?.toString() || "");

  function handleUpdate() {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    if (!isNaN(latNum) && !isNaN(lngNum)) {
      onChange({ lat: latNum, lng: lngNum });
    }
  }

  function handleGetLocation() {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newLat = pos.coords.latitude.toFixed(6);
        const newLng = pos.coords.longitude.toFixed(6);
        setLat(newLat);
        setLng(newLng);
        onChange({ lat: parseFloat(newLat), lng: parseFloat(newLng) });
      },
      () => {
      },
    );
  }

  return (
    <div>
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <div className="space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-0.5 block text-xs text-gray-500">Latitude</label>
            <input
              type="number"
              step="any"
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              onBlur={handleUpdate}
              placeholder="-23.5505"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="mb-0.5 block text-xs text-gray-500">Longitude</label>
            <input
              type="number"
              step="any"
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              onBlur={handleUpdate}
              placeholder="-46.6333"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 font-mono text-sm focus:border-directus-purple focus:outline-none focus:ring-1 focus:ring-directus-purple dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={handleGetLocation}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs text-gray-600 hover:border-directus-purple hover:text-directus-purple dark:border-gray-700 dark:text-gray-400"
        >
          <MapPin size={12} />
          Usar localização atual
        </button>
        {value && (
          <div className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-400">
            <MapPin size={12} className="mr-1 inline text-directus-purple" />
            {value.lat.toFixed(4)}, {value.lng.toFixed(4)}
          </div>
        )}
      </div>
    </div>
  );
}
