'use client';

import type { CSSProperties, ReactNode } from 'react';
import type { Lang } from '@/lib/lang';
import { pick } from '@/lib/shan';
import { count, money, percent, times } from '@/lib/marketing/mediaPlan';
import type { MediaPlan } from '@/lib/marketing/mediaPlan';

/*
 * Charts for the media plan. Plain HTML bars, so they fit any screen and read well in Burmese and Shan.
 * Magnitude is one green; the three funnel stages use the first three validated categorical colours;
 * a loss is red and also says so in words. Every bar shows its numbers on hover or keyboard focus,
 * and the full table above the charts holds every value.
 */
const TEXT = {
  my: {
    budget: 'Channel အလိုက် ဘတ်ဂျက်', stages: 'Funnel အဆင့်အလိုက် ဘတ်ဂျက်', funnel: 'ကြော်ငြာမြင်တာကနေ ဝယ်တဲ့အထိ',
    funnelNote: 'အဆင့်တစ်ခုစီမှာ လူ ဘယ်လောက်ကျန်လဲ ပြတာပါ။ ဘားအရှည်က အဆင့်ကိုပြတာဖြစ်ပြီး ဂဏန်းအချိုးအတိုင်း မဟုတ်ပါဘူး။',
    cpa: 'Channel အလိုက် CPA', cpaNote: 'မျဉ်းက Break-even CPA ပါ။ အနီရောင်ဘားက မျဉ်းထက် ကျော်နေလို့ အရှုံးပါ။', loss: 'အရှုံး',
    roas: 'Channel အလိုက် ROAS', roasNote: 'မျဉ်းက Break-even ROAS ပါ။ မျဉ်းမရောက်တဲ့ ဘားက အရှုံးပါ။', weeks: 'ပတ်အလိုက် ဘတ်ဂျက်', week: 'ပတ်',
  },
  en: {
    budget: 'Budget by channel', stages: 'Budget by funnel stage', funnel: 'From seeing the ad to buying',
    funnelNote: 'How many people are left at each step. Bar length shows the step, not the number to scale.',
    cpa: 'CPA by channel', cpaNote: 'The line is the break-even CPA. A red bar crosses it, so that channel loses money.', loss: 'Loss',
    roas: 'ROAS by channel', roasNote: 'The line is the break-even ROAS. A bar that stops short of it loses money.', weeks: 'Budget by week', week: 'Week',
  },
};
const STAGE_COLORS = ['#257de0', '#f47230', '#00b894'];

