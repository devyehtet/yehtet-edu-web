/** The site is written in Burmese. The same pages in English are under /en. */
export type Lang = 'my' | 'en';

/** What every link of a language starts with. */
export const base = (lang: Lang) => (lang === 'en' ? '/en' : '');
export const langOf = (path: string): Lang => (path.split('/')[1] === 'en' ? 'en' : 'my');
/** The same page in the other language. */
export const otherPath = (path: string) => `${langOf(path) === 'en' ? path.slice(3) : `/en${path}`}/`.replace(/\/+$/, '/');

/** Counts in running text: ၁၀ in Burmese, 10 in English. */
export const digits = (n: number, lang: Lang) => (lang === 'en' ? String(n) : String(n).replace(/\d/g, (d) => '၀၁၂၃၄၅၆၇၈၉'[+d]));
