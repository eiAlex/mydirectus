'use client';

import { useCallback, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';

export function useTheme() {
	const [theme, setThemeState] = useState<Theme>('system');

	useEffect(() => {
		const stored = localStorage.getItem('directus_theme') as Theme | null;

		if (stored) {
			setThemeState(stored);
			applyTheme(stored);
		} else {
			applyTheme('system');
		}
	}, []);

	const setTheme = useCallback((newTheme: Theme) => {
		setThemeState(newTheme);
		localStorage.setItem('directus_theme', newTheme);
		applyTheme(newTheme);
	}, []);

	return { theme, setTheme };
}

function applyTheme(theme: Theme) {
	const root = document.documentElement;

	if (theme === 'dark') {
		root.classList.add('dark');
	} else if (theme === 'light') {
		root.classList.remove('dark');
	} else {
		const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

		if (prefersDark) {
			root.classList.add('dark');
		} else {
			root.classList.remove('dark');
		}
	}
}
