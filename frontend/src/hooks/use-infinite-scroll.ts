'use client';

import { useCallback, useEffect, useRef } from 'react';

interface UseInfiniteScrollOptions {
	hasMore: boolean;
	loading: boolean;
	onLoadMore: () => void;
	threshold?: number;
}

export function useInfiniteScroll({ hasMore, loading, onLoadMore, threshold = 200 }: UseInfiniteScrollOptions) {
	const observerRef = useRef<IntersectionObserver | null>(null);

	const sentinelRef = useCallback(
		(node: HTMLElement | null) => {
			if (loading) return;
			if (observerRef.current) observerRef.current.disconnect();

			if (!node || !hasMore) return;

			observerRef.current = new IntersectionObserver(
				(entries) => {
					if (entries[0].isIntersecting && hasMore && !loading) {
						onLoadMore();
					}
				},
				{ rootMargin: `${threshold}px` },
			);

			observerRef.current.observe(node);
		},
		[hasMore, loading, onLoadMore, threshold],
	);

	useEffect(() => {
		return () => {
			if (observerRef.current) observerRef.current.disconnect();
		};
	}, []);

	return { sentinelRef };
}
