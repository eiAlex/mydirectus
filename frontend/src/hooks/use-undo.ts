'use client';

import { useCallback, useRef, useState } from 'react';

interface UseUndoOptions {
	maxHistory?: number;
}

export function useUndo<T>(initialValue: T, options: UseUndoOptions = {}) {
	const { maxHistory = 50 } = options;
	const [value, setValue] = useState<T>(initialValue);
	const pastRef = useRef<T[]>([]);
	const futureRef = useRef<T[]>([]);

	const set = useCallback(
		(newValue: T) => {
			setValue((current) => {
				pastRef.current = [...pastRef.current.slice(-(maxHistory - 1)), current];
				futureRef.current = [];
				return newValue;
			});
		},
		[maxHistory],
	);

	const undo = useCallback(() => {
		if (pastRef.current.length === 0) return;

		setValue((current) => {
			const previous = pastRef.current[pastRef.current.length - 1];
			pastRef.current = pastRef.current.slice(0, -1);
			futureRef.current = [current, ...futureRef.current];
			return previous;
		});
	}, []);

	const redo = useCallback(() => {
		if (futureRef.current.length === 0) return;

		setValue((current) => {
			const next = futureRef.current[0];
			futureRef.current = futureRef.current.slice(1);
			pastRef.current = [...pastRef.current, current];
			return next;
		});
	}, []);

	const canUndo = pastRef.current.length > 0;
	const canRedo = futureRef.current.length > 0;

	return { value, set, undo, redo, canUndo, canRedo };
}
