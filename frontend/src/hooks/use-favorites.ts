'use client';

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'directus_favorites';

export function useFavorites() {
	const [favorites, setFavorites] = useState<string[]>([]);

	useEffect(() => {
		const stored = localStorage.getItem(STORAGE_KEY);

		if (stored) {
			try {
				setFavorites(JSON.parse(stored));
			} catch {
				// invalid JSON
			}
		}
	}, []);

	const toggleFavorite = useCallback((collection: string) => {
		setFavorites((prev) => {
			const next = prev.includes(collection) ? prev.filter((c) => c !== collection) : [...prev, collection];
			localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
			return next;
		});
	}, []);

	const isFavorite = useCallback((collection: string) => favorites.includes(collection), [favorites]);

	return { favorites, toggleFavorite, isFavorite };
}
