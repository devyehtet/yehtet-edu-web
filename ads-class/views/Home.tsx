import Link from 'next/link';
import { Fragment } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Budget } from '@/components/Budget';
import { WorkshopEntry } from '@/components/WorkshopEntry';
import { MarketingCards } from '@/components/marketing/MarketingCards';
import { CampaignFlow } from '@/components/CampaignFlow';
import { GoalChat } from '@/components/GoalChat';
import { Phone } from '@/components/Phone';
import { Cover, Logo } from '@/components/covers';
import { Picture } from '@/components/pictures';
import { PlatformCount, StartButton, TopicBadge } from '@/components/Progress';
import { Words } from '@/components/Words';
import { Tilt } from '@/components/Tilt';
import { base, digits, linkTo } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, say } from '@/lib/shan';
import { lessonKey, shortName, site, topicOrder } from '@/lib/site';
import '@/app/home.css';
import '@/components/FunnelPlanner.css';

/** Drawings circling the phone. */
const orbit = ['facebook', 'google', 'tiktok', 'instagram', 'google-ads', 'youtube', 'messenger'] as const;
const at = (i: number) => ({ '--i': i }) as CSSProperties;

/** What a student wants, and the lesson (with its example) that teaches it. Wording is in TEXT, in the same order. */
const goals: [platform: string, topic: string, example?: number][] = [
  ['meta', 'engagement', 3],
  ['meta', 'sales'],
  ['meta', 'leads'],
  ['google', 'search'],
  ['tiktok', 'promote-views'],
  ['meta', 'retargeting'],
];

