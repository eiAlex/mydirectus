"use client";

import { ExternalLink, Monitor, RefreshCw, Smartphone, Tablet, X } from "lucide-react";
import { useState } from "react";

interface LivePreviewProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title?: string;
}

type DeviceMode = "desktop" | "tablet" | "mobile";

const deviceWidths: Record<DeviceMode, string> = {
  desktop: "100%",
  tablet: "768px",
  mobile: "375px",
};

export function LivePreview({ open, onClose, url, title }: LivePreviewProps) {
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [refreshKey, setRefreshKey] = useState(0);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-900/95">
      <div className="flex items-center justify-between border-b border-gray-700 px-4 py-3">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-medium text-white">
            {title || "Preview"}
          </h3>
          <div className="flex items-center rounded-lg border border-gray-600 bg-gray-800">
            <button
              onClick={() => setDevice("desktop")}
              className={`rounded-l-lg p-1.5 ${device === "desktop" ? "bg-directus-purple text-white" : "text-gray-400 hover:text-white"}`}
              title="Desktop"
            >
              <Monitor size={14} />
            </button>
            <button
              onClick={() => setDevice("tablet")}
              className={`p-1.5 ${device === "tablet" ? "bg-directus-purple text-white" : "text-gray-400 hover:text-white"}`}
              title="Tablet"
            >
              <Tablet size={14} />
            </button>
            <button
              onClick={() => setDevice("mobile")}
              className={`rounded-r-lg p-1.5 ${device === "mobile" ? "bg-directus-purple text-white" : "text-gray-400 hover:text-white"}`}
              title="Mobile"
            >
              <Smartphone size={14} />
            </button>
          </div>
          <button
            onClick={() => setRefreshKey((k) => k + 1)}
            className="rounded p-1.5 text-gray-400 hover:text-white"
            title="Recarregar"
          >
            <RefreshCw size={14} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded px-2 py-1 text-xs text-gray-400 hover:text-white"
          >
            <ExternalLink size={12} />
            Abrir em nova aba
          </a>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 items-start justify-center overflow-auto p-4">
        <div
          className="h-full rounded-lg border border-gray-700 bg-white shadow-2xl transition-all duration-300"
          style={{ width: deviceWidths[device], maxWidth: "100%" }}
        >
          <iframe
            key={refreshKey}
            src={url}
            className="h-full w-full rounded-lg"
            title="Live Preview"
            sandbox="allow-same-origin allow-scripts allow-forms"
          />
        </div>
      </div>
    </div>
  );
}
