import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { PlatformCount, StartButton, TopicBadge, Total } from '@/components/Progress';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { lessonKey, shortName, site, topicOrder } from '@/lib/site';

const TEXT = {
  my: {
    title: 'သင်ယူမှုမှတ်တမ်း', description: "လေ့လာပြီးတဲ့အခန်းတွေနဲ့ ဆက်လေ့လာဖို့ ကျန်တာတွေ",
    intro: "သင်ခန်းစာတစ်ခုရဲ့ အဆင့် ၁၀ ဆင့်လုံး အမှန်ခြစ်ပြီးရင် လေ့လာပြီးပြီလို့ မှတ်ပေးပါတယ်။",
    kept: "မှတ်တမ်းကို အခုသုံးနေတဲ့ Browser ထဲမှာပဲ သိမ်းထားတာပါ။ တခြားဖုန်း၊ ကွန်ပျူတာ ဒါမှမဟုတ် Browser နဲ့ ဖွင့်ရင် ဒီမှတ်တမ်း မပါလာပါဘူး။",
  },
  en: {
    title: 'My progress', description: 'Lessons you have finished and lessons left',
    intro: 'A lesson counts as finished when all 10 steps are ticked.',
    kept: 'Your ticks are kept only in this browser, so they do not show on another phone or computer.',
  },
};

export const progressMetadata = (lang: Lang): Metadata => ({ title: unmarked(pick(TEXT, lang).title), description: unmarked(pick(TEXT, lang).description) });

export function Progress({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { platforms, course, lessonNames, lessonPath } = site(lang);
  const lessons = platforms.flatMap((p) => topicOrder(p).map((id): [string, string] => [p.id, id]));
  return (
    <div className="home">
      <PageHead title={t.title} action={<Total lessons={lessons} />}>
        {t.intro}
      </PageHead>
      <div className="mine">
        {platforms.map((p) => (
          <section key={p.id} aria-labelledby={p.id}>
            <h2 id={p.id}>{p.name}</h2>
            <p><PlatformCount platform={p.id} topics={topicOrder(p)} /></p>
            <ul>{topicOrder(p).map((id) => <li key={id}><Link href={lessonPath(p.id, id)}>{shortName(p, id)}<TopicBadge platform={p.id} topic={id} /></Link></li>)}</ul>
          </section>
        ))}
      </div>
      <div className="after">
        <StartButton first={lessonKey(course[0].platform, course[0].topic)} names={lessonNames} />
        <p>{t.kept}</p>
      </div>
    </div>
  );
}
