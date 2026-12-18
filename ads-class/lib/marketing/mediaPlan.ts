import type { Lang } from '../lang';
import { pick, say, unmarked } from '../shan';
import { copy as c } from './types';
import { xlsx } from '../xlsx';
import type { Cell, Sheet, Style } from '../xlsx';

/*
 * The Media Plan template: a channel performance plan. For each channel the learner types the budget
 * and five guesses (CPM, frequency, CTR, engagement rate and conversion rate); the plan works out
 * impressions, reach, clicks, engagements, conversions and the cost of each, in US dollars and kyat.
 * With an average order value and a profit margin it also works out revenue, ROAS and profit.
 * Every number is an estimate. The saved Excel file keeps formulas, so it still adds up after it is
 * changed in Excel or Google Sheets.
 */
export type Timing = 'steady' | 'start' | 'end';
export const stages = ['Awareness', 'Consideration', 'Conversion'] as const;
export type Stage = (typeof stages)[number];
export const statuses = ['Plan', 'Test', 'Track', 'Optimize', 'Scale', 'Watch', 'Pause'] as const;
export type Status = (typeof statuses)[number];

export interface MediaChannel {
  name: string; objective: string; stage: Stage; placement: string; audience: string; creative: string; duration: string;
  budget: number; cpm: number; freq: number; ctr: number; er: number; cvr: number; notes: string; status: Status;
}
/** rate is kyat per dollar, aov the average order value in dollars and margin the profit margin in %; 0 means not given. */
export interface MediaInput { business: string; days: number; timing: Timing; rate: number; aov: number; margin: number; channels: MediaChannel[] }

export const timings: Record<Timing, ReturnType<typeof c>> = {
  steady: c('နေ့တိုင်း အတူတူ (Always on)', 'The same every day (always on)'),
  start: c('ပထမပတ်မှာ ပိုသုံး (ဆိုင်ဖွင့်ပွဲ)', 'More in the first week (launch)'),
  end: c('နောက်ဆုံးပတ်မှာ ပိုသုံး (ပွဲတော်၊ ပိတ်ရက်)', 'More in the last week (festival or deadline)'),
};

export const blankChannel = (): MediaChannel => ({
  name: '', objective: '', stage: 'Awareness', placement: '', audience: '', creative: '', duration: '',
  budget: NaN, cpm: NaN, freq: NaN, ctr: NaN, er: NaN, cvr: NaN, notes: '', status: 'Plan',
});

