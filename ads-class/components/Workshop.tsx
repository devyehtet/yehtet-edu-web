'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { base, digits, linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, say, unmarked } from '@/lib/shan';
import { calculateResults, emptyWorksheet, worksheetFields, worksheetText, workshopLessons, workshopSources } from '@/lib/workshop';
import type { ResultInput, ResultMetrics, Worksheet } from '@/lib/workshop';
import './Workshop.css';

const TEXT = {
  my: {
    title: 'Client အလုပ်တစ်ခုကို အစအဆုံး လေ့ကျင့်မယ်',
    intro: 'Objective ရွေးတတ်ပြီးရင် Client နဲ့ စကားပြောတဲ့အချိန်ကနေ ကြော်ငြာဖန်တီး၊ ရလဒ်စစ်ပြီး Report ပြန်ရှင်းတဲ့အထိ ဆက်လေ့ကျင့်ပါ။ နမူနာတွေက လေ့ကျင့်ရန် ဖန်တီးထားတာပါ။',
    nav: 'လိုတဲ့အပိုင်းကို တန်းသွားမယ်', steps: 'လက်တွေ့ ဘာလုပ်မလဲ', example: 'နမူနာကြည့်မယ်', task: 'ကိုယ်တိုင် လိုက်လုပ်ဖို့', related: 'ဆက်လေ့လာဖို့',
    sheet: 'ကိုယ့်လုပ်ငန်းအတွက် ဖြည့်သုံးမယ့် အလုပ်စာရွက်', sheetHint: 'လုပ်ငန်းအမျိုးအစားနဲ့ အစီအစဉ်ကိုပဲ ရေးပါ။ Client အမည်၊ ဖုန်းနံပါတ်နဲ့ အကောင့်ဝင်တဲ့အချက်အလက်တွေ ထည့်ဖို့ မလိုပါဘူး။ ဖြည့်ပြီးရင် ကူးယူ ဒါမှမဟုတ် စာဖိုင်သိမ်းထားပါ။ စာမျက်နှာပြန်ဖွင့်ရင် ဖြည့်ထားတာတွေ မကျန်ပါဘူး။',
    sample: 'နမူနာဖြည့်ကြည့်မယ်', copy: 'အလုပ်စာရွက်ကို ကူးမယ်', download: 'စာဖိုင်အဖြစ် သိမ်းမယ်', copied: 'အလုပ်စာရွက်ကို ကူးပြီးပါပြီ။', failed: 'ကူးလို့မရသေးပါဘူး။ စာဖိုင်အဖြစ် သိမ်းနိုင်ပါတယ်။', downloaded: 'စာဖိုင်ဒေါင်းလုဒ် စပါပြီ။', sampleConfirm: 'လက်ရှိရေးထားတာတွေကို နမူနာနဲ့ အစားထိုးမလား။',
    calc: 'Chat ကနေ ဝယ်ဖြစ်တဲ့ရလဒ်ကို တွက်ကြည့်မယ်', calcHint: 'တစ်ကာလတည်း၊ ကြော်ငြာလမ်းကြောင်းတစ်ခုတည်းက စာလာမေးသူနဲ့ အဲဒီလူတွေထဲက ဝယ်သူကို ထည့်ပါ။ ရောင်းရငွေကလည်း အဲဒီဝယ်သူတွေဆီက ရတာဖြစ်ရပါမယ်။ ငွေပမာဏအားလုံးကို ငွေကြေးတစ်မျိုးတည်းနဲ့ ထည့်ပါ။',
    sampleNumbers: 'အခုဖြည့်ထားတာက လေ့ကျင့်ရန် နမူနာဂဏန်းတွေပါ။ ကိုယ့်ဂဏန်းနဲ့ ပြောင်းတွက်နိုင်ပါတယ်။',
    spend: 'ကြော်ငြာဖိုး သုံးငွေ', enquiries: 'စာလာမေးသူ အရေအတွက်', buyers: 'အဲဒီလူတွေထဲက ဝယ်ဖြစ်သူ', revenue: 'အဲဒီဝယ်သူတွေဆီက ရောင်းရငွေ', calculate: 'ရလဒ် တွက်မယ်',
    results: 'တွက်ထားတဲ့ရလဒ်', costPerEnquiry: 'စာလာမေးသူတစ်ယောက်ရဖို့ ကြော်ငြာဖိုး', costPerBuyer: 'ဝယ်သူတစ်ယောက်ရဖို့ ကြော်ငြာဖိုး', closeRate: 'စာလာမေးသူတွေထဲက ဝယ်ဖြစ်တဲ့အချိုး', roas: 'ရောင်းရငွေ ÷ ကြော်ငြာဖိုး (ROAS)', times: ' ဆ', noDenominator: 'စားဖို့ဂဏန်း သုညဖြစ်နေလို့ မတွက်နိုင်ပါ။', noBuyers: 'အခုဂဏန်းတွေအရ ဝယ်သူမရသေးပါဘူး။ စာလာမေးသူများတာတစ်ခုတည်းနဲ့ အဆင်ပြေတယ်လို့ မဆုံးဖြတ်ပါနဲ့။', profit: 'ROAS က အမြတ်မဟုတ်ပါဘူး။ ပစ္စည်းအရင်း၊ ပို့ခထောက်ပံ့ငွေ၊ ဝန်ထမ်းခနဲ့ တခြားကုန်ကျစရိတ်တွေ မနုတ်ရသေးပါဘူး။ ဒီရလဒ်က ဂဏန်းတွက်ပြတာဖြစ်ပြီး ကြော်ငြာကြောင့်ပဲ အရောင်းတက်တာလို့ သက်သေပြတာ မဟုတ်ပါဘူး။',
    errors: { invalid: 'အကွက်အားလုံးမှာ သုည ဒါမှမဟုတ် အပေါင်းဂဏန်းကိုပဲ ဖြည့်ပါ။ အရမ်းကြီးတဲ့ဂဏန်းတွေကို မသုံးပါနဲ့။', counts: 'လူအရေအတွက်ကို ဒဿမမပါဘဲ ဖြည့်ပါ။', cohort: 'ဝယ်ဖြစ်သူက စာလာမေးသူထက် မများရပါဘူး။ လမ်းကြောင်းတူ၊ လူအုပ်စုတူတဲ့ ဂဏန်းတွေကိုပဲ ထည့်ပါ။', revenue: 'ဝယ်သူမရှိဘဲ ရောင်းရငွေရှိနေပါတယ်။ တခြားလမ်းကြောင်းက အရောင်းပါနေလား ပြန်စစ်ပါ။' },
    quiz: 'Client ကို ဘယ်လို ပြန်ရှင်းမလဲ', question: 'Client က “စာဝင်များတယ်၊ အော်ဒါတော့ မတက်ဘူး။ ဘတ်ဂျက်တိုးလိုက်မလား” လို့မေးတယ်။ အရင်ဆုံး ဘာလုပ်သင့်လဲ။',
    answers: ['စာများနေလို့ ဘတ်ဂျက်တန်းတိုးမယ်။', 'စာလာမေးသူထဲက ဝယ်ဖြစ်သူကို စာရင်းကြည့်ပြီး Offer နဲ့ စာပြန်ပုံကို စစ်မယ်။', 'အကြောင်းရင်းမစစ်ဘဲ Audience အသစ် ပြောင်းမယ်။'],
    correct: 'မှန်ပါတယ်။ စာဝင်တာကနေ အော်ဒါအထိ ဘယ်နေရာမှာ ရပ်နေလဲ အရင်စစ်ပြီးမှ ပြောင်းစမ်းပါ။', wrong: 'အရင်ဆုံး စာမေးသူထဲက ဘယ်နှယောက်ဝယ်လဲ၊ မဝယ်တဲ့သူတွေ ဘာကြောင့်လဲ စစ်ပါ။ အကြောင်းရင်းမသိဘဲ ဘတ်ဂျက်တိုးတာ၊ Audience ပြောင်းတာကို တန်းမလုပ်သင့်ပါဘူး။',
    sources: 'တိုင်းတာမှုနဲ့ စမ်းသပ်မှုအကြောင်း ထပ်ဖတ်ဖို့', planner: 'Objective နဲ့ Funnel ကို အရင်ရွေးမယ်',
  },
  en: {
    title: 'Practise a client job from brief to report', intro: 'Go beyond choosing settings: prepare the brief and creative, handle enquiries, check results and explain the next step. All worked examples are illustrative.', nav: 'Jump to a section', steps: 'What to do', example: 'Worked example', task: 'Your exercise', related: 'Related lessons',
    sheet: 'Your working brief', sheetHint: 'Write only the business context and plan. Client names, phone numbers and login details are unnecessary. Copy or download your work before leaving; entries are not saved on reload.', sample: 'Fill an example', copy: 'Copy worksheet', download: 'Download text', copied: 'Worksheet copied.', failed: 'Copy unavailable. Download the text instead.', downloaded: 'Text download started.', sampleConfirm: 'Replace your current entries with the example?',
    calc: 'Calculate chat-to-sale results', calcHint: 'Use one period and ad channel. Buyers must come from these enquirers, and revenue must come from those buyers. Use the same currency for every money amount.', sampleNumbers: 'The prefilled figures are a practice example. Replace them with your own.', spend: 'Ad spend', enquiries: 'People who enquired', buyers: 'Buyers from those enquirers', revenue: 'Revenue from those buyers', calculate: 'Calculate results', results: 'Calculated results', costPerEnquiry: 'Ad cost per enquirer', costPerBuyer: 'Ad cost per buyer', closeRate: 'Enquirer-to-buyer rate', roas: 'Revenue ÷ ad spend (ROAS)', times: '×', noDenominator: 'Unavailable because the denominator is zero.', noBuyers: 'These figures show no buyers yet. Enquiry volume alone does not establish success.', profit: 'ROAS is not profit. Product costs, delivery subsidies, staff and other costs have not been deducted. This is arithmetic, not evidence that the ads caused all the sales.',
    errors: { invalid: 'Fill every field with a finite, non-negative number in a reasonable range.', counts: 'Use whole numbers for people.', cohort: 'Buyers cannot exceed enquirers. Use the same channel and cohort.', revenue: 'Revenue is positive but there are no buyers. Check whether sales from another channel were included.' },
    quiz: 'Explain the next step to a client', question: '“We get lots of messages but no more orders. Should we raise the budget?” What should you do first?', answers: ['Increase spend because message volume is high.', 'Check buyers from enquiries, then inspect the offer and replies.', 'Switch audiences without investigating.'], correct: 'Correct. Find where enquiries stop before choosing a change to test.', wrong: 'First check who bought and why others did not. Investigate before increasing spend or switching audiences.', sources: 'Measurement and experiment references', planner: 'Choose the objective and funnel first',
  },
};

