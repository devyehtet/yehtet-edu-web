import { toEnglish } from './english';
import { googleGuide, metaGuide, tiktokGuide } from './guides';
import type { Guide } from './guides';
import { linkTo } from './lang';
import type { Lang, Written } from './lang';
import { inShan, pick, say } from './shan';
import { practice } from './practice';

/** Change the name of the site here. */
export const SITE: Record<Written, { name: string; description: string }> = {
  my: {
    name: 'Digital Marketing သင်ခန်းစာများ',
    description: "Funnel၊ Content၊ SEO နဲ့ Meta၊ Google၊ TikTok ကြော်ငြာဖန်တီးခြင်းကို လက်တွေ့နမူနာနဲ့ လေ့လာပါ။",
  },
  en: {
    name: 'Digital Marketing Lessons',
    description: 'Practical lessons in funnels, content, SEO and Meta, Google and TikTok advertising',
  },
};

export interface Platform {
  /** Also the URL: /meta, /google, /tiktok. */
  id: string;
  name: string;
  guide: Guide;
  /** /platforms: who it suits, and what works in Myanmar. */
  suits: string;
  myanmar: string;
}

/** The six lessons for beginners on /course, in order. */
export interface CourseStep {
  platform: string;
  topic: string;
  why: string;
  /** Example to open if not the first. */
  example?: number;
}

const platforms: Record<Written, Platform[]> = {
  my: [
    {
      id: 'meta', name: 'Meta Ads', guide: metaGuide,
      suits: 'Facebook နဲ့ Instagram ကနေ ဖောက်သည်ရချင်တဲ့ လုပ်ငန်းတွေအတွက် သင့်တော်ပါတယ်။ အခုမှ စလေ့လာမယ်ဆိုရင် Meta Ads ကနေ စနိုင်ပါတယ်။',
      myanmar: "မြန်မာလို ကြော်ငြာဖန်တီးလို့ ရပါတယ်။",
    },
    {
      id: 'google', name: 'Google Ads', guide: googleGuide,
      suits: 'Google မှာ ရှာဖွေနေသူနဲ့ YouTube ကြည့်နေသူတွေဆီ ကြော်ငြာပြချင်တဲ့ လုပ်ငန်းတွေအတွက်ပါ။ ဝက်ဘ်ဆိုက်ရှိရင် ပိုသင့်တော်ပါတယ်။',
      myanmar: "Google Ads က မြန်မာစာကို မပံ့ပိုးသေးလို့ ကြော်ငြာစာသားနဲ့ ဝက်ဘ်ဆိုက်ကို အင်္ဂလိပ်လို ပြင်ထားဖို့ လိုပါတယ်။",
    },
    {
      id: 'tiktok', name: 'TikTok Ads', guide: tiktokGuide,
      suits: "ပစ္စည်းကို ဗီဒီယိုနဲ့ မိတ်ဆက်ရောင်းချချင်သူ၊ Follower တိုးချင်သူတွေအတွက်ပါ။",
      myanmar: 'TikTok အက်ပ်ထဲက Promote ကိုပဲ အသုံးပြုနိုင်ပါသေးတယ်။',
    },
  ],
  en: [
    {
      id: 'meta', name: 'Meta Ads', guide: toEnglish(metaGuide),
      suits: 'For selling on Facebook and Instagram. If you are new to ads, start here.',
      myanmar: 'You can run ads in Burmese.',
    },
    {
      id: 'google', name: 'Google Ads', guide: toEnglish(googleGuide),
      suits: 'For reaching people who search on Google or watch YouTube. Works better if you have a website.',
      myanmar: 'Burmese is not supported yet, so the ad and the website must be in English.',
    },
    {
      id: 'tiktok', name: 'TikTok Ads', guide: toEnglish(tiktokGuide),
      suits: 'For selling with video or getting more followers.',
      myanmar: 'Only Promote, inside the app, is available for now.',
    },
  ],
};

