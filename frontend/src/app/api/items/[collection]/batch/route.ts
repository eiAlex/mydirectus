import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const body = await request.json();
		const { keys, data } = body;

		if (!keys || !Array.isArray(keys) || !data) {
			return NextResponse.json({ error: 'Missing keys or data' }, { status: 400 });
		}

		const res = await fetch(`${DIRECTUS_URL}/items/${collection}`, {
			method: 'PATCH',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ keys, data }),
		});

		if (!res.ok) {
			const err = await res.json().catch(() => ({}));
			return NextResponse.json({ error: err.errors?.[0]?.message || 'Batch update failed' }, { status: res.status });
		}

		const result = await res.json();
		return NextResponse.json(result.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const body = await request.json();
		const { keys } = body;

		if (!keys || !Array.isArray(keys)) {
			return NextResponse.json({ error: 'Missing keys' }, { status: 400 });
		}

		const res = await fetch(`${DIRECTUS_URL}/items/${collection}`, {
			method: 'DELETE',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(keys),
		});

		if (!res.ok) {
			const err = await res.json().catch(() => ({}));
			return NextResponse.json({ error: err.errors?.[0]?.message || 'Batch delete failed' }, { status: res.status });
		}

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
