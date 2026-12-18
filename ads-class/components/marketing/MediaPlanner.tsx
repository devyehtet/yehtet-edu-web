'use client';

import { useEffect, useMemo, useState } from 'react';
import { MediaCharts } from './MediaCharts';
import { joinPlacements, placementGroup, placementGroups, splitPlacements, togglePlacement } from '@/lib/marketing/placements';
import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { MAX_CHANNELS, blankChannel, buildMediaPlan, columns, count, kyat, mediaProblem, mediaText, money, percent, mediaXlsx, sampleMedia, stages, statuses, times, timings } from '@/lib/marketing/mediaPlan';
import type { ChannelPlan, MediaChannel, MediaInput, MediaProblem, Numbers, Stage, Status, Timing } from '@/lib/marketing/mediaPlan';

const TEXT = {
  my: {
    title: 'ကိုယ့်လုပ်ငန်းအတွက် Media Plan ဆွဲမယ်',
    note: 'Channel တစ်ခုစီအတွက် ဘတ်ဂျက်နဲ့ ခန့်မှန်းဂဏန်း ၅ ခု ဖြည့်ပါ။ Impressions၊ Reach၊ Clicks၊ Conversions နဲ့ ကုန်ငွေတွေကို အလိုလို တွက်ပေးပါမယ်။ ဖြည့်ထားတာကို ဘယ်ကိုမှ မပို့ပါဘူး။ ဒီ Browser ထဲမှာပဲ သိမ်းထားလို့ နောက်မှ ပြန်ဖွင့်ရင်လည်း ရှိနေပါမယ်။',
    clear: 'အားလုံး ရှင်းမယ်', aov: 'အော်ဒါတစ်ခု ပျမ်းမျှတန်ဖိုး ($)', aovHint: 'ဖြည့်ရင် Revenue နဲ့ ROAS ကို တွက်ပေးပါမယ်။', margin: 'အမြတ် ရာခိုင်နှုန်း (%)', marginHint: 'ဈေးနှုန်းထဲက အမြတ်ပါ။ ဖြည့်ရင် Profit နဲ့ Break-even CPA ကို တွက်ပေးပါမယ်။',
    stageTitle: 'Funnel အဆင့်အလိုက် ဘတ်ဂျက်', noStage: 'အဆင့်မှာ ဘတ်ဂျက် မထားရသေးပါဘူး။ လူသိဖို့၊ စဉ်းစားဖို့၊ ဝယ်ဖို့ အဆင့်တိုင်းမှာ နည်းနည်းစီ ထားတာ ကောင်းပါတယ်။',
    lowConversion: 'Conversion အဆင့်မှာ ဘတ်ဂျက် 10% မပြည့်ပါဘူး။ ဝယ်ဖို့ နီးနေတဲ့သူကို ပြန်ပြဖို့ နည်းနည်း ထပ်ထားကြည့်ပါ။',
    loss: 'အမြတ်မကျန်တဲ့ Channel', lossWhy: 'CPA က Break-even CPA ထက် များနေပါတယ်။ ကုန်ငွေ လျှော့နိုင်မလား၊ ဘတ်ဂျက် ရွှေ့မလား စဉ်းစားပါ။',
    sample: 'နမူနာ ဖြည့်ကြည့်မယ်', business: 'လုပ်ငန်း ဒါမှမဟုတ် Campaign နာမည်', days: 'ရက်အရေအတွက်', timing: 'ဘတ်ဂျက် ဘယ်လိုသုံးမလဲ', rate: 'ငွေလဲနှုန်း (MMK / $1)',
    rateHint: 'ကိုယ်သုံးမယ့် နှုန်းကို ဖြည့်ပါ။ မဖြည့်ရင် Budget MMK မပြပါဘူး။',
    placePick: 'ပြချင်တဲ့နေရာတွေကို နှိပ်ပြီး ရွေးပါ။ တစ်ခုထက်ပိုရွေးလို့ ရပါတယ်။', placeNone: 'Channel နာမည် ရွေးလိုက်ရင် ရွေးစရာ Placement တွေ ပေါ်လာပါမယ်။', placeOther: 'တခြား Placement (ကိုယ်တိုင် ရေးရန်)', namePick: 'တစ်ခု နှိပ်ရွေးပါ။ စာရင်းထဲ မပါရင် အပေါ်မှာ ကိုယ်တိုင် ရေးပါ။', objPick: 'တစ်ခုထက်ပိုရွေးလို့ ရပါတယ်။', objOther: 'တခြား Objective (ကိုယ်တိုင် ရေးရန်)',
    channels: 'Channel တွေ', channel: 'Channel', objective: 'Objective', stage: 'Funnel Stage', status: 'Status', placement: 'Placement', audience: 'Target Audience',
    creative: 'Creative', duration: 'ကြာချိန်', durationHint: 'ဥပမာ ဇန်နဝါရီ–မတ်', notes: 'မှတ်ချက်', budget: 'Budget USD',
    numbers: 'ခန့်မှန်းဂဏန်းတွေ',
    help: 'CPM က လူ 1,000 ကြိမ်မြင်ဖို့ ကုန်ငွေပါ။ Freq က တစ်ယောက်ကို ပျမ်းမျှ ပြမယ့်အကြိမ်ပါ။ CTR က မြင်သူထဲက နှိပ်မယ့် ရာခိုင်နှုန်း၊ ER က Like၊ Comment၊ Share လုပ်မယ့် ရာခိုင်နှုန်း၊ CVR က နှိပ်သူထဲက ဝယ်မယ့် ဒါမှမဟုတ် စာရင်းပေးမယ့် ရာခိုင်နှုန်းပါ။ ကိုယ့်အကောင့်ရဲ့ အရင်ရလဒ်ကနေ ယူပါ။',
    add: 'Channel ထပ်ထည့်မယ်', remove: 'ဖြုတ်မယ်', empty: 'နာမည် မဖြည့်ရသေး',
    plan: 'Channel Performance Plan', tableTitle: 'ဇယား အပြည့်အစုံ', total: 'စုစုပေါင်း', perDay: 'တစ်ရက်', weeks: 'ပတ်အလိုက် ဘတ်ဂျက်', week: 'ပတ်', dayWord: 'ရက်',
    scroll: 'ဇယားကို ဘေးကို ဆွဲကြည့်ပါ။', overlap: 'Reach စုစုပေါင်းမှာ Channel တွေကြား တူတဲ့လူ ပါနိုင်ပါတယ်။',
    estimate: 'ခန့်မှန်းချက်သာ ဖြစ်ပါတယ်။ Client ကို အာမခံချက်အဖြစ် မပြောပါနဲ့။ ပထမပတ် ရလဒ်ကြည့်ပြီး ကုန်ငွေနဲ့ ဘတ်ဂျက်ကို ပြန်ပြင်ပါ။',
    csv: 'Excel ဖိုင် (.xlsx) သိမ်းမယ်', copy: 'စာသား ကူးမယ်', copied: 'ကူးပြီးပါပြီ။', failed: 'ကူးလို့မရသေးပါဘူး။ ဖိုင်သိမ်းနိုင်ပါတယ်။', saved: 'ဖိုင် ဒေါင်းလုဒ် စပါပြီ။',
    csvNote: 'ဖိုင်ထဲမှာ Formula တွေ ပါပါတယ်။ အဝါရောင်အကွက်တွေကို ပြင်ရင် ကျန်တဲ့ဂဏန်းတွေ လိုက်ပြောင်းပါမယ်။ Status နဲ့ Funnel Stage မှာ ရွေးစရာစာရင်း ပါပါတယ်။ Google Sheets မှာ Google Drive ထဲ ဖိုင်တင်ပြီး ဖွင့်ပါ။ Funnel အဆင့်အလိုက်၊ ပတ်အလိုက် ဇယားနဲ့ အပတ်တိုင်း ပြန်ကြည့်ဖို့ ဇယားလည်း ပါပါတယ်။',
    problem: {
      business: 'လုပ်ငန်းနာမည် ဖြည့်ပါ။', days: 'ရက်ကို 1 ကနေ 366 အထိ ဖြည့်ပါ။', rate: 'ငွေလဲနှုန်းကို 0 ဒါမှမဟုတ် ဒီထက်များတဲ့ ဂဏန်းနဲ့ ဖြည့်ပါ။',
      aov: 'အော်ဒါတန်ဖိုးကို 0 ဒါမှမဟုတ် ဒီထက်များတဲ့ ဂဏန်းနဲ့ ဖြည့်ပါ။', margin: 'အမြတ် ရာခိုင်နှုန်းကို 0 ကနေ 100 အထိ ဖြည့်ပါ။',
      channels: 'Channel အနည်းဆုံး တစ်ခုရဲ့ နာမည် ဖြည့်ပါ။', budget: 'နာမည်ပါတဲ့ Channel တိုင်းမှာ Budget USD ကို $0 ထက် များအောင် ဖြည့်ပါ။',
      cpm: 'CPM ကို $0 ထက် များတဲ့ ဂဏန်းနဲ့ ဖြည့်ပါ။', freq: 'Freq ကို 1 ဒါမှမဟုတ် ဒီထက်များတဲ့ ဂဏန်းနဲ့ ဖြည့်ပါ။', rates: 'CTR၊ ER နဲ့ CVR ကို 0 ကနေ 100 အထိ ဖြည့်ပါ။',
    } as Record<MediaProblem, string>,
  },
  en: {
    title: 'Draw up a media plan for your business',
    note: 'For each channel, fill in the budget and five estimates. Impressions, reach, clicks, conversions and costs are worked out for you. Nothing you type is sent anywhere. It is kept in this browser, so it is still here when you come back.',
    clear: 'Clear everything', aov: 'Average order value ($)', aovHint: 'Add it to see revenue and ROAS.', margin: 'Profit margin (%)', marginHint: 'The profit in your price. Add it to see profit and the break-even CPA.',
    stageTitle: 'Budget by funnel stage', noStage: 'stage has no budget yet. It helps to keep a little at every stage, from getting known to getting the sale.',
    lowConversion: 'Less than 10% of the budget is at the Conversion stage. Try keeping a little more to reach people who are close to buying.',
    loss: 'Channels that lose money', lossWhy: 'Their CPA is above the break-even CPA. Lower the costs or move budget away.',
    sample: 'Fill in an example', business: 'Business or campaign name', days: 'Number of days', timing: 'How to spend over time', rate: 'Exchange rate (MMK per $1)',
    rateHint: 'Use the rate you will pay. Leave it empty to hide Budget MMK.',
    placePick: 'Tap the places you want the ads to show. You can pick more than one.', placeNone: 'Pick a channel name and its placements will show here.', placeOther: 'Other placements (type your own)', namePick: 'Tap one, or type your own above if it is not in the list.', objPick: 'You can pick more than one.', objOther: 'Other objectives (type your own)',
    channels: 'Channels', channel: 'Channel', objective: 'Objective', stage: 'Funnel Stage', status: 'Status', placement: 'Placement', audience: 'Target Audience',
    creative: 'Creative', duration: 'Duration', durationHint: 'For example Jan–Mar', notes: 'Notes', budget: 'Budget USD',
    numbers: 'Estimates',
    help: 'CPM is the cost of 1,000 impressions. Freq is how often each person sees the ad on average. CTR is the share of impressions that get a click, ER the share that get a like, comment or share, and CVR the share of clicks that buy or sign up. Take them from your own past results.',
    add: 'Add a channel', remove: 'Remove', empty: 'No name yet',
    plan: 'Channel performance plan', tableTitle: 'Full table', total: 'Total', perDay: 'Per day', weeks: 'Budget by week', week: 'Week', dayWord: 'days',
    scroll: 'Swipe the table sideways to see every column.', overlap: 'Total reach may count the same person on more than one channel.',
    estimate: 'Estimates only. Never promise them to a client. Update costs and budget after the first week of results.',
    csv: 'Save as Excel (.xlsx)', copy: 'Copy as text', copied: 'Copied.', failed: 'Copy unavailable. Save the file instead.', saved: 'Download started.',
    csvNote: 'The file keeps its formulas: change a yellow cell and the other numbers follow. Status and Funnel Stage have dropdown lists. For Google Sheets, upload the file to Google Drive and open it. It also has budget by funnel stage, budget by week and a table for your weekly review.',
    problem: {
      business: 'Enter a business name.', days: 'Enter between 1 and 366 days.', rate: 'Enter an exchange rate of 0 or more.',
      aov: 'Enter an order value of 0 or more.', margin: 'Enter a margin between 0 and 100.',
      channels: 'Name at least one channel.', budget: 'Give every named channel a Budget USD above $0.',
      cpm: 'Enter a CPM above $0.', freq: 'Enter a Freq of 1 or more.', rates: 'Enter CTR, ER and CVR between 0 and 100.',
    } as Record<MediaProblem, string>,
  },
};

