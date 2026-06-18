'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'directus_recent_collections';
const MAX_RECENT = 5;

export function useRecentCollections() {
	const [recent, setRecent] = useState<string[]>([]);

	useEffect(() => {
		const stored = localStorage.getItem(STORAGE_KEY);

		if (stored) {
			try {
				setRecent(JSON.parse(stored));
			} catch {
				// invalid JSON
			}
		}
	}, []);

	const addRecent = useCallback((collection: string) => {
		setRecent((prev) => {
			const filtered = prev.filter((c) => c !== collection);
			const next = [collection, ...filtered].slice(0, MAX_RECENT);
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			return next;
		});
	}, []);

	return { recent, addRecent };
}
