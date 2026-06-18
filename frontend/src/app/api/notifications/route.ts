import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const { searchParams } = new URL(request.url);
	const page = searchParams.get('page') || '1';
	const limit = searchParams.get('limit') || '25';
	const offset = (parseInt(page) - 1) * parseInt(limit);

	try {
		const res = await fetch(
			`${DIRECTUS_URL}/notifications?sort=-timestamp&limit=${limit}&offset=${offset}&meta=filter_count`,
			{
				headers: { Authorization: `Bearer ${token}` },
			},
		);

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to fetch' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json({
			data: data.data || [],
			total: data.meta?.filter_count || 0,
		});
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
