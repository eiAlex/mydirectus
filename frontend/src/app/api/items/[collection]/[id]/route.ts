import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(request: NextRequest, { params }: { params: Promise<{ collection: string; id: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection, id } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const searchParams = request.nextUrl.searchParams;
	const queryParams = new URLSearchParams();

	searchParams.forEach((value, key) => {
		queryParams.append(key, value);
	});

	const qs = queryParams.toString();
	const url = `${DIRECTUS_URL}/items/${collection}/${id}${qs ? `?${qs}` : ''}`;

	try {
		const res = await fetch(url, {
			headers: { Authorization: `Bearer ${token}` },
			cache: 'no-store',
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to fetch item' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ collection: string; id: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection, id } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/items/${collection}/${id}`, {
			method: 'PATCH',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const error = await res.json();
			return NextResponse.json(
				{ error: error.errors?.[0]?.message || 'Failed to update item' },
				{ status: res.status },
			);
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}

export async function DELETE(
	_request: NextRequest,
	{ params }: { params: Promise<{ collection: string; id: string }> },
) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection, id } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const res = await fetch(`${DIRECTUS_URL}/items/${collection}/${id}`, {
			method: 'DELETE',
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!res.ok) {
			const error = await res.json();
			return NextResponse.json(
				{ error: error.errors?.[0]?.message || 'Failed to delete item' },
				{ status: res.status },
			);
		}

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
