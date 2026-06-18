import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/operations`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const err = await res.json();
			return NextResponse.json(
				{ error: err.errors?.[0]?.message || 'Failed to create operation' },
				{ status: res.status },
			);
		}

		const data = await res.json();
		return NextResponse.json(data.data, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
