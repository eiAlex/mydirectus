import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function GET(request: NextRequest) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	const query = request.nextUrl.searchParams.get('q');

	if (!query || query.length < 2) {
		return NextResponse.json({ results: [] });
	}

	try {
		const collectionsRes = await fetch(`${DIRECTUS_URL}/collections`, {
			headers: { Authorization: `Bearer ${token}` },
		});

		if (!collectionsRes.ok) {
			return NextResponse.json({ results: [] });
		}

		const collectionsData = await collectionsRes.json();

		const userCollections = (collectionsData.data || [])
			.filter((c: { collection: string; meta?: { system?: boolean } }) => !c.collection.startsWith('directus_'))
			.slice(0, 5);

		const results: { collection: string; items: { id: string; display: string }[] }[] = [];

		const searches = userCollections.map(async (col: { collection: string }) => {
			try {
				const res = await fetch(
					`${DIRECTUS_URL}/items/${col.collection}?search=${encodeURIComponent(query)}&limit=3&meta=total_count`,
					{ headers: { Authorization: `Bearer ${token}` } },
				);

				if (res.ok) {
					const data = await res.json();

					const items = (data.data || []).map((item: Record<string, unknown>) => {
						const id = String(Object.values(item)[0] ?? '');

						const display =
							Object.values(item)
								.slice(0, 3)
								.filter((v) => typeof v === 'string' && v.length > 0)
								.join(' — ') || id;

						return { id, display: display.slice(0, 80) };
					});

					if (items.length > 0) {
						results.push({ collection: col.collection, items });
					}
				}
			} catch {
				// skip this collection
			}
		});

		await Promise.all(searches);

		return NextResponse.json({ results });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
