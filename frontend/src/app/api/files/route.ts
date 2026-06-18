import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const searchParams = request.nextUrl.searchParams;
	const limit = searchParams.get('limit') || '50';
	const page = searchParams.get('page') || '1';
	const folder = searchParams.get('folder') || '';
	const search = searchParams.get('search') || '';

	const queryParams = new URLSearchParams({
		limit,
		page,
		meta: 'total_count',
		sort: '-uploaded_on',
	});

	if (search) queryParams.set('search', search);
	if (folder) queryParams.set('filter[folder][_eq]', folder);
	else queryParams.set('filter[folder][_null]', 'true');

	try {
		const res = await fetch(`${DIRECTUS_URL}/files?${queryParams.toString()}`, {
			headers: { Authorization: `Bearer ${token}` },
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

export async function POST(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const formData = await request.formData();

		const res = await fetch(`${DIRECTUS_URL}/files`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}` },
			body: formData,
		});

		if (!res.ok) {
			const error = await res.json();
			return NextResponse.json({ error: error.errors?.[0]?.message || 'Upload failed' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
