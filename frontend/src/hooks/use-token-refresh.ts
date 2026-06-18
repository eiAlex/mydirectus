'use client';

import { useCallback, useEffect, useRef } from 'react';

const REFRESH_INTERVAL = 14 * 60 * 1000; // 14 minutes (token expires in 15)

export function useTokenRefresh() {
	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

	const refresh = useCallback(async () => {
		try {
			const res = await fetch('/api/auth/refresh', { method: 'POST' });

			if (!res.ok) {
				window.location.href = '/login';
			}
		} catch {
			// silent - will retry on next interval
		}
	}, []);

	useEffect(() => {
		timerRef.current = setInterval(refresh, REFRESH_INTERVAL);

		return () => {
			if (timerRef.current) clearInterval(timerRef.current);
		};
	}, [refresh]);

	return { refresh };
}
