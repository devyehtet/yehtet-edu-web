import { NextResponse } from 'next/server';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { toAccount } from '@/lib/access';
import { safeNext, secret } from '@/lib/session';
import { setSession } from '@/lib/sessionCookie';

/*
 * The login form posts here. Supabase checks the email and password. Accounts come from the register form
 * (app/api/register) or from the teacher in the Supabase dashboard; Supabase's own sign-up is turned off.
 * The cookie also carries the account's end date, so the proxy can send a learner whose time ran out to /pay/.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const lang: Lang = form.get('lang') === 'en' ? 'en' : form.get('lang') === 'shn' ? 'shn' : 'my';
  const email = String(form.get('email') ?? '').trim().toLowerCase().slice(0, 200);
  const password = String(form.get('password') ?? '').slice(0, 200);
  const next = safeNext(form.get('next'), `${base(lang)}/`);
  const back = (error: string) => {
    const q = new URLSearchParams({ error, next });
    return NextResponse.redirect(new URL(`${base(lang)}/login/?${q}`, request.url), 303);
  };

  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const anon = process.env.SUPABASE_ANON_KEY;
  if (!url || !anon || !secret()) return back('setup');
  if (!email || !password) return back('empty');

  let user: { id?: string; email?: string; app_metadata?: Record<string, unknown> } | undefined;
  try {
    const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST', cache: 'no-store',
      headers: { apikey: anon, 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (res.status === 400 || res.status === 401 || res.status === 422) return back('wrong');
    if (res.status === 429) return back('busy');
    if (!res.ok) return back('down');
    user = (await res.json()).user;
  } catch {
    return back('down');
  }
  if (!user?.id) return back('wrong');

  const account = toAccount(user);
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  await setSession(res, { sub: user.id, email: user.email ?? email, until: account.until, plan: account.plan });
  return res;
}
