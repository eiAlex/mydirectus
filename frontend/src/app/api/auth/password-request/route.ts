import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const resetUrl = new URL('/reset-password', request.url);

		const res = await fetch(`${DIRECTUS_URL}/auth/password/request`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email: body.email,
				reset_url: resetUrl.toString() + '?token={{TOKEN}}',
			}),
		});

		if (!res.ok) {
			return NextResponse.json({ error: 'Failed' }, { status: res.status });
		}

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
