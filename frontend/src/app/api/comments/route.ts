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

	if (!collection || !item) {
		return NextResponse.json({ error: 'collection and item are required' }, { status: 400 });
	}

	try {
		const res = await fetch(
			`${DIRECTUS_URL}/activity?filter[collection][_eq]=${collection}&filter[item][_eq]=${item}&filter[action][_eq]=comment&sort=-timestamp&fields=*,user.first_name,user.last_name,user.email`,
			{
				headers: { Authorization: `Bearer ${token}` },
			},
		);

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to fetch' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data || []);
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
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/activity/comment`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to create' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data);
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
