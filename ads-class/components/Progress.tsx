'use client';

import Link from 'next/link';
import { base, digits } from '@/lib/lang';
import { topicSteps, useProgress } from '@/lib/progress';
import { useLang } from './useLang';

const STEPS = 10;

const TEXT = {
  my: {
    done: 'ပြီးပြီ', lessons: (n: string) => `သင်ခန်းစာ ${n} ခု`, finished: (n: string) => `${n} ခု ပြီးပြီ`,
    go: (name: string) => `ဆက်လေ့လာမယ်: ${name}`, first: 'ပထမသင်ခန်းစာကို စလေ့လာမယ်',
    all: (n: string) => `${n} ခုလုံး ပြီးပြီ။ ဆက်လေ့လာမယ်`, open: (n: string, name: string) => `${n}။ ${name} လုပ်မယ်`,
  },
  en: {
    done: 'Done', lessons: (n: string) => `${n} lessons`, finished: (n: string) => `${n} finished`,
    go: (name: string) => `Continue: ${name}`, first: 'Start the first lesson',
    all: (n: string) => `All ${n} finished. Keep learning`, open: (n: string, name: string) => `Do lesson ${n}: ${name}`,
  },
};

/** "၄/၁၀" or a tick next to a topic. Nothing until it is started. */
export function TopicBadge({ platform, topic }: { platform: string; topic: string }) {
  const lang = useLang();
  const n = topicSteps(useProgress(), platform, topic);
  if (!n) return null;
  return n >= STEPS ? <em className="badge badge-done">✓ {TEXT[lang].done}</em> : <em className="badge">{digits(n, lang)}/{digits(STEPS, lang)}</em>;
}

export function PlatformCount({ platform, topics }: { platform: string; topics: string[] }) {
  const lang = useLang();
  const progress = useProgress();
  const n = topics.filter((t) => topicSteps(progress, platform, t) >= STEPS).length;
  return <>{TEXT[lang].lessons(digits(topics.length, lang))}{n > 0 && ` · ${TEXT[lang].finished(digits(n, lang))}`}</>;
}

/** Start button that turns into "continue" once a lesson has been opened. */
export function StartButton({ first, names }: { first: string; names: Record<string, string> }) {
  const lang = useLang();
  const { last } = useProgress();
  const name = last && names[last];
  return (
    <Link className="start" href={`${base(lang)}/${name ? last : first}`}>
      {name ? TEXT[lang].go(name) : TEXT[lang].first}{' →'}
    </Link>
  );
}

/** Finished lessons out of all of them. */
export function Total({ lessons }: { lessons: [platform: string, topic: string][] }) {
  const lang = useLang();
  const progress = useProgress();
  const n = lessons.filter(([p, t]) => topicSteps(progress, p, t) >= STEPS).length;
  return (
    <div className="total">
      <b>{TEXT[lang].finished(`${digits(n, lang)}/${digits(lessons.length, lang)}`)}</b>
      <span className="bar" aria-hidden="true"><i style={{ width: `${(n / lessons.length) * 100}%` }} /></span>
    </div>
  );
}

/** Opens the first lesson of the beginner course that is not finished yet. */
export function CourseButton({ lessons }: { lessons: { platform: string; topic: string; href: string; name: string }[] }) {
  const lang = useLang();
  const progress = useProgress();
  const next = lessons.find((x) => topicSteps(progress, x.platform, x.topic) < STEPS);
  if (!next) return <Link className="start" href={`${base(lang)}/platforms`}>{TEXT[lang].all(digits(lessons.length, lang))}{' →'}</Link>;
  return <Link className="start" href={next.href}>{TEXT[lang].open(digits(lessons.indexOf(next) + 1, lang), next.name)}{' →'}</Link>;
}
