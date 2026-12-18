import Link from 'next/link';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, say } from '@/lib/shan';
import { marketingTracks } from '@/lib/marketing';
import './marketing.css';

export function MarketingCards({ lang, heading = true }: { lang: Lang; heading?: boolean }) {
  return <section className="mk-catalog" aria-label={say(lang, 'Digital Marketing သင်ခန်းစာများ', 'Digital marketing tracks')}>
    {heading && <div className="mk-catalog-head"><h2>{say(lang, 'Digital Marketing အတွက် ဆက်လေ့လာမယ်', 'Learn the wider digital marketing workflow')}</h2><p>{say(lang, 'Funnel၊ Content၊ SEO နဲ့ Media Plan ကို နမူနာ၊ လေ့ကျင့်ခန်းနဲ့ ဖြည့်သုံးနိုင်တဲ့ Template တွေနဲ့ လေ့လာပါ။', 'Learn funnels, content, SEO and media planning through examples, exercises and editable templates.')}</p></div>}
    <div className="mk-cards">{marketingTracks.map((track, i) => <Link key={track.id} href={`${base(lang)}/marketing/${track.id}/`}>
      <span className="mk-track-number">0{i + 1} / {track.name}</span><h3>{pick(track.title, lang)}</h3><p>{pick(track.summary, lang)}</p><b>{say(lang, 'သင်ခန်းစာနဲ့ Template ကြည့်မယ်', 'Open lessons and template')}</b>
    </Link>)}</div>
  </section>;
}
