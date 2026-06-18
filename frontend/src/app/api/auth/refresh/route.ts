import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST() {
	try {
		const cookieStore = await cookies();
		const refreshToken = cookieStore.get('directus_refresh_token')?.value;

		if (!refreshToken) {
			return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
		}

		const res = await fetch(`${DIRECTUS_URL}/auth/refresh`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				refresh_token: refreshToken,
				mode: 'json',
			}),
		});

		if (!res.ok) {
			cookieStore.delete('directus_token');
			cookieStore.delete('directus_refresh_token');
			return NextResponse.json({ error: 'Refresh failed' }, { status: 401 });
		}

		const data = await res.json();
		const { access_token, refresh_token, expires } = data.data;

		cookieStore.set('directus_token', access_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/',
			maxAge: Math.floor(expires / 1000),
		});

		cookieStore.set('directus_refresh_token', refresh_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/',
			maxAge: 60 * 60 * 24 * 7,
		});

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}
