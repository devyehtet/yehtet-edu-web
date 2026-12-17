import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead } from '@/components/PageHead';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick, unmarked } from '@/lib/shan';
import { site } from '@/lib/site';

const TEXT = {
  my: {
    name: 'လေ့ကျင့်နည်း', description: 'ကိုယ်ပိုင်ကြော်ငြာအကောင့်မှာ ငွေမသုံးဘဲ လေ့ကျင့်နည်း',
    title: 'ငွေမကုန်ဘဲ လေ့ကျင့်နည်း', intro: 'ကိုယ်ပိုင်ကြော်ငြာအကောင့်မှာ သင်ခန်းစာအတိုင်း လိုက်လုပ်ပါ။ လေ့ကျင့်ရုံဆိုရင် Publish ဒါမှမဟုတ် Pay ကို မနှိပ်ဘဲ ပြထားတဲ့နေရာမှာ ရပ်ပါ။',
    how: [
      ['၁။ အဆင့်ဆင့်ပြထားတဲ့ နမူနာကို ကြည့်ပါ', 'သင်ခန်းစာတစ်ခုကို ဖွင့်ပြီး နမူနာထဲက အဆင့် ၁၀ ဆင့်ကို အစအဆုံး ကြည့်ပါ။'],
      ['၂။ ကိုယ့်အကောင့်ထဲ ဝင်ပြီး လိုက်လုပ်ပါ', 'တဆင့် လုပ်ပြီးတိုင်း အမှန်ခြစ်ပါ။'],
      ['၃။ “ဒီအဆင့်မှာ ရပ်ပါ” ဆိုတဲ့နေရာမှာ ရပ်ပါ', "နောက်ဆက်ဖြစ်မယ့်အဆင့်တွေကိုတော့ ဖတ်ကြည့်ပြီး နားလည်ပြီဆို အမှန်ခြစ်ပါ။"],
    ],
    buttons: 'လေ့ကျင့်ချိန်မှာ မနှိပ်သင့်တဲ့ ခလုတ်များ', promote: 'TikTok Promote (ဖုန်းအက်ပ်)', dont: (b: string) => `${b} မနှိပ်ပါနဲ့`, open: (x: string) => `${x} ဖွင့်မယ်`,
    secret: 'စကားဝှက်ကို ဘယ်သူ့ကိုမှ မပေးပါနဲ့', start: 'သင်ခန်းစာကို စလေ့လာမယ်',
  },
  en: {
    name: 'How to practise', description: 'How to practise in a real ad account without spending money',
    title: 'Practise without spending money', intro: 'Follow the steps in a real account and stop before you press the last button.',
    how: [
      ['1. Watch the animation', 'Open a lesson and watch the 10 steps once.'],
      ['2. Open your account and follow along', 'Tick off each step when you have done it.'],
      ['3. Stop at “Stop here”', 'Read the remaining steps and tick them off.'],
    ],
    buttons: 'The buttons that cost money', promote: 'TikTok Promote (phone app)', dont: (b: string) => `Do not press ${b}`, open: (x: string) => `Open ${x}`,
    secret: 'Never give away your password', start: 'Start a lesson',
  },
};

export const practiceMetadata = (lang: Lang): Metadata => ({ title: unmarked(pick(TEXT, lang).name), description: unmarked(pick(TEXT, lang).description) });

export function Practice({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const { practice } = site(lang);
  /* One lesson stands for each tool: they share the same button and the same way out. */
  const tools = [
    { button: 'Publish', ...practice.meta.engagement },
    { button: 'Publish', ...practice.google.search },
    { button: 'Publish', ...practice.tiktok.reach },
    { button: 'Pay', ...practice.tiktok['promote-views'], name: t.promote },
  ].map((x) => ({ name: x.tool.name, ...x }));
  return (
    <div className="home">
      <PageHead title={t.title}>{t.intro}</PageHead>
      <ol className="how">{t.how.map(([name, text]) => <li key={name}><b>{name}</b>{text}</li>)}</ol>
      <section aria-labelledby="stops">
        <h2 id="stops">{t.buttons}</h2>
        <div className="stops">
          {tools.map(({ button, tool, stop, name }) => (
            <article key={name}>
              <h3>{name}</h3>
              <strong>{t.dont(button)}</strong>
              <p>{stop}</p>
              {tool.url && <a href={tool.url} target="_blank" rel="noreferrer">{t.open(tool.name)} ↗</a>}
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="secret" className="safe">
        <h2 id="secret">{t.secret}</h2>
        <p>{practice.meta.business.safe}</p>
      </section>
      <p className="after"><Link href={`${base(lang)}/course`}>{t.start} →</Link></p>
    </div>
  );
}
