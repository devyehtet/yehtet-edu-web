import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { extendAccount, isAdmin } from '@/lib/access';
import { COOKIE, readSession } from '@/lib/session';

/** The admin page's "add a month" button posts here. Only the teacher's emails (ADMIN_EMAILS) may use it. */
export async function POST(request: Request) {
  const session = await readSession((await cookies()).get(COOKIE)?.value);
  if (!session || !isAdmin(session.email)) return new NextResponse('Not allowed', { status: 403 });
  const id = String((await request.formData()).get('id') ?? '');
  const account = id ? await extendAccount(id) : null;
  const q = account ? `done=${encodeURIComponent(account.email)}` : 'error=1';
  return NextResponse.redirect(new URL(`/admin/?${q}`, request.url), 303);
}
