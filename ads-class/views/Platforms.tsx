import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { Cover } from '@/components/covers';
import { PlatformCount } from '@/components/Progress';
import { TrackScene } from '@/components/TrackScene';
import { base, digits, linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { marketingTracks } from '@/lib/marketing';
import { shortName, site, topicOrder } from '@/lib/site';
import '@/app/explore.css';

const TEXT = {
  my: {
    name: 'Digital Marketing လေ့လာရန်', description: 'Funnel၊ Content၊ SEO နဲ့ Meta၊ Google၊ TikTok ကြော်ငြာသင်ခန်းစာများ',
    title: 'ဘယ်အကြောင်းကို လေ့လာချင်လဲ', intro: 'Funnel၊ Content၊ SEO၊ Media Plan ကနေ စနိုင်သလို ကြော်ငြာ Platform အလိုက်လည်း ရွေးလေ့လာနိုင်ပါတယ်။',
    track: (n: string) => `သင်ခန်းစာ ${n} ခုနဲ့ Template`, ads: 'ကြော်ငြာကို Platform အလိုက် လေ့လာမယ်', myanmar: 'မြန်မာမှာ',
  },
  en: {
    name: 'Explore digital marketing', description: 'Learning paths in funnels, content, SEO and advertising',
    title: 'What would you like to learn?', intro: 'Choose a funnel, content, SEO or media plan track, or learn advertising by platform.',
    track: (n: string) => `${n} lessons and a template`, ads: 'Advertising by platform', myanmar: 'In Myanmar:',
  },
};

export const platformsMetadata = (lang: Lang): Metadata => ({ title: unmarked(pick(TEXT, lang).name), description: unmarked(pick(TEXT, lang).description) });

export function Platforms({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { platforms, lessonPath } = site(lang);
  return (
    <div className="home">
      <PageHead title={t.title}>{t.intro}</PageHead>
      <ul className="xp-tracks">
        {marketingTracks.map((track) => (
          <li key={track.id}>
            <Link href={`${base(lang)}/marketing/${track.id}/`}>
              <TrackScene id={track.id} />
              <div><h2>{track.name}</h2><p>{pick(track.title, lang)}</p><span>{t.track(digits(track.lessons.length, lang))}</span></div>
            </Link>
          </li>
        ))}
      </ul>
      <section>
        <h2>{t.ads}</h2>
        <div className="xp-ads">
          {platforms.map((p) => (
            <article key={p.id} className={`xp-ad xp-ad-${p.id}`}>
              <div>
                <h3><Link href={linkTo(lang, p.id)}>{p.name}</Link></h3>
                <p>{p.suits}</p>
                <p><b>{t.myanmar}</b> {p.myanmar}</p>
                <span className="xp-all"><PlatformCount platform={p.id} topics={topicOrder(p)} /></span>
              </div>
              <ol>
                {topicOrder(p).slice(0, 4).map((topic) => (
                  <li key={topic}><Link href={lessonPath(p.id, topic)}><Cover platform={p.id} topic={topic} /><b>{shortName(p, topic)}</b></Link></li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
