import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const searchParams = request.nextUrl.searchParams;

	const queryParams = new URLSearchParams();
	const hasAggregate = Array.from(searchParams.keys()).some((k) => k.startsWith('aggregate'));

	if (!hasAggregate) {
		if (!searchParams.has('limit')) queryParams.set('limit', '25');
		if (!searchParams.has('page')) queryParams.set('page', '1');
		if (!searchParams.has('meta')) queryParams.set('meta', 'total_count,filter_count');
	}

	searchParams.forEach((value, key) => {
		queryParams.append(key, value);
	});

	try {
		const res = await fetch(`${DIRECTUS_URL}/items/${collection}?${queryParams.toString()}`, {
			headers: { Authorization: `Bearer ${token}` },
			cache: 'no-store',
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to fetch' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data);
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

		const res = await fetch(`${DIRECTUS_URL}/items/${collection}`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const error = await res.json();
			return NextResponse.json(
				{ error: error.errors?.[0]?.message || 'Failed to create item' },
				{ status: res.status },
			);
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
