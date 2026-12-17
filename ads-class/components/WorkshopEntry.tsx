import Link from 'next/link';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { say } from '@/lib/shan';
import './Workshop.css';

export function WorkshopEntry({ lang }: { lang: Lang }) {
  return <section className="workshop-entry">
    <h2>{say(lang, 'Client အလုပ်တစ်ခုကို အစအဆုံး လုပ်ကြည့်မယ်', 'Practise a complete client job')}</h2>
    <p>{say(lang, 'Client brief၊ Offer၊ ကြော်ငြာအကြောင်းအရာ၊ စာပြန်ပုံနဲ့ Report ရေးနည်းကို နမူနာနဲ့ လေ့ကျင့်ပါ။ အလုပ်စာရွက်နဲ့ ရလဒ်တွက်စက်လည်း ပါပါတယ်။', 'Work through the brief, offer, creative, replies and report, with a worksheet and results calculator.')}</p>
    <Link href={`${base(lang)}/workshop/`}>{say(lang, 'လက်တွေ့လေ့ကျင့်ခန်းတွေ ကြည့်မယ်', 'Open the practical workshop')} →</Link>
    <p><Link href={`${base(lang)}/marketing/`}>{say(lang, 'Funnel၊ Content နဲ့ SEO ကို ဆက်လေ့လာမယ်', 'Learn funnels, content and SEO')} →</Link></p>
  </section>;
}