const NUMBERS = ['budget', 'cpm', 'freq', 'ctr', 'er', 'cvr'] as const;
type NumberKey = (typeof NUMBERS)[number];
type Row = Omit<MediaChannel, NumberKey> & Record<NumberKey, string> & { id: number; open: boolean };
interface Form { business: string; days: string; timing: Timing; rate: string; aov: string; margin: string; rows: Row[] }

let nextId = 1;
const toRow = (ch: MediaChannel, open: boolean): Row =>
  ({ ...ch, ...Object.fromEntries(NUMBERS.map(k => [k, Number.isFinite(ch[k]) ? String(ch[k]) : ''])) as Record<NumberKey, string>, id: nextId++, open });
const blank = (): Form => ({ business: '', days: '30', timing: 'steady', rate: '', aov: '', margin: '', rows: [toRow(blankChannel(), true)] });
const num = (s: string) => (s.trim() === '' ? NaN : Number(s));
/** An empty optional field counts as 0, which means not given. */
const optional = (s: string) => (s.trim() === '' ? 0 : Number(s));

/* Entries stay in this browser only, so a learner can come back to the plan. */
const KEY = 'ads-class-media-plan';
const TEXTS = ['name', 'objective', 'placement', 'audience', 'creative', 'duration', 'notes', ...NUMBERS] as const;
function restore(raw: string | null): Form | null {
  try {
    const f = raw ? JSON.parse(raw) : null;
    if (!f || !Array.isArray(f.rows) || !f.rows.length) return null;
    const str = (x: unknown) => (typeof x === 'string' ? x.slice(0, 200) : '');
    const rows = f.rows.slice(0, MAX_CHANNELS).map((r: Record<string, unknown>, n: number) => ({
      ...toRow(blankChannel(), n === 0), ...Object.fromEntries(TEXTS.map(k => [k, str(r[k])])),
      stage: stages.includes(r.stage as Stage) ? r.stage : 'Awareness', status: statuses.includes(r.status as Status) ? r.status : 'Plan',
    }));
    return { business: str(f.business), days: str(f.days), timing: f.timing in timings ? f.timing : 'steady', rate: str(f.rate), aov: str(f.aov), margin: str(f.margin), rows };
  } catch { return null; }
}
const toInput = (f: Form): MediaInput => ({
  business: f.business, days: num(f.days), timing: f.timing, rate: optional(f.rate), aov: optional(f.aov), margin: optional(f.margin),
  channels: f.rows.map(({ id: _id, open: _open, ...r }) => ({ ...r, ...Object.fromEntries(NUMBERS.map(k => [k, num(r[k])])) as Record<NumberKey, number> })),
});

