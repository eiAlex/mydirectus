'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseAutosaveOptions {
	data: Record<string, unknown>;
	onSave: (data: Record<string, unknown>) => Promise<void>;
	delay?: number;
	enabled?: boolean;
}

export function useAutosave({ data, onSave, delay = 3000, enabled = true }: UseAutosaveOptions) {
	const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
	const lastSaved = useRef<string>(JSON.stringify(data));
	const timeoutRef = useRef<NodeJS.Timeout | null>(null);

	const save = useCallback(async () => {
		const current = JSON.stringify(data);
		if (current === lastSaved.current) return;

		setStatus('saving');

		try {
			await onSave(data);
			lastSaved.current = current;
			setStatus('saved');
			setTimeout(() => setStatus('idle'), 2000);
		} catch {
			setStatus('error');
		}
	}, [data, onSave]);

	useEffect(() => {
		if (!enabled) return;

		const current = JSON.stringify(data);
		if (current === lastSaved.current) return;

		if (timeoutRef.current) clearTimeout(timeoutRef.current);
		timeoutRef.current = setTimeout(save, delay);

		return () => {
			if (timeoutRef.current) clearTimeout(timeoutRef.current);
		};
	}, [data, delay, enabled, save]);

	return { status, save };
}
