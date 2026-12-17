import type { Lang } from '../lang';
import { aroundWords, pick, say, unmarked } from '../shan';
import { copy as c } from './types';

export interface BriefInput { business: string; audience: string; offer: string; action: string }
export interface PlanCard { id: string; title: string; lines: { label: string; value: string }[] }
const clean = (i: BriefInput): BriefInput => ({ business: i.business.trim(), audience: i.audience.trim(), offer: i.offer.trim(), action: i.action.trim() });
export function validBrief(i: BriefInput): boolean { return Object.values(clean(i)).every(s => s.length > 0 && s.length <= 300); }
const line = (label: string, value: string) => ({ label, value });
export function buildMarketingFunnel(input: BriefInput, lang: Lang): PlanCard[] {
  const i = clean(input); if (!validBrief(i)) throw new Error('brief');
  if (lang === 'shn') return aroundWords(i, words => buildMarketingFunnel(words, 'my'));
  const my = lang === 'my';
  const labels = { channel: my ? 'ဘယ်နေရာမှာ ပြမလဲ' : 'Channels', content: my ? 'ဘာဖန်တီးမလဲ' : 'Content', next: my ? 'ဘာဆက်လုပ်စေချင်လဲ' : 'Next step', metric: my ? 'ဘယ်ရလဒ်ကို မှတ်မလဲ' : 'Measure' };
  return [
    { id: 'discover', title: my ? '၁။ စသိလာဖို့ (TOFU)' : '1. Discovery (TOFU)', lines: [
      line(labels.channel, 'Organic social · Search / SEO · ' + (my ? 'သက်ဆိုင်ရာ Community' : 'relevant communities')),
      line(labels.content, my ? `ရည်ရွယ်ထားတဲ့ ဝယ်သူ — “${i.audience}”။ သူတို့ မေးလေ့ရှိတဲ့မေးခွန်းတစ်ခုကို ရွေးပြီး ကိုယ့်လုပ်ငန်းအတွေ့အကြုံနဲ့ ဖြေပါ။ ဗီဒီယိုတိုမှာ အဓိကအချက်ကို ရှင်းပြပြီး အသေးစိတ်ဆောင်းပါးဆီ ချိတ်ပေးပါ။` : `Answer a question from ${i.audience} using ${i.business}’s experience. Link a short introduction to a useful detailed page.`),
      line(labels.next, my ? 'အသေးစိတ်အဖြေကို ဖတ်ဖို့၊ ပရိုဖိုင်မှာ ဆက်လေ့လာဖို့ ဖိတ်ခေါ်ပါ။' : 'Invite the reader to the detailed answer or profile.'),
      line(labels.metric, my ? 'သက်ဆိုင်ရာအကြောင်းအရာကို ဝင်ဖတ်သူ၊ ဗီဒီယိုဆက်ကြည့်သူနဲ့ လူသစ်တွေ မေးလာတဲ့မေးခွန်း' : 'Relevant visits, meaningful viewing and new audience questions'),
    ] },
    { id: 'consider', title: my ? '၂။ ယုံကြည်လာဖို့ (MOFU)' : '2. Evaluation (MOFU)', lines: [
      line(labels.channel, my ? 'ဆောင်းပါး၊ FAQ၊ Review၊ ခွင့်ပြုထားတဲ့ Email / Chat' : 'Articles, FAQs, reviews and permitted email/chat'),
      line(labels.content, my ? `“${i.offer}” က ဘယ်သူနဲ့ကိုက်လဲ၊ ဘာတွေပါလဲ၊ တခြားရွေးစရာနဲ့ ဘာကွာလဲ ရှင်းပြပါ။ တကယ်လုပ်ပြထားတဲ့နမူနာနဲ့ ခွင့်ပြုထားတဲ့ Review ကို သုံးပါ။` : `Explain who “${i.offer}” suits, what it includes and how it compares. Add real demonstrations and permitted reviews.`),
      line(labels.next, my ? 'ပစ္စည်း ဒါမှမဟုတ် ဝန်ဆောင်မှုကို နှိုင်းယှဉ်ကြည့်နိုင်တဲ့နေရာနဲ့ အသေးစိတ်မေးနိုင်တဲ့နေရာကို ချိတ်ပေးပါ။' : 'Help people compare suitable options or ask a useful question.'),
      line(labels.metric, my ? 'အကြောင်းအရာဆက်ဖတ်သူ၊ စုံစမ်းသူနဲ့ တကယ်ဝယ်ဖို့ စိတ်ဝင်စားသူ' : 'Deeper visits, enquiries and qualified interest'),
    ] },
    { id: 'convert', title: my ? '၃။ ဝယ်ယူဖြစ်ဖို့ (BOFU)' : '3. Decision (BOFU)', lines: [
      line(labels.channel, my ? 'ပစ္စည်း / ဝန်ဆောင်မှုစာမျက်နှာ၊ ဖောင်၊ Chat ဒါမှမဟုတ် ဆိုင်' : 'Product/service page, form, chat or shop'),
      line(labels.content, my ? `“${i.offer}” အတွက် တကယ့်ဈေး၊ ပို့ခ၊ လက်ကျန်၊ ပို့ချိန်နဲ့ စည်းကမ်းတွေကို အတည်ပြုပြီး ဖြည့်ပါ။ ဒီမူကြမ်းက အဲဒီအချက်တွေကို မသိသေးပါဘူး။` : `Confirm the actual price, delivery, availability and terms for “${i.offer}”. This draft does not establish those facts.`),
      line(labels.next, i.action),
      line(labels.metric, my ? 'အတည်ပြုအော်ဒါ / ဝန်ဆောင်မှုနဲ့ ကိုက်ညီတဲ့စုံစမ်းမှု၊ ရောင်းရငွေနဲ့ ကုန်ကျစရိတ်' : 'Confirmed orders or qualified enquiries, revenue and costs'),
    ] },
    { id: 'retain', title: my ? '၄။ ဝယ်ပြီးသူကို ဆက်ကူညီဖို့ (Retention)' : '4. Support and retention', lines: [
      line(labels.channel, my ? 'ဝယ်ပြီးနောက် သုံးနည်း၊ ဝန်ဆောင်မှုအကူအညီနဲ့ ခွင့်ပြုထားတဲ့ ပြန်ဆက်သွယ်မှု' : 'After-purchase guidance, support and permitted follow-up'),
      line(labels.content, my ? `လုပ်ငန်း — “${i.business}”။ ဝယ်ပြီးသူကို အသုံးပြုရတာ ဒါမှမဟုတ် ဝန်ဆောင်မှုရတာ အဆင်ပြေလား မေးပါ။ လိုတဲ့အကူအညီပေးပြီး နောက်ထပ်ဆက်သွယ်ဖို့ သဘောတူထားမှ ပြန်ဆက်သွယ်ပါ။` : `Help customers use what ${i.business} supplied. Record future needs and follow up only with permission.`),
      line(labels.next, my ? 'အကူအညီလိုရင် ဘယ်ကဆက်သွယ်ရမလဲ၊ ထပ်မှာချင်ရင် ဘယ်လိုမှာရမလဲဆိုတာ ရှင်းရှင်းပြောထားပါ။ ဝယ်သူရဲ့ တကယ့်အတွေ့အကြုံကိုလည်း ပြန်မေးနိုင်ပါတယ်။' : 'Make support, genuine feedback and appropriate repeat purchase easy.'),
      line(labels.metric, my ? 'ပြန်ဝယ်သူ၊ ဖြေရှင်းပေးပြီးတဲ့ပြဿနာ၊ ငွေပြန်အမ်းမှု / အော်ဒါပယ်ဖျက်မှုနဲ့ ထပ်မဆက်သွယ်ဖို့ တောင်းဆိုသူ' : 'Repeat buyers, resolved issues, refunds/cancellations and opt-outs'),
    ] },
  ];
}

