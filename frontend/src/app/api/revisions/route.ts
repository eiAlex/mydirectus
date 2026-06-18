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
	const collection = searchParams.get('collection');
	const item = searchParams.get('item');
	const limit = searchParams.get('limit') || '25';

	let url = `${DIRECTUS_URL}/revisions?sort=-id&limit=${limit}&fields=*,activity.user.first_name,activity.user.last_name,activity.action,activity.timestamp`;

	const filters: string[] = [];
	if (collection) filters.push(`filter[collection][_eq]=${collection}`);
	if (item) filters.push(`filter[item][_eq]=${item}`);
	if (filters.length > 0) url += `&${filters.join('&')}`;

	try {
		const res = await fetch(url, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to fetch' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data || []);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