/** An online shop's first three months, eight channels from awareness to remarketing. */
export function sampleMedia(lang: Lang): MediaInput {
  const L = (my: string, en: string) => unmarked(say(lang, my, en));
  const q1 = L('ဇန်နဝါရီ–မတ်', 'Jan–Mar'), q2 = L('ဖေဖော်ဝါရီ–မတ်', 'Feb–Mar');
  const row = (name: string, objective: string, stage: Stage, placement: string, audience: string, creative: string, duration: string,
    n: [number, number, number, number, number, number], notes: string, status: Status): MediaChannel =>
    ({ name, objective, stage, placement, audience, creative, duration, budget: n[0], cpm: n[1], freq: n[2], ctr: n[3], er: n[4], cvr: n[5], notes, status });
  return {
    business: L('Online ဆိုင် · ပထမ သုံးလ', 'Online shop · first quarter'), days: 90, timing: 'steady', rate: 3900, aov: 20, margin: 40,
    channels: [
      row('Meta', 'Reach, Traffic', 'Awareness', 'FB Feed, IG Reels', L('အသက် 18–40၊ ရန်ကုန်နဲ့ မန္တလေး၊ Online ဈေးဝယ်၊ အလှအပ', '18–40, Yangon and Mandalay, online shopping, beauty and fashion'),
        L('15 စက္ကန့် Promo ဗီဒီယို', '15s promo video'), q1, [6000, 0.5, 2, 1.5, 2.9, 5], L('မြန်မာစာ Copy သုံး၊ COD နဲ့ အခမဲ့ပို့တာ ပြော', 'Burmese copy, mention COD and free delivery'), 'Track'),
      row('TikTok', 'Video views, Traffic', 'Awareness', 'In-feed, Spark Ads', L('အသက် 18–34၊ ဈေးဝယ်၊ Lifestyle၊ Creator ကြည့်သူ', '18–34, shopping, lifestyle, creator fans'),
        L('6 စက္ကန့် UGC ဗီဒီယို', '6s UGC-style video'), q1, [4500, 0.5, 2, 1.5, 3.3, 4], L('Creator Hook တွေ စမ်း၊ ဖုန်းအတွက် ဒီဇိုင်းလုပ်', 'Test creator hooks, design for mobile first'), 'Track'),
      row('Google Display', 'Traffic', 'Consideration', 'GDN Responsive Display', L('Online ဈေးဝယ်၊ လျှော့ဈေး၊ Delivery ရှာသူ', 'Online shopping, discount and delivery seekers'),
        'Responsive Display Ads', q1, [3500, 0.7, 2, 1.3, 1.4, 4], L('မကောင်းတဲ့ Placement ကို အပတ်တိုင်း ဖယ်', 'Exclude poor placements every week'), 'Optimize'),
      row('YouTube', 'Reach, Video views', 'Awareness', 'Skippable, 6s Bumper', L('ဖျော်ဖြေရေး၊ Lifestyle၊ ဈေးဝယ် ကြည့်သူ', 'Entertainment, lifestyle and shopping viewers'),
        L('6 နဲ့ 15 စက္ကန့် ဗီဒီယို', '6s and 15s video'), q1, [2500, 0.6, 2, 1, 2.1, 2.9], L('ဗီဒီယိုကြည့်သူကို Meta နဲ့ GDN မှာ ပြန်ပြ', 'Retarget viewers on Meta and GDN'), 'Track'),
      row('Programmatic', 'Reach', 'Awareness', 'Display inventory', L('ဈေးဝယ်၊ သတင်း၊ Lifestyle ဝက်ဘ်ဆိုက်', 'Shopping, news and lifestyle sites'),
        '300x250, 728x90 Banner', q2, [1500, 0.6, 2, 1, 0.8, 3], L('စမ်းရုံသာ၊ Brand safety ကို တင်းတင်းထား', 'Test only, keep brand safety tight'), 'Watch'),
      row('Meta Remarketing', 'Conversion', 'Conversion', 'FB Feed, IG Feed, IG Stories', L('ဝက်ဘ်ဆိုက်လာသူ၊ Cart ထည့်သူ၊ 30 ရက်အတွင်း ဗီဒီယိုကြည့်သူ', 'Site visitors, cart viewers, 30-day video viewers'),
        'Offer Banner, Dynamic Product', q2, [1800, 1, 3, 3, 4.7, 10], L('COD၊ အခမဲ့ပို့မယ့် ဈေးနှုန်း၊ Promo code ပြော', 'COD, free delivery threshold, promo code'), 'Scale'),
      row('Google Remarketing', 'Conversion', 'Conversion', 'GDN Remarketing', L('ဝက်ဘ်ဆိုက်လာသူ၊ ပစ္စည်းကြည့်သူ', 'Site visitors and product viewers'),
        'Responsive, Static', q2, [1200, 1, 3, 3, 2.5, 10], L('Frequency ကန့်သတ်၊ ဝယ်ပြီးသူ ဖယ်', 'Cap frequency, exclude buyers'), 'Scale'),
      row('Meta', 'Engagement', 'Consideration', 'FB Feed, IG Feed', L('Page နဲ့ ထိတွေ့ဖူးသူ၊ ရန်ကုန်နဲ့ မန္တလေး', 'Engaged users, Yangon and Mandalay'),
        'Promo Carousel', L('မတ်', 'Mar'), [1000, 0.67, 2, 3, 8, 3.3], L('လကုန်မတိုင်ခင် ဝယ်သူ Review တွေ တင်', 'Post customer reviews before the month-end push'), 'Test'),
    ],
  };
}