const resultFields = ['spend', 'enquiries', 'buyers', 'revenue'] as const;
const initialNumbers = { spend: '80', enquiries: '40', buyers: '8', revenue: '240' };

export function Workshop({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const [values, setValues] = useState<Worksheet>(emptyWorksheet);
  const [status, setStatus] = useState('');
  const [replaceSample, setReplaceSample] = useState(false);
  const [numbers, setNumbers] = useState(initialNumbers);
  const [metrics, setMetrics] = useState<ResultMetrics | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const metricsRef = useRef<HTMLElement>(null);
  const number = (n: number) => new Intl.NumberFormat(lang === 'my' ? 'my-MM' : 'en-US', { maximumFractionDigits: 2 }).format(n);
  const sample = () => {
    setValues(Object.fromEntries(worksheetFields.map(f => [f.id, unmarked(pick(f.sample, lang))])) as Worksheet);
    setStatus(''); setReplaceSample(false);
  };
  const requestSample = () => { if (Object.values(values).some(v => v.trim())) setReplaceSample(true); else sample(); };
  async function copy() {
    try { await navigator.clipboard.writeText(worksheetText(values, lang)); setStatus(t.copied); }
    catch { setStatus(t.failed); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob(['\uFEFF', worksheetText(values, lang)], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'client-workbook.txt'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus(t.downloaded);
  }
  function calculate(e: FormEvent) {
    e.preventDefault();
    const empty = resultFields.some(f => !numbers[f].trim());
    const input = Object.fromEntries(resultFields.map(f => [f, Number(numbers[f])])) as unknown as ResultInput;
    setMetrics(empty ? { ok: false, error: 'invalid' } : calculateResults(input));
    requestAnimationFrame(() => metricsRef.current?.focus());
  }
  return (
    <div className="workshop">
      <header className="wk-hero">
        <p className="wk-tag">BRIEF → CREATE → CHECK → REPORT</p>
        <h1>{t.title}</h1><p>{t.intro}</p>
        <Link href={`${base(lang)}/planner/`}>{t.planner} →</Link>
      </header>
      <nav className="wk-toc" aria-label={t.nav}>
        {workshopLessons.map((lesson, i) => <a key={lesson.id} href={`#${lesson.id}`}>{digits(i + 1, lang)}. {pick(lesson.title, lang)}</a>)}
        <a href="#worksheet">{t.sheet}</a><a href="#calculator">{t.calc}</a>
      </nav>
      <div className="wk-lessons">
        {workshopLessons.map((lesson, i) => <article className="wk-lesson" id={lesson.id} key={lesson.id} aria-labelledby={`${lesson.id}-title`}>
          <span className="wk-number">{digits(i + 1, lang)}</span>
          <h2 id={`${lesson.id}-title`}>{pick(lesson.title, lang)}</h2><p>{pick(lesson.intro, lang)}</p>
          <h3>{t.steps}</h3><ol>{lesson.steps.map((step, n) => <li key={n}>{pick(step, lang)}</li>)}</ol>
          <div className="wk-example"><h3>{t.example}</h3><p>{pick(lesson.example, lang)}</p></div>
          <div className="wk-task"><h3>{t.task}</h3><p>{pick(lesson.task, lang)}</p></div>
          <div className="wk-links"><b>{t.related}</b>{lesson.related.map(link => <Link key={link.path} href={linkTo(lang, link.path)}>{link.label} →</Link>)}</div>
        </article>)}
      </div>
      <section className="wk-quiz" aria-labelledby="quiz-title">
        <h2 id="quiz-title">{t.quiz}</h2><p>{t.question}</p>
        <fieldset><legend>{say(lang, 'အဖြေတစ်ခု ရွေးပါ', 'Choose one answer')}</legend>
          {t.answers.map((a, i) => <label key={i}><input type="radio" name="client-answer" checked={answer === i} onChange={() => setAnswer(i)} />{a}</label>)}
        </fieldset>
        <p className="wk-feedback" role="status">{answer === null ? '' : answer === 1 ? t.correct : t.wrong}</p>
      </section>
      <section id="worksheet" className="wk-sheet" aria-labelledby="sheet-title">
        <h2 id="sheet-title">{t.sheet}</h2><p>{t.sheetHint}</p>
        <button type="button" onClick={requestSample}>{t.sample}</button>
        {replaceSample && <div className="wk-replace"><p>{t.sampleConfirm}</p><button type="button" onClick={sample}>{say(lang, 'နမူနာနဲ့ အစားထိုးမယ်', 'Replace with example')}</button><button type="button" onClick={() => setReplaceSample(false)}>{say(lang, 'ရေးထားတာကိုပဲ ထားမယ်', 'Keep my entries')}</button></div>}
        <div className="wk-fields">{worksheetFields.map(f => <label key={f.id} htmlFor={`wk-${f.id}`}>{pick(f.label, lang)}<textarea id={`wk-${f.id}`} maxLength={1200} rows={4} value={values[f.id]} onChange={e => { setValues(v => ({ ...v, [f.id]: e.target.value })); setStatus(''); setReplaceSample(false); }} /></label>)}</div>
        <div className="wk-actions"><button type="button" onClick={copy}>{t.copy}</button><button type="button" onClick={download}>{t.download}</button></div><p className="wk-status" role="status">{status}</p>
      </section>
      <section id="calculator" className="wk-calculator" aria-labelledby="calc-title">
        <h2 id="calc-title">{t.calc}</h2><p>{t.calcHint}</p><p className="wk-small">{t.sampleNumbers}</p>
        <form onSubmit={calculate} noValidate>
          <div className="wk-fields">{resultFields.map(f => <label key={f} htmlFor={`wk-${f}`}>{t[f]}<input id={`wk-${f}`} type="number" min="0" step={f === 'buyers' || f === 'enquiries' ? '1' : 'any'} inputMode={f === 'buyers' || f === 'enquiries' ? 'numeric' : 'decimal'} required value={numbers[f]} onChange={e => { setNumbers(v => ({ ...v, [f]: e.target.value })); setMetrics(null); }} /></label>)}</div>
          <button type="submit">{t.calculate}</button>
        </form>
        <section ref={metricsRef} tabIndex={-1} className="wk-metrics" aria-label={t.results}>
          {metrics && !metrics.ok && <p className="wk-error" role="alert">{t.errors[metrics.error]}</p>}
          {metrics?.ok && <>
            <dl>{(['costPerEnquiry', 'costPerBuyer', 'closeRate', 'roas'] as const).map(f => <div key={f}><dt>{t[f]}</dt><dd>{metrics[f] === null ? '—' : `${number(metrics[f])}${f === 'closeRate' ? '%' : f === 'roas' ? t.times : ''}`}</dd>{metrics[f] === null && <small>{t.noDenominator}</small>}</div>)}</dl>
            {Number(numbers.buyers) === 0 && <p className="wk-notice">{t.noBuyers}</p>}
            <p className="wk-small">{t.profit}</p>
            <div className="wk-formulas">{say(lang, 'တွက်နည်း — သုံးငွေ ÷ စာမေးသူ၊ သုံးငွေ ÷ ဝယ်သူ၊ ဝယ်သူ ÷ စာမေးသူ × ၁၀၀၊ ရောင်းရငွေ ÷ သုံးငွေ။', 'Formulas: spend ÷ enquirers; spend ÷ buyers; buyers ÷ enquirers × 100; revenue ÷ spend.')}</div>
          </>}
        </section>
      </section>
      <p style={{ marginTop: 28 }}><Link href={`${base(lang)}/marketing/`}>{say(lang, 'Funnel၊ Content နဲ့ SEO ကို ဆက်လေ့လာမယ်', 'Continue with funnels, content and SEO')} →</Link></p>
      <footer className="wk-sources"><h2>{t.sources}</h2>{workshopSources.map(s => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}</footer>
    </div>
  );
}
