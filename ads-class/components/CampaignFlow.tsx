'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { LEARNING_TARGET } from '@/lib/learning';
import type { Body, Campaign } from '@/lib/campaigns';
import type { Lang, Written } from '@/lib/lang';
import { pick as inLang } from '@/lib/shan';
import { PICTURES } from './pictures';
import { Words } from './Words';
import './CampaignFlow.css';

export interface CampaignFlowProps {
  campaign: Campaign;
  /** Language of the fixed labels. The campaign brings its own text. */
  lang?: Lang;
  /** Index of the scenario shown first. */
  scenario?: number;
  /** Any CSS colour. Every tint is derived from it. */
  accent?: string;
  /** Seconds per step. */
  stepSeconds?: number;
  className?: string;
  /** Use h2 when the page already has its own h1. */
  headingLevel?: 'h1' | 'h2';
  /** Only the ring, the current card and its title. */
  compact?: boolean;
  onScenario?: (index: number) => void;
  /** Shown under the scenario buttons. */
  picker?: ReactNode;
  /** Shown between the animation and the table of fixes. */
  children?: ReactNode;
}

const TEXT = {
  my: {
    first: 'ဦးစားပေး', week: 'တစ်ပတ်အတွင်း ရလဒ်', better: 'ပိုကောင်းတာ', unsure: "ဘယ်ဟာပိုကောင်းလဲ မသေချာသေးဘူး",
    label: (name: string) => `${name} ကို တဆင့်ချင်း ကြည့်မယ်`, heading: "ဘယ်လိုလုပ်မလဲ တဆင့်ချင်း ကြည့်မယ်", pause: 'ခဏရပ်', play: 'ဆက်ပြ',
    fixTitle: "အဆင်မပြေရင် ဘာပြန်စစ်မလဲ", fixNote: "ရလဒ်ကို အချိန်လုံလုံလောက်လောက် စောင့်ကြည့်ပြီးမှ ဆုံးဖြတ်ပါ။ တစ်ခါပြင်ရင် တစ်ချက်ပဲ ပြောင်းစမ်းပါ။ ဒါမှ ဘာကြောင့် ပိုကောင်းလာလဲ၊ ပိုဆိုးသွားလဲ သိနိုင်မှာပါ။",
    columns: ['တွေ့ရတဲ့ပြဿနာ', "ဘာကို ကြည့်မလဲ", "ဘာပြင်မလဲ"],
  },
  en: {
    first: 'First', week: 'Results this week', better: 'Better', unsure: 'Too close to tell',
    label: (name: string) => `${name}, step by step`, heading: 'step by step', pause: 'Pause', play: 'Play',
    fixTitle: 'What to fix if results are poor', fixNote: 'Decide after the learning phase ends. Change one thing at a time so you can tell what helped.',
    columns: ['Problem', 'Where to look', 'How to fix it'],
  },
};
type Text = (typeof TEXT)[Written];

const CARD_W = 304;
const CARD_H = 122;
const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const row = (i: number) => 55 + i * 24;
const STATUS_COLOR = { Draft: '#4b4d4b', 'In review': '#a15c00', Learning: '#6741b8', 'Learning limited': '#a15c00', Active: 'var(--good)', Setup: '#4b4d4b', Testing: '#6741b8', Ready: 'var(--good)', 'Under review': '#a15c00', Eligible: 'var(--good)', Plan: '#4b4d4b', Create: '#6741b8', Check: '#a15c00', Measure: 'var(--good)' };
const ACCENT_TEXT = { fill: 'var(--accent)', fontWeight: 700 };

/** Revealed by the frame loop, `at` seconds into the step. */
const Show = ({ at = 0, children }: { at?: number; children: ReactNode }) => <g data-kind="show" data-at={at}>{children}</g>;

