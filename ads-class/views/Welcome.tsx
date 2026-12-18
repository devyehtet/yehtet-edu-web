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
    title: 'Digital Marketing နဲ့ Digital Advertising ကို လက်တွေ့လေ့ကျင့်ရင်း သင်ယူမယ်',
    intro: 'Meta၊ Google၊ TikTok ကြော်ငြာ ဖန်တီးပုံကို တဆင့်ချင်း ကြည့်ပြီး Funnel၊ Content၊ SEO နဲ့ Media Plan ကို ကိုယ့်လုပ်ငန်းအတွက် စီစဉ်ကြည့်နိုင်ပါတယ်။',
    register: 'စာရင်းသွင်းမယ်', login: 'Login ဝင်မယ်', have: 'အကောင့် ရှိပြီးသားလား',
    offer: '၁၄ ရက် အခမဲ့။ ပြီးရင် တစ်လ 399 THB။',
    learnTitle: 'ဘာတွေ လေ့လာနိုင်မလဲ?',
    learn: [
      ['Meta Ads', 'Campaign တစ်ခုကို အစအဆုံး တည်ဆောက်ပုံ၊ Campaign Objective နှင့် Performance Goal ရွေးချယ်ပုံ၊ Audience သတ်မှတ်ပုံအပြင် Meta Pixel နှင့် Business Manager အသုံးပြုပုံတို့ကို အဆင့်ဆင့် လေ့လာနိုင်ပါတယ်။'],
      ['Google Ads', 'Google Search၊ Display၊ YouTube နှင့် Performance Max Campaign များကို ဖန်တီးပုံနှင့် Campaign အမျိုးအစားအလိုက် လိုအပ်သော Settings များကို လက်တွေ့ လေ့လာနိုင်ပါတယ်။'],
      ['TikTok Ads', 'TikTok Promote နှင့် TikTok Ads Manager ကို Mobile နှင့် Desktop တို့မှ အသုံးပြုပုံ၊ Campaign တည်ဆောက်ပုံတို့ကို လေ့လာနိုင်ပါတယ်။'],
      ['Marketing Funnel & Content', 'Customer တွေကို ကိုယ့်လုပ်ငန်းအကြောင်း စတင်သိရှိလာစေခြင်းမှ ဝယ်ယူသူဖြစ်လာသည်အထိ Marketing Funnel အဆင့်တစ်ခုချင်းစီအတွက် သင့်တော်တဲ့ Content များကို စီစဉ်ဖန်တီးပုံ လေ့လာနိုင်ပါတယ်။'],
      ['Search Engine Optimization (SEO)', 'Google Search မှာ ကိုယ့် Website နဲ့ Content တွေကို ပိုမိုရှာဖွေတွေ့ရှိနိုင်ဖို့ လိုအပ်တဲ့ SEO နည်းလမ်းများနှင့် ပြင်ဆင်ရမယ့် အချက်တွေကို လေ့လာနိုင်ပါတယ်။'],
      ['Media Planning', 'ကြော်ငြာဘတ်ဂျက်ကို Media Channel အလိုက် ခွဲဝေသတ်မှတ်ပုံ၊ ခန့်မှန်းရလဒ်များ တွက်ချက်ပုံနှင့် Media Plan တစ်ခု ရေးဆွဲပုံတို့ကို လေ့လာနိုင်ပါတယ်။ ရေးဆွဲထားတဲ့ Media Plan ကို Chart များဖြင့် ကြည့်ရှုနိုင်သလို Excel ဖိုင်အဖြစ်လည်း Download ရယူနိုင်ပါတယ်။'],
    ],
    stepsTitle: 'ဘယ်လို စတင်လေ့လာနိုင်မလဲ?',
    steps: [
      ['စာရင်းသွင်းပါ', 'အမည်၊ Email၊ ဖုန်းနံပါတ်နှင့် Password တို့ကို ဖြည့်သွင်းပြီး Registration ပြုလုပ်ပါ။'],
      ['၁၄ ရက် အခမဲ့ လေ့လာပါ', 'စာရင်းသွင်းပြီးတာနဲ့ ချက်ချင်း Login ဝင်ပြီး Platform အတွင်းရှိ သင်ခန်းစာအားလုံးကို ၁၄ ရက် အခမဲ့ လေ့လာနိုင်ပါတယ်။'],
      ['လစဉ် 399 THB နဲ့ ဆက်လေ့လာပါ', '၁၄ ရက် ပြည့်ပြီးနောက် ဆက်လေ့လာချင်ရင် တစ်လကို 399 THB ကို PromptPay ဒါမှမဟုတ် ဘဏ်ကနေ လွှဲပြီး ဆက်လေ့လာနိုင်ပါတယ်။'],
    ],
    freeLead: 'ကြော်ငြာဘတ်ဂျက် အသုံးပြုစရာမလိုဘဲ လက်တွေ့လေ့ကျင့်နိုင်ပါတယ်။',
    free: 'Campaign တစ်ခုကို တည်ဆောက်ခြင်းမှ လိုအပ်တဲ့ Settings များ ပြင်ဆင်ခြင်းအထိ အဆင့်ဆင့် လေ့ကျင့်နိုင်ပြီး ကြော်ငြာကို အမှန်တကယ် Publish မပြုလုပ်ဘဲ လေ့လာနိုင်ပါတယ်။',
  },
  en: {
    kicker: 'Online class',
    title: 'Learn digital marketing and digital advertising through hands-on practice',
    intro: 'Follow Meta, Google and TikTok ad set-ups step by step, and plan funnels, content, SEO and a media plan for your own business.',
    register: 'Register', login: 'Log in', have: 'Already have an account?',
    offer: 'Free for 14 days, then 399 THB a month.',
    learnTitle: 'What can you learn?',
    learn: [
      ['Meta Ads', 'Build a campaign from start to finish, step by step: choose the campaign objective and performance goal, set the audience, and use the Meta Pixel and Business Manager.'],
      ['Google Ads', 'Make Google Search, Display, YouTube and Performance Max campaigns hands-on, with the settings each campaign type needs.'],
      ['TikTok Ads', 'Use TikTok Promote and TikTok Ads Manager on mobile and desktop, and build a campaign.'],
      ['Marketing Funnel & Content', 'Plan and make the right content for each stage of the marketing funnel, from customers first hearing of your business to buying from you.'],
      ['Search Engine Optimization (SEO)', 'Learn the SEO methods and fixes that help people find your website and content on Google Search.'],
      ['Media Planning', 'Split an ad budget across media channels, estimate the results and write a media plan. See your plan in charts and download it as an Excel file.'],
    ],
    stepsTitle: 'How do you start?',
    steps: [
      ['Register', 'Fill in your name, email, phone number and a password to register.'],
      ['Learn free for 14 days', 'You are logged in as soon as you register, and every lesson on the platform is free for 14 days.'],
      ['Keep learning for 399 THB a month', 'After 14 days, transfer 399 THB a month by PromptPay or bank to keep learning.'],
    ],
    freeLead: 'Practise for real without spending any ad budget.',
    free: 'Go step by step from building a campaign to setting it up, and learn without ever publishing a real ad.',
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
          <p className="w-offer">{t.offer}</p>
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
        <p className="w-note"><b>{t.freeLead}</b> {t.free}</p>
        <div className="w-actions">
          <Link className="start" href={`${b}/register/`}>{t.register}</Link>
          <span>{t.have} <Link href={`${b}/login/`}>{t.login}</Link></span>
        </div>
      </section>
    </div>
  );
}
