import '@/lib/shan-texts';
import { shan, unmarked } from '@/lib/shan';
import { FunnelPlanner } from '@/components/FunnelPlanner';

export const metadata = {
  title: unmarked(shan('Client အတွက် Objective နဲ့ Funnel ရွေးမယ်')),
  description: unmarked(shan('Client လိုချင်တာကို ရေးထည့်ပြီး ဘယ် Objective သုံးသင့်လဲ၊ ဘာကြော်ငြာတွေ ဖန်တီးသင့်လဲ၊ ဘယ်လိုရလဒ်တွေ ကြည့်ရမလဲဆိုတာ စီစဉ်ပါ။')),
};

export default function Page() {
  return <FunnelPlanner lang="shn" />;
}