const OBJECTIVES = ['Reach', 'Traffic', 'Engagement', 'Video views', 'Leads', 'Sales', 'Conversion', 'App installs'];
const CHANNELS = ['Meta', 'TikTok', 'Google Search', 'Google Display', 'YouTube', 'Meta Remarketing', 'Google Remarketing', 'Programmatic', 'LinkedIn'];

export function MediaPlanner({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const [form, setForm] = useState<Form>(blank);
  const [status, setStatus] = useState(''); const [touched, setTouched] = useState(false); const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
    const f = restore(saved);
    if (f) { setForm(f); setTouched(true); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    const empty = !form.business.trim() && form.rows.every(r => !r.name.trim() && !r.budget.trim());
    const t = setTimeout(() => {
      try {
        if (empty) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, JSON.stringify({ ...form, rows: form.rows.map(({ id: _id, open: _open, ...r }) => r) }));
      } catch { /* private window */ }
    }, 300);
    return () => clearTimeout(t);
  }, [form, loaded]);
  const input = useMemo(() => toInput(form), [form]);
  const problem = mediaProblem(input);
  const plan = useMemo(() => (problem ? null : buildMediaPlan(input)), [input, problem]);
  const showMmk = input.rate > 0, money3 = input.aov > 0;
  const heads = columns(lang).filter((_, n) => money3 || n < 23 || n > 25);
  const losing = plan?.channels.filter(ch => ch.profit !== null && ch.profit < 0) ?? [];
  const tips = plan ? [...plan.stages.filter(st => st.budget === 0).map(st => `${st.stage} ${t.noStage}`), ...(plan.stages[2].budget > 0 && plan.stages[2].share < 10 ? [t.lowConversion] : [])] : [];

  const set = (part: Partial<Form>) => { setForm(f => ({ ...f, ...part })); setStatus(''); setTouched(true); };
  const setRow = (id: number, part: Partial<Row>) => { setForm(f => ({ ...f, rows: f.rows.map(r => (r.id === id ? { ...r, ...part } : r)) })); setStatus(''); setTouched(true); };
  function fill() {
    const s = sampleMedia(lang);
    setForm({ business: s.business, days: String(s.days), timing: s.timing, rate: String(s.rate), aov: String(s.aov), margin: String(s.margin), rows: s.channels.map((ch, n) => toRow(ch, n === 0)) });
    setStatus(''); setTouched(true);
  }
  function clear() {
    setForm(blank()); setTouched(false); setStatus('');
    try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
  }
  function save() {
    const url = URL.createObjectURL(new Blob([mediaXlsx(input, lang) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    const a = document.createElement('a'); a.href = url; a.download = 'media-plan.xlsx'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus(t.saved);
  }
  async function copy() { try { await navigator.clipboard.writeText(mediaText(input, lang)); setStatus(t.copied); } catch { setStatus(t.failed); } }

  const textField = (r: Row, key: 'name' | 'objective' | 'placement' | 'audience' | 'creative' | 'duration' | 'notes', label: string, extra: { placeholder?: string; wide?: boolean; full?: boolean } = {}) =>
    <label className={extra.full ? 'mp-full' : extra.wide ? 'mp-wide' : undefined}>{label}<input maxLength={key === 'name' ? 60 : 200} placeholder={extra.placeholder} value={r[key]} onChange={e => setRow(r.id, { [key]: e.target.value })} /></label>;
  const nameField = (r: Row) => <div className="mp-full mp-place">
    <label htmlFor={`mp-name-${r.id}`}>{t.channel}</label>
    <input id={`mp-name-${r.id}`} maxLength={60} placeholder="Meta, TikTok, YouTube" value={r.name} onChange={e => setRow(r.id, { name: e.target.value })} />
    <div className="mp-chips" role="group" aria-label={t.channel}>{CHANNELS.map(c =>
      <button type="button" key={c} aria-pressed={r.name.trim() === c} onClick={() => setRow(r.id, { name: r.name.trim() === c ? '' : c })}>{c}</button>)}</div>
    <small>{t.namePick}</small>
  </div>;
  const objectiveField = (r: Row) => {
    const { chosen, other } = splitPlacements(r.objective, OBJECTIVES);
    return <div className="mp-full mp-place">
      <span id={`mp-obj-${r.id}`}>{t.objective}</span>
      <div className="mp-chips" role="group" aria-labelledby={`mp-obj-${r.id}`}>{OBJECTIVES.map(c =>
        <button type="button" key={c} aria-pressed={chosen.includes(c)} onClick={() => setRow(r.id, { objective: togglePlacement(r.objective, OBJECTIVES, c) })}>{c}</button>)}</div>
      <small>{t.objPick}</small>
      <input aria-label={t.objOther} placeholder={t.objOther} maxLength={200} value={other} onChange={e => setRow(r.id, { objective: joinPlacements(chosen, e.target.value) })} />
    </div>;
  };
  const placementField = (r: Row) => {
    const group = placementGroup(r.name), choices = group ? placementGroups[group] : [];
    const { chosen, other } = splitPlacements(r.placement, choices);
    return <div className="mp-full mp-place">
      <span id={`mp-place-${r.id}`}>{t.placement}{group && <small> · {group}</small>}</span>
      {group ? <div className="mp-chips" role="group" aria-labelledby={`mp-place-${r.id}`}>{choices.map(c =>
        <button type="button" key={c} aria-pressed={chosen.includes(c)} onClick={() => setRow(r.id, { placement: togglePlacement(r.placement, choices, c) })}>{c}</button>)}</div>
        : <small>{t.placeNone}</small>}
      {group && <small>{t.placePick}</small>}
      <input aria-label={t.placeOther} placeholder={t.placeOther} maxLength={200} value={other} onChange={e => setRow(r.id, { placement: joinPlacements(chosen, e.target.value) })} />
    </div>;
  };
  const numberField = (r: Row, key: NumberKey, label: string, step: string) =>
    <label>{label}<input type="number" inputMode="decimal" min={key === 'freq' ? 1 : 0} max={['ctr', 'er', 'cvr'].includes(key) ? 100 : undefined} step={step} value={r[key]} onChange={e => setRow(r.id, { [key]: e.target.value })} /></label>;
  const cells = (n: Numbers) => [count(n.impressions), count(n.reach), times(n.freq), count(n.clicks), percent(n.ctr), count(n.engagements), percent(n.er),
    count(n.conversions), percent(n.cvr), money(n.cpm), money(n.cpc), money(n.cpe), money(n.cpa), money(n.budget), percent(n.share), showMmk ? kyat(n.mmk) : '-',
    ...(money3 ? [money(n.revenue), n.roas === null ? '-' : times(n.roas), money(n.profit)] : [])];
  const loss = (n: Numbers) => (n.profit !== null && n.profit < 0 ? 'mp-bad' : undefined);
  const words = (ch: ChannelPlan) => [ch.objective, ch.stage, ch.placement, ch.audience, ch.creative, ch.duration];

  return <section className="mk-tool mp" id="tool" aria-labelledby="tool-title">
    <h2 id="tool-title">{t.title}</h2><p>{t.note}</p>
    <div className="mp-start"><button type="button" onClick={fill}>{t.sample}</button><button type="button" className="mp-clear" onClick={clear}>{t.clear}</button></div>
    <div className="mk-fields">
      <label htmlFor="mp-business" className="mp-wide">{t.business}<input id="mp-business" maxLength={120} value={form.business} onChange={e => set({ business: e.target.value })} /></label>
      <label htmlFor="mp-days">{t.days}<input id="mp-days" type="number" inputMode="numeric" min={1} max={366} value={form.days} onChange={e => set({ days: e.target.value })} /></label>
      <label htmlFor="mp-timing">{t.timing}<select id="mp-timing" value={form.timing} onChange={e => set({ timing: e.target.value as Timing })}>{(Object.keys(timings) as Timing[]).map(id => <option key={id} value={id}>{pick(timings[id], lang)}</option>)}</select></label>
      <label htmlFor="mp-rate" className="mp-wide">{t.rate}<input id="mp-rate" type="number" inputMode="decimal" min={0} step="any" placeholder="3900" value={form.rate} onChange={e => set({ rate: e.target.value })} /><small>{t.rateHint}</small></label>
      <label htmlFor="mp-aov">{t.aov}<input id="mp-aov" type="number" inputMode="decimal" min={0} step="any" placeholder="20" value={form.aov} onChange={e => set({ aov: e.target.value })} /><small>{t.aovHint}</small></label>
      <label htmlFor="mp-margin">{t.margin}<input id="mp-margin" type="number" inputMode="decimal" min={0} max={100} step="any" placeholder="40" value={form.margin} onChange={e => set({ margin: e.target.value })} /><small>{t.marginHint}</small></label>
    </div>

    <fieldset className="mp-channels"><legend>{t.channels}</legend>
      <p className="mk-small">{t.help}</p>
      {form.rows.map((r, n) => <details className="mp-card" key={r.id} open={r.open} onToggle={e => { const open = (e.currentTarget as HTMLDetailsElement).open; if (open !== r.open) setForm(f => ({ ...f, rows: f.rows.map(x => (x.id === r.id ? { ...x, open } : x)) })); }}>
        <summary><b>{n + 1}. {r.name.trim() || t.empty}</b><span>{[r.objective, r.budget && `$${r.budget}`, r.status].filter(Boolean).join(' · ')}</span></summary>
        <div className="mp-grid">
          {nameField(r)}
          {objectiveField(r)}
          <label>{t.stage}<select value={r.stage} onChange={e => setRow(r.id, { stage: e.target.value as Stage })}>{stages.map(s => <option key={s}>{s}</option>)}</select></label>
          <label>{t.status}<select value={r.status} onChange={e => setRow(r.id, { status: e.target.value as Status })}>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
          {textField(r, 'creative', t.creative, { placeholder: '15s video' })}
          {textField(r, 'duration', t.duration, { placeholder: t.durationHint })}
          {placementField(r)}
          {textField(r, 'audience', t.audience, { full: true })}
        </div>
        <p className="mp-sub">{t.numbers}</p>
        <div className="mp-grid mp-nums">
          {numberField(r, 'budget', t.budget, 'any')}{numberField(r, 'cpm', 'CPM ($)', 'any')}{numberField(r, 'freq', 'Freq', '0.1')}
          {numberField(r, 'ctr', 'CTR (%)', '0.1')}{numberField(r, 'er', 'ER (%)', '0.1')}{numberField(r, 'cvr', 'CVR (%)', '0.1')}
        </div>
        <div className="mp-grid">{textField(r, 'notes', t.notes, { wide: true })}</div>
        {form.rows.length > 1 && <button type="button" className="mp-remove" onClick={() => set({ rows: form.rows.filter(x => x.id !== r.id) })}>{t.remove}</button>}
      </details>)}
      {form.rows.length < MAX_CHANNELS && <button type="button" onClick={() => set({ rows: [...form.rows.map(x => ({ ...x, open: false })), toRow(blankChannel(), true)] })}>{t.add}</button>}
    </fieldset>

    {problem && touched && <p className="mk-error" role="status">{t.problem[problem]}</p>}
    {plan && <section className="mk-result" aria-label={t.plan}>
      <h3>{t.plan}</h3>
      <dl className="mp-totals">
        <div><dt>Budget USD</dt><dd>{money(plan.total.budget)}</dd></div>
        {showMmk && <div><dt>Budget MMK</dt><dd>{kyat(plan.total.mmk)}</dd></div>}
        <div><dt>Impressions</dt><dd>{count(plan.total.impressions)}</dd></div>
        <div><dt>Clicks</dt><dd>{count(plan.total.clicks)}</dd></div>
        <div><dt>Conversions</dt><dd>{count(plan.total.conversions)}</dd></div>
        <div><dt>CPA</dt><dd>{money(plan.total.cpa)}</dd></div>
        {plan.total.revenue !== null && <div><dt>Revenue</dt><dd>{money(plan.total.revenue)}</dd></div>}
        {plan.total.roas !== null && <div><dt>ROAS</dt><dd>{times(plan.total.roas)}</dd></div>}
        {plan.total.profit !== null && <div className={plan.total.profit < 0 ? 'mp-bad' : undefined}><dt>Profit</dt><dd>{money(plan.total.profit)}</dd></div>}
        {plan.breakEven !== null && <div><dt>Break-even CPA</dt><dd>{money(plan.breakEven)}</dd></div>}
      </dl>
      {losing.length > 0 && plan.breakEven !== null && <p className="mk-error">{t.loss}: <b>{losing.map(ch => ch.name).join(', ')}</b><br />{t.lossWhy} (Break-even CPA {money(plan.breakEven)})</p>}
      {tips.map(tip => <p key={tip} className="mp-tip">{tip}</p>)}
      <MediaCharts plan={plan} lang={lang} margin={input.margin} />
      <h3>{t.tableTitle}</h3>
      <p className="mk-small mp-swipe">{t.scroll}</p>
      <div className="mp-scroll" tabIndex={0} role="region" aria-label={t.plan}><table className="mp-table">
        <thead><tr>{heads.map((h, n) => <th key={n} className={n > 6 && n < heads.length - 2 ? 'mp-n' : undefined}>{h}</th>)}</tr></thead>
        <tbody>{plan.channels.map((ch, n) => <tr key={n}><th>{ch.name}</th>{words(ch).map((w, k) => <td key={k} className="mp-w">{w}</td>)}
          {cells(ch).map((v, k, all) => <td key={`n${k}`} className={money3 && k === all.length - 1 ? loss(ch) : undefined}>{v}</td>)}<td className="mp-w">{ch.notes}</td><td><span className={`mp-status mp-${ch.status.toLowerCase()}`}>{ch.status}</span></td></tr>)}</tbody>
        <tfoot><tr><th>{t.total}</th><td colSpan={6} />{cells(plan.total).map((v, k, all) => <td key={k} className={money3 && k === all.length - 1 ? loss(plan.total) : undefined}>{v}</td>)}<td colSpan={2} /></tr></tfoot>
      </table></div>
      <p className="mk-small">{t.overlap}</p>
      <p className="mk-small">{t.perDay}: {money(plan.total.daily)}. {t.estimate}</p>
      <div className="mk-export"><div><button type="button" onClick={save}>{t.csv}</button><button type="button" onClick={copy}>{t.copy}</button></div><p role="status">{unmarked(status)}</p></div>
      <p className="mk-small">{t.csvNote}</p>
    </section>}
  </section>;
}
