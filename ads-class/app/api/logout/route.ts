import { NextResponse } from 'next/server';
import { base } from '@/lib/lang';
import { COOKIE } from '@/lib/session';

/** The log out button posts here: the cookie is removed and the learner lands on the welcome page. */
export async function POST(request: Request) {
  const form = await request.formData();
  const lang = form.get('lang') === 'en' ? 'en' : form.get('lang') === 'shn' ? 'shn' : 'my';
  const res = NextResponse.redirect(new URL(`${base(lang)}/welcome/`, request.url), 303);
  res.cookies.set(COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  return res;
}
