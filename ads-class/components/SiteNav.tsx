'use client';

import { pick, say } from '@/lib/shan';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { base, langOf, pathIn } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { isAccountPath, isPublicPath } from '@/lib/session';

const items = [
  { id: '', my: 'ပင်မ', en: 'Home', icon: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z' },
  { id: 'course', my: 'သင်ခန်းစာ', en: 'Lessons', icon: 'M5 4h9a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h10' },
  { id: 'platforms', my: 'လေ့လာရန်', en: 'Explore', icon: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z' },
  { id: 'planner', my: 'အစီအစဉ်', en: 'Planner', icon: 'M3 4h18l-7 8v7l-4 2v-9z' },
  { id: 'practice', my: 'လေ့ကျင့်', en: 'Practise', icon: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.500 12l2.500 2.500 4.500-5' },
  { id: 'progress', my: 'သင်ယူမှု', en: 'Progress', icon: 'M5 20v-7M12 20V4M19 20v-11' },
];

/** In the header on a computer, along the bottom edge on a phone. */
export function SiteNav({ platforms }: { platforms: string[] }) {
  const path = usePathname();
  const lang = langOf(path);
  if (isPublicPath(path) || isAccountPath(path)) return null;
  const first = path.split('/')[lang === 'my' ? 1 : 2] ?? '';
  const here = platforms.includes(first) || first === 'marketing' ? 'platforms' : first;
  return (
    <nav aria-label={say(lang, 'စာမျက်နှာများ', 'Pages')}>
      {items.map((x) => (
        <Link key={x.id} href={`${base(lang)}/${x.id}`} className={x.id ? undefined : 'go-home'} aria-current={x.id === here ? (x.id === first ? 'page' : 'true') : undefined}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={x.icon} /></svg>
          {pick(x, lang)}
        </Link>
      ))}
    </nav>
  );
}

/** Opens the page being read in another language. The Shan draft is not offered until a Shan reader has checked it. */
export function LangSwitch() {
  const path = usePathname();
  const lang = langOf(path);
  const others = lang === 'my' ? ['en'] as const : lang === 'en' ? ['my'] as const : ['my', 'en'] as const;
  return <>{others.map((x) => <a key={x} className="lang" href={pathIn(path, x)} lang={x} hrefLang={x}>{x === 'en' ? 'English' : 'မြန်မာ'}</a>)}</>;
}

/**
 * Before signing in: log in and register. After: a log out button that posts to the server, which removes the cookie.
 * The home address is the welcome page or the lessons home depending on the cookie, which this code cannot read, so it
 * carries both and the stylesheet shows the one that fits the page (see .on-home in globals.css).
 */
export function Account() {
  const path = usePathname();
  const lang = langOf(path);
  const home = path === `${base(lang)}/`;
  if (isPublicPath(path) || home) {
    const out = <div className={home ? 'account account-out on-home' : 'account account-out'}>
      {!/\/login\/?$/.test(path) && <Link href={`${base(lang)}/login/`}>{say(lang, 'Login ဝင်မယ်', 'Log in')}</Link>}
      {!/\/register\/?$/.test(path) && <Link className="join" href={`${base(lang)}/register/`}>{say(lang, 'စာရင်းသွင်းမယ်', 'Register')}</Link>}
    </div>;
    if (!home) return out;
    return <>{out}<AdminLink className="on-home" />{logout(lang, 'account account-in on-home')}</>;
  }
  return <><AdminLink />{logout(lang, 'account')}</>;
}

/** A link to the teacher's page, only in the teacher's browser (see ADMIN_COOKIE in lib/sessionCookie.ts). */
function AdminLink({ className }: { className?: string }) {
  const path = usePathname();
  const [admin, setAdmin] = useState(false);
  useEffect(() => setAdmin(/(?:^|; )ads_class_admin=1/.test(document.cookie)), [path]);
  if (!admin) return null;
  return <Link href="/admin/" className={['admin-link', className].filter(Boolean).join(' ')} aria-current={/^\/admin\/?$/.test(path) ? 'page' : undefined}>Admin</Link>;
}

function logout(lang: Lang, className: string) {
  return <form className={className} method="post" action="/api/logout/">
    <input type="hidden" name="lang" value={lang} />
    <button type="submit" aria-label={say(lang, 'ထွက်မယ်', 'Log out')}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" /></svg>
      <span>{say(lang, 'ထွက်မယ်', 'Log out')}</span>
    </button>
  </form>;
}
