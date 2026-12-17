'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import type { Guide, Result } from '@/lib/guides';
import { base } from '@/lib/lang';
import { setAnswers, useProgress } from '@/lib/progress';
import { useLang } from './useLang';
import { pick } from '@/lib/shan';

const TEXT = {
  my: { label: 'ဘယ်ကစရမလဲ', top: "ဘယ်သင်ခန်းစာက စရမလဲ မသေချာဘူးလား", order: 'ဒီအစဉ်အတိုင်း လေ့လာပါ', one: 'ဒီသင်ခန်းစာကနေ စလေ့လာပါ', back: "အရင်မေးခွန်းကို ပြန်သွားမယ်", restart: 'အစကနေ ပြန်ရွေးမယ်' },
  en: { label: 'Where to start', top: 'Not sure where to start?', order: 'Go in this order', one: 'Look at this first', back: 'Back', restart: 'Start over' },
};

export interface StartGuideProps {
  platform: string;
  questions: Guide['questions'];
  /** Topic id to the name shown. */
  names: Record<string, string>;
}

export function StartGuide({ platform, questions, names }: StartGuideProps) {
  const lang = useLang();
  const t = pick(TEXT, lang);
  const answers = useProgress().answers[platform] ?? [];
  const answer = (next: number[]) => { moved.current = true; setAnswers(platform, next); };
  const headRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  /* The clicked button disappears, so hand keyboard focus to the new question. */
  useEffect(() => {
    if (moved.current) headRef.current!.focus({ preventScroll: true });
  }, [answers.length]);

  let at: string | Result = 'start';
  const given: string[] = [];
  for (const i of answers) {
    if (typeof at !== 'string') break;
    const found: [string, string | Result] | undefined = questions[at]?.answers[i];
    if (!found) break; // saved before the questions were edited
    const label: string = found[0];
    const next: string | Result = found[1];
    given.push(label);
    at = next;
  }

  return (
    <section className="sg" aria-label={t.label}>
      <p className="sg-top"><b>{t.top}</b>{given.length > 0 && <span>{given.join(' → ')}</span>}</p>
      <div className="sg-body" key={answers.join('-')}>
        {typeof at === 'string' ? (
          <>
            <h2 ref={headRef} tabIndex={-1}>{questions[at].ask}</h2>
            <div className="sg-answers">
              {questions[at].answers.map(([label], i) => <button key={label} type="button" onClick={() => answer([...answers, i])}>{label}</button>)}
            </div>
          </>
        ) : (
          <>
            <h2 ref={headRef} tabIndex={-1}>{at.path.length > 1 ? t.order : t.one}</h2>
            <p>{at.why}</p>
            <ol className="sg-path">
              {at.path.map((stop, i) => (
                <li key={stop.id}><Link href={`${base(lang)}/${platform}/${stop.id}${stop.scenario ? `/${stop.scenario + 1}` : ''}`}><i>{i + 1}</i>{names[stop.id]}</Link></li>
              ))}
            </ol>
          </>
        )}
      </div>
      {answers.length > 0 && (
        <div className="sg-back">
          <button type="button" onClick={() => answer(answers.slice(0, -1))}>← {t.back}</button>
          {answers.length > 1 && <button type="button" onClick={() => answer([])}>{t.restart}</button>}
        </div>
      )}
    </section>
  );
}
