import Link from 'next/link';
import type { CSSProperties } from 'react';
import { Logo } from '@/components/covers';
import { base, digits } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick } from '@/lib/shan';
import '@/app/home.css';
import '@/app/welcome.css';

/** What a visitor sees before signing in: what the class teaches, and how to get an account. */
const TEXT = {
  my: {
    kicker: 'အွန်လိုင်း သင်တန်း',
    title: 'Digital Marketing နဲ့ ကြော်ငြာကို လက်တွေ့ လုပ်ကြည့်ပြီး သင်ယူမယ်',
    intro: 'Meta၊ Google၊ TikTok ကြော်ငြာ ဖန်တီးပုံကို တဆင့်ချင်း ကြည့်ပြီး Funnel၊ Content၊ SEO နဲ့ Media Plan ကို ကိုယ့်လုပ်ငန်းအတွက် စီစဉ်ကြည့်နိုင်ပါတယ်။',
    register: 'စာရင်းသွင်းမယ်', login: 'Login ဝင်မယ်', have: 'အကောင့် ရှိပြီးသားလား',
    learnTitle: 'ဘာတွေ သင်ရမလဲ',
    learn: [
      ['Meta Ads', 'Campaign တစ်ခု ဖန်တီးပုံကို အဆင့်တိုင်း ကြည့်မယ်။ Objective၊ Performance goal၊ Pixel နဲ့ Business Manager ပါ ပါပါတယ်။'],
      ['Google Ads', 'Search၊ Display၊ YouTube နဲ့ Performance Max Campaign တွေကို လိုက်လုပ်ကြည့်မယ်။'],
      ['TikTok Ads', 'TikTok Promote နဲ့ Ads Manager ကို ဖုန်းနဲ့ ကွန်ပျူတာနဲ့ သုံးပုံ လေ့လာမယ်။'],
      ['Funnel နဲ့ Content', 'လူသိဖို့၊ စဉ်းစားဖို့၊ ဝယ်ဖို့ အဆင့်တိုင်းအတွက် Content စီစဉ်ပုံ လေ့လာမယ်။'],
      ['SEO', 'Google မှာ ရှာတွေ့အောင် ဝက်ဘ်ဆိုက်နဲ့ စာတွေကို ပြင်ဆင်ပုံ လေ့လာမယ်။'],
      ['Media Plan', 'ဘတ်ဂျက်ကို Channel အလိုက် ခွဲပြီး Chart တွေနဲ့ ကြည့်မယ်။ Excel ဖိုင်လည်း ထုတ်ယူနိုင်ပါတယ်။'],
    ],
    stepsTitle: 'ဘယ်လို ဝင်ရမလဲ',
    steps: [
      ['စာရင်းသွင်းပါ', 'နာမည်၊ Email နဲ့ ဖုန်းနံပါတ်ကို ဖြည့်ပြီး ပို့ပါ။'],
      ['အကောင့် ရပါမယ်', 'ဆရာက စစ်ပြီး အကောင့်ဆောက်ပေးပါမယ်။ Login ဝင်ဖို့ Email နဲ့ Password ကို ပို့ပေးပါမယ်။'],
      ['Login ဝင်ပြီး လေ့လာပါ', 'ရလာတဲ့ Email နဲ့ Password နဲ့ ဝင်ပြီး သင်ခန်းစာအားလုံးကို ကြည့်နိုင်ပါပြီ။'],
    ],
    free: 'လေ့ကျင့်ဖို့ ကြော်ငြာငွေ မကုန်ပါဘူး။ Publish ဒါမှမဟုတ် Pay မနှိပ်ခင် ရပ်ထားနိုင်ပါတယ်။',
  },
  en: {
    kicker: 'Online class',
    title: 'Learn digital marketing and ads by doing them',
    intro: 'Follow Meta, Google and TikTok ad set-ups step by step, and plan funnels, content, SEO and a media plan for your own business.',
    register: 'Register', login: 'Log in', have: 'Already have an account?',
    learnTitle: 'What you will learn',
    learn: [
      ['Meta Ads', 'Every step of making a campaign, including objectives, performance goals, the Pixel and Business Manager.'],
      ['Google Ads', 'Follow Search, Display, YouTube and Performance Max campaigns.'],
      ['TikTok Ads', 'Use TikTok Promote and Ads Manager on a phone and a computer.'],
      ['Funnel and content', 'Plan content for each stage: getting known, being considered and making the sale.'],
      ['SEO', 'Get a website and its pages ready to be found on Google.'],
      ['Media plan', 'Split a budget across channels, see it in charts and download an Excel file.'],
    ],
    stepsTitle: 'How to join',
    steps: [
      ['Register', 'Send your name, email and phone number.'],
      ['Get your account', 'The teacher checks it, makes your account and sends you an email and password.'],
      ['Log in and learn', 'Log in with them and every lesson is open to you.'],
    ],
    free: 'Practising costs no ad money. You can stop before pressing Publish or Pay.',
  },
};

const logos = ['facebook', 'instagram', 'google', 'youtube', 'tiktok', 'google-ads', 'messenger'] as const;

export function Welcome({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const b = base(lang);
  return (
    <div className="home welcome">
      <section className="hero">
        <div className="hero-text">
          <p className="w-kicker">{t.kicker}</p>
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
          <div className="w-actions">
            <Link className="start" href={`${b}/register/`}>{t.register}</Link>
            <Link className="w-ghost" href={`${b}/login/`}>{t.login}</Link>
          </div>
        </div>
        <div className="w-logos" aria-hidden="true">
          {logos.map((name, i) => <span key={name} style={{ '--i': i } as CSSProperties}><Logo name={name} /></span>)}
        </div>
      </section>

      <section className="w-section" aria-labelledby="w-learn">
        <h2 id="w-learn">{t.learnTitle}</h2>
        <ul className="w-cards">{t.learn.map(([name, text]) => <li key={name}><b>{name}</b><p>{text}</p></li>)}</ul>
      </section>

      <section className="w-section" aria-labelledby="w-steps">
        <h2 id="w-steps">{t.stepsTitle}</h2>
        <ol className="w-steps">{t.steps.map(([name, text], i) => <li key={name}><span>{digits(i + 1, lang)}</span><b>{name}</b><p>{text}</p></li>)}</ol>
        <p className="w-note">{t.free}</p>
        <div className="w-actions">
          <Link className="start" href={`${b}/register/`}>{t.register}</Link>
          <span>{t.have} <Link href={`${b}/login/`}>{t.login}</Link></span>
        </div>
      </section>
    </div>
  );
}
