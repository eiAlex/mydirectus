'use client';

import { useCallback, useState } from 'react';

export function useSelection<T extends string | number>(items: T[]) {
	const [selected, setSelected] = useState<Set<T>>(new Set());

	const toggle = useCallback((id: T) => {
		setSelected((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}, []);

	const selectAll = useCallback(() => {
		setSelected(new Set(items));
	}, [items]);

	const clear = useCallback(() => {
		setSelected(new Set());
	}, []);

	const isSelected = useCallback((id: T) => selected.has(id), [selected]);

	const isAllSelected = items.length > 0 && selected.size === items.length;
	const isPartiallySelected = selected.size > 0 && selected.size < items.length;

	return {
		selected,
		selectedArray: Array.from(selected),
		toggle,
		selectAll,
		clear,
		isSelected,
		isAllSelected,
		isPartiallySelected,
		count: selected.size,
	};
}