export type MediaProblem = 'business' | 'days' | 'rate' | 'aov' | 'margin' | 'channels' | 'budget' | 'cpm' | 'freq' | 'rates';
export const MAX_CHANNELS = 10;
const MAX_MONEY = 10_000_000;
const pct = (n: number) => Number.isFinite(n) && n >= 0 && n <= 100;
/** What is wrong with the plan, or null when it can be worked out. */
export function mediaProblem(i: MediaInput): MediaProblem | null {
  if (!i.business.trim() || i.business.trim().length > 120) return 'business';
  if (!Number.isInteger(i.days) || i.days < 1 || i.days > 366) return 'days';
  if (!Number.isFinite(i.rate) || i.rate < 0 || i.rate > 1_000_000) return 'rate';
  if (!Number.isFinite(i.aov) || i.aov < 0 || i.aov > MAX_MONEY) return 'aov';
  if (!pct(i.margin)) return 'margin';
  const used = i.channels.filter(ch => ch.name.trim());
  const long = (ch: MediaChannel) => ch.name.trim().length > 60 || [ch.objective, ch.placement, ch.audience, ch.creative, ch.duration, ch.notes].some(s => s.length > 200);
  if (!used.length || used.length > MAX_CHANNELS || used.some(long)) return 'channels';
  if (used.some(ch => !Number.isFinite(ch.budget) || ch.budget <= 0 || ch.budget > MAX_MONEY)) return 'budget';
  if (used.some(ch => !Number.isFinite(ch.cpm) || ch.cpm <= 0 || ch.cpm > 10_000)) return 'cpm';
  if (used.some(ch => !Number.isFinite(ch.freq) || ch.freq < 1 || ch.freq > 100)) return 'freq';
  if (used.some(ch => !pct(ch.ctr) || !pct(ch.er) || !pct(ch.cvr))) return 'rates';
  return null;
}

export interface Numbers {
  budget: number; mmk: number; share: number; impressions: number; reach: number; freq: number; clicks: number; ctr: number;
  engagements: number; er: number; conversions: number; cvr: number; cpm: number; cpc: number | null; cpe: number | null; cpa: number | null;
  /** null without an average order value; profit also needs a margin. */
  revenue: number | null; roas: number | null; profit: number | null;
}
export type ChannelPlan = Omit<MediaChannel, keyof Numbers> & Numbers;
export interface WeekPlan { week: number; days: number; budget: number }
export interface StagePlan { stage: Stage; budget: number; share: number }
export interface MediaPlan { channels: ChannelPlan[]; total: Numbers & { daily: number }; weeks: WeekPlan[]; stages: StagePlan[]; breakEven: number | null }

/** The weight of each week. A short last week counts for its days only. */
export function weekWeights(days: number, timing: Timing): number[] {
  const count = Math.ceil(days / 7);
  return Array.from({ length: count }, (_, w) => {
    const inWeek = Math.min(7, days - w * 7);
    const boost = count > 1 && ((timing === 'start' && w === 0) || (timing === 'end' && w === count - 1)) ? 2 : 1;
    return boost * inWeek;
  });
}

const per = (cost: number, n: number) => (n > 0 ? cost / n : null);
/** Costs and rates from the counts, worked out the same way for one channel and for the total. */
function finish(i: MediaInput, budget: number, all: number, impressions: number, reach: number, clicks: number, engagements: number, conversions: number): Numbers {
  const revenue = i.aov > 0 ? conversions * i.aov : null;
  return {
    revenue, roas: revenue !== null && budget > 0 ? revenue / budget : null, profit: revenue !== null && i.margin > 0 ? revenue * i.margin / 100 - budget : null,
    budget, mmk: budget * i.rate, share: all > 0 ? budget / all * 100 : 0, impressions, reach, freq: reach > 0 ? impressions / reach : 0,
    clicks, ctr: impressions > 0 ? clicks / impressions * 100 : 0, engagements, er: impressions > 0 ? engagements / impressions * 100 : 0,
    conversions, cvr: clicks > 0 ? conversions / clicks * 100 : 0, cpm: impressions > 0 ? budget / impressions * 1000 : 0,
    cpc: per(budget, clicks), cpe: per(budget, engagements), cpa: per(budget, conversions),
  };
}