/** A bar or column that shows its numbers on hover and keyboard focus. */
function Tip({ tip, className, style, children }: { tip: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  return <span className={`mc-tip ${className ?? ''}`} style={style} tabIndex={0} aria-label={tip} data-tip={tip}>{children}</span>;
}

function Bars({ rows, max, line }: { rows: { name: string; value: number; label: string; tip: string; bad?: string }[]; max: number; line?: { at: number; label: string } }) {
  const scale = Math.max(max, line?.at ?? 0) || 1;
  return <ul className="mc-bars">{rows.map((r, n) => <li key={n}>
    <span className="mc-name">{r.name}</span>
    <span className="mc-track">
      <Tip tip={r.tip} className={r.bad ? 'mc-bar mc-bad' : 'mc-bar'} style={{ width: `max(3px, ${r.value / scale * 100}%)` }} />
      {line && <i className="mc-line" style={{ left: `${line.at / scale * 100}%` }} aria-hidden="true" />}
    </span>
    <b className="mc-value">{r.label}{r.bad && <em>{r.bad}</em>}</b>
  </li>)}
    {line && <li className="mc-line-key" aria-hidden="true"><span /><span className="mc-track"><i className="mc-line" style={{ left: `${line.at / scale * 100}%` }} /><small style={{ left: `${line.at / scale * 100}%` }}>{line.label}</small></span><span /></li>}
  </ul>;
}

/** margin is the profit margin in %, 0 when not given; it sets the break-even ROAS line. */
export function MediaCharts({ plan, lang, margin }: { plan: MediaPlan; lang: Lang; margin: number }) {
  const t = pick(TEXT, lang), T = plan.total;
  const byBudget = [...plan.channels].sort((a, b) => b.budget - a.budget);
  const name = (ch: { name: string; objective: string }, all: { name: string }[]) =>
    all.filter(x => x.name === ch.name).length > 1 && ch.objective ? `${ch.name} (${ch.objective})` : ch.name;
  const steps = [
    { name: 'Impressions', value: T.impressions },
    { name: 'Reach', value: T.reach },
    { name: 'Clicks', value: T.clicks, rate: `CTR ${percent(T.ctr)}` },
    { name: 'Conversions', value: T.conversions, rate: `CVR ${percent(T.cvr)}` },
  ];
  const withCpa = plan.channels.filter(ch => ch.cpa !== null);
  const be = plan.breakEven, beRoas = margin > 0 ? 100 / margin : null;
  const weekMax = Math.max(...plan.weeks.map(w => w.budget)) || 1;

  return <div className="mc-grid">
    <figure className="mc-card">
      <figcaption>{t.budget}</figcaption>
      <Bars max={byBudget[0]?.budget ?? 0} rows={byBudget.map(ch => ({
        name: name(ch, plan.channels), value: ch.budget, label: `${money(ch.budget)} · ${percent(ch.share)}`,
        tip: `${name(ch, plan.channels)}: ${money(ch.budget)} (${percent(ch.share)}) · ${count(ch.conversions)} Conversions`,
      }))} />
    </figure>

    <figure className="mc-card">
      <figcaption>{t.stages}</figcaption>
      <div className="mc-stack">{plan.stages.map((st, n) => st.budget > 0 &&
        <Tip key={st.stage} tip={`${st.stage}: ${money(st.budget)} (${percent(st.share)})`} style={{ flexGrow: st.share, background: STAGE_COLORS[n] }} />)}</div>
      <ul className="mc-legend">{plan.stages.map((st, n) => <li key={st.stage}><i style={{ background: STAGE_COLORS[n] }} aria-hidden="true" />
        <span>{st.stage}</span><b>{percent(st.share)}</b><small>{money(st.budget)}</small></li>)}</ul>
    </figure>

    <figure className="mc-card">
      <figcaption>{t.funnel}</figcaption>
      <ol className="mc-funnel">{steps.map((s, n) => <li key={s.name}>
        {s.rate && <span className="mc-rate">{s.rate}</span>}
        <Tip tip={`${s.name}: ${count(s.value)}`} className="mc-step" style={{ width: `${100 - n * 18}%`, opacity: 1 - n * 0.14 }}>
          <span>{s.name}</span><b>{count(s.value)}</b>
        </Tip>
      </li>)}</ol>
      <p className="mc-note">{t.funnelNote}</p>
    </figure>

    {withCpa.length > 0 && <figure className="mc-card">
      <figcaption>{t.cpa}</figcaption>
      <Bars max={Math.max(...withCpa.map(ch => ch.cpa ?? 0))} line={be === null ? undefined : { at: be, label: `Break-even ${money(be)}` }}
        rows={withCpa.map(ch => {
          const bad = be !== null && (ch.cpa ?? 0) > be;
          return { name: name(ch, plan.channels), value: ch.cpa ?? 0, label: money(ch.cpa), bad: bad ? t.loss : undefined,
            tip: `${name(ch, plan.channels)}: CPA ${money(ch.cpa)}${be === null ? '' : ` · Break-even ${money(be)}`}${ch.profit === null ? '' : ` · Profit ${money(ch.profit)}`}` };
        })} />
      {be !== null && <p className="mc-note">{t.cpaNote}</p>}
    </figure>}

    {plan.channels.some(ch => ch.roas !== null) && <figure className="mc-card">
      <figcaption>{t.roas}</figcaption>
      <Bars max={Math.max(...plan.channels.map(ch => ch.roas ?? 0))} line={beRoas === null ? undefined : { at: beRoas, label: `Break-even ${times(beRoas)}` }}
        rows={[...plan.channels].sort((a, b) => (b.roas ?? 0) - (a.roas ?? 0)).map(ch => ({
          name: name(ch, plan.channels), value: ch.roas ?? 0, label: ch.roas === null ? '-' : times(ch.roas),
          bad: beRoas !== null && (ch.roas ?? 0) < beRoas ? t.loss : undefined,
          tip: `${name(ch, plan.channels)}: ROAS ${ch.roas === null ? '-' : times(ch.roas)} · Revenue ${money(ch.revenue)} · Budget ${money(ch.budget)}`,
        }))} />
      {beRoas !== null && <p className="mc-note">{t.roasNote}</p>}
    </figure>}

    <figure className="mc-card mc-wide">
      <figcaption>{t.weeks}</figcaption>
      <div className="mc-cols" style={{ '--n': plan.weeks.length } as CSSProperties}>{plan.weeks.map(w => <div key={w.week} className="mc-col">
        <span className="mc-col-track"><Tip tip={`${t.week} ${w.week} (${w.days}): ${money(w.budget)}`} className="mc-colbar" style={{ height: `${w.budget / weekMax * 100}%` }} /></span>
        <small>{w.week}</small>
      </div>)}</div>
    </figure>
  </div>;
}
