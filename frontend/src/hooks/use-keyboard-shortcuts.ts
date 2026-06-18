'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const shortcuts: Record<string, string> = {
	d: '/dashboard',
	c: '/collections',
	f: '/files',
	u: '/users',
	i: '/insights',
	a: '/activity',
	s: '/settings',
};

export function useKeyboardShortcuts() {
	const router = useRouter();

	useEffect(() => {
		function handleKeyDown(e: KeyboardEvent) {
			if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
				const target = e.target as HTMLElement;

				if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
					return;
				}

				const route = shortcuts[e.key.toLowerCase()];

				if (route) {
					e.preventDefault();
					router.push(route);
				}
			}
		}

		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [router]);
}
