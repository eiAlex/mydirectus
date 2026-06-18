import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://localhost:8055';

export async function GET() {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const meRes = await fetch(`${DIRECTUS_URL}/users/me`, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!meRes.ok) {
			return NextResponse.json({ error: 'Erro ao buscar usuário' }, { status: 401 });
		}

		const me = await meRes.json();
		const userId = me.data.id;

		const res = await fetch(`${DIRECTUS_URL}/users/${userId}?fields=token`, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Erro ao buscar tokens' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json({ token: data.data?.token || null });
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}

export async function POST(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const body = await request.json();

		const meRes = await fetch(`${DIRECTUS_URL}/users/me`, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!meRes.ok) {
			return NextResponse.json({ error: 'Erro ao buscar usuário' }, { status: 401 });
		}

		const me = await meRes.json();
		const userId = me.data.id;

		const res = await fetch(`${DIRECTUS_URL}/users/${userId}`, {
			method: 'PATCH',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ token: body.token }),
		});

		if (!res.ok) {
			const err = await res.json();
			return NextResponse.json({ error: err.errors?.[0]?.message || 'Erro' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json({ token: data.data?.token || null });
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}