function CardBody({ body, t }: { body: Body; t: Text }) {
  switch (body.kind) {
    case 'options':
      return body.items.map((label, i) => {
        const y = row(i);
        const picked = i === body.picked;
        return (
          <g key={i}>
            {picked && <Show at={0.5}><rect className="pick" x="10" y={y - 16} width={CARD_W - 20} height="23" rx="6" /></Show>}
            <circle className="radio" cx="23" cy={y - 4} r="5.5" />
            {picked && <Show at={0.5}><circle className="ac" cx="23" cy={y - 4} r="5.5" /><circle cx="23" cy={y - 4} r="2" fill="#fff" /></Show>}
            <text className="opt" x="36" y={y} style={label.length > 43 ? { fontSize: 10.2 } : undefined}>{label}</text>
            {picked && body.note && <Show at={1.2}><text className="opt end" x={CARD_W - 18} y={y} style={ACCENT_TEXT}>{body.note}</text></Show>}
          </g>
        );
      });
    case 'rows':
      return body.items.map(([label, value], i) => (
        <g key={i}>
          <text x="16" y={row(i)}>{label}</text>
          <Show at={i * 0.4}><text className="t end" x={CARD_W - 16} y={row(i)}>{value}</text></Show>
        </g>
      ));
    case 'checks':
      return body.items.map((label, i) => (
        <g key={i}>
          <text x="16" y={row(i)}>{label}</text>
          <Show at={0.2 + i * 0.6}><path d={`M${CARD_W - 30} ${row(i) - 5}l4 4 8-8`} fill="none" stroke="var(--good)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></Show>
        </g>
      ));
    case 'people': {
      const top = Math.max(...body.items.map(([, score]) => score));
      return body.items.map(([label, score], i) => (
        <g key={i}>
          <text className={score === top ? 't' : undefined} x="16" y={row(i)}>{label}</text>
          <rect className="so" x="160" y={row(i) - 9} width="66" height="8" rx="4" />
          <rect className={score === top ? 'ac' : 'gy'} x="160" y={row(i) - 9} height="8" rx="4" data-kind="bar" data-at={i * 0.2} data-to={score * 0.66} />
          {score === top && <Show at={1}><text className="end" x={CARD_W - 16} y={row(i)} style={ACCENT_TEXT}>{t.first}</text></Show>}
        </g>
      ));
    }
    case 'learning': {
      const done = body.count >= LEARNING_TARGET;
      const width = CARD_W - 32;
      return (
        <>
          <text x="16" y={row(0)}>{t.week}</text>
          <text className="t end" x={CARD_W - 16} y={row(0)} data-kind="num" data-at={0} data-to={body.count} data-prefix="" data-suffix={` / ${LEARNING_TARGET}`} data-decimals={0}>{`${fmt(body.count)} / ${LEARNING_TARGET}`}</text>
          <rect className="so" x="16" y={row(1) - 9} width={width} height="9" rx="4.5" />
          <rect className="ac" x="16" y={row(1) - 9} height="9" rx="4.5" data-kind="bar" data-at={0} data-to={width * Math.min(1, body.count / LEARNING_TARGET)} />
          <text x="16" y={row(2)}>Delivery</text>
          <Show at={1.2}><text className="end" x={CARD_W - 16} y={row(2)} style={{ fill: done ? STATUS_COLOR.Active : STATUS_COLOR['Learning limited'], fontWeight: 700 }}>{done ? 'Active' : 'Learning limited'}</text></Show>
        </>
      );
    }
    case 'versus': {
      const top = Math.max(...body.costs);
      return (
        <>
          {body.costs.map((cost, i) => (
            <g key={i}>
              <text className={i === body.winner ? 't' : undefined} x="16" y={row(i)}>Version {'AB'[i]}</text>
              <rect className="so" x="96" y={row(i) - 9} width="130" height="8" rx="4" />
              <rect className={i === body.winner ? 'ac' : 'gy'} x="96" y={row(i) - 9} height="8" rx="4" data-kind="bar" data-at={i * 0.25} data-to={(130 * cost) / top} />
              <text className="t end" x={CARD_W - 16} y={row(i)} style={i === body.winner ? ACCENT_TEXT : undefined}
                data-kind="num" data-at={i * 0.25} data-to={cost} data-prefix="$" data-decimals={2}>{`$${fmt(cost, 2)}`}</text>
            </g>
          ))}
          <text x="16" y={row(2)}>{t.better}</text>
          <Show at={1.2}><text className="t end" x={CARD_W - 16} y={row(2)} style={body.winner === null ? undefined : ACCENT_TEXT}>{body.winner === null ? t.unsure : `Version ${'AB'[body.winner]}`}</text></Show>
        </>
      );
    }
    case 'result':
      return body.items.map(([label, value, prefix, decimals], i) => (
        <g key={i}>
          <text x="16" y={row(i)}>{label}</text>
          <text className="t end" x={CARD_W - 16} y={row(i)} style={i === 2 ? ACCENT_TEXT : undefined}
            data-kind="num" data-at={i * 0.25} data-to={value} data-prefix={prefix} data-decimals={decimals}>{prefix + fmt(value, decimals)}</text>
        </g>
      ));
  }
}

