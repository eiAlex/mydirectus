'use server';

import { cookies } from 'next/headers';

export async function getToken(): Promise<string | null> {
	const cookieStore = await cookies();
	return cookieStore.get('directus_session_token')?.value ?? null;
}

export async function setTokenCookie(token: string) {
	const cookieStore = await cookies();

	cookieStore.set('directus_session_token', token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'lax',
		path: '/',
		maxAge: 60 * 60 * 24 * 7,
	});
}

export async function removeTokenCookie() {
	const cookieStore = await cookies();
	cookieStore.delete('directus_session_token');
}

export async function serverFetch(path: string, options: RequestInit = {}) {
	const token = await getToken();
	const directusUrl = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

	return fetch(`${directusUrl}${path}`, {
		...options,
		headers: {
			'Content-Type': 'application/json',
			...(token ? { Authorization: `Bearer ${token}` } : {}),
			...options.headers,
		},
	});
}
