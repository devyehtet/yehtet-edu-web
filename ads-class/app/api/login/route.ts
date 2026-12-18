import { NextResponse } from 'next/server';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { COOKIE, SESSION_DAYS, safeNext, secret, signSession } from '@/lib/session';

/*
 * The login form posts here. Supabase checks the email and password; accounts are made by the teacher
 * in the Supabase dashboard, and sign-up is turned off there, so only those accounts can get in.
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

  let user: { id?: string; email?: string } | undefined;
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

  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const token = await signSession({ sub: user.id, email: user.email ?? email, exp: Date.now() + maxAge * 1000 });
  const res = NextResponse.redirect(new URL(next, request.url), 303);
  res.cookies.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge });
  return res;
}
