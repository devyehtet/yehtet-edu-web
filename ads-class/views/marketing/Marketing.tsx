import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { base, digits, linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, say, unmarked } from '@/lib/shan';
import { findMarketingTrack } from '@/lib/marketing';
import { MarketingCards } from '@/components/marketing/MarketingCards';
import { MarketingWalkthrough } from '@/components/marketing/MarketingWalkthrough';
import { MarketingTools } from '@/components/marketing/MarketingTools';
import '@/components/marketing/marketing.css';

export function marketingMetadata(lang: Lang, track?: string): Metadata {
  const t = track ? findMarketingTrack(track) : undefined;
  if (track && !t) return { title: 'Not found' };
  const { title, description } = { title: t ? `${t.name} — ${pick(t.title, lang)}` : say(lang, 'Digital Marketing လက်တွေ့သင်ခန်းစာများ', 'Digital marketing learning paths'), description: t ? pick(t.summary, lang) : say(lang, 'Funnel၊ Content၊ SEO နဲ့ Media Plan ကို လက်တွေ့နမူနာ၊ ဖြည့်သုံးနိုင်တဲ့ Template နဲ့ လေ့လာပါ။', 'Learn funnels, content, SEO and media planning through practical examples and editable templates.') };
  return { title: unmarked(title), description: unmarked(description) };
}

export function MarketingHub({ lang }: { lang: Lang }) {
  return <div className="marketing">
    <header className="mk-hero"><p className="mk-tag">FUNNEL · CONTENT · SEO · MEDIA PLAN</p><h1>{say(lang, 'Digital Marketing အလုပ်ကို အစအဆုံး ချိတ်ဆက်လေ့လာမယ်', 'Connect your digital marketing work')}</h1>
      <p>{say(lang, 'လူတွေ ဘယ်ကနေ စသိလာမလဲ၊ ဘာဖတ်ပြီး ယုံကြည်လာမလဲ၊ ဘယ်လိုဆက်သွယ်ဝယ်ယူမလဲဆိုတာ အတူတူစီစဉ်ပါ။ အပိုင်းတစ်ခုစီမှာ သင်ခန်းစာ၊ တဆင့်ချင်းကြည့်နိုင်တဲ့နမူနာနဲ့ ကိုယ့်လုပ်ငန်းအတွက် ပြင်သုံးနိုင်တဲ့ Template ပါပါတယ်။', 'Connect discovery, useful content and the path to an enquiry or sale. Each track includes lessons, examples and a working template.')}</p>
    </header>
    <MarketingCards lang={lang} heading={false} />
    <section className="mk-connect"><h2>{say(lang, 'လေ့လာပြီးရင် တစ်ခုချင်း လက်တွေ့လုပ်ကြည့်ပါ', 'Put the tracks together')}</h2><ol>
      <li>{say(lang, 'Funnel မှာ လူတွေ စသိလာတာကနေ ဝယ်ယူတဲ့အထိ ဘာပြမလဲ၊ ဘာဆက်လုပ်စေချင်လဲ စီစဉ်မယ်။', 'Map the stages and next actions in Funnel.')}</li>
      <li>{say(lang, 'Content မှာ အဆင့်တစ်ခုစီအတွက် ဖန်တီးမယ့်အကြောင်းအရာနဲ့ Calendar ဆွဲမယ်။', 'Plan stage-appropriate content and dates.')}</li>
      <li>{say(lang, 'SEO မှာ ရှာဖွေမှုကနေ ဝင်လာမယ့်စာမျက်နှာကို ပြင်မယ်။', 'Prepare the pages people will find through search.')}</li>
      <li>{say(lang, 'Media Plan မှာ ကြော်ငြာဘတ်ဂျက်ကို Channel နဲ့ အချိန်အလိုက် ခွဲမယ်။', 'Split the ad budget by channel and over time in Media Plan.')}</li>
    </ol><div className="mk-related"><Link href={`${base(lang)}/planner/`}>Ad Objective Planner</Link><Link href={`${base(lang)}/workshop/`}>Client Workshop</Link><Link href={`${base(lang)}/platforms/`}>{say(lang, 'ကြော်ငြာဝန်ဆောင်မှုများ', 'Advertising platforms')}</Link></div></section>
  </div>;
}

export function MarketingTrackPage({ lang, id }: { lang: Lang; id: string }) {
  const track = findMarketingTrack(id); if (!track) notFound();
  return <div className="marketing">
    <nav className="mk-breadcrumb" aria-label={say(lang, 'သင်ခန်းစာလမ်းကြောင်း', 'Learning path')}><Link href={`${base(lang)}/marketing/`}>Digital Marketing</Link><span>{track.name}</span><a href="#tool">{say(lang, 'ဖြည့်သုံးမယ့် Template ကို သွားမယ်', 'Jump to the template')}</a></nav>
    <header className="mk-hero"><p className="mk-tag">DIGITAL MARKETING / {track.name.toUpperCase()}</p><h1>{pick(track.title, lang)}</h1><p>{pick(track.summary, lang)}</p><p className="mk-outcome">{pick(track.outcome, lang)}</p></header>
    <MarketingWalkthrough track={track.id} lang={lang} />
    <nav className="mk-toc" aria-label={say(lang, 'ဒီအပိုင်းမှာ လေ့လာမယ့်အကြောင်းအရာ', 'In this track')}>{track.lessons.map((lesson, i) => <a key={lesson.id} href={`#${lesson.id}`}>{digits(i + 1, lang)}. {pick(lesson.title, lang)}</a>)}</nav>
    <div className="mk-lessons">{track.lessons.map((lesson, i) => <article className="mk-lesson" key={lesson.id} id={lesson.id} aria-labelledby={`${lesson.id}-title`}>
      <span className="mk-lesson-number">{digits(i + 1, lang)}</span><h2 id={`${lesson.id}-title`}>{pick(lesson.title, lang)}</h2><p>{pick(lesson.intro, lang)}</p>
      <ol>{lesson.steps.map((step, n) => <li key={n}>{pick(step, lang)}</li>)}</ol>
      <div className="mk-example"><h3>{say(lang, 'လုပ်ငန်းနမူနာ', 'Worked example')}</h3><p>{pick(lesson.example, lang)}</p></div>
      <div className="mk-task"><h3>{say(lang, 'ကိုယ့်လုပ်ငန်းနဲ့ လိုက်လုပ်ကြည့်ပါ', 'Your exercise')}</h3><p>{pick(lesson.task, lang)}</p></div>
    </article>)}</div>
    <MarketingTools track={track.id} lang={lang} />
    <section className="mk-connect"><h2>{say(lang, 'ဆက်လေ့လာဖို့', 'Continue learning')}</h2><div className="mk-related">{track.related.map(link => <Link key={link.path} href={linkTo(lang, link.path)}>{link.name}</Link>)}</div></section>
    <footer className="mk-sources"><h2>{say(lang, 'ထပ်ဖတ်နိုင်တဲ့ လမ်းညွှန်များ', 'Further reading')}</h2>{track.sources.map(s => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.name} ↗</a>)}</footer>
  </div>;
}
