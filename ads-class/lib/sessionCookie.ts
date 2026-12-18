import type { NextResponse } from 'next/server';
import { isAdmin } from '@/lib/access';
import { COOKIE, SESSION_DAYS, signSession } from '@/lib/session';
import type { Session } from '@/lib/session';

/*
 * Writes the signed session cookie, and a second plain cookie with only the plan and end date, which the page can
 * read to show how many trial days are left. The plain one opens nothing: the proxy goes by the signed one.
 */
export const PLAN_COOKIE = 'ads_class_plan';
/** Marks the teacher's browser so the header shows a link to /admin/. The admin page still checks the signed cookie. */
export const ADMIN_COOKIE = 'ads_class_admin';
const secure = process.env.NODE_ENV === 'production';

/** Every call writes plan details just read from Supabase, so it also stamps them with the time (at). */
export async function setSession(res: NextResponse, session: Omit<Session, 'exp' | 'at'> & { exp?: number }) {
  const exp = session.exp ?? Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const maxAge = Math.max(0, Math.floor((exp - Date.now()) / 1000));
  res.cookies.set(COOKIE, await signSession({ ...session, exp, at: Date.now() }), { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge });
  const plan = session.until == null ? '' : `${session.plan ?? 'trial'}:${session.until}`;
  res.cookies.set(PLAN_COOKIE, plan, { httpOnly: false, secure, sameSite: 'lax', path: '/', maxAge: plan ? maxAge : 0 });
  const admin = isAdmin(session.email);
  res.cookies.set(ADMIN_COOKIE, admin ? '1' : '', { httpOnly: false, secure, sameSite: 'lax', path: '/', maxAge: admin ? maxAge : 0 });
}

export function clearSession(res: NextResponse) {
  for (const name of [COOKIE, PLAN_COOKIE, ADMIN_COOKIE]) res.cookies.set(name, '', { httpOnly: name === COOKIE, secure, sameSite: 'lax', path: '/', maxAge: 0 });
}
