import '@/lib/shan-texts';
import { shan, unmarked } from '@/lib/shan';
import { Workshop } from '@/components/Workshop';
export const metadata = {
  title: unmarked(shan('Client အလုပ်အတွက် လက်တွေ့လေ့ကျင့်ခန်းများ')),
  description: unmarked(shan('Client brief၊ Offer၊ ကြော်ငြာဖန်တီးခြင်း၊ စာပြန်ပုံ၊ ရလဒ်တွက်နည်းနဲ့ Report ရေးနည်းကို နမူနာနဲ့ လေ့ကျင့်ပါ။')),
};
export default function Page() { return <Workshop lang="shn" />; }
