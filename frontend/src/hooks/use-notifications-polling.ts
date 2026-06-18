'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface NotificationData {
	id: string;
	subject: string;
	message: string | null;
	timestamp: string;
}

export function useNotificationsPolling(interval = 30000) {
	const [unreadCount, setUnreadCount] = useState(0);
	const [latestNotification, setLatestNotification] = useState<NotificationData | null>(null);
	const lastSeenId = useRef<string | null>(null);

	const check = useCallback(async () => {
		try {
			const res = await fetch('/api/notifications?limit=1');

			if (res.ok) {
				const json = await res.json();
				setUnreadCount(json.total || 0);

				const newest = json.data?.[0];

				if (newest && newest.id !== lastSeenId.current) {
					if (lastSeenId.current !== null) {
						setLatestNotification(newest);
					}

					lastSeenId.current = newest.id;
				}
			}
		} catch {}
	}, []);

	useEffect(() => {
		check();
		const timer = setInterval(check, interval);
		return () => clearInterval(timer);
	}, [check, interval]);

	const clearLatest = useCallback(() => {
		setLatestNotification(null);
	}, []);

	return { unreadCount, latestNotification, clearLatest };
}
