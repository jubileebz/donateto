import { NextRequest, NextResponse } from 'next/server';
import * as jose from 'jose';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'default-secret');

export async function middleware(req: NextRequest) {
  const sessionCookie = req.cookies.get('session');

  if (!sessionCookie) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  try {
    await jose.jwtVerify(sessionCookie.value, secret);
    return NextResponse.next();
  } catch (err) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }
}

export const config = {
  matcher: '/admin/:path*',
};
