'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Lang } from '@/lib/lang';
import type { TrackId } from '@/lib/marketing/types';
import { walkthroughs } from '@/lib/marketing/walkthroughs';
import './walkthrough.css';

const POINTS = [[35, 15], [12, 38], [12, 67], [35, 89], [65, 89], [88, 67], [88, 38], [65, 15]];
const ORBIT = POINTS.map(([x, y]) => [x * 4, y * 5.6]);
const SEGMENTS = ORBIT.map((p, i) => {
  const prev = ORBIT[(i + 7) % 8], next = ORBIT[(i + 1) % 8], after = ORBIT[(i + 2) % 8];
  return `M${p[0]} ${p[1]}C${p[0] + (next[0] - prev[0]) / 6} ${p[1] + (next[1] - prev[1]) / 6} ${next[0] - (after[0] - p[0]) / 6} ${next[1] - (after[1] - p[1]) / 6} ${next[0]} ${next[1]}`;
});
const SECONDS = 9;
export function MarketingWalkthrough({ track, lang }: { track: TrackId; lang: Lang }) {
  const data = walkthroughs[track], my = lang === 'my';
  const [picked, setPicked] = useState(0), [active, setActive] = useState(0), [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false), [reduced, setReduced] = useState(false);
  const root = useRef<HTMLElement>(null);
  const scenario = data.scenarios[picked], current = data.steps[active];
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => { setReduced(media.matches); if (media.matches) setPlaying(false); };
    apply(); setPlaying(!media.matches);
    media.addEventListener('change', apply);
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), { threshold: 0.15 });
    if (root.current) observer.observe(root.current);
    return () => { media.removeEventListener('change', apply); observer.disconnect(); };
  }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => {
      if (active === data.steps.length - 1) setPlaying(false);
      else setActive(active + 1);
    }, SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [active, picked, playing, visible, data.steps.length]);
  const seek = (i: number) => { setActive(i); setPlaying(false); };
  const choose = (i: number) => { setPicked(i); setActive(0); setPlaying(false); };
  const toggle = () => { if (!playing && active === data.steps.length - 1) setActive(0); setPlaying(!playing); };
  return <section className="mw" id="walkthrough" ref={root} aria-labelledby="mw-heading" data-track={track}>
    <p className="mw-eyebrow">{track.toUpperCase()} · {my ? 'လက်တွေ့နမူနာ' : 'WORKED EXAMPLE'}</p>
    <h2 id="mw-heading">{my ? 'ဘယ်လိုလုပ်မလဲ တဆင့်ချင်း ကြည့်မယ်' : 'Follow the work, step by step'}</h2>
    <p className="mw-intro">{data.intro[lang]}</p>
    <div className="mw-scenarios" role="group" aria-label={my ? 'နမူနာရွေးရန်' : 'Choose an example'}>{data.scenarios.map((s, i) => <button key={s.id} type="button" aria-pressed={picked === i} onClick={() => choose(i)}>{s.name[lang]}</button>)}</div>
    <p className="mw-goal"><strong>{my ? 'ဒီနမူနာမှာ — ' : 'In this example — '}</strong>{scenario.goal[lang]}</p>
    <div className="mw-board">
      <div className="mw-orbit" aria-label={my ? 'အဆင့် ၈ ဆင့်' : 'Eight steps'}>
        <svg viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true">{SEGMENTS.map((d, i) => <path key={i} d={d} className={i < active ? 'mw-trail' : undefined} />)}</svg>
        {POINTS.map(([left, top], i) => <button key={i} className={`mw-node ${i <= active ? 'mw-reached' : ''}`} style={{ left: `${left}%`, top: `${top}%` }} type="button" aria-label={`${i + 1}. ${data.steps[i].title[lang]}`} aria-current={active === i ? 'step' : undefined} onClick={() => seek(i)}>{i + 1}</button>)}
        <div className="mw-preview" key={`${picked}-${active}`}>
          <span className="mw-preview-status">{my ? 'နမူနာ' : 'EXAMPLE'} · {active + 1}/8</span>
          <div className={`mw-symbol mw-symbol-${track}`} aria-hidden="true">{track === 'funnel' ? <><i /><i /><i /></> : track === 'content' ? <><b>▶</b><i /><i /></> : <><b>⌕</b><i /><i /></>}</div>
          <strong>{current.title[lang]}</strong><p>{scenario.cards[active][lang]}</p>
        </div>
      </div>
      {data.steps.map((s, i) => <button key={i} type="button" className={`mw-card ${i <= active ? 'mw-complete' : ''} ${i === active ? 'mw-current' : ''}`} style={{ gridColumn: i < 4 ? 1 : 3, gridRow: i < 4 ? i + 1 : 8 - i } as CSSProperties} aria-current={i === active ? 'step' : undefined} onClick={() => seek(i)}>
        <span className="mw-card-title"><b>{i + 1}.</b> {s.title[lang]}</span><span className="mw-card-label">{s.label[lang]}</span><span className="mw-card-value">{scenario.cards[i][lang]}</span>
      </button>)}
    </div>
    <nav className="mw-progress" aria-label={my ? 'ကြည့်ချင်တဲ့အဆင့်ကို ရွေးရန်' : 'Jump to a step'}>{data.steps.map((s, i) => <button key={i} type="button" aria-label={`${my ? 'အဆင့်' : 'Step'} ${i + 1}: ${s.title[lang]}`} aria-current={i === active ? 'step' : undefined} onClick={() => seek(i)} className={i <= active ? 'mw-reached' : ''}><span style={i === active && playing && visible && !reduced ? { animation: `mw-fill ${SECONDS}s linear forwards` } : undefined} key={`${picked}-${active}-${playing}-${visible}`} /></button>)}</nav>
    <div className="mw-caption" aria-live={playing ? 'off' : 'polite'} aria-atomic="true"><h3>{active + 1}. {current.title[lang]}</h3><p>{scenario.notes[active][lang]}</p></div>
    <div className="mw-controls"><button type="button" disabled={active === 0} onClick={() => seek(active - 1)}>← {my ? 'ရှေ့တဆင့်' : 'Previous'}</button><button type="button" onClick={toggle} aria-pressed={playing}>{playing ? (my ? 'ခဏရပ်မယ်' : 'Pause') : active === 7 ? (my ? 'အစက ပြန်ကြည့်မယ်' : 'Replay') : (my ? 'အလိုအလျောက် ဆက်ကြည့်မယ်' : 'Play')}</button><button type="button" disabled={active === 7} onClick={() => seek(active + 1)}>{my ? 'နောက်တဆင့်' : 'Next'} →</button></div>
    <p className="mw-note">{my ? 'လုပ်ပုံလုပ်နည်း နားလည်ဖို့ နမူနာပြထားတာပါ။ ကိုယ့်လုပ်ငန်းအတွက် အောက်က Template မှာ အချက်အလက်ထည့်ပြီး ပြန်ညှိသုံးပါ။' : 'These are illustrative workflows. Adapt them to your business in the template below.'} <a href="#tool">{my ? 'Template သုံးမယ်' : 'Use the template'} ↓</a></p>
  </section>;
}