const TEXT = {
  my: {
    title: ['Digital Marketing ကို', '*တဆင့်ချင်း', 'လေ့လာမယ်'],
    intro: "Funnel ဆွဲနည်း၊ Content စီစဉ်ရေးသားနည်း၊ SEO နဲ့ ကြော်ငြာဖန်တီးခြင်းကို နမူနာနဲ့ လိုက်လုပ်ကြည့်ပါ။",
    sample: 'နမူနာ',
    want: "ကိုယ့်လုပ်ငန်းအတွက် အခု ဘာလိုချင်လဲ", wantText: "လိုချင်တာတစ်ခုကို ရွေးပါ။ ဘယ် Campaign သုံးရမလဲ၊ ဘာတွေထပ်ရွေးရမလဲ ပြပေးပါမယ်။",
    reply: (i: number, step: string, value: ReactNode) => <>{i ? 'ပြီးရင် ' : ''}“{step}” မှာ {value} ကို ရွေးပါ။</>, open: 'သင်ခန်းစာကို ကြည့်မယ်',
    goals: ["Chat မှာ စာလာမေးသူ ပိုရချင်တယ်", 'ဝက်ဘ်ဆိုက်မှာ အော်ဒါတင်သူ ပိုရချင်တယ်', "စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် လိုချင်တယ်", "Google မှာ ရှာတွေ့ပြီး ဖုန်းဆက်မေးစေချင်တယ်", "TikTok ဗီဒီယိုကို လူပိုကြည့်စေချင်တယ်", "မေးထားပြီး မဝယ်သေးတဲ့သူတွေကို ကြော်ငြာပြန်ပြချင်တယ်"],
    all: 'သင်ခန်းစာအားလုံးကို ကြည့်မယ်',
    course: (n: string) => `စတင်လေ့လာသူတွေအတွက် အခြေခံသင်ခန်းစာ ${n} ခု`, courseAll: 'အခြေခံသင်ခန်းစာအားလုံးကို ကြည့်မယ်',
    where: "ဘယ် Platform မှာ ကြော်ငြာဖန်တီးချင်လဲ", myanmar: 'မြန်မာမှာ',
    bidding: 'Bid strategy သင်ခန်းစာ ကြည့်မယ်',
    ready: "အခုမှစရင် သိထားဖို့",
    needs: [
      ["ဘာအကောင့်တွေ လိုလဲ။", 'Meta Ads အတွက် Facebook Page၊ Google Ads အတွက် Google အကောင့်၊ TikTok အတွက် TikTok အကောင့် လိုပါတယ်။ Google Ads သုံးမယ်ဆိုရင် ဝက်ဘ်ဆိုက်ရှိထားတာ ပိုအဆင်ပြေပါတယ်။'],
      ["ဖုန်းနဲ့ ကြော်ငြာဖန်တီးလို့ ရလား။", 'Meta Ads နဲ့ Google Ads ကို ကွန်ပျူတာနဲ့ သုံးရင် ပိုအဆင်ပြေပါတယ်။ TikTok Promote ကိုတော့ ဖုန်းထဲက TikTok အက်ပ်မှာ သုံးနိုင်ပါတယ်။'],
      ["လေ့ကျင့်ဖို့ ငွေကုန်လား။", "လေ့ကျင့်ရုံဆိုရင် ငွေသုံးစရာ မလိုပါဘူး။ သင်ခန်းစာထဲကအတိုင်း လိုက်လုပ်ပြီး Publish ဒါမှမဟုတ် Pay မနှိပ်ခင် ရပ်ထားနိုင်ပါတယ်။"],
    ],
    how: 'ငွေမကုန်ဘဲ လေ့ကျင့်နည်း',
  },
  en: {
    title: ['Learn', 'digital', 'marketing', 'by', '*doing', 'it'],
    intro: 'Practise funnels, content planning, SEO and advertising with worked examples and useful templates.',
    sample: 'Example',
    want: 'What do you want? Just ask', wantText: 'Press one and get the choices to make.',
    reply: (i: number, step: string, value: ReactNode) => <>{i ? 'Then choose' : 'Choose'} {value} for “{step}”.</>, open: 'Open the lesson',
    goals: ['Get people to message me', 'Sell on my website', 'Collect phone numbers', 'Get calls from people searching Google', 'Get more views on a TikTok video', 'Bring back people who did not buy'],
    all: 'See all lessons',
    course: (n: string) => `New to ads? Do these ${n} in order`, courseAll: 'See the full course',
    where: 'Where should I advertise?', myanmar: 'In Myanmar:',
    bidding: 'See the bid strategy lesson',
    ready: 'Questions before you start',
    needs: [
      ['Which account do I need?', 'A Facebook Page for Meta, Gmail for Google (better with a website), a TikTok account for TikTok.'],
      ['Can I use my phone?', 'Meta and Google are easier on a computer. TikTok Promote is done in the phone app.'],
      ['Do I need money?', 'Not yet. If you are only practising, you can stop before the payment step.'],
    ],
    how: 'How to practise without spending money',
  },
  shn: {
    reply: (i: number, step: string, value: ReactNode) => <>{i ? 'ဝၢႆးၼၼ်ႉ ' : ''}တီႈ “{step}” လိူၵ်ႈ {value}။</>,
  },
};

