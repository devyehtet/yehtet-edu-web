import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { expired, getAccount } from '@/lib/access';
import { base, langOf } from '@/lib/lang';
import { COOKIE, isAccountPath, isPublicPath, readSession } from '@/lib/session';
import { clearSession, setSession } from '@/lib/sessionCookie';

/*
 * Runs on the server before every page. Signed-out visitors can open only the welcome, register and login pages.
 * The home address shows them the welcome page (see app/(my)/page.tsx); any other page sends them to login and back
 * again afterwards. The old /welcome/ address now goes to the home address.
 *
 * A signed-in learner whose trial or paid month has run out is sent to /pay/. Before that the proxy asks Supabase
 * once for the account's current end date, so a month the teacher has just added opens the lessons at once.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith('/api/')) return NextResponse.next();
  const lang = langOf(pathname);
  const session = await readSession(request.cookies.get(COOKIE)?.value);
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (/\/welcome\/?$/.test(pathname)) return go(`${base(lang)}/`);
  if (isPublicPath(pathname)) return session && /\/login\/?$/.test(pathname) ? go(`${base(lang)}/`) : NextResponse.next();
  const home = pathname === `${base(lang)}/` || pathname === base(lang);
  if (!session) return home ? NextResponse.next() : go(`${base(lang)}/login/?next=${encodeURIComponent(pathname + search)}`);
  if (isAccountPath(pathname) || !expired(session.until)) return NextResponse.next();

  const account = await getAccount(session.sub);
  if (account === null) {
    const res = go(`${base(lang)}/login/`);
    clearSession(res);
    return res;
  }
  if (account !== 'down' && !expired(account.until)) {
    const res = NextResponse.next();
    await setSession(res, { ...session, until: account.until, plan: account.plan });
    return res;
  }
  return go(`${base(lang)}/pay/`);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|logos/|shan/|icon\\.svg|og-(?:my|en)(?:-[0-9]+)?\\.png|favicon\\.ico|robots\\.txt).*)'],
};
