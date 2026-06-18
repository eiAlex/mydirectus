'use client';

import { useCallback, useState } from 'react';

export function useListNavigation(itemCount: number, onSelect?: (index: number) => void) {
	const [focusedIndex, setFocusedIndex] = useState(-1);

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => {
			switch (e.key) {
				case 'ArrowDown':
					e.preventDefault();
					setFocusedIndex((prev) => Math.min(prev + 1, itemCount - 1));
					break;
				case 'ArrowUp':
					e.preventDefault();
					setFocusedIndex((prev) => Math.max(prev - 1, 0));
					break;
				case 'Enter':
					e.preventDefault();
					if (focusedIndex >= 0) onSelect?.(focusedIndex);
					break;
				case 'Escape':
					setFocusedIndex(-1);
					break;
			}
		},
		[focusedIndex, itemCount, onSelect],
	);

	const resetFocus = useCallback(() => setFocusedIndex(-1), []);

	return { focusedIndex, setFocusedIndex, handleKeyDown, resetFocus };
}
