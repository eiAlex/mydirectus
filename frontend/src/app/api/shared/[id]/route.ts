import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;

	try {
		const body = await request.json();
		const password = body.password || null;

		const authRes = await fetch(`${DIRECTUS_URL}/shares/auth`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ share: id, password }),
		});

		if (!authRes.ok) {
			const err = await authRes.json().catch(() => ({}));
			const message = err.errors?.[0]?.message || 'Acesso negado';
			return NextResponse.json({ error: message }, { status: authRes.status });
		}

		const authData = await authRes.json();
		const shareToken = authData.data?.access_token;

		if (!shareToken) {
			return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
		}

		const infoRes = await fetch(`${DIRECTUS_URL}/shares/info/${id}`, {
			headers: { Authorization: `Bearer ${shareToken}` },
		});

		if (!infoRes.ok) {
			return NextResponse.json({ error: 'Share não encontrado' }, { status: 404 });
		}

		const shareInfo = await infoRes.json();
		const share = shareInfo.data;

		const itemRes = await fetch(`${DIRECTUS_URL}/items/${share.collection}/${share.item}`, {
			headers: { Authorization: `Bearer ${shareToken}` },
		});

		if (!itemRes.ok) {
			return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 });
		}

		const itemData = await itemRes.json();

		return NextResponse.json({
			share: {
				id: share.id,
				collection: share.collection,
				item: share.item,
				name: share.name,
			},
			item: itemData.data,
		});
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
