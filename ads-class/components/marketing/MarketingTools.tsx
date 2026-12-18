'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import type { Lang } from '@/lib/lang';
import { pick, say, unmarked } from '@/lib/shan';
import type { TrackId } from '@/lib/marketing';
import { buildMarketingFunnel, createCalendar, emptySeoBrief, planText, seoBriefText, seoChecks, seoFields, validBrief } from '@/lib/marketing/tools';
import type { BriefInput, PlanCard, SeoBrief } from '@/lib/marketing/tools';
import { MediaPlanner } from './MediaPlanner';

const TEXT = {
  my: {
    funnel: 'ကိုယ့်လုပ်ငန်းအတွက် Funnel မူကြမ်း ဆွဲမယ်', content: 'ကိုယ့်လုပ်ငန်းအတွက် Content Calendar ဆွဲမယ်', seo: 'စာမျက်နှာတစ်ခုအတွက် SEO Brief ရေးမယ်',
    note: 'ကိုယ့်လုပ်ငန်းအချက်အလက်ကို ဖြည့်ပြီး မူကြမ်းထုတ်ကြည့်ပါ။ အသုံးမပြုခင် ဈေးနှုန်း၊ အချက်အလက်နဲ့ ပုံတွေကို ပြန်စစ်ပါ။ ဖြည့်ထားတာတွေကို စာမျက်နှာပိတ်လိုက်ရင် မသိမ်းထားပေးတာကြောင့် ကူးယူ ဒါမှမဟုတ် စာဖိုင်သိမ်းထားပါ။',
    business: 'ဘာလုပ်ငန်းလဲ', audience: 'ဘယ်သူ့အတွက်လဲ၊ သူတို့ ဘာလိုအပ်နေလဲ', offer: 'ဘာပစ္စည်း / ဝန်ဆောင်မှုကို အဓိကပြမလဲ', action: 'စိတ်ဝင်စားလာရင် ဘာဆက်လုပ်စေချင်လဲ',
    sample: 'လွတ်နေတဲ့အကွက်တွေကို နမူနာဖြည့်မယ်', build: 'မူကြမ်း ကြည့်မယ်', start: 'ပထမပို့စ် တင်မယ့်နေ့', posts: 'တစ်ပတ်မှာ ဖန်တီးနိုင်တဲ့ပို့စ်', format: 'Content ပုံစံ', mixed: 'ပုံ၊ ဗီဒီယို၊ ဆောင်းပါး စုံစုံ', video: 'ဗီဒီယို', article: 'ပို့စ် / ဆောင်းပါး', three: '၃ ပို့စ်', five: '၅ ပို့စ်',
    error: 'အကွက်လေးခုလုံးမှာ လုပ်ငန်းအချက်အလက်ကို စာလုံး ၃၀၀ ထက်မပိုဘဲ ဖြည့်ပါ။', dateError: 'တင်မယ့်နေ့ကို ပြန်စစ်ပါ။ တကယ်ရှိတဲ့ရက်စွဲကို ရွေးပေးပါ။', draft: 'ပြန်ညှိသုံးဖို့ မူကြမ်း', planHint: 'ဒီမူကြမ်းကို ကူးယူ ဒါမှမဟုတ် စာဖိုင်သိမ်းပြီး ကိုယ့်လုပ်ငန်းနဲ့ ကိုက်အောင် ပြန်ပြင်ပါ။ တကယ်လုပ်ကြည့်လို့ ရလာတဲ့ရလဒ်အပေါ်မူတည်ပြီး အစီအစဉ်ကို ဆက်ညှိပါ။', calendarHint: 'မျှဝေမယ့်နေ့နဲ့ ပို့စ်အကြံတွေကို စီပေးထားပါတယ်။ ရိုက်မယ့်ရက်၊ တာဝန်ယူသူ၊ လိုတဲ့ပုံနဲ့ Client အတည်ပြုရမယ့်ရက်ကို ထပ်ဖြည့်ပါ။ ကိုယ့်အဖွဲ့ ဖန်တီးနိုင်တဲ့ပမာဏနဲ့ ညှိသုံးပါ။',
    copy: 'မူကြမ်းကို ကူးမယ်', download: 'စာဖိုင်သိမ်းမယ်', copied: 'မူကြမ်းကို ကူးပြီးပါပြီ။', failed: 'ကူးလို့မရသေးပါဘူး။ စာဖိုင်သိမ်းနိုင်ပါတယ်။', saved: 'စာဖိုင်ဒေါင်းလုဒ် စပါပြီ။',
    checklist: 'ကိုယ်တိုင် စစ်ရမယ့်အချက်များ', checked: 'ကိုယ်တိုင်စစ်ပြီး အမှန်ခြစ်ထားတဲ့အချက်', auditNote: 'ဒီစာမျက်နှာက သင့်ဆိုက်ကို ဖွင့်စစ်ပေးတာ မဟုတ်ပါဘူး။ အမှန်ခြစ်တွေက ကိုယ်တိုင်စစ်ထားတဲ့မှတ်တမ်းသာ ဖြစ်ပြီး SEO Score ဒါမှမဟုတ် Ranking အာမခံချက် မဟုတ်ပါဘူး။',
    preview: 'Title နဲ့ Description မူကြမ်းကို တွဲဖတ်ကြည့်မယ်', previewNote: 'Google မှာ တကယ်ပြမယ့်ပုံ မဟုတ်ပါဘူး။ Google က Title နဲ့ Snippet ကို ပြန်ရွေးနိုင်ပါတယ်။', blankTitle: 'Title ရေးရန်', blankDescription: 'ဒီစာမျက်နှာမှာ ဘာသိရမလဲ ရေးရန်',
  },
  en: {
    funnel: 'Draft a funnel for your business', content: 'Build a content calendar draft', seo: 'Write an SEO page brief',
    note: 'Use this space for drafts. Verify facts, prices and assets before using them. Copy or download your work before leaving; entries are not saved on reload.',
    business: 'Business', audience: 'Audience and need', offer: 'Main product or service', action: 'Desired final action', sample: 'Fill empty fields with an example', build: 'Build draft', start: 'First publication date', posts: 'Posts your team can make this week', format: 'Content format', mixed: 'Mixed formats', video: 'Video', article: 'Post / article', three: '3 posts', five: '5 posts',
    error: 'Complete all four brief fields using at most 300 characters each.', dateError: 'Choose a valid publication date.', draft: 'Draft to adapt', planHint: 'This is a starting template. Copy or download it to adapt the details, then revise it using actual results.', calendarHint: 'Add production dates, owners, assets and approval deadlines. No publishing frequency is best for every business.',
    copy: 'Copy draft', download: 'Download text', copied: 'Draft copied.', failed: 'Copy unavailable. Download the text instead.', saved: 'Text download started.',
    checklist: 'Manual review checklist', checked: 'Items you marked as manually reviewed', auditNote: 'This tool does not inspect your website. Ticks record your manual review; they are not an SEO score or ranking guarantee.',
    preview: 'Read the title and description together', previewNote: 'This is a draft, not an actual Google result. Google can choose different title and snippet text.', blankTitle: 'Add a page title', blankDescription: 'Describe what this page answers',
  },
};

