import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { Picture } from '@/components/pictures';
import { TopicBadge } from '@/components/Progress';
import { StartGuide } from '@/components/StartGuide';
import { Words } from '@/components/Words';
import { base, linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { shortName, site, topicOrder } from '@/lib/site';

export interface PlatformParams { params: Promise<{ platform: string }> }
export const platformParams = () => site('my').platforms.map((p) => ({ platform: p.id }));

export async function platformMetadata(lang: Lang, params: PlatformParams['params']): Promise<Metadata> {
  const p = site(lang).findPlatform((await params).platform);
  return p ? { title: p.name, description: unmarked(p.guide.title.join(' ')) } : {};
}

const ASK = {
  my: "ကိုယ်လုပ်ချင်တာနဲ့ ကိုက်တဲ့သင်ခန်းစာကို ရွေးပါ။ ကြော်ငြာဖန်တီးပုံကို နမူနာကြည့်ပြီး တဆင့်ချင်း လိုက်လုပ်နိုင်ပါတယ်။",
  en: 'Press the one that fits what you want. It shows you how it goes, step by step.',
};

export async function Platform({ lang, params }: PlatformParams & { lang: Lang }) {
  const { platforms, findPlatform, lessonPath } = site(lang);
  const p = findPlatform((await params).platform);
  if (!p) notFound();
  const { topics, stages, title, accent, notice, questions } = p.guide;
  const order = topicOrder(p);
  return (
    <div className="ce" style={{ '--accent': accent } as CSSProperties}>
      <nav className="tabs" aria-label="Platform">
        {platforms.map((x) => <Link key={x.id} href={linkTo(lang, x.id)} aria-current={x.id === p.id ? 'page' : undefined}>{x.name}</Link>)}
      </nav>
      <section className="ce-list">
        <header className={`ce-head platform-${p.id}`}>
          <div>
            <h1><span>{title[0]}</span> <Words>{title[1]}</Words></h1>
            <p>{pick(ASK, lang)}</p>
          </div>
          <div className="fan" aria-hidden="true">{order.slice(2, 7).map((t) => <Picture key={t} name={topics[t].picture} />)}</div>
        </header>
        {notice && <aside className="ce-notice"><b>{notice.title}</b>{notice.text}</aside>}
        <StartGuide platform={p.id} questions={questions} names={Object.fromEntries(order.map((t) => [t, shortName(p, t)]))} />
        {stages.map((stage) => (
          <div className="ce-stage" key={stage.title}>
            <div><h2>{stage.title}</h2><p>{stage.note}</p></div>
            <div className={stage.ids.length > 3 ? 'ce-items ce-pairs' : 'ce-items'}>
              {stage.ids.map((id) => (
                <Link key={id} href={lessonPath(p.id, id)} className="ce-item">
                  <Picture name={topics[id].picture} />
                  <span><b>{shortName(p, id)} <TopicBadge platform={p.id} topic={id} /></b>{topics[id].summary}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
