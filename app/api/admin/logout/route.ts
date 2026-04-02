import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAdminCookieName } from '@/lib/auth';

export async function POST() {
  const store = await cookies();
  store.delete(getAdminCookieName());
  return NextResponse.json({ ok: true });
}
