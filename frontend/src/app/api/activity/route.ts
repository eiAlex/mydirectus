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
	const limit = searchParams.get('limit') || '50';
	const filter = searchParams.get('filter') || '';

	const offset = (parseInt(page) - 1) * parseInt(limit);

	let url = `${DIRECTUS_URL}/activity?sort=-timestamp&limit=${limit}&offset=${offset}&fields=*,user.first_name,user.last_name,user.email&meta=filter_count`;

	if (filter) {
		url += `&filter=${encodeURIComponent(filter)}`;
	}

	try {
		const res = await fetch(url, {
			headers: { Authorization: `Bearer ${token}` },
		});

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
