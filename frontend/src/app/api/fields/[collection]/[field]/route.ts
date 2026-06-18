import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function PATCH(
	request: NextRequest,
	{ params }: { params: Promise<{ collection: string; field: string }> },
) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection, field } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/fields/${collection}/${field}`, {
			method: 'PATCH',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const err = await res.json();
			return NextResponse.json(
				{ error: err.errors?.[0]?.message || 'Erro ao atualizar campo' },
				{ status: res.status },
			);
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ collection: string; field: string }> },
) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection, field } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
	}

	try {
		const res = await fetch(`${DIRECTUS_URL}/fields/${collection}/${field}`, {
			method: 'DELETE',
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!res.ok) {
			const err = await res.json().catch(() => ({}));
			return NextResponse.json(
				{ error: (err as { errors?: { message: string }[] }).errors?.[0]?.message || 'Erro ao excluir campo' },
				{ status: res.status },
			);
		}

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
	}
}
