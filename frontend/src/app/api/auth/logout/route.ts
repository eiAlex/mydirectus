import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST() {
	const cookieStore = await cookies();
	const refreshToken = cookieStore.get('directus_refresh_token')?.value;

	if (refreshToken) {
		try {
			await fetch(`${DIRECTUS_URL}/auth/logout`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ refresh_token: refreshToken }),
			});
		} catch {
			// continue with local cleanup
		}
	}

	cookieStore.delete('directus_token');
	cookieStore.delete('directus_refresh_token');

	return NextResponse.json({ success: true });
}
