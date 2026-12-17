'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, say, unmarked } from '@/lib/shan';
import { FIXED_DESTINATIONS, GOALS, PLANNER_SOURCES, createFunnelPlan, suggestGoals } from '@/lib/funnel';
import type { AdPlatform, Destination, FunnelPlan, GoalId } from '@/lib/funnel';
import './FunnelPlanner.css';
import { WorkshopEntry } from './WorkshopEntry';

const TEXT = {
  my: {
    tag: 'CLIENT BRIEF → OBJECTIVE → FUNNEL', title: 'Client လိုချင်တာနဲ့ ကိုက်တဲ့ ကြော်ငြာအစီအစဉ် ဆွဲမယ်',
    intro: 'Client က ဘာလိုချင်တယ်လို့ ပြောထားလဲ ရေးထည့်ပါ။ ပြီးရင် လုပ်ငန်းနဲ့ ကိုက်တဲ့အချက်တွေကို ရွေးပါ။ ဘယ် Objective သုံးသင့်လဲ၊ ဘယ်သူတွေကို ကြော်ငြာပြမလဲ၊ ဘာအကြောင်းအရာတွေ ဖန်တီးသင့်လဲဆိုတာ တဆင့်ချင်း ကြည့်နိုင်ပါတယ်။',
    examples: 'Client တွေ ပြောလေ့ရှိတဲ့ စကားတွေ', brief: 'Client က ဘာလိုချင်တာလဲ', placeholder: 'ဥပမာ — ဆိုင်အသစ်ဖွင့်ထားတာ လူသိစေချင်တယ်။ အော်ဒါတွေလည်း ပိုရချင်တယ်။',
    privacy: 'Client ပြောထားတဲ့ ရည်ရွယ်ချက်ကိုပဲ ရေးပါ။ နာမည်နဲ့ ဖုန်းနံပါတ် ထည့်ဖို့ မလိုပါဘူး။',
    goal: 'အခု အဓိကလိုချင်တာက', auto: 'ရေးထားတာနဲ့ ကိုက်တဲ့ရည်ရွယ်ချက်ကို သုံးမယ်',
    matched: 'ရေးထားတာအရ Client လိုချင်တာက', ambiguous: 'Client လိုချင်တာ တစ်ခုထက်ပိုနေပါတယ်။ အခု ဦးစားပေးလုပ်ချင်တာကို အောက်မှာ ရွေးပါ။', unknown: 'ရေးထားတာကနေ Client ဘာလိုချင်လဲ အတိအကျ မသိရသေးပါဘူး။ အောက်ကစာရင်းမှာ ရွေးပေးပါ။',
    platform: 'ဘယ် Platform မှာ ကြော်ငြာဖန်တီးမလဲ', destination: 'ဝယ်သူတွေက ဘယ်ကနေ ဆက်သွယ်မှာလဲ၊ ဝယ်မှာလဲ',
    destinations: { chat: 'Messenger / Chat', website: 'ဝက်ဘ်ဆိုက်', store: 'ဆိုင် / ဖုန်း', app: 'မိုဘိုင်းအက်ပ်' },
    myanmar: 'မြန်မာနိုင်ငံမှာရှိတဲ့သူတွေကို TikTok ကြော်ငြာပြမယ်', marketHint: 'ဒါကို ရွေးထားရင် TikTok အက်ပ်ထဲက Promote နဲ့ လုပ်နိုင်တာတွေကို ပြပေးပါမယ်။ အခြားနိုင်ငံအတွက်ဆိုရင် Ads Manager သုံးလို့ရတဲ့ အကောင့်ရှိမှ အမှန်ခြစ်ဖြုတ်ပါ။',
    tracking: 'အော်ဒါနဲ့ စုံစမ်းသူတွေကို မှတ်တမ်းတင်ဖို့ ချိတ်ဆက်ပြီး စမ်းထားပြီ', trackingHint: 'ဝက်ဘ်ဆိုက်ဆိုရင် Pixel / tag က ဝယ်ယူမှုနဲ့ စာရင်းပေးသွင်းမှုတွေကို မှန်မှန်ကန်ကန် မှတ်တမ်းတင်လား စမ်းထားဖို့လိုပါတယ်။ Chat ကနေ ရောင်းရင်လည်း တကယ်ရတဲ့အော်ဒါတွေကို စာရင်းမှတ်ထားရပါမယ်။',
    warm: 'စိတ်ဝင်စားဖူးသူတွေကို ကြော်ငြာပြန်ပြဖို့ Audience အဆင်သင့်ရှိပြီ',
    focused: 'ဘတ်ဂျက်နည်းလို့ Campaign တစ်ခုပဲ အရင်စမယ်',
    submit: 'Objective နဲ့ Funnel အကြံပြုချက် ကြည့်မယ်', empty: 'Client က ဘာလိုချင်တာလဲ အရင်ရေးပေးပါ။', choose: 'အခု ဦးစားပေးလုပ်ချင်တာ တစ်ခုကို ရွေးပေးပါ။',
    draft: 'Client နဲ့ ဆွေးနွေးဖို့ ကြော်ငြာအစီအစဉ်', primary: 'သုံးသင့်တဲ့ Objective', settings: 'Campaign ဖန်တီးတဲ့အခါ ရွေးရန်', why: 'ဒီ Objective ကို ဘာကြောင့် ရွေးသင့်လဲ', metric: 'အဆင်ပြေလားဆိုတာ ဘာတွေကြည့်ပြီး ဆုံးဖြတ်မလဲ',
    unavailable: 'ရွေးထားတဲ့ရည်ရွယ်ချက်ကို ဒီ Platform နဲ့ လုပ်ဖို့ အဆင်မပြေသေးပါဘူး။ အခြား Platform ကို ပြန်ရွေးပါ။', pendingAudience: 'စိတ်ဝင်စားဖူးသူတွေကို ကြော်ငြာပြန်ပြဖို့ Audience ကို အရင်တည်ဆောက်ပါ။',
    start: 'ဘယ်က စလုပ်သင့်လဲ', prep: 'ကြော်ငြာမဖန်တီးခင် ပြင်ဆင်ထားဖို့', funnel: 'လူသိလာရာကနေ ဝယ်ဖြစ်လာအောင် စီစဉ်မယ့် Funnel',
    primaryStage: 'အရင်စလုပ်မယ့်အဆင့်', paid: 'ကြော်ငြာဘတ်ဂျက် သုံးမယ့်အဆင့်', organic: 'ပို့စ်တင်တာနဲ့ စာပြန်တာတွေ လုပ်မယ်',
    audience: 'ဘယ်သူတွေကို ပြမလဲ', content: 'ဘာဖန်တီးမလဲ', action: 'ကြည့်ပြီးရင် ဘာဆက်လုပ်စေချင်လဲ', lesson: 'သက်ဆိုင်ရာသင်ခန်းစာ',
    questions: 'Client ကို ထပ်မေးဖို့', notes: 'လက်တွေ့လုပ်တဲ့အခါ သတိထားဖို့',
    copy: 'စာသားတွေကို ကူးမယ်', copied: 'စာသားတွေကို ကူးပြီးပါပြီ။', copyFailed: 'စာသားတွေကို ကူးလို့မရသေးပါဘူး။ စာဖိုင်အဖြစ် သိမ်းနိုင်ပါတယ်။', download: 'စာဖိုင်အဖြစ် သိမ်းမယ်', downloaded: 'စာဖိုင်ဒေါင်းလုဒ် စပါပြီ။', sources: 'Objective အကြောင်း ထပ်ဖတ်ဖို့',
    overview: 'လက်ရှိအခြေအနေ', noTracking: 'မှတ်တမ်းတင်တာ မှန်မမှန် မစမ်းရသေး', trackingReady: 'မှတ်တမ်းတင်တာ မှန်မမှန် စမ်းပြီး', warmReady: 'ကြော်ငြာပြန်ပြဖို့ Audience ရှိ', noWarm: 'ကြော်ငြာပြန်ပြဖို့ Audience မရှိသေး',
    before: 'Client က ဘာလိုချင်တာလဲ ရေးထည့်ပြီး အပေါ်ကအချက်တွေကို ရွေးပါ။ ပြီးရင် အကြံပြုချက် ကြည့်နိုင်ပါပြီ။',
  },
  en: {
    tag: 'CLIENT BRIEF → OBJECTIVE → FUNNEL', title: 'Turn a client’s goal into an ad plan',
    intro: 'Enter what the client said and select the business context. Plan the objective, funnel stages and creative to make at each stage.',
    examples: 'Common client briefs', brief: 'What does the client want to achieve?', placeholder: 'For example: We opened a shop and want more awareness and orders…',
    privacy: 'No client names, phone numbers or personal details are needed.',
    goal: 'Primary business result', auto: 'Use the suggestion from the brief', matched: 'Possible goals in the brief', ambiguous: 'More than one goal was found. Choose the most important result below.', unknown: 'The main result is unclear from this brief. Choose it below.',
    platform: 'Advertising platform', destination: 'Where do customers enquire or buy?', destinations: { chat: 'Messenger / chat', website: 'Website', store: 'Shop / phone', app: 'Mobile app' },
    myanmar: 'Use TikTok for Myanmar', marketHint: 'Myanmar plans use Promote. Uncheck only for a market and account eligible for Ads Manager.',
    tracking: 'Outcome tracking is connected and tested', trackingHint: 'Website: pixel/tag and purchase/lead event. Chat: records of actual orders.', warm: 'An eligible, permitted audience exists for retargeting', focused: 'Small budget: start with one main paid campaign',
    submit: 'Build objective & funnel plan', empty: 'Enter the client’s goal.', choose: 'Choose one primary result.',
    draft: 'Discussion draft', primary: 'Primary objective', settings: 'Next settings', why: 'Why this choice', metric: 'Measure success with', start: 'Where to start', prep: 'Prepare before launching', funnel: 'Customer journey (funnel)', primaryStage: 'Priority stage', paid: 'Possible paid test', organic: 'Organic content / follow-up', audience: 'Audience', content: 'Creative to make', action: 'Next action', lesson: 'Related lesson', questions: 'Confirm these questions with the client', notes: 'How to use this plan', copy: 'Copy plan', copied: 'Plan copied.', copyFailed: 'Copy unavailable. You can download the text file.', download: 'Download text', downloaded: 'Text file prepared for download.', sources: 'Objective references', overview: 'Context', noTracking: 'Tracking not tested', trackingReady: 'Tracking tested', warmReady: 'Eligible warm audience', noWarm: 'No warm audience yet', before: 'Enter a client brief and choose the business context to build a plan.', unavailable: 'Choose a different eligible platform for this setup.', pendingAudience: 'Prepare an eligible audience before starting retargeting.',
  },
};

