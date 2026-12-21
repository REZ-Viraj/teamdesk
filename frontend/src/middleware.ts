
import { NextRequest, NextResponse } from 'next/server';

const AUTH_ROUTES = ['/login', '/register'];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get('teamdesk_token')?.value;

  const isAuthRoute = AUTH_ROUTES.includes(pathname);

  const isExpiredSessionRedirect =
    pathname === '/login' &&
    request.nextUrl.searchParams.has('redirect');

  // Logged-in users should not visit login or register.
  // Allow login with a redirect parameter for expired sessions.
  if (token && isAuthRoute && !isExpiredSessionRedirect) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Guests cannot access protected pages.
  if (!token && !isAuthRoute) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', `${pathname}${search}`);

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map)$).*)',
  ],
};
