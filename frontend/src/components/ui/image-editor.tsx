"use client";

import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";

interface ImageEditorProps {
  src: string;
  alt?: string;
  onSave?: (transforms: ImageTransforms) => void;
}

interface ImageTransforms {
  rotation: number;
  zoom: number;
  flipX: boolean;
  flipY: boolean;
}

export function ImageEditor({ src, alt = "", onSave }: ImageEditorProps) {
  const [transforms, setTransforms] = useState<ImageTransforms>({
    rotation: 0,
    zoom: 1,
    flipX: false,
    flipY: false,
  });

  function rotate(deg: number) {
    setTransforms((prev) => ({ ...prev, rotation: (prev.rotation + deg) % 360 }));
  }

  function zoom(delta: number) {
    setTransforms((prev) => ({
      ...prev,
      zoom: Math.max(0.25, Math.min(4, prev.zoom + delta)),
    }));
  }

  function flip(axis: "x" | "y") {
    setTransforms((prev) => ({
      ...prev,
      flipX: axis === "x" ? !prev.flipX : prev.flipX,
      flipY: axis === "y" ? !prev.flipY : prev.flipY,
    }));
  }

  function reset() {
    setTransforms({ rotation: 0, zoom: 1, flipX: false, flipY: false });
  }

  const transformStyle = `rotate(${transforms.rotation}deg) scale(${transforms.zoom}) scaleX(${transforms.flipX ? -1 : 1}) scaleY(${transforms.flipY ? -1 : 1})`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-100 dark:border-gray-700 dark:bg-gray-900" style={{ minHeight: 300 }}>
        <img
          src={src}
          alt={alt}
          className="max-h-[400px] object-contain transition-transform duration-200"
          style={{ transform: transformStyle }}
        />
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => rotate(-90)}
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
          title="Girar esquerda"
        >
          <RotateCcw size={16} />
        </button>
        <button
          type="button"
          onClick={() => rotate(90)}
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
          title="Girar direita"
        >
          <RotateCw size={16} />
        </button>
        <div className="mx-2 h-5 w-px bg-gray-200 dark:bg-gray-700" />
        <button
          type="button"
          onClick={() => zoom(0.25)}
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
          title="Zoom in"
        >
          <ZoomIn size={16} />
        </button>
        <button
          type="button"
          onClick={() => zoom(-0.25)}
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
          title="Zoom out"
        >
          <ZoomOut size={16} />
        </button>
        <div className="mx-2 h-5 w-px bg-gray-200 dark:bg-gray-700" />
        <button
          type="button"
          onClick={() => flip("x")}
          className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          Flip H
        </button>
        <button
          type="button"
          onClick={() => flip("y")}
          className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700"
        >
          Flip V
        </button>
        <div className="mx-2 h-5 w-px bg-gray-200 dark:bg-gray-700" />
        <button
          type="button"
          onClick={reset}
          className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-500 hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700"
        >
          Reset
        </button>
        {onSave && (
          <button
            type="button"
            onClick={() => onSave(transforms)}
            className="rounded-lg bg-directus-purple px-3 py-1.5 text-xs font-medium text-white hover:bg-directus-purple-dark"
          >
            Salvar
          </button>
        )}
      </div>

      <div className="text-center text-xs text-gray-400">
        Zoom: {Math.round(transforms.zoom * 100)}% · Rotação: {transforms.rotation}°
      </div>
    </div>
  );
}
