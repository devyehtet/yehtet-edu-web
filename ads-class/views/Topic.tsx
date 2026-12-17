import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { Lesson } from '@/components/Lesson';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { shortName, site, topicOrder } from '@/lib/site';

/* /meta/engagement opens the first example, /meta/engagement/3 the third. */
export interface TopicParams { params: Promise<{ platform: string; topic: string; scenario?: string[] }> }
export const topicParams = () => site('my').platforms.flatMap((p) => topicOrder(p).flatMap((topic) =>
  p.guide.topics[topic].scenarios.map((_, i) => ({ platform: p.id, topic, scenario: i ? [String(i + 1)] : [] }))));

async function load(lang: Lang, params: TopicParams['params']) {
  const { platform, topic, scenario } = await params;
  const p = site(lang).findPlatform(platform);
  if (!p || !topicOrder(p).includes(topic)) notFound();
  return { p, topic, campaign: p.guide.topics[topic], scenario: scenario ? Number(scenario[0]) - 1 : 0 };
}

export async function topicMetadata(lang: Lang, params: TopicParams['params']): Promise<Metadata> {
  const { p, topic, campaign } = await load(lang, params);
  return { title: unmarked(`${shortName(p, topic)} (${p.name})`), description: unmarked(campaign.summary) };
}

const TEXT = {
  my: { nav: 'သင်ခန်းစာ ရွေးရန်', list: (name: string) => `${name} စာရင်း`, next: 'နောက်သင်ခန်းစာ: ' },
  en: { nav: 'Choose a lesson', list: (name: string) => `${name} list`, next: 'Next: ' },
};

export async function Topic({ lang, params }: TopicParams & { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { practice, lessonPath, nextLesson } = site(lang);
  const { p, topic, campaign, scenario } = await load(lang, params);
  const next = nextLesson(p, topic);
  const guide = practice[p.id][topic];
  const needs = guide.needs.map(([id, example, notFor = []]) => ({ id, notFor, href: lessonPath(p.id, id, example), name: shortName(p, id) }));
  return (
    <div className="ce" style={{ '--accent': p.guide.accent } as CSSProperties}>
      <nav className="ce-bar" aria-label={t.nav}>
        <Link href={`${base(lang)}/${p.id}`}>← {t.list(p.name)}</Link>
        <Link href={next.href}>{!next.last && <span>{t.next}</span>}{next.name} →</Link>
      </nav>
      <Lesson key={`${topic}/${scenario}`} platform={p.id} topic={topic} campaign={campaign} scenario={scenario} accent={p.guide.accent} practice={guide} needs={needs} next={next} />
    </div>
  );
}
