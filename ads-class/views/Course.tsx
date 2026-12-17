import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { WorkshopEntry } from '@/components/WorkshopEntry';
import { MarketingCards } from '@/components/marketing/MarketingCards';
import { Picture } from '@/components/pictures';
import { CourseButton, TopicBadge } from '@/components/Progress';
import { base, digits } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { shortName, site } from '@/lib/site';

const TEXT = {
  my: {
    name: 'အခြေခံသင်ခန်းစာများ', description: 'ကြော်ငြာ ဖန်တီးခြင်းကို အစကနေ လေ့လာသူတွေအတွက် အခြေခံသင်ခန်းစာများ',
    title: 'အစကနေ တဆင့်ချင်း လေ့လာမယ်',
    intro: (n: string) => `အောက်ပါသင်ခန်းစာ ${n} ခုကို အစဉ်လိုက် လေ့လာပါ။ တစ်ခန်းစီမှာ လိုက်လုပ်နိုင်တဲ့ အဆင့် ၁၀ ဆင့် ပါပါတယ်။`,
    after: (n: string) => `ဒီ ${n} ခု ပြီးရင် `, more: "တခြား Platform တွေရဲ့ သင်ခန်းစာတွေကို ဆက်ကြည့်နိုင်ပါတယ်",
  },
  en: {
    name: 'Beginner course', description: 'Ad lessons in order for people just starting',
    title: 'Lessons in order for beginners',
    intro: (n: string) => `Do the ${n} lessons one after another. Each has 10 steps.`,
    after: (n: string) => `After these ${n}, `, more: 'go on to the other platforms',
  },
};

export const courseMetadata = (lang: Lang): Metadata => ({ title: unmarked(pick(TEXT, lang).name), description: unmarked(pick(TEXT, lang).description) });

export function Course({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { course, findPlatform, lessonPath } = site(lang);
  const count = digits(course.length, lang);
  const lessons = course.map(({ platform, topic, why, example }) => {
    const p = findPlatform(platform)!;
    return { platform, topic, why, href: lessonPath(platform, topic, example), name: shortName(p, topic), picture: p.guide.topics[topic].picture };
  });
  return (
    <div className="home">
      <PageHead title={t.title} action={<CourseButton lessons={lessons.map(({ platform, topic, href, name }) => ({ platform, topic, href, name }))} />}>{t.intro(count)}</PageHead>
      <div className="route">
        <svg className="route-wide" viewBox="0 0 1200 860" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M40 215H1000C1260 215 1260 645 1000 645H200" />
        </svg>
        <ol>
          {lessons.map((x, i) => (
            <li key={x.href}>
              <Link href={x.href}>
                <i>{digits(i + 1, lang)}</i>
                <Picture name={x.picture} />
                <b>{x.name} <TopicBadge platform={x.platform} topic={x.topic} /></b>
                <span>{x.why}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <MarketingCards lang={lang} />
      <WorkshopEntry lang={lang} />
      <p className="after">{t.after(count)}<Link href={`${base(lang)}/platforms`}>{t.more}</Link></p>
    </div>
  );
}
