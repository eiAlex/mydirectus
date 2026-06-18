import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.DIRECTUS_URL || 'http://localhost:8055';

export async function GET() {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const [infoRes, healthRes] = await Promise.all([
			fetch(`${DIRECTUS_URL}/server/info`, {
				headers: { Authorization: `Bearer ${token}` },
			}),
			fetch(`${DIRECTUS_URL}/server/health`, {
				headers: { Authorization: `Bearer ${token}` },
			}),
		]);

		const info = infoRes.ok ? await infoRes.json() : null;
		const health = healthRes.ok ? await healthRes.json() : null;

		return NextResponse.json({ info: info?.data, health });
	} catch {
		return NextResponse.json({ error: 'Erro ao buscar info do servidor' }, { status: 500 });
	}
}
