'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseFetchOptions {
	enabled?: boolean;
	revalidateOnFocus?: boolean;
	dedupingInterval?: number;
}

interface UseFetchResult<T> {
	data: T | null;
	error: string | null;
	loading: boolean;
	refetch: () => Promise<void>;
}

const cache = new Map<string, { data: unknown; timestamp: number }>();

export function useFetch<T>(url: string | null, options: UseFetchOptions = {}): UseFetchResult<T> {
	const { enabled = true, revalidateOnFocus = false, dedupingInterval = 2000 } = options;
	const [data, setData] = useState<T | null>(null);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const abortRef = useRef<AbortController | null>(null);

	const fetchData = useCallback(async () => {
		if (!url) return;

		const cached = cache.get(url);

		if (cached && Date.now() - cached.timestamp < dedupingInterval) {
			setData(cached.data as T);
			return;
		}

		abortRef.current?.abort();
		const controller = new AbortController();
		abortRef.current = controller;

		setLoading(true);
		setError(null);

		try {
			const res = await fetch(url, { signal: controller.signal });
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const json = await res.json();
			cache.set(url, { data: json, timestamp: Date.now() });
			setData(json);
		} catch (err) {
			if (err instanceof Error && err.name !== 'AbortError') {
				setError(err.message);
			}
		} finally {
			setLoading(false);
		}
	}, [url, dedupingInterval]);

	useEffect(() => {
		if (enabled) fetchData();
		return () => abortRef.current?.abort();
	}, [enabled, fetchData]);

	useEffect(() => {
		if (!revalidateOnFocus) return;

		function handleFocus() {
			fetchData();
		}

		window.addEventListener('focus', handleFocus);
		return () => window.removeEventListener('focus', handleFocus);
	}, [revalidateOnFocus, fetchData]);

	return { data, error, loading, refetch: fetchData };
}
