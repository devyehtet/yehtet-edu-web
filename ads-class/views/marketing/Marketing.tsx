import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { base, digits } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { findMarketingTrack } from '@/lib/marketing';
import { MarketingCards } from '@/components/marketing/MarketingCards';
import { MarketingWalkthrough } from '@/components/marketing/MarketingWalkthrough';
import { MarketingTools } from '@/components/marketing/MarketingTools';
import '@/components/marketing/marketing.css';

export function marketingMetadata(lang: Lang, track?: string): Metadata {
  const t = track ? findMarketingTrack(track) : undefined;
  if (track && !t) return { title: 'Not found' };
  return { title: t ? `${t.name} — ${t.title[lang]}` : lang === 'my' ? 'Digital Marketing လက်တွေ့သင်ခန်းစာများ' : 'Digital marketing learning paths', description: t ? t.summary[lang] : lang === 'my' ? 'Funnel၊ Content နဲ့ SEO ကို လက်တွေ့နမူနာ၊ ဖြည့်သုံးနိုင်တဲ့ Template နဲ့ လေ့လာပါ။' : 'Learn funnels, content and SEO through practical examples and editable templates.' };
}

export function MarketingHub({ lang }: { lang: Lang }) {
  return <div className="marketing">
    <header className="mk-hero"><p className="mk-tag">FUNNEL · CONTENT · SEO</p><h1>{lang === 'my' ? 'Digital Marketing အလုပ်ကို အစအဆုံး ချိတ်ဆက်လေ့လာမယ်' : 'Connect your digital marketing work'}</h1>
      <p>{lang === 'my' ? 'လူတွေ ဘယ်ကနေ စသိလာမလဲ၊ ဘာဖတ်ပြီး ယုံကြည်လာမလဲ၊ ဘယ်လိုဆက်သွယ်ဝယ်ယူမလဲဆိုတာ အတူတူစီစဉ်ပါ။ အပိုင်းတစ်ခုစီမှာ သင်ခန်းစာ၊ တဆင့်ချင်းကြည့်နိုင်တဲ့နမူနာနဲ့ ကိုယ့်လုပ်ငန်းအတွက် ပြင်သုံးနိုင်တဲ့ Template ပါပါတယ်။' : 'Connect discovery, useful content and the path to an enquiry or sale. Each track includes lessons, examples and a working template.'}</p>
    </header>
    <MarketingCards lang={lang} heading={false} />
    <section className="mk-connect"><h2>{lang === 'my' ? 'လေ့လာပြီးရင် တစ်ခုချင်း လက်တွေ့လုပ်ကြည့်ပါ' : 'Put the tracks together'}</h2><ol>
      <li>{lang === 'my' ? 'Funnel မှာ လူတွေ စသိလာတာကနေ ဝယ်ယူတဲ့အထိ ဘာပြမလဲ၊ ဘာဆက်လုပ်စေချင်လဲ စီစဉ်မယ်။' : 'Map the stages and next actions in Funnel.'}</li>
      <li>{lang === 'my' ? 'Content မှာ အဆင့်တစ်ခုစီအတွက် ဖန်တီးမယ့်အကြောင်းအရာနဲ့ Calendar ဆွဲမယ်။' : 'Plan stage-appropriate content and dates.'}</li>
      <li>{lang === 'my' ? 'SEO မှာ ရှာဖွေမှုကနေ ဝင်လာမယ့်စာမျက်နှာကို ပြင်မယ်။' : 'Prepare the pages people will find through search.'}</li>
    </ol><div className="mk-related"><Link href={`${base(lang)}/planner/`}>Ad Objective Planner →</Link><Link href={`${base(lang)}/workshop/`}>Client Workshop →</Link><Link href={`${base(lang)}/platforms/`}>{lang === 'my' ? 'ကြော်ငြာဝန်ဆောင်မှုများ' : 'Advertising platforms'} →</Link></div></section>
  </div>;
}

export function MarketingTrackPage({ lang, id }: { lang: Lang; id: string }) {
  const track = findMarketingTrack(id); if (!track) notFound();
  const my = lang === 'my';
  return <div className="marketing">
    <nav className="mk-breadcrumb" aria-label={my ? 'သင်ခန်းစာလမ်းကြောင်း' : 'Learning path'}><Link href={`${base(lang)}/marketing/`}>← Digital Marketing</Link><span>{track.name}</span><a href="#tool">{my ? 'ဖြည့်သုံးမယ့် Template ကို သွားမယ်' : 'Jump to the template'} ↓</a></nav>
    <header className="mk-hero"><p className="mk-tag">DIGITAL MARKETING / {track.name.toUpperCase()}</p><h1>{track.title[lang]}</h1><p>{track.summary[lang]}</p><p className="mk-outcome">{track.outcome[lang]}</p></header>
    <MarketingWalkthrough track={track.id} lang={lang} />
    <nav className="mk-toc" aria-label={my ? 'ဒီအပိုင်းမှာ လေ့လာမယ့်အကြောင်းအရာ' : 'In this track'}>{track.lessons.map((lesson, i) => <a key={lesson.id} href={`#${lesson.id}`}>{digits(i + 1, lang)}. {lesson.title[lang]}</a>)}</nav>
    <div className="mk-lessons">{track.lessons.map((lesson, i) => <article className="mk-lesson" key={lesson.id} id={lesson.id} aria-labelledby={`${lesson.id}-title`}>
      <span className="mk-lesson-number">{digits(i + 1, lang)}</span><h2 id={`${lesson.id}-title`}>{lesson.title[lang]}</h2><p>{lesson.intro[lang]}</p>
      <ol>{lesson.steps.map((step, n) => <li key={n}>{step[lang]}</li>)}</ol>
      <div className="mk-example"><h3>{my ? 'လုပ်ငန်းနမူနာ' : 'Worked example'}</h3><p>{lesson.example[lang]}</p></div>
      <div className="mk-task"><h3>{my ? 'ကိုယ့်လုပ်ငန်းနဲ့ လိုက်လုပ်ကြည့်ပါ' : 'Your exercise'}</h3><p>{lesson.task[lang]}</p></div>
    </article>)}</div>
    <MarketingTools track={track.id} lang={lang} />
    <section className="mk-connect"><h2>{my ? 'ဆက်လေ့လာဖို့' : 'Continue learning'}</h2><div className="mk-related">{track.related.map(link => <Link key={link.path} href={`${base(lang)}${link.path}`}>{link.name} →</Link>)}</div></section>
    <footer className="mk-sources"><h2>{my ? 'ထပ်ဖတ်နိုင်တဲ့ လမ်းညွှန်များ' : 'Further reading'}</h2>{track.sources.map(s => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</footer>
  </div>;
}
