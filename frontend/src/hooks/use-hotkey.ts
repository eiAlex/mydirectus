'use client';

import { useEffect } from 'react';

interface HotkeyOptions {
	ctrl?: boolean;
	shift?: boolean;
	alt?: boolean;
	enabled?: boolean;
}

export function useHotkey(key: string, callback: () => void, options: HotkeyOptions = {}) {
	const { ctrl = false, shift = false, alt = false, enabled = true } = options;

	useEffect(() => {
		if (!enabled) return;

		function handler(e: KeyboardEvent) {
			const target = e.target as HTMLElement;

			if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
				return;
			}

			const ctrlMatch = ctrl ? e.ctrlKey || e.metaKey : !e.ctrlKey && !e.metaKey;
			const shiftMatch = shift ? e.shiftKey : !e.shiftKey;
			const altMatch = alt ? e.altKey : !e.altKey;

			if (e.key.toLowerCase() === key.toLowerCase() && ctrlMatch && shiftMatch && altMatch) {
				e.preventDefault();
				callback();
			}
		}

		document.addEventListener('keydown', handler);
		return () => document.removeEventListener('keydown', handler);
	}, [key, callback, ctrl, shift, alt, enabled]);
}
