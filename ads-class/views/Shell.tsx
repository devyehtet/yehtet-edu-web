import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Account, LangSwitch, SiteNav } from '@/components/SiteNav';
import { fonts } from '@/lib/fonts';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { SITE, site } from '@/lib/site';
import '@/app/globals.css';
import '@/app/shan.css';

const TEXT = {
  my: { skip: 'အကြောင်းအရာဆီ သွားမယ်' },
  en: { skip: 'Skip to content' },
};

export const shellMetadata = (lang: Lang): Metadata => ({
  title: { default: unmarked(pick(SITE, lang).name), template: `%s | ${unmarked(pick(SITE, lang).name)}` },
  description: unmarked(pick(SITE, lang).description),
});

/** The whole document around every page of one language. */
export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = pick(TEXT, lang);
  return (
    <html lang={lang} className={fonts}>
      <body>
        <a className="skip" href="#main">{t.skip}</a>
        <header className="top">
          <Link href={`${base(lang)}/`} className="brand">{pick(SITE, lang).name}</Link>
          <SiteNav platforms={site(lang).platforms.map((p) => p.id)} />
          <LangSwitch />
          <Account />
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
