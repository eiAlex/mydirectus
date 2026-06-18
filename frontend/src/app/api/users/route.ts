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
	const search = searchParams.get('search') || '';
	const role = searchParams.get('role') || '';

	const queryParams = new URLSearchParams({
		limit,
		page,
		meta: 'total_count',
		sort: 'first_name',
		'fields[]': 'id,first_name,last_name,email,avatar,status,role.name,role.id,last_access',
	});

	if (search) queryParams.set('search', search);
	if (role) queryParams.set('filter[role][_eq]', role);

	try {
		const res = await fetch(`${DIRECTUS_URL}/users?${queryParams.toString()}`, {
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
		const body = await request.json();

		const res = await fetch(`${DIRECTUS_URL}/users`, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${token}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(body),
		});

		if (!res.ok) {
			const err = await res.json();
			return NextResponse.json({ error: err.errors?.[0]?.message || 'Erro ao criar usuário' }, { status: res.status });
		}

		const data = await res.json();
		return NextResponse.json(data.data, { status: 201 });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
