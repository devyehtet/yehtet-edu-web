'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Body, Campaign } from '@/lib/campaigns';
import { base, digits } from '@/lib/lang';
import { openHint, payStep } from '@/lib/practice';
import type { Practice } from '@/lib/practice';
import { clearSteps, setLast, toggleStep, useProgress } from '@/lib/progress';
import { CampaignFlow } from './CampaignFlow';
import { Words } from './Words';
import { TopicBadge } from './Progress';
import { WorkshopEntry } from './WorkshopEntry';
import { useLang } from './useLang';
import { pick } from '@/lib/shan';

const TEXT = {
  my: {
    choose: 'ရွေးရန်', dot: '။', stop: 'ဒီအဆင့်မှာ ရပ်ပါ',
    watch: '၁။ အဆင့်ဆင့်ပြထားတဲ့ နမူနာကို ကြည့်ပါ', follow: (n: string) => `၂။ အောက်က အဆင့် ${n} ဆင့်ကို လိုက်လုပ်ပါ`,
    todo: (want: string) => `လိုက်လုပ်ရန်: ${want}`, count: (n: string) => `${n} ဆင့် ပြီးပြီ`,
    open: (tool: string) => `${tool} ဖွင့်မယ်`, openApp: (tool: string) => `ဖုန်းမှာ ${tool} ကို ဖွင့်ပါ`, needs: "အရင်လေ့လာထားဖို့: ",
    running: "ကြော်ငြာစပြပြီးရင် ဘာဆက်ဖြစ်မလဲ", read: "လေ့ကျင့်ရုံဆိုရင် ဒီအဆင့်တွေကို ဖတ်ပြီး နားလည်ပြီဆို အမှန်ခြစ်ပါ။ ဂဏန်းတွေက နမူနာပြထားတာပါ။ တကယ့်ရလဒ် မဟုတ်ပါဘူး။",
    finished: 'ဒီသင်ခန်းစာကို လေ့လာပြီးပါပြီ။', course: (n: string) => `အခြေခံသင်ခန်းစာတွေထဲက အမှတ်စဉ် ${n} ဖြစ်ပါတယ်။`, go: "အဆင့်တွေ နားလည်ပြီဆိုရင် နောက်သင်ခန်းစာကို ဆက်ကြည့်ပါ။",
    next: 'နောက်သင်ခန်းစာ: ', clear: 'မှတ်ထားတဲ့အဆင့်တွေကို ရှင်းပြီး ပြန်လေ့ကျင့်မယ်',
  },
  en: {
    choose: 'Choose', dot: '.', stop: 'Stop here.',
    watch: '1. Watch the animation', follow: (n: string) => `2. Follow the ${n} steps below`,
    todo: (want: string) => `Follow along: ${want}`, count: (n: string) => `${n} steps done`,
    open: (tool: string) => `Open ${tool}`, openApp: (tool: string) => `Open the ${tool} on your phone`, needs: 'Finish first: ',
    running: 'What happens once the ad is running', read: 'If you are only practising, read these and tick them off. The figures are examples.',
    finished: 'You have finished this lesson. Well done!', course: (n: string) => `This is lesson ${n} of the beginner course.`, go: 'Go on when you have finished all the steps.',
    next: 'Next: ', clear: 'Clear the ticks and start again',
  },
};

