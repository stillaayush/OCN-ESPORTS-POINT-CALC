import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminCookieName, verifyAdminSession } from '@/lib/auth';

export async function GET() {
  const store = await cookies();
  const token = store.get(getAdminCookieName())?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false });
  }

  try {
    const payload = await verifyAdminSession(token);
    return NextResponse.json({
      authenticated: true,
      email: payload.email,
      role: payload.role,
    });
  } catch {
    return NextResponse.json({ authenticated: false });
  }
}
