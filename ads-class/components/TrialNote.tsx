'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { base, digits, langOf } from '@/lib/lang';
import { say } from '@/lib/shan';
import { isAccountPath, isPublicPath } from '@/lib/session';

const SOON_DAYS = 3;

/*
 * A thin line under the header during the free trial: days left and a link to the pay page. It turns amber in the
 * last SOON_DAYS days, and paid learners see it then too, so nobody is cut off by surprise. It reads the plain
 * ads_class_plan cookie (see lib/sessionCookie.ts), only after the page has loaded, so the saved page stays the same
 * for everyone. Lifetime accounts have no such cookie and see nothing.
 */
export function TrialNote() {
  const path = usePathname();
  const lang = langOf(path);
  const [note, setNote] = useState<{ left: number; paid: boolean } | null>(null);
  useEffect(() => {
    const m = /(?:^|; )ads_class_plan=(trial|paid)(?::|%3A)(\d+)/.exec(document.cookie);
    const left = m ? Math.max(0, Math.ceil((Number(m[2]) - Date.now()) / 86_400_000)) : 0;
    const paid = m?.[1] === 'paid';
    setNote(m && (!paid || left <= SOON_DAYS) ? { left, paid } : null);
  }, [path]);
  if (note === null || isPublicPath(path) || isAccountPath(path) || document.querySelector('main .welcome')) return null;
  const { left, paid } = note;
  return (
    <p className={left <= SOON_DAYS ? 'trial-note trial-soon' : 'trial-note'}>
      {paid ? say(lang, 'ငွေပေးထားတဲ့ လ ကုန်ဖို့ ကျန်ရက်', 'Days left in your paid month') : say(lang, 'အခမဲ့ စမ်းသုံးချိန် ကျန်ရက်', 'Free trial days left')}: <b>{digits(left, lang)}</b>{' '}
      <Link href={`${base(lang)}/pay/`}>{say(lang, 'ဆက်လေ့လာဖို့ ငွေပေးချေနည်း', 'How to pay and keep learning')}</Link>
    </p>
  );
}
