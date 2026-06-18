"use client";

import { useCallback, useRef, useState } from "react";

interface ResizablePanelProps {
  defaultWidth: number;
  minWidth?: number;
  maxWidth?: number;
  side: "left" | "right";
  children: React.ReactNode;
}

export function ResizablePanel({
  defaultWidth,
  minWidth = 200,
  maxWidth = 500,
  side,
  children,
}: ResizablePanelProps) {
  const [width, setWidth] = useState(defaultWidth);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(defaultWidth);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    dragging.current = true;
    startX.current = e.clientX;
    startWidth.current = width;

    function handleMouseMove(ev: MouseEvent) {
      if (!dragging.current) return;
      const diff = side === "left"
        ? ev.clientX - startX.current
        : startX.current - ev.clientX;
      const newWidth = Math.min(maxWidth, Math.max(minWidth, startWidth.current + diff));
      setWidth(newWidth);
    }

    function handleMouseUp() {
      dragging.current = false;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    }

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  }, [width, side, minWidth, maxWidth]);

  return (
    <div className="relative flex" style={{ width }}>
      <div className="flex-1 overflow-hidden">{children}</div>
      <div
        onMouseDown={handleMouseDown}
        className={`absolute top-0 h-full w-1 cursor-col-resize hover:bg-directus-purple/30 active:bg-directus-purple/50 ${
          side === "left" ? "right-0" : "left-0"
        }`}
      />
    </div>
  );
}
