import { NextResponse } from 'next/server';
import { base } from '@/lib/lang';
import { clearSession } from '@/lib/sessionCookie';

/** The log out button posts here: the cookie is removed and the learner lands on the welcome page. */
export async function POST(request: Request) {
  const form = await request.formData();
  const lang = form.get('lang') === 'en' ? 'en' : form.get('lang') === 'shn' ? 'shn' : 'my';
  const res = NextResponse.redirect(new URL(`${base(lang)}/`, request.url), 303);
  clearSession(res);
  return res;
}
