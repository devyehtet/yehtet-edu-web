import { NextResponse } from 'next/server';
import { createAccount } from '@/lib/access';
import { base } from '@/lib/lang';
import { secret } from '@/lib/session';
import { setSession } from '@/lib/sessionCookie';

/*
 * The register form posts here (as JSON). It makes a confirmed account with a TRIAL_DAYS trial and signs the
 * learner in at once. The form also sends a copy to Formspree from the browser, so the teacher still gets an email.
 */
const clip = (v: unknown, n: number) => String(v ?? '').trim().slice(0, n);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  const lang = body.lang === 'en' ? 'en' : body.lang === 'shn' ? 'shn' : 'my';
  const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
  if (clip(body._gotcha, 10)) return fail('down');
  if (!secret()) return fail('setup', 503);

  const email = clip(body.email, 200).toLowerCase();
  const password = String(body.password ?? '').slice(0, 200);
  const name = clip(body.name, 100);
  const phone = clip(body.phone, 40);
  if (!name || !phone || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('invalid');
  if (password.length < 8) return fail('weak');

  const made = await createAccount({
    email, password, name, phone, lang,
    city: clip(body.city, 80), track: clip(body.track, 80), message: clip(body.message, 1000),
  });
  if (!made.ok) return fail(made.error, made.error === 'down' || made.error === 'setup' ? 503 : 400);

  const res = NextResponse.json({ ok: true, next: `${base(lang)}/` });
  await setSession(res, { sub: made.account.id, email, until: made.account.until, plan: made.account.plan });
  return res;
}
