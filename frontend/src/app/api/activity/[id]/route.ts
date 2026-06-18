import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { id } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const res = await fetch(
			`${DIRECTUS_URL}/activity/${id}?fields=*,user.id,user.first_name,user.last_name,user.email,revisions`,
			{ headers: { Authorization: `Bearer ${token}` } },
		);

		if (!res.ok) {
			return NextResponse.json({ error: 'Não encontrado' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}
