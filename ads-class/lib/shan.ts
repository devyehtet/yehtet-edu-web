import type { Lang, Written } from './lang';

/*
 * DRAFT Shan for the pages under /shn. Machine-written and not yet checked by a Shan reader.
 *
 * shan.json maps one Burmese text to its Shan. {1}, {2}… stand for words put in later, in the
 * order they appear in the Burmese. In the lessons they also stand for numbers, so texts that differ
 * only in their figures share one line. A text with no Shan yet stays in Burmese, and the build
 * prints it after "NO SHAN". The texts are loaded only by app/shn (see components/ShanTexts.tsx),
 * so the Burmese and English pages do not carry them. The ad lessons are in shan-lessons.json, which
 * stays on the server: a lesson page is sent its own lesson already in Shan.
 */
const TEXTS: Record<string, string> = {};
export const registerShan = (texts: Record<string, string>) => { Object.assign(TEXTS, texts); };

const BURMESE = /[က-႟]/;
const LETTER = '\\u1000-\\u1022\\u1075-\\u1081';
const SYLLABLE = new RegExp(`(?<=[\\u1000-\\u109f])(?=[${LETTER}](?!\\u103a))`, 'g');
const FINAL = new RegExp(`(?<=[\\u1000-\\u109f])(?=[${LETTER}]\\u103a)`, 'g');
/** Browsers break Shan lines in the middle of a syllable, so mark invisibly where they may and may not. */
const breakable = (text: string) => text.replace(SYLLABLE, '​').replace(FINAL, '⁠');
/** Without those marks: for page titles and text that is copied or saved. */
export const unmarked = (text: string) => text.replace(/[​⁠]/g, '');

/** Stands for a word put in later, such as what a learner typed. */
const token = (i: number) => `⟦${i}⟧`;
const fill = (text: string, values: string[]) => text.replace(/⟦(\d+)⟧/g, (_, i) => values[+i]);

const WORD = /⟦\d+⟧/g;
const WORD_OR_NUMBER = /⟦\d+⟧|[\d၀-၉]+(?:[,.][\d၀-၉]+)*/g;
const arabic = (text: string) => text.replace(/[၀-၉]/g, (d) => String(d.charCodeAt(0) - 0x1040));

function find(text: string): string | undefined {
  if (!BURMESE.test(text)) return text;
  for (const changing of [WORD, WORD_OR_NUMBER]) {
    const tokens: string[] = [];
    const found = TEXTS[text.trim().replace(changing, (x) => `{${tokens.push(x)}}`)];
    if (found !== undefined) return breakable(found.trimEnd()).replace(/\{(\d+)\}/g, (_, i) => arabic(tokens[i - 1])) + text.slice(text.trimEnd().length);
  }
  for (const between of [' · ', /(?<=။) /]) {
    const parts = text.split(between);
    if (parts.length < 2) continue;
    const all = parts.map(find);
    if (all.every((x) => x !== undefined)) return all.join(typeof between === 'string' ? between : ' ');
  }
}

export function shan(text: string): string {
  const found = find(text);
  if (found === undefined && typeof window === 'undefined') console.warn(`NO SHAN ${JSON.stringify(text)}`);
  return found ?? text;
}

/** A copy of any content with every Burmese text in Shan. Functions that write a text still take their words. */
export function inShan<T>(value: T): T {
  if (typeof value === 'string') return shan(value) as T;
  if (Array.isArray(value)) return value.map(inShan) as T;
  if (typeof value === 'function') {
    return ((...words: unknown[]) => {
      const written: unknown = value(...words.map((_, i) => token(i)));
      return typeof written === 'string' ? fill(shan(written), words.map(String)) : value(...words);
    }) as T;
  }
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, inShan(v)])) as T;
  return value;
}

/** Runs something that writes Burmese around `words`, and gives its Shan with the words left as they are. */
export function aroundWords<W, T>(words: W, write: (words: W) => T): T {
  const kept: string[] = [];
  const hide = (v: unknown): unknown => typeof v === 'string' ? token(kept.push(v) - 1)
    : Array.isArray(v) ? v.map(hide) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, hide(x)])) : v;
  const show = (v: unknown): unknown => typeof v === 'string' ? fill(v, kept)
    : Array.isArray(v) ? v.map(show) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, show(x)])) : v;
  return show(inShan(write(hide(words) as W))) as T;
}

const done = new WeakMap<object, unknown>();
/** Content kept as { my, en }, in the language of the page. `shn` holds only what cannot be looked up. */
export function pick<T>(content: Record<Written, T> & { shn?: Partial<T> }, lang: Lang): T {
  if (lang !== 'shn') return content[lang];
  if (typeof content.my !== 'object') return inShan(content.my);
  if (!done.has(content)) done.set(content, Array.isArray(content.my) ? inShan(content.my) : { ...inShan(content.my), ...content.shn });
  return done.get(content) as T;
}
export const say = (lang: Lang, my: string, en: string) => (lang === 'en' ? en : lang === 'my' ? my : shan(my));
