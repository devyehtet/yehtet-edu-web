/** The site is written in Burmese. The same pages in English are under /en, and a draft in Shan under /shn. */
export type Lang = 'my' | 'en' | 'shn';
/** Languages the content files are written in. Shan is looked up from the Burmese: see lib/shan.ts. */
export type Written = 'my' | 'en';

/** What every link of a language starts with. */
export const base = (lang: Lang) => (lang === 'my' ? '' : `/${lang}`);
export const langOf = (path: string): Lang => {
  const first = path.split('/')[1];
  return first === 'en' || first === 'shn' ? first : 'my';
};
export const linkTo = (lang: Lang, path: string) => `${base(lang)}/${path.replace(/^\//, '')}`;
/** The same page in another language. */
export const pathIn = (path: string, lang: Lang) => `${base(lang)}${path.slice(base(langOf(path)).length)}/`.replace(/\/+$/, '/');

/** Counts in running text: ၁၀ in Burmese, 10 in English and Shan. */
export const digits = (n: number, lang: Lang) => (lang === 'my' ? String(n).replace(/\d/g, (d) => '၀၁၂၃၄၅၆၇၈၉'[+d]) : String(n));