const course: (Omit<CourseStep, 'why'> & { why: Record<Written, string> })[] = [
  { platform: 'meta', topic: 'business', why: { my: "ကြော်ငြာမဖန်တီးခင် လုပ်ငန်းအကောင့်ဖွင့်ပြီး Page နဲ့ ကြော်ငြာအကောင့်တွေ ချိတ်ထားပါမယ်။", en: 'The later steps only work once your account is set up properly.' } },
  { platform: 'meta', topic: 'engagement', example: 3, why: { my: "ဝက်ဘ်ဆိုက်မရှိသေးရင်လည်း Chat မှာ စာလာမေးသူရဖို့ ဒီ Campaign နဲ့ စမ်းနိုင်ပါတယ်။", en: 'The easiest campaign. You can get messages without a website.' } },
  { platform: 'meta', topic: 'pixel', why: { my: "ဝက်ဘ်ဆိုက်မှာ ဘာကြည့်လဲ၊ ဘာဝယ်လဲ မှတ်တမ်းကြည့်လို့ရအောင် Pixel ချိတ်နည်း လေ့လာပါမယ်။", en: 'Count who does what on your website. Traffic and Sales need it.' } },
  { platform: 'meta', topic: 'traffic', why: { my: "ဝက်ဘ်ဆိုက်ကို ဝင်ကြည့်စေချင်ရင်၊ ဖုန်းဆက်မေးစေချင်ရင် ဘာတွေရွေးရမလဲ လိုက်လုပ်ကြည့်ပါမယ်။", en: 'Practise sending people to a website or a phone call.' } },
  { platform: 'meta', topic: 'sales', why: { my: "အရင်သင်ထားတာတွေကို သုံးပြီး အော်ဒါရဖို့ Sales ကြော်ငြာ ဖန်တီးကြည့်ပါမယ်။", en: 'Put the first four together in a campaign that really sells.' } },
  { platform: 'meta', topic: 'abtest', why: { my: "ကြော်ငြာနှစ်မျိုး ယှဉ်စမ်းပြီး ဘယ်တစ်ခု ပိုကောင်းလဲ ကြည့်ပါမယ်။", en: 'Test which ad is better instead of guessing.' } },
];

export const shortName = (p: Platform, topic: string) => p.guide.topics[topic].name.replace(' campaign', '');
export const topicOrder = (p: Platform) => p.guide.stages.flatMap((s) => s.ids);
/** "meta/engagement/3": how a lesson is saved, the same in both languages. Examples count from 1 and the first is left out. */
export const lessonKey = (platform: string, topic: string, example = 1) => `${platform}/${topic}${example > 1 ? `/${example}` : ''}`;

function build(lang: Lang) {
  const all = lang === 'shn' ? inShan(platforms.my) : platforms[lang];
  const steps: CourseStep[] = course.map((x) => ({ ...x, why: pick(x.why, lang) }));
  const findPlatform = (id: string) => all.find((p) => p.id === id);
  const lessonPath = (platform: string, topic: string, example?: number) => linkTo(lang, lessonKey(platform, topic, example));

  /** The lesson to do next: the beginner course while on it, else the platform's own list. */
  const nextLesson = (p: Platform, topic: string) => {
    const at = steps.findIndex((x) => x.platform === p.id && x.topic === topic);
    if (at >= 0 && at < steps.length - 1) {
      const next = steps[at + 1];
      return { href: lessonPath(next.platform, next.topic, next.example), name: shortName(findPlatform(next.platform)!, next.topic), at };
    }
    const left = topicOrder(p).filter((t) => !steps.some((x) => x.platform === p.id && x.topic === t));
    const t = left[left.indexOf(topic) + 1];
    return t ? { href: lessonPath(p.id, t), name: shortName(p, t), at } : { href: linkTo(lang, p.id), name: say(lang, 'စာရင်း ပြန်ကြည့်မယ်', 'Back to the list'), at, last: true };
  };

  /** Saved lesson to the name on the "continue" button: "Meta Engagement", but not "Google Google Ads account". */
  const lessonNames: Record<string, string> = Object.fromEntries(all.flatMap((p) => topicOrder(p).flatMap((t) => {
    const brand = p.name.replace(' Ads', '');
    const name = shortName(p, t);
    return p.guide.topics[t].scenarios.map((_, i) => [lessonKey(p.id, t, i + 1), name.startsWith(brand) ? name : `${brand} ${name}`]);
  })));

  return { lang, ...pick(SITE, lang), platforms: all, course: steps, practice: lang === 'en' ? toEnglish(practice) : lang === 'shn' ? inShan(practice) : practice, findPlatform, lessonPath, nextLesson, lessonNames };
}

const sites = { my: build('my'), en: build('en') };
let shanSite: ReturnType<typeof build> | undefined;
/** Everything the pages need in one language. */
export const site = (lang: Lang) => (lang === 'shn' ? (shanSite ??= build('shn')) : sites[lang]);
