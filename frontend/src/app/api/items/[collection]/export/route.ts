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

	const { searchParams } = new URL(request.url);
	const format = searchParams.get('format') || 'json';

	try {
		const res = await fetch(`${DIRECTUS_URL}/items/${collection}?limit=-1&export=${format}`, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed to export' }, { status: res.status });
		}

		const contentType = format === 'csv' ? 'text/csv' : 'application/json';
		const data = await res.text();

		return new NextResponse(data, {
			headers: {
				'Content-Type': contentType,
				'Content-Disposition': `attachment; filename="${collection}.${format}"`,
			},
		});
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
