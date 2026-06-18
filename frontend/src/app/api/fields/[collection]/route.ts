import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const [fieldsRes, relationsRes] = await Promise.all([
			fetch(`${DIRECTUS_URL}/fields/${collection}`, {
				headers: { Authorization: `Bearer ${token}` },
				cache: 'no-store',
			}),
			fetch(`${DIRECTUS_URL}/relations/${collection}`, {
				headers: { Authorization: `Bearer ${token}` },
				cache: 'no-store',
			}),
		]);

		if (!fieldsRes.ok) {
			return NextResponse.json({ error: 'Failed to fetch' }, { status: fieldsRes.status });
		}

		const fieldsData = await fieldsRes.json();
		const fields = fieldsData.data || [];

		let relations: { field: string; related_collection: string }[] = [];

		if (relationsRes.ok) {
			const relData = await relationsRes.json();

			relations = (relData.data || []).map((r: Record<string, unknown>) => ({
				field: r.field,
				related_collection: r.related_collection,
			}));
		}

		const enriched = fields.map((field: Record<string, unknown>) => {
			const rel = relations.find((r) => r.field === (field as { field: string }).field);

			if (rel) {
				return { ...field, relation: { related_collection: rel.related_collection } };
			}

			return field;
		});

		return NextResponse.json(enriched);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/fields/${collection}`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const err = await res.json();
			return NextResponse.json({ error: err.errors?.[0]?.message || 'Erro ao criar campo' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
