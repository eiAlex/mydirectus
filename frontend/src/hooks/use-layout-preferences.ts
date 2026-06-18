'use client';

import { useCallback, useState } from 'react';

interface LayoutPrefs {
	visibleColumns?: string[];
	layout?: 'table' | 'cards' | 'gallery' | 'kanban' | 'calendar' | 'tree' | 'map';
	sortField?: string;
	sortDir?: 'asc' | 'desc';
	pageSize?: number;
}

const STORAGE_KEY = 'directus_layout_prefs';

function loadAll(): Record<string, LayoutPrefs> {
	if (typeof window === 'undefined') return {};

	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
	} catch {
		return {};
	}
}

function saveAll(prefs: Record<string, LayoutPrefs>) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
}

export function useLayoutPreferences(collection: string) {
	const [prefs, setPrefs] = useState<LayoutPrefs>(() => {
		const all = loadAll();
		return all[collection] || {};
	});

	const updatePrefs = useCallback(
		(update: Partial<LayoutPrefs>) => {
			setPrefs((prev) => {
				const next = { ...prev, ...update };
				const all = loadAll();
				all[collection] = next;
				saveAll(all);
				return next;
			});
		},
		[collection],
	);

	const clearPrefs = useCallback(() => {
		setPrefs({});
		const all = loadAll();
		delete all[collection];
		saveAll(all);
	}, [collection]);

	return { prefs, updatePrefs, clearPrefs };
}
