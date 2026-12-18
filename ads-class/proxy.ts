import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { base, langOf } from '@/lib/lang';
import { COOKIE, isPublicPath, readSession } from '@/lib/session';

/*
 * Runs on the server before every page. Signed-out visitors can open only the welcome, register and login pages.
 * The home address shows them the welcome page (see app/(my)/page.tsx); any other page sends them to login and back
 * again afterwards. The old /welcome/ address now goes to the home address.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith('/api/')) return NextResponse.next();
  const lang = langOf(pathname);
  const signedIn = (await readSession(request.cookies.get(COOKIE)?.value)) !== null;
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (/\/welcome\/?$/.test(pathname)) return go(`${base(lang)}/`);
  if (isPublicPath(pathname)) return signedIn && /\/login\/?$/.test(pathname) ? go(`${base(lang)}/`) : NextResponse.next();
  if (signedIn) return NextResponse.next();
  if (pathname === `${base(lang)}/` || pathname === base(lang)) return NextResponse.next();
  return go(`${base(lang)}/login/?next=${encodeURIComponent(pathname + search)}`);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|logos/|shan/|icon\\.svg|og-(?:my|en)(?:-[0-9]+)?\\.png|favicon\\.ico|robots\\.txt).*)'],
};