export function Home({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { platforms, course, lessonNames, lessonPath, findPlatform } = site(lang);
  const meta = platforms[0];
  const wants = goals.map(([platform, topic, example = 1], i) => {
    const campaign = findPlatform(platform)!.guide.topics[topic];
    /* Where the budget sits is the same in every example, so it says nothing about the goal. */
    const picks = campaign.scenarios[example - 1].steps.flatMap(({ name, body }): [string, string][] =>
      body.kind === 'options' && !body.items[body.picked].endsWith('budget') ? [[name, body.items[body.picked]]] : []);
    const replies = picks.map(([step, value], n) => <Fragment key={step}>{t.reply(n, step, <mark>{value}</mark>)}</Fragment>);
    return { want: t.goals[i], name: lessonNames[lessonKey(platform, topic, example)], href: lessonPath(platform, topic, example), picture: <Cover platform={platform} topic={topic} />, replies };
  });
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>{t.title.map((w, i) => <Fragment key={w}>{i > 0 && ' '}<span className={w[0] === '*' ? 'w mark' : 'w'}>{w.replace('*', '')}</span></Fragment>)}</h1>
          <p>{t.intro}</p>
          <StartButton first={lessonKey(course[0].platform, course[0].topic)} names={lessonNames} />
        </div>
        <div className="hero-show">
          <div className="orbit" aria-hidden="true">
            {orbit.map((name, i) => <span key={name} style={at(i)}><i><Logo name={name} /></i></span>)}
          </div>
          <Tilt>
            <Phone>
              <CampaignFlow compact lang={lang} campaign={meta.guide.topics.engagement} scenario={2} accent={meta.guide.accent} stepSeconds={4} />
            </Phone>
          <div className="glass glass-a"><small>Performance goal</small><b>Conversations</b></div>
          <div className="glass glass-b"><small>Cost per result</small><b>$0.50</b><span>{t.sample}</span></div>
          </Tilt>
        </div>
      </section>

      <MarketingCards lang={lang} />

      <div className="tape" aria-hidden="true">
        <div>{[0, 1].map((n) => <p key={n}>{meta.guide.topics.sales.scenarios[0].steps.map((x) => <span key={x.name}>{x.name}</span>)}</p>)}</div>
      </div>

      <GoalChat goals={wants} teacher={<Picture name="class" />} title={t.want} text={t.wantText} open={t.open} all={<Link href={`${base(lang)}/platforms`}>{t.all}</Link>} />

      <section className="planner-entry" aria-labelledby="planner-title">
        <div>
          <h2 id="planner-title">{say(lang, 'Client က လိုချင်တာပဲ ပြောထားလား', 'A client gave you a goal, but no plan?')}</h2>
          <p>{say(lang, 'Client လိုချင်တာကို ရေးထည့်ပြီး ဘယ် Objective သုံးသင့်လဲ၊ ဘယ်သူတွေကို ဘာကြော်ငြာပြမလဲ၊ ရလာတဲ့ရလဒ်ကို ဘယ်လိုကြည့်မလဲဆိုတာ အကြံပြုချက် ယူနိုင်ပါတယ်။', 'Choose an objective from the brief, then plan the TOFU, MOFU and BOFU journey, creative and success metrics.')}</p>
        </div>
        <Link href={`${base(lang)}/planner/`}>{say(lang, 'Client အတွက် အစီအစဉ်ဆွဲမယ်', 'Plan a client funnel')}</Link>
      </section>

      <WorkshopEntry lang={lang} />

      <section aria-labelledby="first">
        <h2 id="first">{t.course(digits(course.length, lang))}</h2>
        <ol className="strips">
          {course.map(({ platform, topic, example, why }, i) => {
            const p = findPlatform(platform)!;
            return (
              <li key={topic}>
                <Link href={lessonPath(platform, topic, example)}>
                  <Cover platform={platform} topic={topic} />
                  <i>{digits(i + 1, lang)}</i>
                  <div><b>{shortName(p, topic)} <TopicBadge platform={platform} topic={topic} /></b><p>{why}</p></div>
                </Link>
              </li>
            );
          })}
        </ol>
        <p className="more"><Link href={`${base(lang)}/course`}>{t.courseAll}</Link></p>
      </section>

      <section aria-labelledby="where">
        <h2 id="where">{t.where}</h2>
        <ul className="where">
          {platforms.map((p) => (
            <li key={p.id}>
              <Link href={linkTo(lang, p.id)}>
                <b>{p.name}</b>
                <p>{p.suits}</p>
                <p><strong>{t.myanmar}</strong> {p.myanmar}</p>
                <span><PlatformCount platform={p.id} topics={topicOrder(p)} /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Budget more={<Link href={lessonPath('meta', 'bidding')}>{t.bidding}</Link>} />

      <section className="ready" aria-labelledby="ready">
        <h2 id="ready">{t.ready}</h2>
        <dl>
          {t.needs.map(([q, a], i) => (
            <div key={q}>
              <dt className="me"><Words>{q}</Words></dt>
              <dd className="you">{a}{i === 2 && <Link href={`${base(lang)}/practice`}>{t.how}</Link>}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
