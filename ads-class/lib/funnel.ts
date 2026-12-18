import type { Written } from './lang';

export type LocalText = Record<Written, string>;
export const copy = (my: string, en: string): LocalText => ({ my, en });
export type GoalId = 'sales' | 'messages' | 'leads' | 'awareness' | 'traffic' | 'retarget' | 'followers' | 'calls' | 'store' | 'app';
export type AdPlatform = 'meta' | 'google' | 'tiktok';
export type Destination = 'chat' | 'website' | 'store' | 'app';
export const FIXED_DESTINATIONS: Partial<Record<GoalId, Destination>> = {
  messages: 'chat', calls: 'store', store: 'store', traffic: 'website', app: 'app',
};
export interface PlannerInput {
  brief: string;
  goal: GoalId;
  platform: AdPlatform;
  destination: Destination;
  tracking: boolean;
  warmAudience: boolean;
  focused: boolean;
  myanmar: boolean;
}
export interface Goal {
  id: GoalId;
  label: LocalText;
  example: LocalText;
  words: string[];
}

export const GOALS: Goal[] = [
  { id: 'sales', label: copy('ရောင်းအား တက်ချင်တယ်', 'More sales and orders'), example: copy('အဝတ်အထည်ရောင်းတာ အော်ဒါတွေ ပိုရချင်တယ်။', 'We want more orders for our clothing shop.'), words: ['အရောင်း', 'ရောင်းအား', 'အော်ဒါ', 'ဝယ်ယူ', 'sales', 'orders', 'purchases', 'ဢေႃႇတႃႇ', 'ၶၢႆလႆႈ'] },
  { id: 'messages', label: copy('Chat မှာ လာမေးတဲ့သူ ပိုများချင်တယ်', 'More messages'), example: copy('Page ကို စာပို့ပြီး ဈေးလာမေးတဲ့သူတွေ ပိုများချင်တယ်။', 'We want more people to message our Page.'), words: ['စာပို့', 'စာလာ', 'messenger', 'message', 'messages', 'inbox', 'dm', 'chat', 'သူင်ႇလိၵ်ႈ', 'ထၢမ်တီႈ chat'] },
  { id: 'leads', label: copy('စိတ်ဝင်စားသူတွေရဲ့ ဖုန်းနံပါတ် ရချင်တယ်', 'More leads and registrations'), example: copy('သင်တန်းအကြောင်း ပြန်ဆက်ရှင်းပြလို့ရအောင် စိတ်ဝင်စားသူတွေရဲ့ ဖုန်းနံပါတ် ရချင်တယ်။', 'We want contact details and registrations for our course.'), words: ['ဖုန်းနံပါတ်', 'စာရင်းပေး', 'ဆက်သွယ်ရန်အချက်အလက်', 'leads', 'registrations', 'signups', 'sign-ups', 'မၢႆၾူၼ်း', 'ပၼ်ၸိုဝ်ႈ'] },
  { id: 'awareness', label: copy('လုပ်ငန်းကို လူပိုသိစေချင်တယ်', 'More brand awareness'), example: copy('ဆိုင်အသစ်ဖွင့်ထားတာ အနီးအနားကလူတွေ သိစေချင်တယ်။', 'Our new shop needs to be better known nearby.'), words: ['လူသိ', 'လူပိုသိ', 'သိစေချင်', 'မှတ်မိ', 'မိတ်ဆက်', 'awareness', 'reach', 'known', 'ႁူႉၸၵ်း', 'ၵူၼ်းႁူႉ', 'ၸမ်ႁူႉ'] },
  { id: 'traffic', label: copy('ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်', 'More website visits'), example: copy('ကိုယ်ပေးတဲ့ ဝန်ဆောင်မှုတွေအကြောင်း ဝက်ဘ်ဆိုက်မှာ လူပိုဝင်ကြည့်စေချင်တယ်။', 'We want more visits to our service information page.'), words: ['ဝင်ကြည့်', 'ဝင်ဖတ်', 'traffic', 'website visits', 'visits', 'visitors', 'ၶဝ်ႈတူၺ်း', 'ၶဝ်ႈလူ'] },
  { id: 'retarget', label: copy('မေးထားပြီး မဝယ်သေးတဲ့သူတွေကို ကြော်ငြာပြန်ပြချင်တယ်', 'Bring interested people back'), example: copy('ကုန်ပစ္စည်းကြည့်ဖူးပေမဲ့ မဝယ်သေးသူတွေကို ကြော်ငြာပြန်ပြချင်တယ်။', 'We want to bring back people who viewed products but did not buy.'), words: ['မဝယ်', 'ပြန်ပြ', 'ပြန်ဝယ်', 'ပြန်ဆက်သွယ်', 'retarget', 'remarket', 'abandoned', 'cart', 'did not buy', 'bring back', 'ပႆႇသိုဝ်ႉ', 'ဢမ်ႇသိုဝ်ႉ', 'ၶၢဝ်ႇၵႃႉၶိုၼ်း'] },
  { id: 'followers', label: copy('Follower တိုးချင်တယ်', 'More followers'), example: copy('TikTok အကောင့်မှာ Follower ပိုများချင်တယ်။', 'We want more followers for our TikTok account.'), words: ['follow', 'follower', 'followers', 'ဖော်လို', 'ပရိသတ်တိုး'] },
  { id: 'calls', label: copy('ဖုန်းဆက်မေးတဲ့သူ ပိုများချင်တယ်', 'More phone enquiries'), example: copy('အဲကွန်းပြင်ဖို့ ဖုန်းဆက်မေးတဲ့သူတွေ ပိုများချင်တယ်။', 'We want more phone enquiries for aircon repairs.'), words: ['ဖုန်းဆက်', 'ဖုန်းခေါ်', 'calls', 'phone enquiries', 'phone inquiries', 'ၾူၼ်းမႃး'] },
  { id: 'store', label: copy('ဆိုင်ကို လူပိုလာစေချင်တယ်', 'More shop visits'), example: copy('စားသောက်ဆိုင်မှာ လူပိုလာစားစေချင်တယ်။', 'We want more people to visit our restaurant.'), words: ['လာစား', 'ဆိုင်ကို လူပိုလာ', 'ဆိုင်လာ', 'လာရောက်', 'ဆိုင်ကိုလာ', 'store visits', 'footfall', 'visit our', 'မႃးႁၢၼ်ႉ', 'မႃးၵိၼ်'] },
  { id: 'app', label: copy('အက်ပ်ကို လူပိုဒေါင်းလုဒ်လုပ်စေချင်တယ်', 'More app installs'), example: copy('အက်ပ်ကို ဒေါင်းလုဒ်လုပ်ပြီး သုံးတဲ့သူ ပိုများချင်တယ်။', 'We want more people to install and use our app.'), words: ['ဒေါင်းလုဒ်', 'အက်ပ်ထည့်', 'app install', 'download', 'install', 'install our app', 'လူတ်ႇဢဝ်', 'သႂ်ႇဢႅပ်ႉ'] },
];

