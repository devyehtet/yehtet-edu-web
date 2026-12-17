import texts from './english.json';

/*
 * English for everything in campaigns.ts, google.ts, tiktok.ts, guides.ts and
 * practice.ts. Those files stay the only place lessons are edited.
 *
 * english.json maps one Burmese sentence to its English. Numbers are written
 * {1}, {2}… so a price can change without a new translation. The build stops
 * and names the sentence when a Burmese text has no English yet.
 */
const TEXTS: Record<string, string> = texts;
const BURMESE = /[က-႟]/;
const NUMBER = /[\d၀-၉]+(?:[,.][\d၀-၉]+)*/g;
const plain = (n: string) => n.replace(/[၀-၉]/g, (d) => String('၀၁၂၃၄၅၆၇၈၉'.indexOf(d)));

function sentence(burmese: string) {
  if (!BURMESE.test(burmese)) return burmese;
  const numbers: string[] = [];
  const key = burmese.replace(NUMBER, (n) => `{${numbers.push(plain(n))}}`);
  const english = TEXTS[key];
  if (english === undefined) throw new Error(`No English for this text. Add it to lib/english.json:\n"${key}"`);
  return english.replace(/\{(\d+)\}/g, (_, i) => numbers[i - 1]);
}

/** A copy of lesson data with every Burmese text in English. Ids, keys and numbers stay as they are. */
export function toEnglish<T>(value: T): T {
  if (typeof value === 'string') {
    // Edited Burmese paragraphs can combine or split sentences while keeping
    // the same English translation. Prefer a complete entry when available.
    let index = 0;
    const key = value.replace(NUMBER, () => `{${++index}}`);
    if (TEXTS[key] !== undefined) return sentence(value) as T;
    return value.split(/(?<=။) /).map(sentence).join(' ') as T;
  }
  if (Array.isArray(value)) return value.map(toEnglish) as T;
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toEnglish(v)])) as T;
  return value;
}
