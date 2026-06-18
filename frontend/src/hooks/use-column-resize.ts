'use client';

import { useCallback, useRef, useState } from 'react';

export function useColumnResize(columnCount: number, defaultWidth = 150) {
	const [widths, setWidths] = useState<number[]>(Array(columnCount).fill(defaultWidth));
	const startX = useRef(0);
	const startWidth = useRef(0);
	const resizingCol = useRef(-1);

	const handleMouseDown = useCallback(
		(colIndex: number, e: React.MouseEvent) => {
			e.preventDefault();
			e.stopPropagation();
			startX.current = e.clientX;
			startWidth.current = widths[colIndex] || defaultWidth;
			resizingCol.current = colIndex;

			function handleMouseMove(ev: MouseEvent) {
				const diff = ev.clientX - startX.current;
				const newWidth = Math.max(80, startWidth.current + diff);

				setWidths((prev) => {
					const next = [...prev];
					next[colIndex] = newWidth;
					return next;
				});
			}

			function handleMouseUp() {
				document.removeEventListener('mousemove', handleMouseMove);
				document.removeEventListener('mouseup', handleMouseUp);
				resizingCol.current = -1;
			}

			document.addEventListener('mousemove', handleMouseMove);
			document.addEventListener('mouseup', handleMouseUp);
		},
		[widths, defaultWidth],
	);

	const resetWidths = useCallback(
		(count: number) => {
			setWidths(Array(count).fill(defaultWidth));
		},
		[defaultWidth],
	);

	return { widths, handleMouseDown, resetWidths };
}