/** What to choose or type in this step. Sample results are left out. */
function Settings({ body, choose }: { body: Body; choose: string }) {
  switch (body.kind) {
    case 'options':
      return <dl><div><dt>{choose}</dt><dd>{body.items[body.picked]}</dd></div></dl>;
    case 'rows':
      return <dl>{body.items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
    case 'checks':
      return <ul>{body.items.map((x) => <li key={x}>{x}</li>)}</ul>;
    default:
      return null;
  }
}

export interface LessonProps {
  platform: string;
  topic: string;
  campaign: Campaign;
  scenario: number;
  accent: string;
  practice: Practice;
  needs: { id: string; href: string; name: string; notFor: number[] }[];
  next: { href: string; name: string; at: number; last?: boolean };
}

/** The animation, then the same steps written out to tick off while doing them. */
export function Lesson({ platform, topic, campaign, scenario: first, accent, practice, needs: allNeeds, next }: LessonProps) {
  const lang = useLang();
  const t = pick(TEXT, lang);
  const mm = (n: number) => digits(n, lang);
  const [scenario, setScenario] = useState(first);
  const key = `${platform}/${topic}/${scenario}`;
  const done = useProgress().done[key] ?? [];
  const { steps, want } = campaign.scenarios[scenario];
  const pay = payStep(steps);
  const finished = done.length >= steps.length;
  const { tool } = practice;
  const needs = allNeeds.filter((n) => !n.notFor.includes(scenario + 1));

  useEffect(() => {
    setLast(`${platform}/${topic}${scenario ? `/${scenario + 1}` : ''}`);
  }, [platform, topic, scenario]);

  /* Keep the address in step with the example shown, so it can be copied and shared. */
  const show = (i: number) => {
    setScenario(i);
    window.history.replaceState(null, '', `${base(lang)}/${platform}/${topic}/${i ? `${i + 1}/` : ''}`);
  };

  const item = (i: number) => {
    const s = steps[i];
    const open = openHint(practice, steps, i);
    return (
      <li key={`${key}/${i}`} data-done={done.includes(i) || undefined}>
        <label>
          <input type="checkbox" checked={done.includes(i)} onChange={() => toggleStep(key, i)} />
          <b>{mm(i + 1)}{t.dot} {s.title}</b>
          <small>{s.level}</small>
        </label>
        {open && <p className="todo-open">{open}</p>}
        <p>{s.text}</p>
        <Settings body={s.body} choose={t.choose} />
        {i === pay && practice.stop && <p className="todo-stop"><b>{t.stop}</b> {practice.stop}</p>}
      </li>
    );
  };
  const all = steps.map((_, i) => i);

  return (
    <>
      <a className="todo-jump" href="#todo"><b>{t.watch}</b><span>{t.follow(mm(steps.length))} ↓</span></a>
      <CampaignFlow lang={lang} campaign={campaign} scenario={first} accent={accent} onScenario={show}>
        <section className="todo" id="todo" aria-labelledby="todo-title">
          <header>
            <h2 id="todo-title"><Words>{t.todo(want)}</Words></h2>
            <span role="status">{t.count(`${mm(done.length)}/${mm(steps.length)}`)}</span>
          </header>
          <div className="todo-meter" aria-hidden="true">{steps.map((_, i) => <i key={i} data-on={i < done.length || undefined} />)}</div>
          <div className="todo-ready">
            <p>
              {tool.url
                ? <a href={tool.url} target="_blank" rel="noreferrer">{t.open(tool.name)} ↗</a>
                : <b>{t.openApp(tool.name)}</b>}
            </p>
            {needs.length > 0 && (
              <p>{t.needs}{needs.map((n) => <Link key={n.id} href={n.href}>{n.name}<TopicBadge platform={platform} topic={n.id} /></Link>)}</p>
            )}
          </div>
          <p className="todo-warn">{practice.safe}</p>
          <ol>{all.slice(0, pay < 0 ? undefined : pay + 1).map(item)}</ol>
          {pay >= 0 && pay < steps.length - 1 && (
            <>
              <h3>{t.running}</h3>
              <p className="todo-after">{t.read}</p>
              <ol>{all.slice(pay + 1).map(item)}</ol>
            </>
          )}
          <footer data-finished={finished || undefined}>
            {finished && <div className="burst" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</div>}
            <p>{finished ? t.finished : next.at >= 0 ? t.course(mm(next.at + 1)) : t.go}</p>
            <Link href={next.href} data-finished={finished || undefined}>{next.last ? '' : t.next}{next.name} →</Link>
            {done.length > 0 && <button type="button" className="todo-clear" onClick={() => clearSteps(key)}>{t.clear}</button>}
          </footer>
        </section>
      </CampaignFlow>
      <WorkshopEntry lang={lang} />
    </>
  );
}