export interface CalendarInput extends BriefInput { startDate: string; posts: 3 | 5; format: 'mixed' | 'video' | 'article' }
export function validDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s < '1900-01-01' || s > '9999-12-31') return false;
  const date = new Date(`${s}T00:00:00Z`); return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s;
}
export function createCalendar(input: CalendarInput, lang: Lang): PlanCard[] {
  const i = { ...input, ...clean(input) };
  if (!validBrief(i)) throw new Error('brief');
  if (!validDate(i.startDate)) throw new Error('date');
  if (![3, 5].includes(i.posts) || !['mixed', 'video', 'article'].includes(i.format)) throw new Error('options');
  if (lang === 'shn') return aroundWords(clean(i), words => createCalendar({ ...i, ...words }, 'my'));
  const my = lang === 'my';
  const recipes = [
    { id: 'question', stage: 'TOFU', angle: c('ဝယ်သူမေးခွန်းတစ်ခု ဖြေမယ်', 'Answer a buyer question'), hook: c(`${i.offer} ကို မရွေးခင် ဘာသိထားသင့်လဲ?`, `What should ${i.audience} know before choosing ${i.offer}?`), brief: c('တကယ်မေးလေ့ရှိတဲ့မေးခွန်းတစ်ခုကို ရွေးပြီး အဖြေ၊ နမူနာနဲ့ ဆက်ဖတ်စရာ ထည့်ပါ။', 'Choose a real question, answer it with an example and link to more detail.'), next: c('ဆက်ဖတ်ဖို့ / သက်ဆိုင်ရာစာမျက်နှာကို ဝင်ကြည့်ဖို့', 'Read the relevant detailed page'), metric: c('အသေးစိတ်ဝင်ဖတ်သူနဲ့ ထပ်မေးလာတာ', 'Relevant detail visits and follow-up questions') },
    { id: 'howto', stage: 'TOFU / MOFU', angle: c('လက်တွေ့သုံးပြမယ်', 'Show how it works'), hook: c(`“${i.offer}” အကြောင်း လက်တွေ့နမူနာနဲ့ ရှင်းပြမယ်။`, `Here is one thing to check when using ${i.offer}.`), brief: c('အသုံးပြုပုံတစ်ခုကို အစအဆုံး ပြပါ။ ပစ္စည်းနဲ့မကိုက်ရင် ဝန်ဆောင်မှုလုပ်ပေးတဲ့ အဆင့်တစ်ခုကို ရှင်းပါ။', 'Demonstrate one real use, or show a service step if that is more relevant.'), next: c('နည်းလမ်းကို ဆက်လေ့လာဖို့ / မသေချာတာ မေးဖို့', 'Learn the process or ask a question'), metric: c('ကြည့်ချိန်၊ သိမ်းထားသူနဲ့ အသုံးဝင်တဲ့မေးခွန်း', 'Viewing, saves and useful questions') },
    { id: 'proof', stage: 'MOFU', angle: c('တကယ်လုပ်ထားတာနဲ့ သက်သေပြမယ်', 'Show real evidence'), hook: c(`လုပ်ငန်း — “${i.business}”။ လက်တွေ့လုပ်ပေးခဲ့တဲ့ နမူနာတစ်ခုကို ကြည့်ရအောင်။`, `Here is how ${i.business} handled this example.`), brief: c('ကိုယ်တိုင်လုပ်ထားတဲ့အလုပ်၊ သုံးပြထားတဲ့နမူနာ ဒါမှမဟုတ် ခွင့်ပြုထားတဲ့ Review တစ်ခု ထည့်ပါ။ မရှိတဲ့အောင်မြင်မှုဂဏန်း မဖန်တီးပါနဲ့။', 'Use actual work, a demonstration or a permitted review. Do not invent performance claims.'), next: c('ကိုယ့်အခြေအနေနဲ့ ကိုက်မကိုက် မေးဖို့', 'Ask whether it suits their situation'), metric: c('သက်ဆိုင်တဲ့စုံစမ်းမှုနဲ့ နောက်တဆင့်ဆက်သွားသူ', 'Qualified enquiries and the next useful action') },
    { id: 'faq', stage: 'MOFU / BOFU', angle: c('မဝယ်ခင် သိချင်တဲ့မေးခွန်းကို ဖြေမယ်', 'Answer a buying concern'), hook: c(`${i.offer} အတွက် မေးလေ့ရှိတဲ့ အချက်တစ်ခုကို ဖြေပါမယ်။`, `One common question about ${i.offer}, answered.`), brief: c('ဈေး၊ အချိန်၊ ကိုက်ညီမှု ဒါမှမဟုတ် လဲလှယ်ခွင့်ထဲက တကယ်မေးလေ့ရှိတာကို ရွေးပါ။ လက်ရှိအချက်အလက်ကို အတည်ပြုပြီးမှ ရေးပါ။', 'Answer a real question about price, timing, suitability or returns using confirmed facts.'), next: c('အသေးစိတ်စစ်ဖို့ / လိုတာမေးဖို့', 'Check the details or ask for clarification'), metric: c('အသေးစိတ်မေးလာသူနဲ့ ဝယ်ဖြစ်သူ', 'Relevant enquiries and buyers') },
    { id: 'offer', stage: 'BOFU', angle: c('ဘာရမလဲနဲ့ မှာယူနည်း ပြမယ်', 'Explain the offer and action'), hook: c(`${i.offer} — ဘာတွေပါလဲ၊ ဘယ်လိုမှာရမလဲ?`, `${i.offer} for ${i.audience}: what is included?`), brief: c('ဈေး၊ ပါဝင်တာ၊ ပို့ခ၊ ရနိုင်တဲ့ရက်နဲ့ မှာယူနည်းကို ထည့်ပါ။ ဒီမူကြမ်းထဲမှာ မရှိတဲ့အချက်တွေကို ဆိုင်နဲ့ညှိပြီး ဖြည့်ရပါမယ်။', 'Add confirmed price, inclusions, delivery, availability and ordering details before publication.'), next: { my: i.action, en: i.action }, metric: c('အတည်ပြုအော်ဒါ / ဝန်ဆောင်မှုနဲ့ ကိုက်ညီတဲ့စုံစမ်းမှု', 'Confirmed orders or qualified enquiries') },
  ];
  const selected = i.posts === 3 ? [recipes[0], recipes[2], recipes[4]] : recipes;
  const offsets = i.posts === 3 ? [0, 2, 4] : [0, 1, 2, 4, 6];
  const formats = my ? ['ဗီဒီယိုတို', 'ကတ်ပုံ (Carousel)', 'ပို့စ် / ဆောင်းပါး'] : ['Short video', 'Carousel', 'Post / article'];
  return selected.map((recipe, index) => {
    const d = new Date(`${i.startDate}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + offsets[index]);
    const date = d.toISOString().slice(0, 10); if (!validDate(date)) throw new Error('date');
    return { id: recipe.id, title: `${date} · ${recipe.angle[lang]}`, lines: [
      line('Funnel', recipe.stage), line(my ? 'ဖန်တီးမယ့်ပုံစံ' : 'Format', i.format === 'mixed' ? formats[index % formats.length] : formats[i.format === 'video' ? 0 : 2]),
      line(my ? 'အစစာကြောင်း မူကြမ်း' : 'Opening draft', recipe.hook[lang]), line(my ? 'ဘာဖန်တီးမလဲ' : 'Brief', recipe.brief[lang]),
      line('CTA', recipe.next[lang]), line(my ? 'ဘာကို ကြည့်မလဲ' : 'Measure', recipe.metric[lang]),
      line(my ? 'မမျှဝေခင် ထပ်ဖြည့်ရန်' : 'Before publication', my ? 'တာဝန်ယူသူ၊ လိုတဲ့ပုံ၊ ရိုက်မယ့်ရက်၊ အတည်ပြုရမယ့်ရက်' : 'Owner, assets, production date and approval deadline'),
    ] };
  });
}

export const seoFields = [
  { id: 'topic', label: c('ဘယ်အကြောင်းကို ဖြေမယ့်စာမျက်နှာလဲ', 'Page topic'), sample: c('ရန်ကုန် အဲကွန်းဆေးဝန်ဆောင်မှု', 'Aircon cleaning in Yangon') },
  { id: 'query', label: c('လူတွေ ရိုက်ရှာမယ့်စကားနဲ့ ရည်ရွယ်ချက်', 'Search queries and intent'), sample: c('အဲကွန်းဆေးခ ရန်ကုန် — ဈေးနှုန်းနဲ့ ချိန်းနည်း သိချင်သူ', 'aircon cleaning price Yangon — compare pricing and book') },
  { id: 'path', label: c('စာမျက်နှာလမ်းကြောင်း (URL path)', 'URL path'), sample: c('/services/aircon-cleaning/', '/services/aircon-cleaning/') },
  { id: 'title', label: c('Title မူကြမ်း', 'Title draft'), sample: c('ရန်ကုန် အဲကွန်းဆေးဝန်ဆောင်မှု — ပါဝင်တဲ့အလုပ်နဲ့ ချိန်းနည်း', 'Yangon aircon cleaning — service scope and booking') },
  { id: 'heading', label: c('စာမျက်နှာအဓိကခေါင်းစဉ် (H1)', 'Main page heading (H1)'), sample: c('ရန်ကုန်မှာ အဲကွန်းဆေးဖို့ ဘယ်လိုချိန်းမလဲ', 'Book aircon cleaning in Yangon') },
  { id: 'description', label: c('Meta description မူကြမ်း', 'Meta description draft'), sample: c('လာပေးနိုင်တဲ့မြို့နယ်၊ ပါဝင်တဲ့အလုပ်နဲ့ ဈေးတွက်ပုံကို ကြည့်ပြီး အချိန်ကြိုချိန်းနိုင်ပါတယ်။ ဆိုင်က လက်ရှိအချက်အလက်ကို အတည်ပြုပြီးမှ သုံးပါ။', 'Check service areas, work included and pricing before booking. Confirm actual details with the business before using this draft.') },
  { id: 'outline', label: c('စာမျက်နှာထဲမှာ ဖြေရမယ့်မေးခွန်းတွေ', 'Questions the page must answer'), sample: c('ဘယ်မြို့နယ် လာပေးလဲ / ဘာအလုပ်တွေပါလဲ / ဈေးဘယ်လိုတွက်လဲ / ဘယ်လိုချိန်းမလဲ', 'Service areas / work included / pricing / booking') },
  { id: 'links', label: c('ဘယ်စာမျက်နှာကနေ ချိတ်မလဲ၊ ဘယ်ကို ဆက်ဖတ်စေမလဲ', 'Incoming and related internal links'), sample: c('ဝန်ဆောင်မှုစာရင်းကနေ ချိတ်မယ်။ အဲကွန်းသုံးနည်းဆောင်းပါးနဲ့ ဆက်သွယ်ရန်စာမျက်နှာကို ဆက်ချိတ်မယ်။', 'Link from the service list; link onward to the maintenance guide and contact page.') },
  { id: 'review', label: c('မပြင်ခင်ရလဒ်၊ ပြင်မယ့်အချက်နဲ့ ပြန်စစ်မယ့်နေ့', 'Baseline, change and review date'), sample: c('Search Console မှာ ဒီ URL ရဲ့ Clicks / Impressions ကို မှတ်မယ်။ ပြင်တဲ့နေ့နဲ့ ပြန်စစ်မယ့်နေ့ကို ဖြည့်မယ်။', 'Record clicks/impressions for this URL in Search Console; add the change and review dates.') },
] as const;
export type SeoField = typeof seoFields[number]['id'];
export type SeoBrief = Record<SeoField, string>;
export const emptySeoBrief = (): SeoBrief => Object.fromEntries(seoFields.map(f => [f.id, ''])) as SeoBrief;
export const seoChecks = [
  { id: 'intent', text: c('ရှာသူ သိချင်တာကို စာမျက်နှာက ဖြေပေးထားလား', 'The page answers the intended search need') },
  { id: 'facts', text: c('အချက်အလက်၊ ဈေးနဲ့ သုံးထားတဲ့ပုံတွေကို အတည်ပြုထားလား', 'Facts, pricing and media permissions are verified') },
  { id: 'headings', text: c('Title နဲ့ အဓိကခေါင်းစဉ်က အကြောင်းအရာနဲ့ ကိုက်လား', 'Title and main heading describe the content') },
  { id: 'links', text: c('ဆက်စပ်စာမျက်နှာကနေ ဒီစာမျက်နှာဆီ လင့်ခ်ရှိလား၊ လင့်ခ်တွေ သုံးလို့ရလား', 'Useful internal links reach this page and work') },
  { id: 'mobile', text: c('ဖုန်းနဲ့ ဖတ်ရ၊ နှိပ်ရ၊ ဆက်သွယ်ရ အဆင်ပြေလား', 'Reading and actions work on mobile') },
  { id: 'indexing', text: c('သုံးခွင့်ရှိတဲ့ Search Console မှာ URL Inspection နဲ့ Index အခြေအနေကို စစ်ပြီး မှတ်ထားလား', 'Authorised URL Inspection findings have been recorded') },
  { id: 'directives', text: c('Robots၊ Noindex နဲ့ Canonical သတ်မှတ်ချက်တွေကို တာဝန်ရှိသူနဲ့ စစ်ထားလား', 'Crawling/indexing directives and canonical have been reviewed with the owner') },
  { id: 'baseline', text: c('မပြင်ခင် Clicks / Impressions နဲ့ ပြန်စစ်မယ့်နေ့ကို မှတ်ထားလား', 'Baseline and review date are recorded') },
] as const;
export function planText(title: string, cards: PlanCard[]): string {
  return [title, ...cards.map(card => [card.title, ...card.lines.map(l => `${l.label}: ${l.value}`)].join('\n'))].join('\n\n');
}
export function seoBriefText(i: SeoBrief, checks: string[], lang: Lang): string {
  return unmarked([say(lang, 'SEO Brief — ကိုယ်တိုင်ပြင်ဆင်ရန် မူကြမ်း', 'SEO brief — manual planning draft'),
    ...seoFields.map(f => `${pick(f.label, lang)}\n${i[f.id].trim() || (say(lang, '(မဖြည့်ရသေး)', '(not filled)'))}`),
    say(lang, 'ကိုယ်တိုင်စစ်ထားတဲ့အချက်များ (ဆိုက်ကို အလိုအလျောက်စစ်ထားခြင်း မဟုတ်ပါ)', 'Manual review record (not an automated site audit)'),
    ...seoChecks.map(check => `${checks.includes(check.id) ? '[x]' : '[ ]'} ${pick(check.text, lang)}`),
  ].join('\n\n'));
}