/** Suggestions only: multiple matches need the advertiser to pick the primary result. */
export function suggestGoals(brief: string): GoalId[] {
  const text = brief.normalize('NFC').toLowerCase();
  return GOALS.filter((g) => g.words.some((word) => {
    if (/^[a-z -]+$/.test(word)) return new RegExp(`\\b${word}\\b`, 'i').test(text);
    return text.includes(word);
  })).map((g) => g.id);
}

export interface Recommendation {
  objective: string;
  settings: string;
  reason: LocalText;
  metric: LocalText;
  lesson: { platform: AdPlatform; topic: string; example?: number };
}
export interface FunnelStage {
  id: 'TOFU' | 'MOFU' | 'BOFU';
  title: LocalText;
  audience: LocalText;
  content: LocalText;
  action: LocalText;
  recommendation: Recommendation;
  primary: boolean;
  paid: boolean;
}
export interface FunnelPlan {
  blocked: boolean;
  input: PlannerInput;
  primary: Recommendation;
  stages: FunnelStage[];
  notes: LocalText[];
  preparation: LocalText[];
  questions: LocalText[];
  start: LocalText;
}

function recommendation(i: PlannerInput, goal = i.goal): Recommendation {
  const sales = goal === 'sales' || goal === 'retarget';
  const topic = (platform: AdPlatform, name: string, example = 1) => ({ platform, topic: name, example });
  if (i.platform === 'meta') {
    if (goal === 'app') return { objective: 'App promotion', settings: 'App installs (App store)', reason: copy('အက်ပ်ကို လူပိုဒေါင်းလုဒ်လုပ်စေချင်လို့ App promotion ကို ရွေးပါ။ App installs ကို ရွေးပြီး အက်ပ်ထည့်သွင်းမယ့်သူတွေကို ရှာနိုင်ပါတယ်။', 'Optimize for installing the app rather than website clicks.'), metric: copy('အက်ပ်ထည့်သွင်းသူတစ်ယောက်ရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ ထည့်ပြီး ဆက်သုံးတဲ့သူ ဘယ်လောက်ရှိလဲ', 'Cost per install and retained users'), lesson: topic('meta', 'app') };
    if (goal === 'awareness' || goal === 'store') return { objective: 'Awareness', settings: 'Reach · Location', reason: copy(goal === 'store' ? 'ဆိုင်အနီးအနားကလူတွေ သိလာဖို့ Awareness ကို သုံးနိုင်ပါတယ်။ ကြော်ငြာမြင်ပြီး ဆိုင်ကို တကယ်လာတဲ့သူ ဘယ်လောက်ရှိလဲဆိုတာတော့ သီးခြားစာရင်းမှတ်ပါ။' : 'ကိုယ့်လုပ်ငန်းကို မသိသေးတဲ့သူတွေ မြင်လာဖို့နဲ့ မှတ်မိလာဖို့ Awareness ကို သုံးပါ။', goal === 'store' ? 'Reach people near the shop; record actual visits separately.' : 'Reach new people who can become aware of the business.'), metric: copy('Reach၊ Frequency နဲ့ ' + (goal === 'store' ? 'ဆိုင်ကို တကယ်လာတဲ့လူအရေအတွက်' : 'လုပ်ငန်းကို လူဘယ်လောက် သိလာလဲ'), 'Reach, frequency' + (goal === 'store' ? ' and recorded shop visits' : ' and awareness')), lesson: topic('meta', 'awareness') };
    if (goal === 'leads' || goal === 'calls') return { objective: 'Leads', settings: goal === 'calls' ? 'Calls · Available call options' : 'Instant forms · Lead submission', reason: copy('ဖုန်းနံပါတ်ချန်ခဲ့မယ့်သူ ဒါမှမဟုတ် ဖုန်းဆက်မေးမယ့်သူတွေ လိုချင်လို့ Leads ကို ရွေးပါ။ ရလာတဲ့အချက်အလက်တွေကို ပြန်ဆက်ပြီး အရောင်းဖြစ်အောင် လုပ်ပေးဖို့လည်း လိုပါတယ်။', 'Prioritize enquiries and submitted contact details over clicks.'), metric: copy('တကယ်စိတ်ဝင်စားပြီး ပြန်ဆက်သွယ်လို့ရသူ တစ်ယောက်ရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ အဲဒီလူတွေထဲက ဘယ်နှယောက် ဝယ်ဖြစ်လဲ', 'Cost per qualified lead and lead-to-sale rate'), lesson: topic('meta', 'leads') };
    if (goal === 'traffic') return { objective: 'Traffic', settings: 'Website (Landing page views, if available)', reason: copy('ဝက်ဘ်ဆိုက်ထဲ လူဝင်ကြည့်ဖို့က အဓိကဆိုရင် Traffic ကို သုံးပါ။ အော်ဒါရဖို့က အဓိကဆိုရင်တော့ ရည်ရွယ်ချက်ကို ရောင်းအားတက်ချင်တယ်လို့ ပြန်ရွေးပါ။', 'Optimize for visits. If the main goal is purchases, choose sales as the business result.'), metric: copy('စာမျက်နှာကို တကယ်ဖွင့်ကြည့်တဲ့အကြိမ်ရေ၊ တစ်ကြိမ်အတွက် ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ ဝင်ကြည့်ပြီး ဘာဆက်လုပ်ကြလဲ', 'Landing page views, cost per visit and useful on-site actions'), lesson: topic('meta', 'traffic') };
    if (sales && i.destination === 'website') return { objective: 'Sales', settings: 'Website (Purchase)', reason: copy('ဝက်ဘ်ဆိုက်ကနေ အော်ဒါရချင်လို့ Sales ကို ရွေးပါ။ Purchase event မှန်မှန်ကန်ကန် မှတ်တမ်းဝင်နေမှ ဝယ်ဖြစ်နိုင်တဲ့သူတွေကို ရှာဖို့ အထောက်အကူဖြစ်ပါတယ်။', 'Website purchases are the business result, so measure and optimize for purchases.'), metric: copy('အော်ဒါဘယ်လောက်ရလဲ၊ အော်ဒါတစ်ခုရဖို့ ကြော်ငြာဖိုးဘယ်လောက်ကုန်လဲ၊ ကုန်ကျစရိတ်အားလုံး နုတ်ပြီး အမြတ်ကျန်လား', 'Purchases, cost per order and profit after costs'), lesson: topic('meta', 'sales') };
    if (sales && i.destination === 'app') return { objective: 'App promotion', settings: 'App events (Purchase)', reason: copy('အက်ပ်ထဲကနေ ဝယ်စေချင်တာဆိုတော့ App promotion မှာ Purchase event ကို ရွေးပါ။ အက်ပ်ထည့်သွင်းသူများတာထက် တကယ်ဝယ်ဖြစ်တဲ့ အော်ဒါတွေကို ကြည့်ရပါမယ်။', 'Optimize for purchases inside the app rather than installs alone.'), metric: copy('အက်ပ်ထဲမှာ ရတဲ့အော်ဒါ၊ အော်ဒါတစ်ခုရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ ရောင်းရငွေ', 'In-app purchases, cost per order and revenue'), lesson: topic('meta', 'app', 2) };
    return { objective: 'Engagement', settings: goal === 'followers' ? 'Available Page / profile engagement options' : 'Messaging apps (Conversations)', reason: copy(goal === 'followers' ? 'Follower တိုးချင်ရင် Engagement အောက်က Page / profile ဆိုင်ရာ ရွေးစရာတွေကို စစ်ပါ။ Facebook Page နဲ့ Instagram အတွက် ရနိုင်တဲ့ရွေးစရာတွေ မတူနိုင်ပါဘူး။' : 'Chat မှာ ဈေးမေးပြီး အော်ဒါမှာတဲ့လုပ်ငန်းဆိုရင် Engagement ကို ရွေးပါ။ Conversion location မှာ Messaging apps၊ Performance goal မှာ Conversations ကို ရွေးပြီး စနိုင်ပါတယ်။ စာလာမေးသူ ဘယ်လောက်ရှိလဲ၊ အဲဒီထဲက ဘယ်နှယောက် ဝယ်ဖြစ်လဲဆိုတာ ခွဲပြီး စာရင်းမှတ်ပါ။', goal === 'followers' ? 'Use available Page/profile engagement options; availability differs by account and destination.' : 'Start conversations for a business that closes sales in chat. Track conversations and actual sales separately.'), metric: copy(goal === 'followers' ? 'Follower ဘယ်လောက်တိုးလဲ၊ တိုးလာတဲ့သူတွေက နောက်တင်တဲ့ပို့စ်တွေမှာ တုံ့ပြန်ကြလား' : 'တကယ်ဝယ်ဖို့ စာလာမေးသူတစ်ယောက်ရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ စာလာမေးသူတွေထဲက ဘယ်နှယောက် ဝယ်ဖြစ်လဲ', goal === 'followers' ? 'New followers and subsequent engagement' : 'Cost per qualified conversation and conversation-to-sale rate'), lesson: topic('meta', 'engagement', goal === 'followers' ? 1 : 3) };
  }
  if (i.platform === 'google') {
    if (goal === 'app' || (sales && i.destination === 'app')) return { objective: 'App promotion', settings: goal === 'app' ? 'App campaign (Installs)' : 'App campaign (In-app actions)', reason: copy('App promotion ကို ရွေးပြီး အက်ပ်ထည့်သွင်းစေချင်တာလား၊ အက်ပ်ထဲမှာ ဝယ်ယူစေချင်တာလားဆိုတာအလိုက် ဆက်သတ်မှတ်ပါ။', 'Choose the app campaign focus that matches installs or in-app actions.'), metric: copy('အက်ပ်ထည့်သွင်းသူ ဒါမှမဟုတ် အက်ပ်ထဲမှာ ဝယ်သူတစ်ယောက်ရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ ဆက်သုံးသူ ဘယ်လောက်ရှိလဲ', 'Cost per install/in-app action and retention'), lesson: topic('google', 'app', goal === 'app' ? 1 : 2) };
    if (goal === 'awareness' || goal === 'followers') return { objective: 'Brand awareness', settings: 'Video campaign · Available reach / view options', reason: copy('လုပ်ငန်းအကြောင်း လူပိုသိလာဖို့ ဗီဒီယိုကြော်ငြာနဲ့ မိတ်ဆက်နိုင်ပါတယ်။ Subscriber တိုးဖို့က အဓိကဆိုရင် အကောင့်ထဲမှာ သက်ဆိုင်တဲ့ရွေးစရာ ရှိမရှိ အရင်စစ်ပါ။', 'Use video for discovery. Check available account-specific options if subscriptions/followers are the real goal.'), metric: copy('လူဘယ်လောက်ဆီ ရောက်လဲ၊ ဗီဒီယိုကို ဘယ်လောက်ကြာကြာ ကြည့်လဲ၊ Follower / Subscriber ဘယ်လောက်တိုးလဲ', 'Reach, meaningful views and actual new followers/subscriptions'), lesson: topic('google', 'video') };
    const leads = ['leads', 'messages', 'calls', 'store'].includes(goal);
    return { objective: leads ? 'Leads' : goal === 'traffic' ? 'Website traffic' : 'Sales', settings: `Search campaign (${leads ? 'Qualified enquiry / call conversion' : goal === 'traffic' ? 'Visits' : 'Purchase conversion'})`, reason: copy(leads ? 'ကိုယ့်ဝန်ဆောင်မှုကို Google မှာ ရှာနေတဲ့သူတွေ တွေ့အောင် Search ကြော်ငြာ ဖန်တီးပါ။ ကြော်ငြာကနေ ဖုန်းဆက်လာသူနဲ့ ဖောင်ဖြည့်ထားသူ ဘယ်လောက်ရလဲဆိုတာ စာရင်းမှတ်ပါ။' : goal === 'traffic' ? 'ကိုယ့်ဝန်ဆောင်မှုအကြောင်း Google မှာ ရှာတဲ့သူတွေကို သက်ဆိုင်ရာဝက်ဘ်စာမျက်နှာဆီ ရောက်အောင် ကြော်ငြာဖန်တီးပါ။' : 'ဝယ်ဖို့ Google မှာ ရှာနေတဲ့သူတွေကို Search ကြော်ငြာပြပါ။ အော်ဒါတက်လာတိုင်း Purchase conversion မှတ်တမ်းဝင်အောင် ချိတ်ဆက်ထားပါ။', leads ? 'Reach relevant searches and measure qualified calls or enquiries.' : goal === 'traffic' ? 'Bring relevant searches to the matching website page.' : 'Reach purchase-intent searches and measure actual orders.'), metric: copy(leads ? 'တကယ်စိတ်ဝင်စားလို့ ဆက်သွယ်လာသူ ဘယ်လောက်ရလဲ၊ အဲဒီထဲက ဘယ်နှယောက် ဝယ်ဖြစ်လဲ' : goal === 'traffic' ? 'ဝက်ဘ်ဆိုက်ကို ဝင်ကြည့်သူတွေ ဘာဆက်လုပ်လဲ၊ ဝင်ကြည့်သူတစ်ယောက်ရဖို့ ကြော်ငြာဖိုးဘယ်လောက်ကုန်လဲ' : 'အော်ဒါအရေအတွက်၊ အော်ဒါတစ်ခုရဖို့ ကုန်ကျတဲ့ကြော်ငြာဖိုးနဲ့ အမြတ်', leads ? 'Qualified enquiries and enquiry-to-sale rate' : goal === 'traffic' ? 'Useful visits and cost per visit' : 'Purchases, CPA and profit'), lesson: topic('google', 'search', leads ? 1 : goal === 'traffic' ? 3 : 2) };
  }
  if (i.myanmar) {
    const enquiry = ['messages', 'leads', 'calls', 'store'].includes(goal) || (sales && i.destination !== 'website');
    return { objective: enquiry ? 'Promote · Get leads' : sales || goal === 'traffic' ? 'Promote · Get sales' : 'Promote · Boost account', settings: enquiry ? (goal === 'calls' ? 'More phone calls, if available' : 'More TikTok messages, if available') : sales || goal === 'traffic' ? 'More website visits' : goal === 'followers' ? 'More followers' : 'More video views', reason: copy(enquiry ? 'TikTok အက်ပ်ထဲက Promote နဲ့ စာပို့မေးတဲ့သူ ဒါမှမဟုတ် ဖုန်းဆက်မေးတဲ့သူ ပိုများအောင် လုပ်နိုင်ပါတယ်။ ကိုယ့်အကောင့်မှာ ဘယ်ရွေးစရာတွေ ပေါ်လဲဆိုတာ အရင်စစ်ပါ။' : sales ? 'ဒီ Promote ရွေးစရာက ဝက်ဘ်ဆိုက်ကို လူဝင်ကြည့်ဖို့ပဲ ဖြစ်ပါတယ်။ ဝယ်ဖြစ်မယ့်သူကို ရှာပေးတဲ့ Purchase optimization မဟုတ်တဲ့အတွက် တကယ်ရတဲ့အော်ဒါကို သီးခြားစာရင်းမှတ်ပါ။' : 'TikTok အက်ပ်ထဲက Promote မှာ ဗီဒီယိုကြည့်သူ၊ Follower ဒါမှမဟုတ် ဝက်ဘ်ဆိုက်ဝင်ကြည့်သူ ပိုလိုချင်တာလားဆိုတာအလိုက် ရွေးပါ။', enquiry ? 'Use in-app Promote to receive enquiries; check account availability.' : sales ? 'This plan buys website visits, not purchase optimization. Measure purchases separately.' : 'Use the corresponding goal in the TikTok app’s Promote tool.'), metric: copy(enquiry ? 'တကယ်စိတ်ဝင်စားလို့ ဆက်သွယ်လာသူ ဘယ်လောက်ရှိလဲ၊ အဲဒီထဲက ဘယ်နှယောက် ဝယ်ဖြစ်လဲ' : goal === 'followers' ? 'Follower ဘယ်လောက်တိုးလဲ၊ တစ်ယောက်တိုးဖို့ ကြော်ငြာဖိုးဘယ်လောက်ကုန်လဲ' : sales ? 'ဝက်ဘ်ဆိုက်ကို လူဘယ်လောက် ဝင်ကြည့်လဲ၊ တကယ်ရတဲ့အော်ဒါ ဘယ်လောက်ရှိလဲ' : 'ဗီဒီယိုကြည့်သူ ဒါမှမဟုတ် ဝက်ဘ်ဆိုက်ဝင်ကြည့်သူ ဘယ်လောက်ရလဲ၊ ကြည့်ပြီး ဘာဆက်လုပ်ကြလဲ', enquiry ? 'Actual enquiries and enquiry-to-sale rate' : goal === 'followers' ? 'New followers and cost per follower' : sales ? 'Website visits and separately recorded purchases' : 'Views/visits and their quality'), lesson: topic('tiktok', enquiry ? 'promote-leads' : sales || goal === 'traffic' ? 'promote-sales' : 'promote-views', goal === 'calls' || goal === 'followers' ? 2 : 1) };
  }
  const objective = goal === 'app' || (sales && i.destination === 'app') ? 'App promotion' : goal === 'awareness' || goal === 'store' ? 'Reach' : goal === 'followers' ? 'Community interaction' : ['leads', 'messages', 'calls'].includes(goal) || (sales && i.destination !== 'website') ? 'Lead generation' : goal === 'traffic' ? 'Traffic' : 'Sales';
  const topicId = { 'App promotion': 'app', Reach: 'reach', 'Community interaction': 'community', 'Lead generation': 'leads', Traffic: 'traffic', Sales: 'sales' }[objective];
  return { objective, settings: objective === 'Sales' ? 'Website (Purchase event)' : objective === 'Lead generation' ? 'Instant Form / supported messaging options' : objective === 'App promotion' ? (goal === 'app' ? 'Installs' : 'In-app event (Purchase)') : objective === 'Community interaction' ? 'Followers · Spark Ads' : objective === 'Traffic' ? 'Website (Landing page view, if available)' : 'Reach · Location', reason: copy('Ads Manager သုံးလို့ရတဲ့ နိုင်ငံနဲ့ အကောင့်ရှိရင် Client လိုချင်တာနဲ့ ကိုက်တဲ့ Objective ကို ရွေးပါ။', 'In an eligible market and account, match the objective to the action you need.'), metric: copy('ရည်ရွယ်ထားတဲ့အတိုင်း အော်ဒါ၊ စာလာမေးသူ ဒါမှမဟုတ် Follower ဘယ်လောက်ရလဲ၊ တစ်ခုရဖို့ ဘယ်လောက်ကုန်လဲ၊ လုပ်ငန်းအတွက် တကယ်အသုံးဝင်လား', 'Actual target actions, cost per result and quality'), lesson: topic('tiktok', topicId) };
}