export function planAsText(plan: FunnelPlan, lang: Lang): string {
  const t = pick(TEXT, lang);
  const i = plan.input;
  return unmarked([
    t.title, `${t.brief}: ${i.brief}`, `${t.goal}: ${pick(GOALS.find((g) => g.id === i.goal)!.label, lang)}`,
    `${t.overview}: ${i.platform} · ${t.destinations[i.destination]} · ${i.tracking ? t.trackingReady : t.noTracking} · ${i.warmAudience ? t.warmReady : t.noWarm}`,
    ...(plan.blocked ? [t.unavailable] : []), ...(i.goal === 'retarget' && !i.warmAudience ? [t.pendingAudience] : []),
    `${t.primary}: ${plan.primary.objective}`, `${t.settings}: ${plan.primary.settings}`, pick(plan.primary.reason, lang), `${t.metric}: ${pick(plan.primary.metric, lang)}`, pick(plan.start, lang),
    t.prep, ...plan.preparation.map((p) => `• ${pick(p, lang)}`), t.funnel,
    ...plan.stages.flatMap((s) => [
      `${s.id}: ${pick(s.title, lang)} · ${s.primary ? t.primaryStage : ''} ${s.paid ? t.paid : t.organic}`,
      `${t.audience}: ${pick(s.audience, lang)}`, `${t.content}: ${pick(s.content, lang)}`, `${t.action}: ${pick(s.action, lang)}`,
      ...(s.paid ? [`${t.primary}: ${s.recommendation.objective}`, `${t.settings}: ${s.recommendation.settings}`, `${t.metric}: ${pick(s.recommendation.metric, lang)}`] : []),
      `${t.lesson}: ${typeof window === 'undefined' ? '' : window.location.origin}${linkTo(lang, `${s.recommendation.lesson.platform}/${s.recommendation.lesson.topic}/${(s.recommendation.lesson.example ?? 1) > 1 ? `${s.recommendation.lesson.example}/` : ''}`)}`,
    ]), t.questions, ...plan.questions.map((p) => `• ${pick(p, lang)}`), t.notes, ...plan.notes.map((p) => `• ${pick(p, lang)}`), t.sources, ...PLANNER_SOURCES.map((s) => `${s.name}: ${s.url}`),
  ].join('\n\n'));
}

