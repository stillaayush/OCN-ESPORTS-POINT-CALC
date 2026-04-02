import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookieName, verifyAdminSession } from '@/lib/auth';

export async function proxy(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const cookieToken = request.cookies.get(getAdminCookieName())?.value;

  if (!cookieToken) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    await verifyAdminSession(cookieToken);
    return NextResponse.next();
  } catch {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', request.nextUrl.pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.delete(getAdminCookieName());
    return response;
  }
}

export const config = {
  matcher: ['/admin/:path*'],
};