export function createFunnelPlan(input: PlannerInput): FunnelPlan {
  const i = { ...input, brief: input.brief.trim(), destination: FIXED_DESTINATIONS[input.goal] ?? input.destination };
  const blocked = i.platform === 'tiktok' && i.myanmar && (i.goal === 'app' || i.goal === 'retarget' || (['sales'].includes(i.goal) && i.destination === 'app'));
  const primary: Recommendation = blocked ? {
    objective: 'Change platform / check eligibility', settings: 'No matching Promote objective for this plan',
    reason: copy('အခုရွေးထားတဲ့ရည်ရွယ်ချက်အတွက် TikTok Promote မှာ ကိုက်ညီတဲ့ရွေးစရာ မရှိပါဘူး။ Meta ဒါမှမဟုတ် Google မှာ လုပ်လို့ရမရ ပြန်စစ်ပြီး Platform ပြောင်းရွေးပါ။', 'There is no matching Promote objective for this setup. Choose another eligible platform.'),
    metric: copy('အရင်ဆုံး သုံးလို့ရတဲ့ Platform ကို ရွေးပြီး ရလဒ်တွေကို ဘယ်လိုစာရင်းမှတ်မလဲ ပြင်ဆင်ပါ', 'Choose a supported platform and measurement first'),
    lesson: { platform: i.goal === 'retarget' ? 'meta' : 'google', topic: i.goal === 'retarget' ? 'retargeting' : 'app' },
  } : recommendation(i);
  const primaryIndex = i.goal === 'awareness' ? 0 : ['followers', 'traffic'].includes(i.goal) ? 1 : 2;
  const stages: FunnelStage[] = [
    { id: 'TOFU', title: copy('ကိုယ့်လုပ်ငန်းကို လူသိလာအောင် မိတ်ဆက်မယ်', 'Introduce the business'), audience: copy('ကိုယ့်ပစ္စည်းကို လိုအပ်နိုင်ပေမဲ့ ဆိုင်အကြောင်း မသိသေးတဲ့သူတွေကို ပြပါ။ ဆိုင်မှာပဲ ရောင်းတာဆိုရင် လာနိုင်တဲ့အကွာအဝေးအတွင်းက လူတွေကို ရွေးပါ။', 'Relevant people who do not know the business; local businesses should focus on serviceable areas.'), content: copy('ပစ္စည်းက ဘာအတွက်အသုံးဝင်လဲ၊ ဘယ်လိုသုံးရလဲဆိုတာ ပြတဲ့ ဗီဒီယိုတို ဖန်တီးပါ။ ဆိုင်ဆိုရင် ဘာတွေရောင်းလဲ၊ ဘယ်နေရာမှာရှိလဲဆိုတာ မိတ်ဆက်ပေးပါ။', 'A short problem/solution video, product demonstration or shop introduction.'), action: copy('ဗီဒီယိုကို ဆက်ကြည့်စေချင်တာလား၊ Page ထဲ ဝင်ကြည့်စေချင်တာလား တစ်ခုကို ရွေးပြီး ပြောပေးပါ။ ဥပမာ — ပစ္စည်းတွေ ထပ်ကြည့်ဖို့ Page ထဲ ဝင်ကြည့်ပါ။', 'Invite people to learn more after seeing the introduction.'), recommendation: recommendation(i, 'awareness'), primary: primaryIndex === 0, paid: !i.focused || primaryIndex === 0 },
    { id: 'MOFU', title: copy('စိတ်ဝင်စားနေတဲ့သူတွေ ယုံကြည်လာအောင် ပြမယ်', 'Help interested people evaluate'), audience: copy('ပို့စ်မှာ Like / Comment လုပ်ဖူးသူ၊ ဗီဒီယိုကြည့်ဖူးသူနဲ့ ဝက်ဘ်ဆိုက်ဝင်ဖူးသူတွေကို ပြပါ။ အဲဒီလူတွေကို ပြန်ပြလို့ရမယ့် Audience ရှိလား၊ ကြော်ငြာပြဖို့ လူအရေအတွက် လုံလောက်လား အရင်စစ်ပါ။', 'People who engaged, watched or visited. Check permission and audience eligibility before paid retargeting.'), content: copy('ဝယ်ဖူးသူတွေရဲ့ Review၊ ပစ္စည်းသုံးပြထားတဲ့ ဗီဒီယိုနဲ့ ဈေးနှုန်း၊ ပို့ခတွေကို ပြပါ။ ဝယ်မယ့်သူတွေ မကြာခဏမေးတဲ့အချက်တွေကို ပို့စ် ဒါမှမဟုတ် ဗီဒီယိုနဲ့ ဖြေပေးပါ။', 'Customer proof, demonstrations, pricing, delivery costs and answers to common questions.'), action: copy('အသေးစိတ်ဝင်ဖတ်ဖို့လား၊ Chat မှာ လာမေးဖို့လား၊ Follow လုပ်ဖို့လား တစ်ခုကိုပဲ ရှင်းရှင်းပြောပါ။ ဥပမာ — ကိုယ်နဲ့ကိုက်တဲ့ပစ္စည်း ရွေးပေးဖို့ Chat မှာ လာမေးပါ။', 'Give one clear next step: read details, ask a question or follow.'), recommendation: recommendation(i, i.goal === 'followers' ? 'followers' : i.destination === 'website' ? 'traffic' : 'messages'), primary: primaryIndex === 1, paid: !i.focused || primaryIndex === 1 },
    { id: 'BOFU', title: copy('ဝယ်ဖို့ စဉ်းစားနေသူတွေ အော်ဒါမှာလာအောင် လုပ်မယ်', 'Help people take the final action'), audience: copy('ပစ္စည်းကို Cart ထဲထည့်ပြီး မဝယ်ရသေးသူ၊ Chat မှာ မေးထားသူနဲ့ ဝယ်ဖို့ ရှာနေသူတွေကို ပြပါ။ ပစ္စည်းတူကို ဝယ်ပြီးသူတွေဆီ ထပ်မပြချင်ရင် အဲဒီလူတွေကို Audience ကနေ ဖယ်ထားပါ။', 'Unfinished orders, active enquiries or high-intent searches. Exclude existing buyers when appropriate.'), content: copy('ဘာရမလဲ၊ ဘယ်လောက်ကျမလဲ၊ ဘယ်နေ့ရောက်မလဲ၊ လဲလို့ရလားဆိုတာ ရှင်းရှင်းရေးပါ။ လျှော့ဈေး ဒါမှမဟုတ် ပို့ခအခမဲ့ ပေးထားရင်လည်း ထည့်ပြောပါ။ မှာယူရမယ့်နည်းလမ်းကို တန်းမြင်အောင် ထည့်ပေးပါ။', 'A clear offer, price, delivery time, returns information and an easy ordering path.'), action: copy('အော်ဒါမှာဖို့၊ ဖောင်ဖြည့်ဖို့ ဒါမှမဟုတ် ဖုန်းဆက်ဖို့ တိုက်ရိုက်ဖိတ်ခေါ်ပါ။ ရလာတဲ့အော်ဒါနဲ့ စုံစမ်းသူတွေကို စာရင်းမှတ်ပြီး မေးထားသူတွေကို အချိန်မီ စာပြန်ပေးပါ။', 'Record purchases, sign-ups or calls and follow up on enquiries.'), recommendation: primaryIndex === 2 ? primary : recommendation(i, 'sales'), primary: primaryIndex === 2, paid: !i.focused || primaryIndex === 2 },
  ];
  stages[primaryIndex].recommendation = primary;
  if (blocked) for (const stage of stages) stage.paid = false;
  if (i.goal === 'retarget' && !i.warmAudience) stages[2].paid = false;
  if (!i.warmAudience) {
    stages[1].audience = copy('ကြော်ငြာပြန်ပြဖို့ Audience မရှိသေးလို့ စိတ်ဝင်စားလာသူတွေ ဝင်ကြည့်နိုင်အောင် Page၊ ပို့စ်နဲ့ ဝက်ဘ်ဆိုက်မှာ အသေးစိတ်အချက်အလက်တွေ ဖြည့်ထားပါ။ ကြော်ငြာနဲ့ ပြချင်ရင် ကိုယ့်ပစ္စည်းကို လိုအပ်နိုင်တဲ့ လူအသစ်တွေကို ရွေးပါ။', 'Without a warm audience, prepare organic posts, profile and detail pages. Any paid test should target relevant new audiences.');
    stages[2].audience = i.goal === 'retarget'
      ? copy('ဝက်ဘ်ဆိုက်ဝင်ဖူးသူ၊ ပို့စ်မှာ တုံ့ပြန်ဖူးသူ စတဲ့ Audience ကို အရင်တည်ဆောက်ပါ။ သုံးခွင့်ရှိပြီး ကြော်ငြာပြနိုင်တဲ့ လူအရေအတွက် ပြည့်မှ ပြန်ပြပါ။', 'Build a permitted, eligible retargeting audience before launching this stage.')
      : copy('ကိုယ့်ပစ္စည်းကို လိုအပ်နိုင်တဲ့ လူအသစ်တွေ ဒါမှမဟုတ် ကိုယ့်ဝန်ဆောင်မှုကို ရှာနေတဲ့သူတွေကို ပြပါ။ ကြော်ငြာပြန်ပြဖို့ Audience မရှိသေးလို့ ဒီအဆင့်မှာ လူအသစ်တွေကိုပဲ စပြရပါမယ်။', 'High-intent people or relevant searches. Use relevant new audiences rather than retargeting when no eligible list exists.');
  }
  const notes: LocalText[] = [copy('Funnel က လူတစ်ယောက် ကိုယ့်လုပ်ငန်းကို စသိလာတာကနေ ယုံကြည်ပြီး ဝယ်ဖြစ်လာတဲ့အထိ ဘာတွေပြပေးမလဲဆိုတာ စီစဉ်တာပါ။ Objective ကတော့ Campaign တစ်ခုမှာ ဘာရလဒ်လိုချင်လဲဆိုတာ ရွေးတာပါ။', 'A funnel describes the customer’s journey from discovery to a decision. It is not an ad objective.'), copy('ဒီအကြံပြုချက်ကို Client နဲ့ ဆွေးနွေးတဲ့အခါ သုံးပါ။ ရောင်းတဲ့ပစ္စည်း၊ ဝယ်သူတွေ စဉ်းစားချိန် ဘယ်လောက်ယူလဲ၊ စမ်းကြည့်ပြီး ဘာရလဲဆိုတာအလိုက် ပြန်ညှိရပါမယ်။', 'Use this as a discussion draft; adapt it to the offer, buying cycle and actual results.')];
  const preparation = [copy('ပစ္စည်းတစ်ခုရောင်းရင် အမြတ်ဘယ်လောက်ကျန်လဲ၊ ဘာပရိုမိုးရှင်းပေးနိုင်လဲ၊ အော်ဒါ ဒါမှမဟုတ် စုံစမ်းသူ ဘယ်လောက်လိုချင်လဲဆိုတာ Client နဲ့ အရင်ညှိပါ။', 'Confirm unit profit, the offer and what the client will count as success.')];
  if (i.focused) notes.push(copy('ဘတ်ဂျက်နည်းရင် အဆင့်တိုင်းမှာ Campaign တစ်ခုစီ ခွဲလုပ်ဖို့ မလိုပါဘူး။ အဓိကလိုချင်တဲ့ရလဒ်အတွက် Campaign တစ်ခုပဲ စပါ။ ကျန်အဆင့်တွေကို Page မှာ ပို့စ်တင်တာ၊ မေးထားသူတွေကို စာပြန်တာတွေနဲ့ ပံ့ပိုးပေးနိုင်ပါတယ်။', 'With a small budget, start with one paid campaign for the main result. Support other stages with organic content and follow-up.'));
  if (!i.warmAudience) preparation.push(copy('ကြော်ငြာပြန်ပြဖို့ Audience မရှိသေးပါဘူး။ လောလောဆယ် ကိုယ့်ပစ္စည်းကို လိုအပ်နိုင်တဲ့ လူအသစ်တွေကို စပြပါ။ နောက်ပိုင်း ပြန်ပြနိုင်ဖို့ ဝက်ဘ်ဆိုက်ဝင်ဖူးသူ၊ ဗီဒီယိုကြည့်ဖူးသူ စတဲ့ Audience တွေကို သက်ဆိုင်ရာခွင့်ပြုချက်တွေနဲ့အညီ စုထားပါ။', 'Without an eligible warm audience, do not launch MOFU/BOFU as retargeting yet. Start with relevant new audiences and prepare permitted audience collection.'));
  if (i.goal === 'retarget' && !i.warmAudience) notes.push(copy('မဝယ်သေးတဲ့သူတွေကို ကြော်ငြာပြန်ပြချင်ပေမဲ့ Audience အဆင်သင့်မရှိသေးပါဘူး။ BOFU အတွက် ပို့စ်နဲ့ ဗီဒီယိုတွေကို ကြိုပြင်ထားနိုင်ပါတယ်။ ကြော်ငြာပြန်ပြတာကိုတော့ Audience ရမှ စပါ။', 'The client wants retargeting, but no eligible audience exists yet. Prepare BOFU and build the audience before launching it.'));
  if (i.destination === 'website' && !i.tracking) preparation.push(copy('ဝက်ဘ်ဆိုက်က အော်ဒါနဲ့ ဖောင်ဖြည့်ထားသူတွေ မှတ်တမ်းဝင်လား မစမ်းရသေးပါဘူး။ Pixel / Google tag ချိတ်ပြီး Purchase / Lead event မှန်မှန်ဝင်လား အရင်စမ်းပါ။ အော်ဒါလိုချင်တာဆိုရင် Tracking မရသေးလို့ဆိုပြီး Traffic ကို ပြောင်းသုံးတာထက် Tracking ကို အရင်ပြင်ပါ။', 'Test the pixel/tag and the relevant purchase or lead event before optimizing for website outcomes. Traffic is not a replacement for sales.'));
  if (i.goal === 'app' || i.destination === 'app') preparation.push(copy('အက်ပ်ကို App Store / Google Play မှာ ဒေါင်းလုဒ်လုပ်လို့ရအောင် တင်ထားပါ။ ဘယ်နှယောက် ထည့်သွင်းလဲ၊ အက်ပ်ထဲမှာ ဘာလုပ်လဲဆိုတာ မှတ်တမ်းဝင်အောင် ချိတ်ဆက်ပြီး စမ်းထားပါ။', 'Publish the app in the app store and connect install/in-app event measurement.'));
  if (i.platform === 'meta' && i.destination === 'chat' && ['sales', 'retarget'].includes(i.goal)) notes.push(copy('Chat ကနေ ရောင်းတာဆိုရင် စာလာမေးသူနဲ့ တကယ်ဝယ်သူကို ခွဲပြီး စာရင်းမှတ်ပါ။ ဝယ်ယူမှုမှတ်တမ်းတွေကို Meta ဆီ ပြန်ပို့နိုင်ပြီး ကိုယ့်အကောင့်မှာ ရွေးလို့ရတဲ့အခါ Sales ထဲက Purchases through messaging ကို စမ်းနိုင်ပါတယ်။', 'For chat sales, count actual orders separately from conversations. Consider Purchases through messaging under Sales only when purchase feedback and account eligibility are ready.'));
  if (i.platform === 'google') {
    notes.push(copy('Google Ads သုံးမယ်ဆိုရင် ကြော်ငြာပြမယ့်နိုင်ငံနဲ့ ဘာသာစကားအတွက် စည်းကမ်းတွေကို အရင်စစ်ပါ။ မြန်မာစာကို မပံ့ပိုးသေးလို့ ကြော်ငြာကနေ ဝင်ကြည့်မယ့်စာမျက်နှာကို လိုအပ်သလို အင်္ဂလိပ်လို ပြင်ဆင်ထားပါ။', 'Check Google Ads language and target-market requirements; prepare an English landing page where needed because Burmese is not supported.'));
    if (i.destination === 'chat') notes.push(copy('Google Search ကြော်ငြာကနေ ဝင်လာတဲ့သူတွေ ဖတ်ဖို့ ဝက်ဘ်စာမျက်နှာနဲ့ ဆက်သွယ်ဖို့ ဖုန်းနံပါတ် ဒါမှမဟုတ် ဖောင်ကို ပြင်ထားပါ။ Messenger မှာ စာလာမေးစေချင်တာက အဓိကဆိုရင် Meta ကို သုံးဖို့လည်း စဉ်းစားပါ။', 'Google Search is not a dedicated Messenger campaign. Prepare a landing page, calls or a form; compare Meta if Messenger is essential.'));
  }
  if (i.platform === 'tiktok' && i.myanmar) {
    notes.push(copy('မြန်မာနိုင်ငံအတွက် ဒီအစီအစဉ်ကို TikTok အက်ပ်ထဲက Promote နဲ့ လုပ်လို့ရတာတွေအပေါ် အခြေခံထားပါတယ်။ Ads Manager နဲ့ ဝက်ဘ်ဆိုက်မှာ ဝယ်ဖြစ်မယ့်သူရှာပေးတဲ့ ရွေးစရာတွေ သုံးလို့ရမရကိုတော့ သီးခြားစစ်ဖို့ လိုပါတယ်။', 'For Myanmar this plan uses in-app Promote; do not assume Ads Manager or website purchase optimization is available.'));
    if (i.goal === 'retarget') preparation.push(copy('Promote ထဲမှာ ကိုယ်စုထားတဲ့ Audience ကို ရွေးပြီး ကြော်ငြာပြန်ပြလို့ရမရ အရင်စစ်ပါ။ အဲဒီရွေးစရာ မရှိရင် Audience ရွေးလို့ရတဲ့ အခြား Platform ကို ပြောင်းသုံးဖို့ လိုပါတယ်။', 'Do not assume Promote supports Ads Manager-style custom-audience retargeting. Check the account and use another platform if unavailable.'));
    if (i.goal === 'app') preparation.push(copy('အက်ပ်ဒေါင်းလုဒ်လုပ်သူ လိုချင်တာဆိုရင် App install campaign လုပ်လို့ရတဲ့ Meta ဒါမှမဟုတ် Google ကို ပြန်ရွေးပါ။ ကိုယ့်အကောင့်မှာ သုံးလို့ရမရလည်း အရင်စစ်ပါ။', 'This Promote plan is not an app-install campaign. Choose an eligible Meta/Google app campaign if installs are essential.'));
  }
  if (i.platform === 'tiktok' && !i.myanmar && ['messages', 'calls'].includes(i.goal)) notes.push(copy('Chat ကနေ တိုက်ရိုက်စာပို့ဖို့နဲ့ ဖုန်းဆက်ဖို့ ရွေးစရာတွေက နိုင်ငံနဲ့ အကောင့်အလိုက် မတူနိုင်ပါဘူး။ ရွေးလို့မရရင် Instant Form နဲ့ ဖုန်းနံပါတ်ယူပြီး ပြန်ဆက်သွယ်ပါ။', 'Messaging and call options vary by market and account; use an Instant Form and follow up when unavailable.'));
  if (i.goal === 'traffic' && i.destination !== 'website') preparation.push(copy('လူတွေ ဝင်ကြည့်ဖို့ ဝက်ဘ်စာမျက်နှာတစ်ခု အရင်ပြင်ပါ။ ဖုန်းနဲ့ ဖွင့်ကြည့်တဲ့အခါ မြန်မြန်ပွင့်လား၊ စာဖတ်ရလွယ်လား စမ်းထားပါ။', 'Prepare a working mobile-friendly destination page for the visit objective.'));
  const start = blocked ? copy('လုပ်ချင်တဲ့ကြော်ငြာအတွက် သုံးလို့ရမယ့် Platform ကို အရင်ရွေးပါ။', 'Start by choosing a supported platform') : i.goal === 'retarget' && !i.warmAudience
    ? copy('Audience ကို အရင်တည်ဆောက်ပြီး ရလဒ်တွေ မှတ်တမ်းဝင်အောင် ချိတ်ဆက်ထားပါ။', 'Start by preparing an eligible audience and measurement')
    : copy(`${stages[primaryIndex].id} အဆင့်အတွက် Campaign တစ်ခုနဲ့ အရင်စပါ။`, `Start with the main result in ${stages[primaryIndex].id}`);
  return { blocked, input: i, primary, stages, notes, preparation, start, questions: [
    copy('ဒီလမှာ အော်ဒါဘယ်လောက် ဒါမှမဟုတ် စုံစမ်းသူဘယ်လောက် ရချင်တာလဲ။ ဘယ်လောက်ရရင် အဆင်ပြေပြီလို့ သတ်မှတ်မလဲ။', 'What measurable result and target would count as success this month?'),
    copy('ဘာပစ္စည်း ဒါမှမဟုတ် ဘာဝန်ဆောင်မှုကို အဓိကရောင်းချင်တာလဲ။ ဘယ်ဒေသက ဘယ်လိုလူတွေ ဝယ်ကြတာလဲ။', 'Which customer, area and offer are we targeting?'),
    copy('ကြော်ငြာဖိုး ဘယ်လောက်သုံးနိုင်လဲ။ ဘယ်နှရက် စမ်းကြည့်မလဲ။ အော်ဒါတစ်ခုရဖို့ ကြော်ငြာဖိုး အများဆုံးဘယ်လောက်အထိ သုံးလို့ရလဲ။', 'What budget, test period and allowable cost per order are available?'),
    copy('စာလာရင် ဘယ်သူပြန်ပေးမလဲ။ ဖုန်းကို ဘယ်သူကိုင်မလဲ။ အော်ဒါကို ဘယ်သူအတည်ပြုပြီး စာရင်းမှတ်မလဲ။', 'Who handles replies, calls, closing orders and recording outcomes?'),
    copy('သုံးလို့ရတဲ့ ပုံ၊ ဗီဒီယိုနဲ့ ဝယ်ဖူးသူတွေရဲ့ Review ရှိပြီးပြီလား။ ကြော်ငြာပြန်ပြဖို့ သုံးခွင့်ရှိတဲ့ Audience ရှိလား။', 'Which creative assets, customer proof and permitted audiences are ready?'),
  ] };
}

export const PLANNER_SOURCES = [
  { name: 'Meta · Ad objectives', url: 'https://www.facebook.com/business/ads/ad-objectives' },
  { name: 'Google · Campaign objectives', url: 'https://support.google.com/google-ads/answer/7450050' },
  { name: 'TikTok · Advertising objectives', url: 'https://ads.tiktok.com/help/article/choose-right-objective' },
  { name: 'TikTok · Market availability', url: 'https://ads.tiktok.com/help/article/tiktok-ads-policy-healthcare-pharmaceuticals' },
];