export function buildMediaPlan(i: MediaInput): MediaPlan {
  if (mediaProblem(i)) throw new Error('media');
  const used = i.channels.filter(ch => ch.name.trim());
  const budget = used.reduce((s, ch) => s + ch.budget, 0);
  const channels = used.map(ch => {
    // Counts are whole numbers, rounded the same way as the ROUND formulas in the Excel file.
    const impressions = Math.round(ch.budget / ch.cpm * 1000), clicks = Math.round(impressions * ch.ctr / 100);
    const n = finish(i, ch.budget, budget, impressions, Math.round(impressions / ch.freq), clicks, Math.round(impressions * ch.er / 100), Math.round(clicks * ch.cvr / 100));
    // The typed guesses stay exactly as typed, without rounding noise from working them back out.
    return { ...ch, ...n, name: ch.name.trim(), freq: ch.freq, ctr: ch.ctr, er: ch.er, cvr: ch.cvr, cpm: ch.cpm };
  });
  const sum = (k: 'impressions' | 'reach' | 'clicks' | 'engagements' | 'conversions') => channels.reduce((s, ch) => s + ch[k], 0);
  const weights = weekWeights(i.days, i.timing), weight = weights.reduce((a, b) => a + b, 0);
  return {
    channels,
    total: { ...finish(i, budget, budget, sum('impressions'), sum('reach'), sum('clicks'), sum('engagements'), sum('conversions')), daily: budget / i.days },
    weeks: weights.map((w, n) => ({ week: n + 1, days: Math.min(7, i.days - n * 7), budget: budget * w / weight })),
    stages: stages.map(stage => { const b = channels.filter(ch => ch.stage === stage).reduce((s, ch) => s + ch.budget, 0); return { stage, budget: b, share: b / budget * 100 }; }),
    breakEven: i.aov > 0 && i.margin > 0 ? i.aov * i.margin / 100 : null,
  };
}

