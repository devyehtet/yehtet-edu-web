import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LangSwitch, SiteNav } from '@/components/SiteNav';
import { fonts } from '@/lib/fonts';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { SITE, site } from '@/lib/site';
import '@/app/globals.css';

const TEXT = {
  my: { skip: 'အကြောင်းအရာဆီ သွားမယ်' },
  en: { skip: 'Skip to content' },
};

export const shellMetadata = (lang: Lang): Metadata => ({
  title: { default: SITE[lang].name, template: `%s | ${SITE[lang].name}` },
  description: SITE[lang].description,
});

/** The whole document around every page of one language. */
export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = TEXT[lang];
  return (
    <html lang={lang} className={fonts}>
      <body>
        <a className="skip" href="#main">{t.skip}</a>
        <header className="top">
          <Link href={`${base(lang)}/`} className="brand">{SITE[lang].name}</Link>
          <SiteNav platforms={site(lang).platforms.map((p) => p.id)} />
          <LangSwitch />
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
