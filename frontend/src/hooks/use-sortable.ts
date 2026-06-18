'use client';

import { useCallback, useRef, useState } from 'react';

export function useSortable<T>(items: T[], onReorder: (items: T[]) => void) {
	const [dragIndex, setDragIndex] = useState<number | null>(null);
	const [overIndex, setOverIndex] = useState<number | null>(null);
	const dragNode = useRef<HTMLElement | null>(null);

	const handleDragStart = useCallback((index: number, e: React.DragEvent<HTMLElement>) => {
		setDragIndex(index);
		dragNode.current = e.currentTarget;
		e.dataTransfer.effectAllowed = 'move';
	}, []);

	const handleDragOver = useCallback(
		(index: number, e: React.DragEvent) => {
			e.preventDefault();
			e.dataTransfer.dropEffect = 'move';
			if (dragIndex === null || index === dragIndex) return;
			setOverIndex(index);
		},
		[dragIndex],
	);

	const handleDrop = useCallback(
		(index: number) => {
			if (dragIndex === null || dragIndex === index) {
				setDragIndex(null);
				setOverIndex(null);
				return;
			}

			const newItems = [...items];
			const [moved] = newItems.splice(dragIndex, 1);
			newItems.splice(index, 0, moved);
			onReorder(newItems);
			setDragIndex(null);
			setOverIndex(null);
		},
		[dragIndex, items, onReorder],
	);

	const handleDragEnd = useCallback(() => {
		setDragIndex(null);
		setOverIndex(null);
	}, []);

	return {
		dragIndex,
		overIndex,
		handleDragStart,
		handleDragOver,
		handleDrop,
		handleDragEnd,
	};
}
