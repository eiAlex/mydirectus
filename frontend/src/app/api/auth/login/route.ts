import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/auth/login`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email: body.email,
				password: body.password,
				mode: 'json',
			}),
		});

		if (!res.ok) {
			const error = await res.json();
			return NextResponse.json({ error: error.errors?.[0]?.message || 'Credenciais inválidas' }, { status: 401 });
		}

		const data = await res.json();
		const { access_token, refresh_token, expires } = data.data;

		const cookieStore = await cookies();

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
		return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
	}
}
