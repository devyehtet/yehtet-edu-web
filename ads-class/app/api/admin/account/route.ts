import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { changeAccount, getAccount, isAdmin } from '@/lib/access';
import type { Change } from '@/lib/access';
import { COOKIE, readSession, signReset } from '@/lib/session';

/*
 * The admin page's buttons post here: add or take back a month, give or end lifetime, or make a password reset
 * link. Only the teacher's emails (ADMIN_EMAILS) may use it. The answer goes back to /admin/ in the address.
 */
const CHANGES: Change[] = ['month', 'takeMonth', 'lifetime', 'endLifetime'];

export async function POST(request: Request) {
  const session = await readSession((await cookies()).get(COOKIE)?.value);
  if (!session || !isAdmin(session.email)) return new NextResponse('Not allowed', { status: 403 });
  const form = await request.formData();
  const id = String(form.get('id') ?? '');
  const action = String(form.get('action') ?? '');
  const back = (q: Record<string, string>) => NextResponse.redirect(new URL(`/admin/?${new URLSearchParams(q)}`, request.url), 303);
  if (!id) return back({ error: '1' });

  if (action === 'reset') {
    const account = await getAccount(id);
    if (!account || account === 'down') return back({ error: '1' });
    return back({ reset: await signReset(account.id, account.resetV), for: account.email });
  }
  if (!CHANGES.includes(action as Change)) return back({ error: '1' });
  /* The teacher's own account stays lifetime, so the admin page cannot lock its own owner out. */
  if (action === 'endLifetime' || action === 'takeMonth') {
    const target = await getAccount(id);
    if (target && target !== 'down' && isAdmin(target.email)) return back({ error: 'self' });
  }
  const account = await changeAccount(id, action as Change);
  return account ? back({ done: account.email, did: action }) : back({ error: '1' });
}