/** Contents of a 100x60 box. */
const ICONS = {
  heart: 'M0 4.5C-7-.5-4-5 0-2 4-5 7-.5 0 4.5z',
  play: 'M-2.5-4.500 5 0-2.5 4.500z',
  chat: 'M-5-4h10v7h-5l-3 2.500v-2.500h-2z',
  eye: 'M-6 0q6-8 12 0q-6 8-12 0zM0-2a2 2 0 1 0 0 4a2 2 0 1 0 0-4z',
  click: 'M-3-5 5 1 1 1.500 2.500 5 .5 5.500-1 2-3 4z',
  form: 'M-4-5h8v10h-8zM-2-2.500v1.200h4v-1.200zM-2 .5v1.200h4v-1.200z',
  download: 'M-1.500-5h3v4h3L0 3.500-4.500-1h3zM-4.500 4.300h9v1.500h-9z',
  person: 'M0-5a2.600 2.600 0 1 0 0 5.200a2.600 2.600 0 1 0 0-5.200zM-5 5q0-4 5-4t5 4z',
  check: 'M-5 .2l1.700-1.700 2.300 2.300 4.300-4.300L5-1.800-1 4.200z',
  bag: 'M-4.500-2h2a2.500 3 0 0 1 5 0h2l.8 7h-10.600z',
};

const SETTLED = 0.8; // frame shown when motion is off

type Mode = 'wide' | 'narrow';
/** Wide shows every card, half on each side. Narrow shows only the current one, under the ring. */
function layout(mode: Mode, n: number) {
  if (mode === 'narrow') return { width: 312, height: 428, cx: 156, cy: 142, r: 120, cards: Array.from({ length: n }, () => [4, 300]), wires: [] as string[] };
  const half = n / 2, cx = 561, cy = half > 4 ? 322 : 280, r = 214;
  const gap = half > 4 ? 8 : 20, top = cy - (half * CARD_H + (half - 1) * gap) / 2;
  const side = Array.from({ length: n }, (_, i) => (i < half ? { left: true, at: i } : { left: false, at: n - 1 - i }));
  return {
    width: 1122, height: cy * 2, cx, cy, r,
    cards: side.map(({ left, at }) => [left ? 1 : 817, top + at * (CARD_H + gap)]),
    wires: side.map(({ left, at }) => {
      const a = ((at + 0.5) * 2 * Math.PI) / n, x = Math.round(r * Math.sin(a));
      return `M${left ? cx - x : cx + x} ${Math.round(cy - r * Math.cos(a))}H${left ? 305 : 817}`;
    }),
  };
}