export function FunnelPlanner({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const [brief, setBrief] = useState('');
  const [goal, setGoal] = useState<GoalId | 'auto'>('auto');
  const [platform, setPlatform] = useState<AdPlatform>('meta');
  const [destination, setDestination] = useState<Destination>('chat');
  const [tracking, setTracking] = useState(false);
  const [warmAudience, setWarmAudience] = useState(false);
  const [focused, setFocused] = useState(true);
  const [myanmar, setMyanmar] = useState(true);
  const [plan, setPlan] = useState<FunnelPlan | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const result = useRef<HTMLElement>(null);
  const suggestions = suggestGoals(brief);
  const previewGoal = goal === 'auto' ? (suggestions.length === 1 ? suggestions[0] : null) : goal;
  const fixedDestination = previewGoal ? FIXED_DESTINATIONS[previewGoal] : undefined;
  const changed = () => { setPlan(null); setError(''); setStatus(''); };
  const chooseExample = (g: typeof GOALS[number]) => {
    changed(); setBrief(unmarked(pick(g.example, lang))); setGoal(g.id);
    if (g.id === 'traffic') setDestination('website');
    if (g.id === 'app') setDestination('app');
    if (g.id === 'store' || g.id === 'calls') setDestination('store');
  };
  function submit(event: FormEvent) {
    event.preventDefault(); setStatus('');
    if (!brief.trim()) { setError(t.empty); return; }
    const selected = goal === 'auto' ? (suggestions.length === 1 ? suggestions[0] : null) : goal;
    if (!selected) { setError(t.choose); return; }
    setError('');
    setPlan(createFunnelPlan({ brief, goal: selected, platform, destination, tracking, warmAudience, focused, myanmar }));
    requestAnimationFrame(() => { result.current?.focus(); result.current?.scrollIntoView({ block: 'start', behavior: 'auto' }); });
  }
  async function copyPlan() {
    if (!plan) return;
    try { await navigator.clipboard.writeText(planAsText(plan, lang)); setStatus(t.copied); }
    catch { setStatus(t.copyFailed); }
  }
  function downloadPlan() {
    if (!plan) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF', planAsText(plan, lang)], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'client-objective-funnel.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus(t.downloaded);
  }
  function lessonHref(recommendation: FunnelPlan['primary']) {
    const l = recommendation.lesson;
    return linkTo(lang, `${l.platform}/${l.topic}/${(l.example ?? 1) > 1 ? `${l.example}/` : ''}`);
  }
  return (
    <div className="fp">
      <header className="fp-header"><p className="fp-eyebrow">{t.tag}</p><h1>{t.title}</h1><p>{t.intro}</p></header>
      <form className="fp-form" onSubmit={submit}>
        <div className="fp-examples"><h2>{t.examples}</h2><div>{GOALS.slice(0, 8).map((g) => <button type="button" key={g.id} onClick={() => chooseExample(g)}>{pick(g.label, lang)}</button>)}</div></div>
        <label className="fp-field" htmlFor="client-brief">{t.brief}<textarea id="client-brief" value={brief} maxLength={1500} rows={4} placeholder={t.placeholder} onChange={(e) => { changed(); setBrief(e.target.value); setGoal('auto'); }} aria-describedby="brief-privacy goal-hint" /></label>
        <p className="fp-hint" id="brief-privacy">{t.privacy}</p>
        {brief.trim() && <p className="fp-detection" id="goal-hint">{suggestions.length === 1 ? `${t.matched}: ${pick(GOALS.find((g) => g.id === suggestions[0])!.label, lang)}` : suggestions.length > 1 ? t.ambiguous : t.unknown}</p>}
        <div className="fp-fields">
          <label className="fp-field" htmlFor="primary-goal">{t.goal}<select id="primary-goal" value={goal} onChange={(e) => { changed(); setGoal(e.target.value as GoalId | 'auto'); if (e.target.value === 'app') setDestination('app'); }}><option value="auto">{t.auto}</option>{GOALS.map((g) => <option key={g.id} value={g.id}>{pick(g.label, lang)}</option>)}</select></label>
          <label className="fp-field" htmlFor="ad-platform">{t.platform}<select id="ad-platform" value={platform} onChange={(e) => { changed(); setPlatform(e.target.value as AdPlatform); }}><option value="meta">Meta Ads</option><option value="google">Google Ads</option><option value="tiktok">TikTok</option></select></label>
          <label className="fp-field" htmlFor="sale-destination">{t.destination}<select id="sale-destination" value={fixedDestination ?? destination} disabled={!!fixedDestination} onChange={(e) => { changed(); setDestination(e.target.value as Destination); }}>{Object.entries(t.destinations).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>{fixedDestination && <span className="fp-hint">{say(lang, 'ရွေးထားတဲ့ရည်မှန်းချက်အရ သတ်မှတ်ထားပါတယ်။', 'Set by the selected business result.')}</span>}</label>
        </div>
        {platform === 'tiktok' && <div className="fp-market"><label className="fp-check"><input type="checkbox" checked={myanmar} onChange={(e) => { changed(); setMyanmar(e.target.checked); }} />{t.myanmar}</label><p className="fp-hint">{t.marketHint}</p></div>}
        <div className="fp-checks">
          <div><label className="fp-check"><input type="checkbox" checked={tracking} onChange={(e) => { changed(); setTracking(e.target.checked); }} />{t.tracking}</label><p className="fp-hint">{t.trackingHint}</p></div>
          <label className="fp-check"><input type="checkbox" checked={warmAudience} onChange={(e) => { changed(); setWarmAudience(e.target.checked); }} />{t.warm}</label>
          <label className="fp-check"><input type="checkbox" checked={focused} onChange={(e) => { changed(); setFocused(e.target.checked); }} />{t.focused}</label>
        </div>
        {error && <p className="fp-error" role="alert">{error}</p>}
        <button className="fp-submit" type="submit">{t.submit} <span aria-hidden="true">→</span></button>
      </form>
      {plan ? <section className="fp-result" aria-label={t.draft} tabIndex={-1} ref={result}>
        <div className="fp-result-top"><div><p className="fp-eyebrow">{t.draft}</p><h2>{pick(GOALS.find((g) => g.id === plan.input.goal)!.label, lang)}</h2><blockquote>{plan.input.brief}</blockquote><p className="fp-hint">{plan.input.platform.toUpperCase()} · {t.destinations[plan.input.destination]} · {plan.input.tracking ? t.trackingReady : t.noTracking} · {plan.input.warmAudience ? t.warmReady : t.noWarm}</p></div><div className="fp-actions"><button type="button" onClick={copyPlan}>{t.copy}</button><button type="button" onClick={downloadPlan}>{t.download}</button></div></div>
        <p role="status" className="fp-status">{status}</p>
        {plan.blocked && <p className="fp-blocked" role="status">{t.unavailable}</p>}
        {plan.input.goal === 'retarget' && !plan.input.warmAudience && <p className="fp-blocked">{t.pendingAudience}</p>}
        <div className="fp-recommendation"><div><span>{t.primary}</span><h3>{plan.primary.objective}</h3><p>{t.settings}: <b>{plan.primary.settings}</b></p></div><div><h3>{t.why}</h3><p>{pick(plan.primary.reason, lang)}</p><h3>{t.metric}</h3><p>{pick(plan.primary.metric, lang)}</p><Link href={lessonHref(plan.primary)}>{t.lesson} →</Link></div></div>
        <aside className="fp-prep"><h3>{t.start}</h3><p><strong>{pick(plan.start, lang)}</strong></p><h3>{t.prep}</h3><ul>{plan.preparation.map((p) => <li key={p.en}>{pick(p, lang)}</li>)}</ul></aside>
        <h2>{t.funnel}</h2><ol className="fp-stages">{plan.stages.map((s) => <li className="fp-stage" data-primary={s.primary || undefined} key={s.id}>
          <div className="fp-stage-top"><span>{s.id}</span><small>{s.primary ? t.primaryStage : s.paid ? t.paid : t.organic}</small></div><h3>{pick(s.title, lang)}</h3>
          <dl><dt>{t.audience}</dt><dd>{pick(s.audience, lang)}</dd><dt>{t.content}</dt><dd>{pick(s.content, lang)}</dd><dt>{t.action}</dt><dd>{pick(s.action, lang)}</dd></dl>
          {s.paid && <div className="fp-stage-objective"><b>{s.recommendation.objective}</b><p>{s.recommendation.settings}</p><p><strong>KPI:</strong> {pick(s.recommendation.metric, lang)}</p></div>}
          <Link href={lessonHref(s.recommendation)}>{t.lesson} →</Link>
        </li>)}</ol>
        <div className="fp-followup"><section><h2>{t.questions}</h2><ul>{plan.questions.map((p) => <li key={p.en}>{pick(p, lang)}</li>)}</ul></section><section><h2>{t.notes}</h2><ul>{plan.notes.map((p) => <li key={p.en}>{pick(p, lang)}</li>)}</ul></section></div>
      </section> : <p className="fp-empty">{t.before}</p>}
      <WorkshopEntry lang={lang} />
      <footer className="fp-sources"><h2>{t.sources}</h2><ul>{PLANNER_SOURCES.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a></li>)}</ul></footer>
    </div>
  );
}
