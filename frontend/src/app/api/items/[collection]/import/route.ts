import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

export async function POST(request: NextRequest, { params }: { params: Promise<{ collection: string }> }) {
	const cookieStore = await cookies();
	const token = cookieStore.get('directus_token')?.value;
	const { collection } = await params;

	if (!token) {
		return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
	}

	try {
		const formData = await request.formData();
		const file = formData.get('file') as File | null;

		if (!file) {
			return NextResponse.json({ error: 'No file provided' }, { status: 400 });
		}

		const uploadForm = new FormData();
		uploadForm.append('file', file);

		const res = await fetch(`${DIRECTUS_URL}/utils/import/${collection}`, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}` },
			body: uploadForm,
		});

		if (!res.ok) {
			const errData = await res.json().catch(() => ({}));
			return NextResponse.json({ error: errData.errors?.[0]?.message || 'Failed to import' }, { status: res.status });
		}

		return NextResponse.json({ success: true });
	} catch {
		return NextResponse.json({ error: 'Server error' }, { status: 500 });
	}
}