export const money = (n: number | null) => (n === null ? '-' : `${n < 0 ? '-' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
export const count = (n: number | null) => (n === null ? '-' : Math.round(n).toLocaleString('en-US'));
export const percent = (n: number) => `${(Math.round(n * 10) / 10).toLocaleString('en-US')}%`;
export const kyat = (n: number) => `${Math.round(n).toLocaleString('en-US')} MMK`;
export const times = (n: number) => `${(Math.round(n * 10) / 10).toFixed(1)}x`;

/** The columns of the plan, in the order of the table and the saved file. */
export const columns = (lang: Lang) => {
  const L = (my: string, en: string) => unmarked(say(lang, my, en));
  return ['Channel', 'Objective', 'Funnel Stage', 'Placement', 'Target Audience', 'Creative', L('ကြာချိန်', 'Duration'),
    'Impressions', 'Reach', 'Freq', 'Clicks', 'CTR', 'Engagements', 'ER', 'Conversions', 'CVR', 'CPM', 'CPC', 'CPE', 'CPA',
    'Budget USD', '%', 'Budget MMK', 'Revenue', 'ROAS', 'Profit', L('မှတ်ချက်', 'Notes'), 'Status'];
};

const NAVY = '1F3864', LIME = 'EEF6DD', YELLOW = 'FFF2CC';
const box: Style = { border: true };
const ST = {
  title: { bold: true, color: 'FFFFFF', fill: NAVY, size: 13 },
  head: { bold: true, color: 'FFFFFF', fill: NAVY, wrap: true, align: 'center', border: true },
  label: { bold: true }, note: { italic: true, color: '5B6657' },
  text: { ...box, wrap: true, align: 'left' }, center: { ...box, align: 'center' },
  int: { ...box, fmt: '#,##0' }, money: { ...box, fmt: '$#,##0.00' }, pct: { ...box, fmt: '0.0%' }, freq: { ...box, fmt: '0.0"x"' },
  roas: { ...box, fmt: '0.00"x"' }, mmk: { ...box, fmt: '#,##0" MMK"' }, profit: { ...box, fmt: '$#,##0.00;[Red]-$#,##0.00' },
} satisfies Record<string, Style>;
/** Yellow marks the cells the learner is meant to change. */
const input = (s: Style): Style => ({ ...s, fill: YELLOW });
const total = (s: Style): Style => ({ ...s, bold: true, fill: LIME });
/** A formula with the number it works out to now, so previews that never calculate still show it. */
const f = (formula: string, s: Style, now: number | string | null): Cell => ({ f: formula, s, v: now ?? '-' });
const cents = (n: number) => Math.round(n * 100) / 100;
const v = (value: string | number, s?: Style): Cell => ({ v: value, s });

/**
 * The plan as an Excel sheet with live formulas. The yellow cells (Freq, CTR, ER, CVR, CPM, Budget USD,
 * exchange rate, order value and margin) are the learner's guesses; everything else is worked out from them.
 */
export function mediaSheet(i: MediaInput, lang: Lang): Sheet {
  const plan = buildMediaPlan(i), L = (my: string, en: string) => unmarked(say(lang, my, en));
  const first = 12, last = first + plan.channels.length - 1, tot = last + 1, U = `$U$${tot}`;
  const R = (c: string) => `${c}${first}:${c}${last}`;
  const rows: Cell[][] = [
    [v(`Channel Performance Plan · ${i.business.trim()}`, ST.title)],
    [v(L('ရက်အရေအတွက်', 'Days'), ST.label), v(i.days, input(ST.int))],
    [v(L('အချိန်ဇယား', 'Timing'), ST.label), v(unmarked(pick(timings[i.timing], lang)))],
    [v(L('ငွေလဲနှုန်း (MMK / $1)', 'Exchange rate (MMK per $1)'), ST.label), v(i.rate, input(ST.int))],
    [v(L('အော်ဒါတစ်ခု ပျမ်းမျှတန်ဖိုး ($)', 'Average order value ($)'), ST.label), v(i.aov, input(ST.money))],
    [v(L('အမြတ် ရာခိုင်နှုန်း', 'Profit margin'), ST.label), v(i.margin / 100, input(ST.pct))],
    [v('Break-even CPA', ST.label), f('IF(AND(B5>0,B6>0),ROUND(B5*B6,2),"-")', ST.money, plan.breakEven === null ? null : cents(plan.breakEven))],
    [v(L('အဝါရောင်အကွက်တွေက ကိုယ့်ခန့်မှန်းဂဏန်းတွေပါ။ ပြင်လိုက်ရင် ကျန်တာ လိုက်ပြောင်းပါမယ်။', 'Yellow cells are your estimates. Change them and the rest follows.'), ST.note)],
    [v(L('Reach စုစုပေါင်းမှာ Channel တွေကြား တူတဲ့လူ ပါနိုင်ပါတယ်။', 'Total reach may count the same person on more than one channel.'), ST.note)],
    [],
    columns(lang).map(h => v(h, ST.head)),
    ...plan.channels.map((ch, n): Cell[] => {
      const r = first + n, per = (c: string, now: number | null) => f(`IF(${c}${r}>0,U${r}/${c}${r},"-")`, ST.money, now);
      return [v(ch.name, { ...ST.text, bold: true }), v(ch.objective, ST.text), v(ch.stage, ST.center), v(ch.placement, ST.text), v(ch.audience, ST.text), v(ch.creative, ST.text), v(ch.duration, ST.center),
        f(`IF(Q${r}>0,ROUND(U${r}/Q${r}*1000,0),0)`, ST.int, ch.impressions), f(`IF(J${r}>0,ROUND(H${r}/J${r},0),0)`, ST.int, ch.reach), v(ch.freq, input(ST.freq)),
        f(`ROUND(H${r}*L${r},0)`, ST.int, ch.clicks), v(ch.ctr / 100, input(ST.pct)), f(`ROUND(H${r}*N${r},0)`, ST.int, ch.engagements), v(ch.er / 100, input(ST.pct)),
        f(`ROUND(K${r}*P${r},0)`, ST.int, ch.conversions), v(ch.cvr / 100, input(ST.pct)), v(ch.cpm, input(ST.money)), per('K', ch.cpc), per('M', ch.cpe), per('O', ch.cpa),
        v(ch.budget, input(ST.money)), f(`IF(${U}>0,U${r}/${U},0)`, ST.pct, ch.share / 100), f(`IF($B$4>0,U${r}*$B$4,"-")`, ST.mmk, i.rate > 0 ? ch.mmk : null),
        f(`IF($B$5>0,O${r}*$B$5,"-")`, ST.money, ch.revenue), f(`IF(AND($B$5>0,U${r}>0),X${r}/U${r},"-")`, ST.roas, ch.roas), f(`IF(AND($B$5>0,$B$6>0),X${r}*$B$6-U${r},"-")`, ST.profit, ch.profit),
        v(ch.notes, ST.text), v(ch.status, ST.center)];
    }),
  ];
  {
    const r = tot, t = plan.total, per = (c: string, now: number | null) => f(`IF(${c}${r}>0,U${r}/${c}${r},"-")`, total(ST.money), now);
    rows.push([v(L('စုစုပေါင်း', 'Total'), total(ST.text)), ...Array.from({ length: 6 }, () => v('', total(box))),
      f(`SUM(${R('H')})`, total(ST.int), t.impressions), f(`SUM(${R('I')})`, total(ST.int), t.reach), f(`IF(I${r}>0,H${r}/I${r},0)`, total(ST.freq), t.freq),
      f(`SUM(${R('K')})`, total(ST.int), t.clicks), f(`IF(H${r}>0,K${r}/H${r},0)`, total(ST.pct), t.ctr / 100), f(`SUM(${R('M')})`, total(ST.int), t.engagements), f(`IF(H${r}>0,M${r}/H${r},0)`, total(ST.pct), t.er / 100),
      f(`SUM(${R('O')})`, total(ST.int), t.conversions), f(`IF(K${r}>0,O${r}/K${r},0)`, total(ST.pct), t.cvr / 100), f(`IF(H${r}>0,U${r}/H${r}*1000,0)`, total(ST.money), t.cpm), per('K', t.cpc), per('M', t.cpe), per('O', t.cpa),
      f(`SUM(${R('U')})`, total(ST.money), t.budget), f(`SUM(${R('V')})`, total(ST.pct), 1), f(`IF($B$4>0,U${r}*$B$4,"-")`, total(ST.mmk), i.rate > 0 ? t.mmk : null),
      f(`IF($B$5>0,SUM(${R('X')}),"-")`, total(ST.money), t.revenue), f(`IF(AND($B$5>0,U${r}>0),X${r}/U${r},"-")`, total(ST.roas), t.roas), f(`IF(AND($B$5>0,$B$6>0),X${r}*$B$6-U${r},"-")`, total(ST.profit), t.profit),
      v('', total(box)), v('', total(box))]);
  }
  const stageHead = rows.length + 3;
  rows.push([], [v(L('Funnel အဆင့်အလိုက် ဘတ်ဂျက်', 'Budget by funnel stage'), ST.label)], [v('Funnel Stage', ST.head), v('Budget USD', ST.head), v('%', ST.head)],
    ...stages.map((stage, n): Cell[] => { const r = stageHead + 1 + n; return [v(stage, ST.text), f(`SUMIF($C$${first}:$C$${last},A${r},$U$${first}:$U$${last})`, ST.money, plan.stages[n].budget), f(`IF(${U}>0,B${r}/${U},0)`, ST.pct, plan.stages[n].share / 100)]; }));
  const weekHead = rows.length + 3, weights = weekWeights(i.days, i.timing), weekEnd = weekHead + weights.length;
  rows.push([], [v(L('ပတ်အလိုက် ဘတ်ဂျက်', 'Budget by week'), ST.label)],
    [v(L('ပတ်', 'Week'), ST.head), v(L('ရက်', 'Days'), ST.head), v(L('အလေးချိန်', 'Weight'), ST.head), v('Budget USD', ST.head)],
    ...weights.map((w, n): Cell[] => { const r = weekHead + 1 + n; return [v(n + 1, ST.center), v(Math.min(7, i.days - n * 7), ST.center), v(w, input(ST.center)), f(`ROUND(${U}*C${r}/SUM($C$${weekHead + 1}:$C$${weekEnd}),2)`, ST.money, cents(plan.weeks[n].budget))]; }));
  const reviewHead = rows.length + 2;
  rows.push([], [L('အပတ်တိုင်း ပြန်ကြည့်ရန်', 'Weekly review'), L('သုံးပြီးငွေ', 'Spent'), L('ရလဒ်', 'Results'), L('ရလဒ်တစ်ခုရဲ့ ကုန်ငွေ', 'Cost per result'), L('ပြောင်းမယ့်အချက်', 'What to change')].map(h => v(h, ST.head)),
    ...weights.map((_, n): Cell[] => { const r = reviewHead + 1 + n; return [v(L(`ပတ် ${n + 1}`, `Week ${n + 1}`), ST.center), v('', input(ST.money)), v('', input(ST.int)), f(`IF(C${r}>0,B${r}/C${r},"")`, ST.money, ''), v('', input(ST.text))]; }));
  const heights: Record<number, number> = { 1: 24, 11: 34 };
  plan.channels.forEach((_, n) => { heights[first + n] = 44; });
  return {
    name: 'Media plan', rows, heights,
    widths: [22, 18, 15, 22, 34, 22, 14, ...Array<number>(16).fill(13), 14, 9, 14, 34, 12],
    merges: ['A1:H1', 'A8:H8', 'A9:H9'], freeze: { cols: 1, rows: 11 },
    lists: [{ range: `C${first}:C${last}`, items: stages }, { range: `AB${first}:AB${last}`, items: statuses }],
  };
}

/** The plan as an .xlsx file. */
export const mediaXlsx = (i: MediaInput, lang: Lang) => xlsx([mediaSheet(i, lang)]);

/** The plan as plain text, for copying into a chat or a document. */
export function mediaText(i: MediaInput, lang: Lang): string {
  const plan = buildMediaPlan(i), L = (my: string, en: string) => say(lang, my, en), t = plan.total;
  const line = (n: Numbers) => `Impressions ${count(n.impressions)} · Reach ${count(n.reach)} · Clicks ${count(n.clicks)} · Engagements ${count(n.engagements)} · Conversions ${count(n.conversions)} · CPC ${money(n.cpc)} · CPA ${money(n.cpa)}${n.revenue === null ? '' : ` · Revenue ${money(n.revenue)} · ROAS ${n.roas === null ? '-' : times(n.roas)}`}${n.profit === null ? '' : ` · Profit ${money(n.profit)}`}`;
  return unmarked([
    `Channel Performance Plan: ${i.business.trim()}`,
    `Budget ${money(t.budget)}${i.rate > 0 ? ` (${kyat(t.mmk)})` : ''} · ${i.days} ${L('ရက်', 'days')} · ${L('တစ်ရက်', 'per day')} ${money(t.daily)}`,
    plan.channels.map(ch => `${ch.name} · ${ch.objective || ch.stage} · ${ch.status}\n${money(ch.budget)} (${percent(ch.share)}) · ${line(ch)}`).join('\n\n'),
    `${L('စုစုပေါင်း', 'Total')}\n${line(t)}`,
    plan.breakEven === null ? '' : `Break-even CPA ${money(plan.breakEven)}`,
    `Funnel Stage\n` + plan.stages.map(st => `${st.stage} · ${money(st.budget)} (${percent(st.share)})`).join('\n'),
    `${L('ပတ်အလိုက်', 'By week')}\n` + plan.weeks.map(w => `${L('ပတ်', 'Week')} ${w.week} (${w.days} ${L('ရက်', 'days')}) · ${money(w.budget)}`).join('\n'),
    L('ခန့်မှန်းချက်သာ ဖြစ်ပါတယ်။ ပထမပတ်ရလဒ်ကြည့်ပြီး ကုန်ငွေနဲ့ ဘတ်ဂျက်ကို ပြန်ပြင်ပါ။', 'Estimates only. Update costs and budget after the first week of results.'),
  ].filter(Boolean).join('\n\n'));
}
