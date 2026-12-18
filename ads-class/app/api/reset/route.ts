import { NextResponse } from 'next/server';
import { getAccount, setPassword } from '@/lib/access';
import { base } from '@/lib/lang';
import { readReset } from '@/lib/session';
import { setSession } from '@/lib/sessionCookie';

/*
 * The password reset page posts here with the link's token and the new password. The token must still be within
 * its day, and its count must match the account's reset_v, which saving counts up, so each link works once. On success the learner is
 * logged in.
 */
export async function POST(request: Request) {
  const form = await request.formData();
  const lang = form.get('lang') === 'en' ? 'en' : form.get('lang') === 'shn' ? 'shn' : 'my';
  const token = String(form.get('t') ?? '');
  const password = String(form.get('password') ?? '').slice(0, 200);
  const back = (error: string) => NextResponse.redirect(new URL(`${base(lang)}/reset/?${new URLSearchParams({ t: token, error })}`, request.url), 303);

  const reset = await readReset(token);
  if (!reset) return back('link');
  if (password.length < 8) return back('weak');
  const account = await getAccount(reset.sub);
  if (account === 'down') return back('down');
  if (!account || account.resetV !== reset.v) return back('link');
  const changed = await setPassword(account.id, password, reset.v);
  if (!changed) return back('down');

  const res = NextResponse.redirect(new URL(`${base(lang)}/`, request.url), 303);
  await setSession(res, { sub: changed.id, email: changed.email, until: changed.until, plan: changed.plan });
  return res;
}