const span = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const easeInOut = (x: number) => x * x * (3 - 2 * x);
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function CampaignFlow({ campaign: content, lang = 'my', scenario: first = 0, accent = '#244f28', stepSeconds = 5, className, headingLevel: Heading = 'h1', compact, onScenario, picker, children }: CampaignFlowProps) {
  const t = inLang(TEXT, lang);
  const rootRef = useRef<HTMLElement>(null);
  const timeRef = useRef(0); // in steps
  const stepRef = useRef(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(true);
  const [mode, setMode] = useState<Mode>(compact ? 'narrow' : 'wide');
  const [picked, setPicked] = useState(first);
  const scenario = content.scenarios[picked] ?? content.scenarios[0];
  const { steps, counter } = scenario;
  const N = steps.length, ARC = 360 / N, START = ARC / 2; // step 1 sits at the upper left and the loop runs down the left side first
  const DELIVERY = counter ? N - 3 : N;
  const L = layout(mode, N);
  const point = (deg: number) => {
    const a = ((deg + START) * Math.PI) / 180; // counter-clockwise from the top
    return [+(L.cx - L.r * Math.sin(a)).toFixed(2), +(L.cy - L.r * Math.cos(a)).toFixed(2)];
  };

  /* The whole picture is a function of time, written straight to the DOM each frame. */
  const draw = () => {
    const root = rootRef.current;
    if (!root) return;
    root.dataset.ready = ''; // until then the CSS shows a plain first frame
    const all = <T extends Element = SVGElement>(q: string) => Array.from(root.querySelectorAll<T>(q));
    const time = timeRef.current;
    const k = Math.floor(time) % N;
    const p = time % 1;
    const s = p * stepSeconds;
    const on = easeInOut(span(s, 0, 0.35));
    const clearing = k === 0 && time >= 1 ? 1 - on : 0; // previous run fading out as a new one starts
    const reached = (i: number) => (i < k ? 1 : i === k ? Math.max(on, clearing) : clearing);
    const active = (i: number) => (i === k ? on : i === (k + N - 1) % N && time >= 1 ? 1 - on : 0);
    const reveal = (i: number, at: number) =>
      i < k ? 1 : i === k ? Math.max(clearing, easeOut(span(s, 0.6 + at, 1.5 + at))) : clearing;

    const travelled = k + 0.4 * p + 0.6 * easeInOut(span(p, 0.35, 1)); // waits for the card, then moves on
    root.querySelector('.cf-head')!.setAttribute('transform', `rotate(${-(travelled * ARC + START)} ${L.cx} ${L.cy})`);
    root.querySelector<SVGElement>('.cf-done:not(.cf-ghost)')!.style.strokeDashoffset = String(1 - travelled / N);
    root.querySelector<SVGElement>('.cf-ghost')!.style.opacity = String(clearing);

    const nodes = all('.cf-node'), cards = all('.cf-card'), packets = all('.cf-packet');
    const wires = all<SVGPathElement>('.cf-wire');
    for (let i = 0; i < N; i++) {
      for (const el of [nodes[i], cards[i]]) {
        el.style.setProperty('--a', String(active(i)));
        el.style.setProperty('--r', String(reached(i)));
      }
      cards[i].style.opacity = mode === 'narrow' ? String(active(i)) : '';

      if (wires[i]) {
        const length = wires[i].getTotalLength();
        const drawn = i === k ? easeOut(span(s, 0.15, 0.7)) : 1;
        wires[i].style.strokeDasharray = `${length} ${length + 9}`;
        wires[i].style.strokeDashoffset = String(length * (1 - drawn));
        wires[i].style.opacity = String(i === k ? 1 : i < k ? 0.35 + 0.65 * active(i) : clearing * 0.35);
        const q = span(s, 0.3, 1);
        const at = wires[i].getPointAtLength(length * easeInOut(q));
        packets[i].setAttribute('transform', `translate(${at.x} ${at.y})`);
        packets[i].style.opacity = String(i === k ? Math.min(1, Math.sin(Math.PI * q) * 3) : 0);
      }

      cards[i].querySelectorAll<SVGElement>('[data-kind]').forEach((el) => {
        const d = el.dataset;
        const v = reveal(i, Number(d.at));
        if (d.kind === 'bar') el.setAttribute('width', String(Number(d.to) * v));
        else if (d.kind === 'num') el.textContent = d.prefix + fmt(Number(d.to) * v, Number(d.decimals)) + (d.suffix ?? '');
        else {
          el.style.opacity = String(v);
          el.setAttribute('transform', `translate(${8 * (1 - v)} 0)`);
        }
      });
    }

    all<HTMLElement>('.cf-steps button').forEach((el, i) => el.style.setProperty('--p', String(i < k ? 1 : i === k ? p : 0)));
    const likes = k === DELIVERY ? easeOut(span(s, 1.2, stepSeconds - 0.4)) : k > DELIVERY ? 1 : clearing;
    root.querySelector<SVGElement>('.cf-likes')!.style.opacity = String(Math.min(1, likes * 4));
    root.querySelector('.cf-liken')!.textContent = (counter?.prefix ?? '') + fmt((counter?.to ?? 0) * likes);
    all('.cf-float').forEach((el, i) => {
      const f = k === DELIVERY && s > 1.2 ? (s * 0.55 + i * 0.23) % 1 : 0;
      el.style.opacity = String(f ? Math.sin(Math.PI * f) * span(stepSeconds - s, 0, 0.4) : 0);
      el.setAttribute('transform', `translate(0 ${-70 * f}) scale(${0.7 + 0.3 * span(f, 0, 0.2)})`);
    });
    const cap = root.querySelector<HTMLElement>('.cf-cap')!;
    cap.style.opacity = String(Math.min(span(s, 0, 0.3), span(stepSeconds - s, 0, 0.2)));

    if (k !== stepRef.current) {
      stepRef.current = k;
      setStep(k);
    }
  };
  const drawRef = useRef(draw);
  useIsoLayoutEffect(() => {
    drawRef.current = draw;
    draw();
  });

  useIsoLayoutEffect(() => {
    const root = rootRef.current!;
    const fit = () => setMode(root.clientWidth < 700 ? 'narrow' : 'wide');
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(root);
    const inView = new IntersectionObserver((e) => setVisible(e[e.length - 1].isIntersecting));
    inView.observe(root);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      if (reduced.matches) timeRef.current = Math.floor(timeRef.current) + SETTLED;
      setPlaying(!reduced.matches);
      drawRef.current();
    };
    if (reduced.matches) apply();
    reduced.addEventListener('change', apply);
    return () => {
      resize.disconnect();
      inView.disconnect();
      reduced.removeEventListener('change', apply);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      timeRef.current += Math.min(0.1, Math.max(0, now - last) / 1000) / stepSeconds;
      last = now;
      drawRef.current();
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, visible, stepSeconds]);

  const seek = (i: number) => {
    timeRef.current = i + (playing ? 0 : SETTLED);
    drawRef.current();
  };
  const pick = (i: number) => {
    setPicked(i);
    onScenario?.(i);
    seek(content.firstChoice ?? 2); // the first step that differs between scenarios
  };
  const status = steps[step].status;

  return (
    <section ref={rootRef} lang={lang} className={['cf', compact && 'cf-compact', className].filter(Boolean).join(' ')} style={{ '--accent': accent } as CSSProperties} aria-label={t.label(content.name)}>
      <div className="cf-in">
        {!compact && (
          <>
            <Heading className="cf-title"><span>{content.name}</span> <Words>{content.heading ?? t.heading}</Words></Heading>
            <p className="cf-ask">{content.question}</p>
            <div className="cf-pick">
              {content.scenarios.map((x, i) => <button key={x.want} type="button" aria-pressed={x === scenario} onClick={() => pick(i)}>{x.want}</button>)}
            </div>
            {picker}
          </>
        )}

        <svg className="cf-stage" viewBox={`0 0 ${L.width} ${L.height}`} role="img" aria-label={steps.map((x) => x.name).join(' → ')}>
          <circle className="cf-ring" cx={L.cx} cy={L.cy} r={L.r} />
          {steps.map((s, i) => {
            const deg = (i + 0.5) * ARC;
            return <path key={s.name} className="cf-arrow" transform={`translate(${point(deg).join(' ')}) rotate(${180 - deg - START})`} d="M-4-5 2 0-4 5" />;
          })}
          <circle className="cf-done cf-ghost" cx={L.cx} cy={L.cy} r={L.r} />
          <circle className="cf-done" r={L.r} pathLength={1} strokeDasharray="1 1.1" transform={`translate(${L.cx} ${L.cy}) scale(-1 1) rotate(${START - 90})`} />
          <g className="cf-head">
            <circle className="ac" cx={L.cx} cy={L.cy - L.r} r="11" opacity=".16" />
            <circle cx={L.cx} cy={L.cy - L.r} r="6.5" fill="var(--lime)" stroke="var(--accent)" strokeWidth="2.5" />
          </g>

          {L.wires.map((d, i) => (
            <g key={i}>
              <path className="cf-dots" d={d} />
              <path className="cf-wire" d={d} />
              <g className="cf-packet"><circle className="ac" r="7" opacity=".18" /><circle className="ac" r="3.5" /></g>
            </g>
          ))}

          {/* The ad, with its current status */}
          <g className="cf-post" transform={`translate(${L.cx - 54} ${L.cy - 78})`}>
            <rect className="paper" width="108" height="156" rx="11" />
            <rect x="6" y="10" width="96" height="20" rx="10" fill={STATUS_COLOR[status]} />
            <text className="st" x="54" y="24" style={status === 'Learning limited' ? { fontSize: 10.5 } : undefined}>{status}</text>
            <path className="sk" d="M10 40h80v5H10zM10 50h56v5H10z" />
            <svg x="0" y="63" width="108" height="65" viewBox="0 0 100 60" className="cf-pic" aria-hidden="true">
              {PICTURES[steps[step].picture ?? content.picture]}
            </svg>
            <path className="sk" d="M10 139h40v6H10z" />
            <g className="cf-likes">
              <rect x="8" y="132" width="90" height="20" fill="#fff" />
              <circle cx="18" cy="142" r="7.5" fill="var(--lime)" />
              <path d={ICONS[scenario.icon]} transform="translate(18 142.5) scale(.75)" fill="var(--accent)" />
              <text className="t cf-liken" x="31" y="146.500" />
            </g>
            {[0, 1, 2, 3].map((i) => (
              <g key={i} transform={`translate(${20 + i * 23} 122)`}>
                <g className="cf-float">
                  <circle r="10" fill={i % 2 ? 'var(--accent)' : 'var(--lime)'} stroke="#fff" strokeWidth="2" />
                  <path d={ICONS[scenario.icon]} transform="translate(0 .5)" fill={i % 2 ? '#fff' : 'var(--accent)'} />
                </g>
              </g>
            ))}
          </g>

          {steps.map((s, i) => (
            <g key={i} className="cf-node" transform={`translate(${point(i * ARC).join(' ')})`} onClick={() => seek(i)}>
              <circle className="glow" r="25" />
              <circle className="num" r="18" />
              <text className="numt" y="5.3">{i + 1}</text>
            </g>
          ))}

          {steps.map((s, i) => (
            <g key={i} transform={`translate(${L.cards[i].join(' ')})`}>
              <g className="cf-card">
                <rect className="halo" width={CARD_W} height={CARD_H} rx="11" />
                <rect className="box" width={CARD_W} height={CARD_H} rx="11" />
                <g className="body">
                  <text className="t" x="16" y="26" style={{ fontSize: 13.5 }}><tspan className="ac">{i + 1}.</tspan> {s.name}</text>
                  <text className="lvl end" x={CARD_W - 16} y="26">{s.level}</text>
                  <CardBody body={s.body} t={t} />
                </g>
              </g>
            </g>
          ))}
        </svg>

        <div className="cf-steps" style={{ '--n': N } as CSSProperties}>
          {steps.map((s, i) => <button key={s.name} type="button" aria-label={`${i + 1}. ${s.name}`} aria-current={i === step ? 'step' : undefined} onClick={() => seek(i)} />)}
        </div>
        <div className="cf-foot">
          <div className="cf-cap">
            <h2><span>{step + 1}.</span> {steps[step].title}</h2>
            <p>{steps[step].text}</p>
          </div>
          <button className="cf-pause" type="button" aria-label={playing ? t.pause : t.play} onClick={() => setPlaying(!playing)}>
            <svg viewBox="0 0 14 14" aria-hidden="true"><path d={playing ? 'M3 2h3v10H3zM8 2h3v10H8z' : 'M3 1.5 12 7l-9 5.5z'} /></svg>
          </button>
        </div>
        {!compact && (
          <>
            {children}
            <div className="cf-fix">
              <h2>{content.fixTitle ?? t.fixTitle}</h2>
              <p>{content.fixNote ?? t.fixNote}</p>
              <table>
                <thead><tr>{t.columns.map((x) => <th key={x}>{x}</th>)}</tr></thead>
                <tbody>{content.fixes.map((f) => <tr key={f.sign}><th scope="row">{f.sign}</th><td>{f.look}</td><td>{f.fix}</td></tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