const sampleBrief = (lang: Lang): BriefInput => pick({ my: {
  business: 'ရန်ကုန် အဲကွန်းပြင်ဆိုင်', audience: 'အဲကွန်းမအေးလို့ စစ်ဆေးပြင်ဆင်ချင်တဲ့ ရန်ကုန်က အိမ်ရှင်များ', offer: 'အဲကွန်းဆေးခြင်းနဲ့ ပြင်ဆင်ခြင်းဝန်ဆောင်မှု', action: 'လာပေးနိုင်တဲ့မြို့နယ်နဲ့ အချိန်ကို ဖုန်းဆက်မေးပြီး ကြိုချိန်းပါ။', }, en: { business: 'Yangon aircon repair shop', audience: 'Yangon households with an aircon that is not cooling', offer: 'Aircon cleaning and repair', action: 'Call to confirm the service area and book a time.' } }, lang);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function ExportDraft({ value, filename, lang }: { value: string; filename: string; lang: Lang }) {
  const t = pick(TEXT, lang); const [status, setStatus] = useState('');
  useEffect(() => setStatus(''), [value]);
  async function copy() { try { await navigator.clipboard.writeText(value); setStatus(t.copied); } catch { setStatus(t.failed); } }
  function download() {
    const url = URL.createObjectURL(new Blob(['\uFEFF', value], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus(t.saved);
  }
  return <div className="mk-export"><div><button type="button" onClick={copy}>{t.copy}</button><button type="button" onClick={download}>{t.download}</button></div><p role="status">{status}</p></div>;
}

function SeoWorksheet({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang); const [brief, setBrief] = useState<SeoBrief>(emptySeoBrief); const [checked, setChecked] = useState<string[]>([]);
  function fill() { setBrief(v => Object.fromEntries(seoFields.map(f => [f.id, v[f.id].trim() ? v[f.id] : unmarked(pick(f.sample, lang))])) as SeoBrief); setChecked([]); }
  return <section className="mk-tool" id="tool" aria-labelledby="tool-title">
    <h2 id="tool-title">{t.seo}</h2><p>{t.note}</p><button type="button" onClick={fill}>{t.sample}</button>
    <div className="mk-fields">{seoFields.map(f => <label key={f.id} htmlFor={`seo-${f.id}`}>{pick(f.label, lang)}<textarea id={`seo-${f.id}`} rows={f.id === 'outline' || f.id === 'links' ? 4 : 2} maxLength={1500} value={brief[f.id]} onChange={e => { setBrief(v => ({ ...v, [f.id]: e.target.value })); setChecked([]); }} /></label>)}</div>
    <section className="mk-preview" aria-labelledby="preview-title"><h3 id="preview-title">{t.preview}</h3><p className="mk-small">{t.previewNote}</p><p className="mk-path">{brief.path || '/page-path/'}</p><b>{brief.title || t.blankTitle}</b><p>{brief.description || t.blankDescription}</p></section>
    <fieldset className="mk-checks"><legend>{t.checklist}</legend><p>{t.auditNote}</p>
      {seoChecks.map(check => <label key={check.id}><input type="checkbox" checked={checked.includes(check.id)} onChange={() => setChecked(v => v.includes(check.id) ? v.filter(id => id !== check.id) : [...v, check.id])} />{pick(check.text, lang)}</label>)}
    </fieldset>
    <p className="mk-review-count" role="status">{t.checked}: {checked.length}/{seoChecks.length}</p>
    <p className="mk-small">{say(lang, 'မူကြမ်းစာသားကို ပြန်ပြင်ရင် အမှန်ခြစ်တွေ ပြန်ရှင်းပေးပါတယ်။ ပြင်ထားတာကို ပြန်စစ်ပြီးမှ အမှန်ခြစ်ပါ။', 'Editing the brief clears the review ticks so you can review the new version.')}</p>
    <ExportDraft value={seoBriefText(brief, checked, lang)} filename="seo-page-brief.txt" lang={lang} />
  </section>;
}

export function MarketingTools({ track, lang }: { track: TrackId; lang: Lang }) {
  const t = pick(TEXT, lang); const [brief, setBrief] = useState<BriefInput>({ business: '', audience: '', offer: '', action: '' });
  const [startDate, setStartDate] = useState(''); const [posts, setPosts] = useState<3 | 5>(3); const [format, setFormat] = useState<'mixed' | 'video' | 'article'>('mixed');
  const [plan, setPlan] = useState<PlanCard[] | null>(null); const [error, setError] = useState(''); const result = useRef<HTMLElement>(null);
  if (track === 'seo') return <SeoWorksheet lang={lang} />;
  if (track === 'media') return <MediaPlanner lang={lang} />;
  const fields = ['business', 'audience', 'offer', 'action'] as const;
  const changed = () => { setPlan(null); setError(''); };
  function fill() { const sample = sampleBrief(lang); setBrief(v => { const next = { ...v }; for (const f of fields) if (!next[f].trim()) next[f] = unmarked(sample[f]); return next; }); if (!startDate) setStartDate(today()); changed(); }
  function submit(e: FormEvent) {
    e.preventDefault(); if (!validBrief(brief)) { setError(t.error); return; }
    try {
      setPlan(track === 'content' ? createCalendar({ ...brief, startDate, posts, format }, lang) : buildMarketingFunnel(brief, lang)); setError('');
      requestAnimationFrame(() => { result.current?.focus(); result.current?.scrollIntoView({ block: 'start', behavior: 'auto' }); });
    } catch { setPlan(null); setError(t.dateError); }
  }
  const context = fields.map(f => `${t[f]}: ${brief[f].trim()}`).join('\n');
  const exportText = plan ? [t.draft, context, track === 'content' ? t.calendarHint : t.planHint, planText(t[track], plan)].map(unmarked).join('\n\n') : '';
  return <section className="mk-tool" id="tool" aria-labelledby="tool-title">
    <h2 id="tool-title">{t[track]}</h2><p>{t.note}</p><button type="button" onClick={fill}>{t.sample}</button>
    <form onSubmit={submit} noValidate>
      <div className="mk-fields">{fields.map(f => <label key={f} htmlFor={`mk-${f}`}>{t[f]}<textarea id={`mk-${f}`} rows={2} maxLength={300} required value={brief[f]} onChange={e => { setBrief(v => ({ ...v, [f]: e.target.value })); changed(); }} /></label>)}
        {track === 'content' && <>
          <label htmlFor="mk-date">{t.start}<input type="date" id="mk-date" required value={startDate} onChange={e => { setStartDate(e.target.value); changed(); }} /></label>
          <label htmlFor="mk-posts">{t.posts}<select id="mk-posts" value={posts} onChange={e => { setPosts(Number(e.target.value) as 3 | 5); changed(); }}><option value="3">{t.three}</option><option value="5">{t.five}</option></select></label>
          <label htmlFor="mk-format">{t.format}<select id="mk-format" value={format} onChange={e => { setFormat(e.target.value as typeof format); changed(); }}><option value="mixed">{t.mixed}</option><option value="video">{t.video}</option><option value="article">{t.article}</option></select></label>
        </>}
      </div>
      {error && <p className="mk-error" role="alert">{error}</p>}<button className="mk-build" type="submit">{t.build}</button>
    </form>
    {plan && <section className="mk-result" ref={result} tabIndex={-1} aria-label={t.draft}>
      <h3>{t.draft}</h3><p>{track === 'content' ? t.calendarHint : t.planHint}</p>
      <div className="mk-plan">{plan.map(card => <article key={card.id}><h3>{card.title}</h3><dl>{card.lines.map((l, index) => <div key={index}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}</dl></article>)}</div>
      <ExportDraft value={exportText} filename={track === 'content' ? 'content-calendar.txt' : 'marketing-funnel.txt'} lang={lang} />
    </section>}
  </section>;
}
