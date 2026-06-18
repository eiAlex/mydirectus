import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

const DIRECTUS_URL = process.env.NEXT_PUBLIC_DIRECTUS_URL || 'http://localhost:8055';

const publicPaths = ['/login', '/reset-password', '/shared'];

export async function middleware(request: NextRequest) {
	const { pathname } = request.nextUrl;

	if (publicPaths.some((path) => pathname.startsWith(path))) {
		return NextResponse.next();
	}

	if (pathname.startsWith('/api/auth')) {
		return NextResponse.next();
	}

	if (pathname.startsWith('/api/')) {
		return NextResponse.next();
	}

	const token = request.cookies.get('directus_token')?.value;
	const refreshToken = request.cookies.get('directus_refresh_token')?.value;

	if (token) {
		return NextResponse.next();
	}

	if (!refreshToken) {
		const loginUrl = new URL('/login', request.url);
		loginUrl.searchParams.set('redirect', pathname);
		return NextResponse.redirect(loginUrl);
	}

	try {
		const res = await fetch(`${DIRECTUS_URL}/auth/refresh`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ refresh_token: refreshToken, mode: 'json' }),
		});

		if (!res.ok) {
			const loginUrl = new URL('/login', request.url);
			loginUrl.searchParams.set('redirect', pathname);
			const response = NextResponse.redirect(loginUrl);
			response.cookies.delete('directus_token');
			response.cookies.delete('directus_refresh_token');
			return response;
		}

		const data = await res.json();
		const { access_token, refresh_token: newRefreshToken, expires } = data.data;

		const response = NextResponse.next();

		response.cookies.set('directus_token', access_token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/',
			maxAge: Math.floor(expires / 1000),
		});

		response.cookies.set('directus_refresh_token', newRefreshToken, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			path: '/',
			maxAge: 60 * 60 * 24 * 7,
		});

		return response;
	} catch {
		const loginUrl = new URL('/login', request.url);
		loginUrl.searchParams.set('redirect', pathname);
		return NextResponse.redirect(loginUrl);
	}
}

export const config = {
	matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
