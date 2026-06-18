'use client';

import { useCallback, useEffect, useState } from 'react';
import { getLocale, setLocale, t as translate } from '@/lib/i18n';

export function useI18n() {
	const [locale, setCurrentLocale] = useState(getLocale());

	useEffect(() => {
		const saved = localStorage.getItem('directus_locale');

		if (saved) {
			setLocale(saved);
			setCurrentLocale(saved);
		}
	}, []);

	const changeLocale = useCallback((newLocale: string) => {
		setLocale(newLocale);
		setCurrentLocale(newLocale);
		localStorage.setItem('directus_locale', newLocale);
	}, []);

	const t = useCallback(
		(key: string, params?: Record<string, string | number>) => translate(key, params),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[locale],
	);

	return { locale, changeLocale, t };
}
