'use client';

import { useCallback, useEffect, useState } from 'react';

interface Bookmark {
	id: number;
	bookmark: string;
	collection: string | null;
	layout: string | null;
	icon: string | null;
}

export function useBookmarks() {
	const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		async function fetchBookmarks() {
			try {
				const res = await fetch('/api/presets?filter[bookmark][_nnull]=true');

				if (res.ok) {
					const data = await res.json();
					setBookmarks((Array.isArray(data) ? data : []).filter((p: Bookmark) => p.bookmark).slice(0, 10));
				}
			} catch {
				// silent
			} finally {
				setLoading(false);
			}
		}

		fetchBookmarks();
	}, []);

	const refresh = useCallback(async () => {
		try {
			const res = await fetch('/api/presets?filter[bookmark][_nnull]=true');

			if (res.ok) {
				const data = await res.json();
				setBookmarks((Array.isArray(data) ? data : []).filter((p: Bookmark) => p.bookmark).slice(0, 10));
			}
		} catch {
			// silent
		}
	}, []);

	return { bookmarks, loading, refresh };
}
