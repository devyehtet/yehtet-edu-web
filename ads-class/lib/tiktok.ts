/*
 * TikTok content for <CampaignFlow />. Edit text and numbers here.
 *
 * Follows TikTok's Business Help Center (ads.tiktok.com/resources/help/article/...):
 * about-promote-on-tiktok, how-to-set-up-promote-for-lead-generation,
 * how-to-set-up-promote-for-website-visits-and-conversions, campaign-set-up,
 * budget, learning-phase, bidding-strategies, get-started-pixel,
 * spark-ads-creation-guide, ad-review-checklist-ad-language,
 * placements-available-locations. "Promote is the only form of paid ads" for
 * Myanmar: tiktok-ads-policy-healthcare-pharmaceuticals.
 * All results, scores and budgets are made up.
 */
import { checks, options, rows, todo } from './campaigns';
import type { Body, Campaign, Scenario, Step } from './campaigns';

const n0 = (n: number) => n.toLocaleString('en-US');
const usd = (n: number) => `$${n.toFixed(2)}`;
const step = (name: string, level: string, title: string, text: string, body: Body, status: Step['status'] = 'Draft') => todo(name, level, title, text, body, status);

interface Outcome {
  icon: Scenario['icon'];
  label: string;
  count: number;
  /** Third row. Cost divided by the count unless `revenue` is given. */
  per: string;
  revenue?: number;
  /** Cost per 1,000 rather than per one. */
  thousand?: boolean;
  /** What was counted, in Burmese. */
  what: string;
  /** What to check or do next. */
  next: string;
}
const resultStep = (spend: number, o: Outcome): Step => {
  const each = o.revenue ? o.revenue / spend : (spend / o.count) * (o.thousand ? 1000 : 1);
  const text = o.revenue
    ? `$${n0(spend)} သုံးပြီး order ${n0(o.count)} ခုက $${n0(o.revenue)} ဖိုး ရလို့ ${each.toFixed(1)} ဆ ပြန်ရပါတယ်။`
    : `$${n0(spend)} သုံးပြီး ${o.what} ${n0(o.count)} ရပါတယ်။ ${o.thousand ? 'ရလဒ် 1,000 အတွက်' : 'ရလဒ်တစ်ခုအတွက်'} ပျမ်းမျှ ${usd(each)} ကျပါတယ်။`;
  return step('ရလဒ်', "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", "ဘာရလာလဲ ကြည့်ပြီး လိုတာပြင်မယ်", `${text} ${o.next}`, {
    kind: 'result',
    items: [['Cost', spend, '$', 0], o.revenue ? [o.label, o.revenue, '$', 0] : [o.label, o.count, '', 0], [o.per, each, o.revenue ? '' : '$', o.revenue ? 1 : 2]],
  }, 'Active');
};

/* -------------------------------- Promote ------------------------------- */

const PROMOTE_DAILY = 10;
const PROMOTE_DAYS = 5;
const PROMOTE_SPEND = PROMOTE_DAILY * PROMOTE_DAYS;
const PROMOTE_TABS = ['Boost account', 'Get leads', 'Get sales'];

const promoteScenario = (g: {
  want: string; post: [string, string][]; postText: string; tab: Step; goals: string[]; goal: number; goalText: string; setup: Step;
  audience: [string, string][]; audienceText: string; people: [string, number][]; deliveryText: string; watch: [string, string][]; watchText: string; outcome: Outcome;
}): Scenario => ({
  want: g.want, icon: g.outcome.icon, counter: { to: g.outcome.count }, weekly: 0,
  steps: [
    step('ဗီဒီယို ရွေးမယ်', 'TikTok app', 'တင်ထားပြီးသား ဗီဒီယိုတစ်ပုဒ်ကို ရွေးမယ်', g.postText, rows(...g.post)),
    step('Promote ဖွင့်မယ်', 'TikTok app', 'ဗီဒီယိုပေါ်ကနေ Promote နှိပ်မယ်', 'ကိုယ့်ဗီဒီယိုမှာ အစက်သုံးစက် (…) ကို နှိပ်ပြီး Promote ကို ရွေးပါ။ Profile မှာ ☰ ကို နှိပ်ပြီး TikTok Studio ဒါမှမဟုတ် Business suite ကနေလည်း ဝင်လို့ ရပါတယ်။', rows(['နည်း 1', '(…) နှိပ်ပြီး Promote'], ['နည်း 2', '☰ နှိပ်ပြီး TikTok Studio'], ['အသက်', '18 နှစ် ပြည့်ပြီး'])),
    g.tab,
    step('Goal', 'Promote', "ဘာရချင်လဲ Goal ရွေးမယ်", g.goalText, options(g.goal, ...g.goals)),
    g.setup,
    step('Audience', 'Promote', 'ဘယ်သူ့ကို ပြမလဲ ရွေးမယ်', g.audienceText, rows(...g.audience)),
    step("ဘတ်ဂျက်နဲ့ ပြမယ့်ရက်", 'Promote', "ဘတ်ဂျက်နဲ့ ပြမယ့်ရက် ရွေးပြီး Pay နှိပ်မယ်", `ပြပေးထားတဲ့ Package အစား Custom ကို ရွေးပြီး တစ်ရက် $${PROMOTE_DAILY} နဲ့ ${PROMOTE_DAYS} ရက် သတ်မှတ်ထားပါတယ်။ Coins၊ Apple Pay၊ Google Pay နဲ့ ပေးရင် ၃၀% လောက် အပိုကြေး ပါနိုင်လို့ Pay မနှိပ်ခင် စုစုပေါင်းကို ကြည့်ပါ။`, rows(['တစ်ရက်စာ', `$${PROMOTE_DAILY}`], ['ရက်', `${PROMOTE_DAYS} ရက်`], ['စုစုပေါင်း', `$${PROMOTE_SPEND} နဲ့ အပိုကြေး`])),
    step('စစ်ပြီး ပြမယ်', 'TikTok စနစ်', 'စစ်ဆေးပြီးရင် စပြမယ်', g.deliveryText, { kind: 'people', items: g.people }, 'In review'),
    step('Dashboard', 'Promote', 'Promote dashboard မှာ ကြည့်မယ်', g.watchText, rows(...g.watch), 'Active'),
    resultStep(PROMOTE_SPEND, g.outcome),
  ],
});
const tabStep = (picked: number, text: string) => step('ရည်ရွယ်ချက်', 'Promote', 'Choose your goal မှာ အုပ်စု ရွေးမယ်', text, options(picked, ...PROMOTE_TABS));
const SOUND = 'ကြော်ငြာမှာ အသုံးပြုခွင့်မရှိတဲ့ သီချင်းပါရင် Promote လုပ်လို့ မရပါဘူး။ Commercial Music Library ထဲက အသံ ဒါမှမဟုတ် ကိုယ့်အသံ သုံးပါ။';
const BOOST_POST: [string, string][] = [['ဗီဒီယို', 'ကြည့်သူ များပြီးသား'], ['Privacy', 'Public'], ['အသံ', 'Commercial sound']];
const GOAL_NOTE = "နိုင်ငံနဲ့ အကောင့်အလိုက် ရွေးလို့ရတဲ့ Goal တွေ မတူနိုင်ပါဘူး။";
const PROMOTE_FIXES: Campaign['fixes'] = [
  { sign: 'Promote ခလုတ် မှိန်နေတယ်', look: 'ခလုတ်ကို နှိပ်ကြည့်', fix: "ခလုတ်နှိပ်ရင် ဘာကြောင့်သုံးမရလဲ ပြပေးပါမယ်။ ဗီဒီယိုက Public ဖြစ်လား၊ သုံးထားတဲ့သီချင်းက ကြော်ငြာမှာ သုံးခွင့်ရှိလား စစ်ပါ။" },
  { sign: 'Promote ပယ်ခံရတယ်', look: 'Order details', fix: 'မြန်မာမှာ ဆေးဝါး၊ အလှပြင်ဆေးခန်း၊ ငွေကြေး ဝန်ဆောင်မှု ကြော်ငြာကို ခွင့်မပြုပါဘူး။ အခြားအကြောင်းရင်း ဖြစ်ရင် ဖော်ပြထားတဲ့ ပြဿနာကို ပြင်ဆင်ပါ။' },
];

const promoteViews: Campaign = {
  name: 'Promote Views', heading: 'နဲ့ လူပိုသိလာအောင် လုပ်မယ်', summary: 'ကြည့်သူ၊ follower၊ ပရိုဖိုင် ဝင်သူ ပိုရချင်ရင်', picture: 'promote', firstChoice: 3,
  question: "အဝတ်အထည်ဆိုင်အတွက် နမူနာပါ။ ဗီဒီယိုကြည့်သူ၊ Follower ဒါမှမဟုတ် ပရိုဖိုင်ဝင်ကြည့်သူ ဘာပိုလိုချင်လဲ ရွေးပါ။ မြန်မာမှာလည်း ဒီနည်းကို သုံးနိုင်ပါတယ်။",
  scenarios: [
    promoteScenario({
      want: 'ကြည့်သူ များများ', post: BOOST_POST, postText: `ပုံမှန်တင်ထားတုန်း လူကြည့်များပြီးသား ဗီဒီယိုကို Promote လုပ်ကြည့်ပါ။ လူတွေ စိတ်ဝင်စားတာ သိပြီးသားမို့ စမ်းဖို့ ပိုသင့်တော်ပါတယ်။ ${SOUND}`,
      tab: tabStep(0, 'အမည်ကို လူသိစေချင်လို့ Boost account ကို ရွေးပါတယ်။ LIVE အတွက်ဆိုရင် Boost LIVE ဆိုတာ သီးသန့် ရှိပါတယ်။'),
      goals: ['More video views', 'More followers', 'More profile views'], goal: 0, goalText: "ဗီဒီယိုကို လူပိုကြည့်စေချင်လို့ More video views ကို ရွေးပါ။ အော်ဒါလိုချင်တာက အဓိကဆိုရင်တော့ ဒီ Goal ထက် တခြားရွေးစရာကို စဉ်းစားပါ။",
      setup: step('ဗီဒီယို စစ်မယ်', 'TikTok app', 'ဗီဒီယိုအစ ၃ စက္ကန့်ကို ပြန်စစ်မယ်', "ငွေမသုံးခင် ဗီဒီယိုကို ပြန်ကြည့်ပါ။ ဆိုင်အမည် မြင်ရလား၊ အစ ၃ စက္ကန့်ကြည့်တာနဲ့ ဘာအကြောင်းလဲ သိလား စစ်ပါ။", checks('ပထမ 3 စက္ကန့် ဆွဲဆောင်', 'ဆိုင်အမည် မြင်ရ', 'စာတန်း ဖတ်လို့ရ')),
      audience: [['ရွေးချယ်မှု', 'Create your own'], ['အသက်', '18–34'], ['စိတ်ဝင်စားမှု', 'အဝတ်အထည်']], audienceText: "မသေချာရင် Default audience နဲ့ စနိုင်ပါတယ်။ ကိုယ်တိုင်ရွေးမယ်ဆိုရင် အချက်တွေအများကြီး ထပ်မရွေးဘဲ Audience အရမ်းကျဉ်းမသွားအောင် ထားပါ။",
      people: [['ဖက်ရှင် ကြည့်တတ်သူ', 88], ['အမြဲ ကြည့်သူ', 62], ['ချက်ချင်း ကျော်သူ', 12]], deliveryText: "TikTok က မူဝါဒနဲ့ ကိုက်မကိုက် စစ်ပြီးမှ ကြော်ငြာပြပါမယ်။ ဒီ Goal ဆိုရင် ဗီဒီယိုကြည့်နိုင်တဲ့သူတွေကို ပိုရှာပေးပါတယ်။",
      watch: [['ကြည့်ရမှာ', 'Video views'], ['တွဲကြည့်', 'Like၊ comment'], ['ဝင်ရန်', 'Promote ထဲက Dashboard']], watchText: "၁ ရက်၊ ၂ ရက် ကြည့်ရုံနဲ့ မဆုံးဖြတ်ပါနဲ့။ အဆင်မပြေရင် ရပ်ထားနိုင်ပါတယ်။ မသုံးရသေးတဲ့ငွေကို Promote လက်ကျန်ထဲ ပြန်ထည့်ပေးပါတယ်။",
      outcome: { icon: 'play', label: 'Video views', count: 12500, per: 'Cost / 1,000 views', thousand: true, what: 'ကြည့်မှု', next: 'Follower နဲ့ comment ပါ တိုးလား တွဲကြည့်ပါ။' },
    }),
    promoteScenario({
      want: 'Follower များများ', post: BOOST_POST, postText: `Follow လုပ်ထားရင် နောက်ထပ် ဘာတွေကြည့်ရမလဲဆိုတာ သိသာတဲ့ဗီဒီယိုကို ရွေးပါ။ ${SOUND}`,
      tab: tabStep(0, 'Follower တိုးချင်လို့ Boost account ကို ရွေးပါတယ်။'),
      goals: ['More video views', 'More followers', 'More profile views'], goal: 1, goalText: 'Follow လုပ်မယ့်သူကို ရှာစေချင်လို့ More followers ကို ရွေးပါတယ်။ LIVE လွှင့်ဖို့ follower စုနေသူတွေနဲ့လည်း ကိုက်ပါတယ်။',
      setup: step('ပရိုဖိုင် ပြင်ဆင်မယ်', 'TikTok app', "ပရိုဖိုင်ကို ပြည့်ပြည့်စုံစုံ ဖြည့်ထားမယ်", "Follow မလုပ်ခင် ပရိုဖိုင်ထဲ ဝင်ကြည့်တတ်လို့ ဘာရောင်းလဲဆိုတာ ရှင်းရှင်းရေးထားပါ။ အကောင်းဆုံး ဗီဒီယို ၃ ခုကို အပေါ်ဆုံးမှာ Pin လုပ်ထားပါ။", checks('ပုံနဲ့ bio ရှင်း', 'ဗီဒီယို 3 ခု pin', 'အကြောင်းအရာ တူ')),
      audience: [['ရွေးချယ်မှု', 'Default audience'], ['ဘယ်သူ ရွေးလဲ', 'TikTok'], ['သင့်တော်ချိန်', 'အခုမှ စတုန်း']], audienceText: 'အခုမှ စရင် Default audience ထားပါ။ TikTok က ဗီဒီယိုနဲ့ ကိုက်မယ့်သူကို ရှာပေးပါတယ်။',
      people: [['ဆိုင် follow တတ်သူ', 86], ['ဖက်ရှင် ကြည့်သူ', 58], ['Follow မလုပ်တတ်သူ', 10]], deliveryText: "စစ်ပြီးရင် Follow လုပ်နိုင်တဲ့သူတွေကို ကြော်ငြာပြပါတယ်။ Follower အရေအတွက် ဝယ်လိုက်တာမျိုး မဟုတ်လို့ တကယ် Follow လုပ်မှ တိုးမှာပါ။",
      watch: [['ကြည့်ရမှာ', 'New followers'], ['တွဲကြည့်', 'Profile views'], ['ဝင်ရန်', 'Promote ထဲက Dashboard']], watchText: "ပရိုဖိုင်ကို လူဝင်ကြည့်ပေမဲ့ Follow မလုပ်ရင် Bio နဲ့ တင်ထားတဲ့ဗီဒီယိုတွေက ဆက်ကြည့်ချင်စရာ ဖြစ်လား ပြန်ကြည့်ပါ။",
      outcome: { icon: 'person', label: 'New followers', count: 125, per: 'Cost / follower', what: 'follower', next: 'အသစ် ဝင်လာသူတွေ ဆက်ကြည့်အောင် ဗီဒီယို ပုံမှန် တင်ပါ။' },
    }),
    promoteScenario({
      want: 'Profile ဝင်ကြည့်သူ', post: BOOST_POST, postText: `ပစ္စည်းတစ်ခုကို မိတ်ဆက်ပြီး ကျန်တာတွေကို ပရိုဖိုင်မှာ ဆက်ကြည့်ပါလို့ ပြောထားတဲ့ဗီဒီယိုကို သုံးနိုင်ပါတယ်။ ${SOUND}`,
      tab: tabStep(0, 'Profile ကို လာကြည့်စေချင်လို့ Boost account ကို ရွေးပါတယ်။'),
      goals: ['More video views', 'More followers', 'More profile views'], goal: 2, goalText: 'Profile ထဲက ပစ္စည်းတွေ၊ ဆက်သွယ်ရန် နံပါတ်ကို မြင်စေချင်လို့ More profile views ကို ရွေးပါတယ်။',
      setup: step('ပရိုဖိုင် ပြင်ဆင်မယ်', 'TikTok app', "ဘယ်ကနေ ဆက်သွယ်ရမလဲ ရှင်းရှင်းရေးမယ်", "ပရိုဖိုင်ဝင်ကြည့်ပြီး တန်းဆက်သွယ်လို့ရအောင် Bio မှာ ဖုန်းနံပါတ်၊ ဘယ်နေရာပို့ပေးလဲနဲ့ ဆိုင်ဖွင့်ချိန်ကို ရေးထားပါ။", checks('ဖုန်းနံပါတ် ပါ', 'ပို့ခ ရေးထား', 'ဈေးနှုန်း ဗီဒီယို pin')),
      audience: [['ရွေးချယ်မှု', 'Create your own'], ['ကျား/မ', 'အမျိုးသမီး'], ['အသက်', '18–44']], audienceText: 'ဥပမာက အမျိုးသမီး အင်္ကျီဆိုင်မို့ ဝယ်သူနဲ့ ကိုက်အောင် ရွေးပါတယ်။',
      people: [['Profile ဝင်တတ်သူ', 85], ['ဈေးဝယ် ကြည့်သူ', 64], ['ဗီဒီယိုပဲ ကြည့်သူ', 20]], deliveryText: 'စစ်ပြီးရင် ပရိုဖိုင်ထဲ ဝင်ကြည့်တတ်သူဆီ ပြပါတယ်။',
      watch: [['ကြည့်ရမှာ', 'Profile views'], ['တွဲကြည့်', 'စာ၊ ဖုန်း ဝင်လာတာ'], ['ဝင်ရန်', 'Promote ထဲက Dashboard']], watchText: "ပရိုဖိုင်ဝင်ကြည့်သူတွေထဲက စာလာမေးသူ ဘယ်နှယောက်ရလဲ မှတ်ထားပါ။",
      outcome: { icon: 'eye', label: 'Profile views', count: 500, per: 'Cost / profile view', what: 'ပရိုဖိုင် ဝင်ကြည့်သူ', next: "နောက်တစ်ခါ စာလာမေးသူ ရှာချင်ရင် Get leads ကို ရွေးစမ်းနိုင်ပါတယ်။" },
    }),
  ],
  fixNote: "ငွေထပ်မသုံးခင် ဗီဒီယိုကို ပြန်ကြည့်ပါ။ လူတွေ မရပ်ကြည့်ချင်တဲ့ဗီဒီယိုဆိုရင် Promote လုပ်ရုံနဲ့ အဆင်ပြေလာမှာ မဟုတ်ပါဘူး။",
  fixes: [{ sign: "ကြည့်သူများပေမဲ့ ကိုယ်လိုချင်တာ မရဘူး", look: 'Goal', fix: 'More video views အစား More followers ဒါမှမဟုတ် Get leads ကို ပြောင်းပါ။' }, ...PROMOTE_FIXES],
};

const LEAD_GOALS = ['More TikTok messages', 'More phone calls', 'Other messaging apps'];
const promoteLeads: Campaign = {
  name: 'Promote Leads', heading: "နဲ့ စာလာမေးသူ၊ ဖုန်းဆက်သူ ရှာမယ်", summary: 'စာပို့သူ၊ ဖုန်းဆက်သူ လိုချင်ရင်', picture: 'message', firstChoice: 3,
  question: "စာလာမေးစေချင်လား၊ ဖုန်းဆက်စေချင်လား ရွေးပါ။ ဒီ Goal တွေသုံးဖို့ Business Account လိုပါတယ်။",
  scenarios: [
    promoteScenario({
      want: 'TikTok မှာ စာပို့စုံစမ်းစေချင်တယ်', post: [['ဗီဒီယို', 'ပစ္စည်းနဲ့ ဈေးနှုန်း'], ['ပြောရမှာ', '"မှာချင်ရင် စာပို့ပါ"'], ['အသံ', 'Commercial sound']], postText: `ဈေးနှုန်းနဲ့ အော်ဒါမှာယူနည်းကို ရှင်းပြထားတဲ့ ဗီဒီယိုကို ရွေးပါ။ ${SOUND}`,
      tab: tabStep(1, "စာလာမေးသူ လိုချင်လို့ Get leads ကို ရွေးပါ။ ဒါကိုသုံးဖို့ Business Account ဖြစ်ရပါမယ်။"), goals: LEAD_GOALS, goal: 0, goalText: `TikTok ထဲမှာတင် စာပို့စေချင်လို့ More TikTok messages ကို ရွေးပါတယ်။ ${GOAL_NOTE}`,
      setup: step('စာလက်ခံမယ်', 'TikTok Settings', 'လူတိုင်း စာပို့လို့ ရအောင် ဖွင့်မယ်', 'Direct messages ကို Everyone ထားမှ သူငယ်ချင်း မဟုတ်သူတွေ စာပို့လို့ ရပါတယ်။', rows(['Settings', 'Direct messages'], ['ရွေးရမှာ', 'Everyone'], ['ပြန်ဖြေမယ့်သူ', 'ကြိုစီစဉ်ထား'])),
      audience: [['အသက်', '18 နဲ့ အထက်ပဲ'], ['စိတ်ဝင်စားမှု', 'အဝတ်အထည်'], ['ကျား/မ', 'အမျိုးသမီး']], audienceText: "Get leads ကြော်ငြာကို အသက် ၁၈ နှစ်နဲ့အထက် လူတွေကိုပဲ ပြပါတယ်။",
      people: [['ဆိုင်ကို စာပို့တတ်သူ', 90], ['Comment ရေးတတ်သူ', 55], ['ကြည့်ရုံသူ', 18]], deliveryText: 'စစ်ပြီးရင် စာပို့နိုင်ခြေ များတဲ့သူဆီ ပြပါတယ်။ ဗီဒီယိုအောက်မှာ စာပို့တဲ့ ခလုတ် ပေါ်ပါတယ်။',
      watch: [['ကြည့်ရမှာ', 'စာဝင် အရေအတွက်'], ['ပြန်ဖြေချိန်', '10 မိနစ်အတွင်း'], ['မှတ်ထားရမှာ', 'ဝယ်သူ ဘယ်နှယောက်']], watchText: 'မြန်မြန် ပြန်ဖြေလေ ဝယ်နိုင်ခြေ များလေပါ။ စာပြန်မဖြေနိုင်တဲ့အချိန်မှာ Promote ကို ခဏရပ်ထားပါ။',
      outcome: { icon: 'chat', label: 'Messages', count: 40, per: 'Cost / message', what: 'စာပို့သူ', next: 'ဒီထဲက ဘယ်နှယောက် တကယ် ဝယ်လဲ တွက်ပါ။' },
    }),
    promoteScenario({
      want: 'ဖုန်းဆက်စုံစမ်းစေချင်တယ်', post: [['ဗီဒီယို', 'ဝန်ဆောင်မှု ပြ'], ['ပြောရမှာ', '"အခု ဖုန်းဆက်ပါ"'], ['အသံ', 'Commercial sound']], postText: `အဲကွန်းပြင်တာလို အမြန်ဖုန်းဆက်မေးချင်တဲ့ ဝန်ဆောင်မှုတွေအတွက် သုံးနိုင်ပါတယ်။ ${SOUND}`,
      tab: tabStep(1, "ဖုန်းဆက်မေးသူ လိုချင်လို့ Get leads ကို ရွေးပါ။ ဒါကိုသုံးဖို့ Business Account ဖြစ်ရပါမယ်။"), goals: LEAD_GOALS, goal: 1, goalText: `ကြော်ငြာကနေ တိုက်ရိုက်ဖုန်းခေါ်နိုင်အောင် More phone calls ကို ရွေးပါတယ်။ ${GOAL_NOTE}`,
      setup: step('ဖုန်းနံပါတ်', 'Promote', 'နိုင်ငံနဲ့ ဖုန်းနံပါတ် ထည့်မယ်', "နိုင်ငံကုဒ်ရွေးပြီး တကယ်ဖုန်းကိုင်ပေးမယ့် နံပါတ်ကို ထည့်ပါ။ တခြားဖုန်းနဲ့ ခေါ်စမ်းပြီး နံပါတ်မှန်လား စစ်ပါ။", rows(['နိုင်ငံ', 'Myanmar (95)'], ['နံပါတ်', 'ဆိုင် ဖုန်း'], ['စမ်းပြီးပြီလား', 'တစ်ခါ ခေါ်ကြည့်'])),
      audience: [['အသက်', '25–54'], ['နေရာ', 'ရွေးလို့ရရင် ရန်ကုန်'], ['စိတ်ဝင်စားမှု', 'အိမ်သုံး ပစ္စည်း']], audienceText: 'ဝန်ဆောင်မှု ပေးနိုင်တဲ့ နေရာကို ရွေးပါ။ မြို့အလိုက် ရွေးခွင့် မပေါ်ရင် ဗီဒီယိုမှာ "ရန်ကုန်ပဲ" လို့ ရေးပါ။',
      people: [['ဝန်ဆောင်မှု ရှာသူ', 87], ['အိမ်ပြင် ကြည့်သူ', 52], ['ဖျော်ဖြေရေး ကြည့်သူ', 15]], deliveryText: "စစ်ပြီးရင် ဆက်သွယ်လာနိုင်တဲ့သူတွေကို ပြပါတယ်။",
      watch: [['ကြည့်ရမှာ', 'ဖုန်း ခလုတ် နှိပ်သူ'], ['တွဲကြည့်', 'တကယ် ဝင်တဲ့ ဖုန်း'], ['လွတ်သွားရင်', 'ပြန်ခေါ်ပါ']], watchText: "ဖုန်းခေါ်ခလုတ်ကို နှိပ်တိုင်း ဖုန်းတကယ်ဝင်လာတာ မဟုတ်ပါဘူး။ တကယ်ဖုန်းဆက်လာသူ ဘယ်လောက်ရှိလဲ ကိုယ်တိုင်စာရင်းမှတ်ပါ။",
      outcome: { icon: 'person', label: 'Phone calls', count: 20, per: 'Cost / call', what: 'ဖုန်းဆက်သူ', next: 'အလုပ်တစ်ခုက ရတဲ့ အမြတ်နဲ့ ယှဉ်ပါ။' },
    }),
    promoteScenario({
      want: 'Messenger၊ WhatsApp', post: [['ဗီဒီယို', 'ပစ္စည်းနဲ့ ဈေးနှုန်း'], ['ပြောရမှာ', '"Messenger မှာ မှာပါ"'], ['အသံ', 'Commercial sound']], postText: `Messenger မှာ အော်ဒါယူနေပြီးသားဆိုင်ဆိုရင် ဒီနည်းကို သုံးနိုင်ပါတယ်။ ${SOUND}`,
      tab: tabStep(1, "စာလာမေးသူ လိုချင်လို့ Get leads ကို ရွေးပါ။ ဒါကိုသုံးဖို့ Business Account ဖြစ်ရပါမယ်။"), goals: LEAD_GOALS, goal: 2, goalText: `သုံးနေကျ Messenger ဒါမှမဟုတ် WhatsApp ကို ပို့ချင်လို့ Other messaging apps ကို ရွေးပါတယ်။ ${GOAL_NOTE}`,
      setup: step('App ချိတ်မယ်', 'Promote', 'စာလက်ခံမယ့် အက်ပ် ထည့်မယ်', 'Facebook Messenger ဒါမှမဟုတ် WhatsApp ကို ရွေးပြီး ကိုယ့်အကောင့် ထည့်ပါ။ Link မှန်မမှန် တခြားဖုန်းနဲ့ စမ်းပါ။', rows(['App', 'Messenger'], ['Account', 'ကိုယ့် Page'], ['စမ်းပြီးပြီလား', 'တခြားဖုန်းနဲ့'])),
      audience: [['အသက်', '18 နဲ့ အထက်ပဲ'], ['ရွေးချယ်မှု', 'Default audience'], ['ဘယ်သူ ရွေးလဲ', 'TikTok']], audienceText: "Get leads ကြော်ငြာကို အသက် ၁၈ နှစ်နဲ့အထက် လူတွေကိုပဲ ပြပါတယ်။ ကျန်တဲ့ Audience ရွေးတာကို TikTok က လုပ်ပေးပါတယ်။",
      people: [['Online မှာတတ်သူ', 88], ['စာပို့တတ်သူ', 66], ['ကြည့်ရုံသူ', 17]], deliveryText: "တခြားအက်ပ်ကို ပြောင်းဖွင့်ရလို့ ဆက်မလုပ်တော့တဲ့သူတွေ ရှိနိုင်ပါတယ်။ TikTok ထဲမှာပဲ စာပို့တာနဲ့ ယှဉ်စမ်းကြည့်ပါ။",
      watch: [['TikTok မှာ', 'နှိပ်သူ'], ['Messenger မှာ', 'တကယ် စာပို့သူ'], ['ကွာရင်', 'Link ပြန်စစ်']], watchText: "ခလုတ်နှိပ်သူ ၁၀၀ မှာ စာလာမေးသူ နည်းလွန်းရင် လင့်ခ်မှားနေလား၊ အက်ပ်ပြောင်းဖွင့်ရတာ ခက်နေလား ကိုယ်တိုင်စမ်းပါ။",
      outcome: { icon: 'chat', label: 'Messages', count: 32, per: 'Cost / message', what: 'စာပို့သူ', next: 'TikTok messages နဲ့ ဘယ်ဟာ သက်သာလဲ ယှဉ်ပါ။' },
    }),
  ],
  fixNote: "စာလာမေးပေမဲ့ မဝယ်ကြရင် ဈေးနှုန်း၊ ပို့ခနဲ့ စာပြန်ပုံကို အရင်ကြည့်ပါ။",
  fixes: [{ sign: 'ဈေးမေးပြီး ပျောက်သွားတယ်', look: 'ဗီဒီယို စာတန်း', fix: 'ဗီဒီယိုထဲမှာ ဈေးနှုန်းနဲ့ ပို့ခ ထည့်ပါ။ ၁၀ မိနစ်အတွင်း ပြန်ဖြေပါ။' }, { sign: 'Get leads မပေါ်ဘူး', look: 'Account type', fix: 'Business Account ပြောင်းပါ။ TikTok Shop link ပါတဲ့ ဗီဒီယိုကို ဒီ goal မှာ မသုံးရပါဘူး။' }, PROMOTE_FIXES[1]],
};

const promoteSales: Campaign = {
  name: 'Promote Website & LIVE', heading: 'လုပ်နည်း', summary: 'Website ဝင်သူ၊ LIVE ကြည့်သူ လိုချင်ရင်', picture: 'live', firstChoice: 2,
  question: "ဝက်ဘ်ဆိုက်ကို လူဝင်ကြည့်စေချင်လား၊ LIVE ကို လူဝင်စေချင်လား ရွေးပါ။",
  scenarios: [
    promoteScenario({
      want: "ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", post: [['ဗီဒီယို', 'ပစ္စည်း သုံးပြ'], ['ပြောရမှာ', '"Link ကို နှိပ်ပါ"'], ['အသံ', 'Commercial sound']], postText: `Website မှာ ရောင်းတဲ့ ပစ္စည်း တစ်ခုတည်းကို ပြတဲ့ ဗီဒီယို ရွေးပါ။ ${SOUND}`,
      tab: tabStep(2, 'Website ကို ပို့ချင်လို့ Get sales ကို ရွေးပါတယ်။'), goals: ['More website visits', 'More website conversions'], goal: 0, goalText: `Pixel မလိုဘဲ စလို့ရတဲ့ More website visits ကို ရွေးပါတယ်။ ${GOAL_NOTE}`,
      setup: step('Link နဲ့ ခလုတ်', 'Promote', 'Website link နဲ့ ခလုတ် စာသား ထည့်မယ်', "ဗီဒီယိုထဲက ပစ္စည်းကို တန်းကြည့်လို့ရတဲ့စာမျက်နှာနဲ့ ချိတ်ပါ။ ဖုန်းနဲ့ ဖွင့်ကြည့်ပြီး မြန်မြန်ပွင့်လား စမ်းပါ။", rows(['URL', 'ပစ္စည်း စာမျက်နှာ'], ['Call to action', 'Shop now'], ['ဖုန်းမှာ', 'မြန်လား စမ်း'])),
      audience: [['ရွေးချယ်မှု', 'Create your own'], ['အသက်', '18–44'], ['စိတ်ဝင်စားမှု', 'အဝတ်အထည်']], audienceText: 'ပစ္စည်းနဲ့ ကိုက်မယ့် စိတ်ဝင်စားမှု ၁ ခု၊ ၂ ခုပဲ ရွေးပါ။',
      people: [['Link နှိပ်တတ်သူ', 87], ['ဈေးဝယ် ကြည့်သူ', 61], ['ဗီဒီယိုပဲ ကြည့်သူ', 19]], deliveryText: "စစ်ပြီးရင် လင့်ခ်နှိပ်နိုင်တဲ့သူတွေကို ပြပါတယ်။ ဝင်ကြည့်သူများလာတိုင်း အော်ဒါပါတက်မယ်လို့ မဆိုနိုင်ပါဘူး။",
      watch: [['TikTok မှာ', 'Link နှိပ်သူ'], ['Website မှာ', 'တကယ် ဝင်သူ'], ['တွဲကြည့်', 'Order']], watchText: 'Google Analytics လို တခြား နည်းနဲ့ပါ တွဲကြည့်ပါ။',
      outcome: { icon: 'click', label: 'Website visits', count: 400, per: 'Cost / visit', what: 'ဝက်ဘ်ဆိုက် ဝင်သူ', next: 'ဝင်သူထဲက ဘယ်နှယောက် မှာလဲ တွဲကြည့်ပါ။' },
    }),
    promoteScenario({
      want: 'ဝက်ဘ်ဆိုက်မှာ အော်ဒါတင်သူ ပိုရချင်တယ်', post: [['ဗီဒီယို', 'ဈေးနှုန်းနဲ့ လျှော့ဈေး'], ['ပြောရမှာ', '"ဒီနေ့ပဲ မှာပါ"'], ['အသံ', 'Commercial sound']], postText: `ဝယ်ချင်စိတ် ဖြစ်စေတဲ့ ဗီဒီယို ရွေးပါ။ ${SOUND}`,
      tab: tabStep(2, 'Order လိုချင်လို့ Get sales ကို ရွေးပါတယ်။'), goals: ['More website visits', 'More website conversions'], goal: 1, goalText: 'ဒီ goal က Promote ကို Ads Manager နဲ့ ချိတ်ပြီး Pixel တပ်ထားမှ ရပါတယ်။ Ads Manager မရတဲ့ မြန်မာ အကောင့်မှာ မပေါ်နိုင်လို့ More website visits နဲ့ စပါ။',
      setup: step('Pixel ချိတ်မယ်', 'Promote', 'Pixel နဲ့ event ရွေးမယ်', 'Shopify ဒါမှမဟုတ် Manual နဲ့ တပ်လို့ ရပါတယ်။ Pixel က ထည့်ထားတဲ့ ဝက်ဘ်ဆိုက်လင့်ခ်နဲ့ တူရပါမယ်။', rows(['လိုအပ်ချက်', 'Ads Manager ချိတ်ပြီး'], ['Pixel', 'Website နဲ့ တူ'], ['Event', 'Complete payment'])),
      audience: [['ရွေးချယ်မှု', 'Default audience'], ['ဘယ်သူ ရွေးလဲ', 'TikTok'], ['အခြေခံ', 'Pixel မှတ်တမ်း']], audienceText: "TikTok က ဝယ်ဖြစ်နိုင်တဲ့သူတွေ ဆက်ရှာလို့ရအောင် Audience ကို အရမ်းကျဉ်းမထားပါနဲ့။",
      people: [['Online ဝယ်တတ်သူ', 91], ['Link နှိပ်တတ်သူ', 50], ['ကြည့်ရုံသူ', 11]], deliveryText: 'စစ်ပြီးရင် ဝက်ဘ်ဆိုက်မှာ ဝယ်နိုင်ခြေ များတဲ့သူဆီ ပြပါတယ်။ ဝင်သူ နည်းပေမဲ့ ဝယ်သူ ပိုများပါတယ်။',
      watch: [['ကြည့်ရမှာ', 'Conversions'], ['တိုက်စစ်', 'ဆိုင် အော်ဒါ စာရင်း'], ['မကိုက်ရင်', 'Pixel ပြန်စစ်']], watchText: "TikTok ထဲက အော်ဒါအရေအတွက်နဲ့ ဆိုင်မှာ တကယ်ရတဲ့အော်ဒါကို တိုက်ကြည့်ပါ။",
      outcome: { icon: 'bag', label: 'Conversions', count: 10, per: 'Cost / conversion', what: 'order', next: 'Order တစ်ခုက ရတဲ့ အမြတ်နဲ့ ယှဉ်ပါ။' },
    }),
    promoteScenario({
      want: 'LIVE ကြည့်စေချင်တယ်', post: [['LIVE', 'ဈေးရောင်း LIVE'], ['Follower', '1,000 အနည်းဆုံး'], ['အချိန်', 'ညနေ 7–9 နာရီ']], postText: "LIVE ကို Promote လုပ်ဖို့ Follower အနည်းဆုံး ၁,၀၀၀ လိုပါတယ်။ ကိုယ့်ဝယ်သူတွေ အားလပ်ပြီး ကြည့်နိုင်တဲ့အချိန် လွှင့်ပါ။",
      tab: step('ရည်ရွယ်ချက်', 'Promote', 'Choose your goal မှာ အုပ်စု ရွေးမယ်', 'LIVE ထဲ လူခေါ်ချင်လို့ Boost LIVE ကို ရွေးပါတယ်။ LIVE မစခင် ဒါမှမဟုတ် လွှင့်နေတုန်း Share ကနေ ဝင်လို့ ရပါတယ်။', options(2, 'Boost account', 'Get leads', 'Boost LIVE')), goals: ['More LIVE views', 'More LIVE followers'], goal: 0, goalText: 'LIVE ကို ဝင်ကြည့်သူ လိုချင်လို့ LIVE views ကို ရွေးပါတယ်။ LIVE ကနေ follow လုပ်စေချင်ရင် LIVE followers ကို ရွေးပါ။',
      setup: step('LIVE ပြင်မယ်', 'TikTok app', 'လူဝင်လာရင် ဘာပြမလဲ ပြင်မယ်', "LIVE ထဲကို လူတွေက တစ်ချိန်တည်း ဝင်လာတာမဟုတ်လို့ ၅ မိနစ်တစ်ခါ ဘာရောင်းလဲ၊ ဘယ်လိုမှာရလဲဆိုတာ ပြန်ပြောပေးပါ။", checks('ပစ္စည်း အစဉ်လိုက် စီ', 'မှာနည်း စာတန်း', 'စာဖြေမယ့်သူ 1 ယောက်')),
      audience: [['ရွေးချယ်မှု', 'Default audience'], ['ကျား/မ', 'အမျိုးသမီး'], ['အသက်', '18–44']], audienceText: "LIVE လွှင့်ချိန်က အကန့်အသတ်ရှိလို့ Audience ကို ကျယ်ကျယ်ထားရင် လူတွေ ပိုမြန်မြန် ဝင်လာနိုင်ပါတယ်။",
      people: [['LIVE ကြည့်တတ်သူ', 92], ['ဈေးဝယ် ကြည့်သူ', 60], ['ဗီဒီယိုတိုပဲ ကြည့်သူ', 14]], deliveryText: "LIVE ဝင်ကြည့်နိုင်တဲ့သူတွေကို ပြပါတယ်။ LIVE ပြီးရင် ကြော်ငြာလည်း ရပ်လို့ ကြာကြာလွှင့်နိုင်ရင် လူတွေဆီ ရောက်ဖို့ အချိန်ပိုရပါတယ်။",
      watch: [['ကြည့်ရမှာ', 'LIVE views'], ['တွဲကြည့်', 'ကြာကြာ နေသူ'], ['မှတ်ထား', 'Order အရေအတွက်']], watchText: 'ဝင်ပြီး ချက်ချင်း ထွက်ကြရင် စကားပြောပုံ၊ အလင်းနဲ့ အသံကို ပြင်ပါ။',
      outcome: { icon: 'eye', label: 'LIVE views', count: 1000, per: 'Cost / view', what: 'LIVE ကြည့်သူ', next: 'LIVE တစ်ခါမှာ ရတဲ့ အော်ဒါနဲ့ ယှဉ်ပါ။' },
    }),
  ],
  fixNote: "ကြော်ငြာကနေ ဝင်လာပြီး ချက်ချင်းပြန်ထွက်ရင် ဝက်ဘ်ဆိုက်က ဖွင့်ရခက်လား၊ LIVE က ကြည့်ချင်စရာ ဖြစ်လား ပြန်စစ်ပါ။",
  fixes: [{ sign: 'နှိပ်ပေမဲ့ ဝက်ဘ်ဆိုက်မှာ မမြင်ရဘူး', look: 'Page load', fix: "ဝက်ဘ်ဆိုက်ဖွင့်တာ နှေးနေနိုင်ပါတယ်။ ပုံဖိုင်တွေကို သေးအောင်ချုံ့ပြီး ဖုန်းအင်တာနက်နဲ့ ဖွင့်စမ်းပါ။" }, ...PROMOTE_FIXES],
};

/* ------------------------------ Ads Manager ----------------------------- */

const DAILY = 30; // ad group minimum is above $20 a day
const DAYS = 14;
const SPEND = DAILY * DAYS;

const adsScenario = (g: {
  want: string; objective: Step; type?: 0 | 2; typeText?: string; goal: Step; audience: [string, string][]; audienceText: string; bid: 0 | 1; bidText: string;
  ad: [string, string][]; adText: string; people: [string, number][]; deliveryText: string; outcome: Outcome;
}): Scenario => ({
  want: g.want, icon: g.outcome.icon, counter: { to: g.outcome.count }, weekly: 0,
  steps: [
    g.objective,
    step('Campaign type', 'Campaign', 'ကိုယ်တိုင် လုပ်မလား၊ AI ကို ခိုင်းမလား', g.typeText ?? "တစ်ခုချင်း ဘာလုပ်ပေးလဲ သိရအောင် ဒီနမူနာမှာ Manual နဲ့ လုပ်ပြထားပါတယ်။ ကိုယ်တိုင်ရွေးချင်ရင် ဖွင့်ပေးထားတဲ့ Smart+ ကို ပိတ်ပါ။ Search ကတော့ TikTok မှာ ရှာတဲ့သူတွေကို ပြတာပါ။", options(g.type ?? 0, 'Manual campaign', 'Search campaign', 'Smart+ campaign')),
    g.goal,
    step('Targeting', 'Ad group', 'ဘယ်သူ့ကို ပြမလဲ ရွေးမယ်', g.audienceText, rows(...g.audience)),
    step('Budget', 'Ad group', "ဘတ်ဂျက်ဘယ်လောက်နဲ့ ဘယ်နှရက်ပြမလဲ ထည့်မယ်", `Ad group မှာ တစ်ရက် $20 ထက် ပိုထားရပြီး campaign မှာ ထားရင် $50 ထက် ပိုရပါတယ်။ ဒီမှာ တစ်ရက် $${DAILY} နဲ့ ${DAYS} ရက် သတ်မှတ်ထားပါတယ်။`, rows(['တစ်ရက်စာ', `$${DAILY}`], [`${DAYS} ရက်စာ`, `$${SPEND}`], ['အနည်းဆုံး', '$20 ထက် ပို'])),
    step('Bidding', 'Ad group', 'Bid strategy ရွေးမယ်', g.bidText, options(g.bid, 'Maximum results', 'Target cost per result')),
    step('ကြော်ငြာ', 'Ad', 'ဗီဒီယို ထည့်ပြီး Publish နှိပ်မယ်', `${g.adText} စကားပြော၊ စာတန်းနဲ့ ဝက်ဘ်ဆိုက် ဘာသာက ပြမယ့်နိုင်ငံ လက်ခံတဲ့ ဘာသာ ဖြစ်ရပါမယ်။`, rows(...g.ad), 'In review'),
    step('ဘယ်သူ့ကို ပြမလဲ', 'TikTok စနစ်', 'For You feed မှာ ပြမယ်', g.deliveryText, { kind: 'people', items: g.people }, 'Learning'),
    step('Learning phase', 'TikTok စနစ်', "ရလဒ်တည်ငြိမ်လာတဲ့အထိ စောင့်ကြည့်မယ်", 'ရလဒ် ၂၅ ခု ဒါမှမဟုတ် ၇ ရက်လောက် ရှိမှ ငြိမ်လာတတ်ပါတယ်။ ဒီအတွင်း မရပ်ပါနဲ့၊ ဘတ်ဂျက် တိုးရင် တစ်ခါကို ၄၀% ထက် မပိုပါနဲ့။', rows(['ငြိမ်ချိန်', '25 ခု / 7 ရက်'], ['Budget တိုးရင်', 'အများဆုံး 40%'], ['ပြင်တဲ့ ကြားကာလ', '2 ရက် အနည်းဆုံး']), 'Learning'),
    resultStep(SPEND, g.outcome),
  ],
});

const objective = (items: string[], picked: number, text: string) => step('Objective', 'Campaign', 'ကြော်ငြာရည်ရွယ်ချက်ကို ရွေးမယ်', text, options(picked, ...items));
const goalStep = (items: string[], picked: number, text: string, name = 'Optimization goal') => step(name, 'Ad group', "TikTok ကို ဘာရလဒ်ရှာခိုင်းမလဲ ရွေးမယ်", text, options(picked, ...items));
const THAI = 'ဥပမာက ထိုင်းမှာ ရောင်းတဲ့ လုပ်ငန်းပါ။';
const MAX_TEXT = "တစ်ခုရဖို့ ဘယ်လောက်ကုန်လဲ မသိသေးလို့ Maximum results နဲ့ စပါ။ ဘတ်ဂျက်အတွင်း ရလဒ်များများရဖို့ ရှာပေးပေမဲ့ တစ်ခုကို ဘယ်ဈေးနဲ့ရမယ်လို့ အာမခံထားတာ မဟုတ်ပါဘူး။";
const TARGET_TEXT = "တစ်ခုရဖို့ ပျမ်းမျှဘယ်လောက်သုံးမလဲ ထိန်းချင်လို့ Target cost per result ကို ရွေးပါ။ နိမ့်လွန်းရင် ကြော်ငြာသိပ်မပြနိုင်တော့ပါဘူး။";
const ADS_NOTE = 'Ads Manager က မြန်မာမှာ မရသေးပါဘူး။ Learning phase ပြီးမှ ဆုံးဖြတ်ပါ။';
const VIDEO_AD: [string, string][] = [['ဗီဒီယို', 'ဒေါင်လိုက် 9:16'], ['ပမာဏ', '3–5 ပုဒ်'], ['ဘာသာ', 'ထိုင်း၊ English']];

const reach: Campaign = {
  name: 'Reach campaign', summary: 'အမည်ကို လူများများ မြင်စေချင်ရင်', picture: 'bakery', firstChoice: 2,
  question: 'ဘယ်လို မြင်စေချင်လဲ။ Ads Manager ရတဲ့ နိုင်ငံအတွက်ပါ။',
  scenarios: [
    adsScenario({
      want: 'လူအများဆုံး မြင်စေချင်', objective: objective(['Reach', 'Traffic', 'Sales'], 0, `${THAI} မုန့်ဆိုင် အသစ်ကို လူသိစေချင်လို့ Reach ကို ရွေးပါတယ်။`),
      goal: step('Frequency', 'Ad group', 'တစ်ယောက် ဘယ်နှခါ မြင်ရမလဲ', 'လူအသစ် များများ မြင်စေချင်လို့ တစ်ယောက်ကို ၇ ရက်မှာ ၃ ခါထက် မပိုအောင် ထားပါတယ်။', rows(['Goal', 'Reach'], ['Frequency cap', '3 ခါ / 7 ရက်'], ['ရည်ရွယ်ချက်', 'လူအသစ် များများ'])),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '18–44'], ['စိတ်ဝင်စားမှု', 'မထား']], audienceText: "လူများများဆီ ရောက်ချင်လို့ စိတ်ဝင်စားမှုတွေ အများကြီးထည့်ပြီး Audience ကို မကျဉ်းထားပါဘူး။", bid: 1, bidText: 'Reach မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ TikTok အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: VIDEO_AD, adText: 'ပထမ ၃ စက္ကန့်မှာ ဆိုင်အမည် ပြပါ။', people: [['မမြင်ဖူးသေးသူ', 86], ['၁ ခါ မြင်ဖူးသူ', 44], ['၃ ခါ မြင်ပြီးသူ', 5]], deliveryText: 'မမြင်ဖူးသေးသူကို ဦးစားပေးပြပါတယ်။ ဝယ်မဝယ်ကို မကြည့်ပါဘူး။',
      outcome: { icon: 'eye', label: 'Impressions', count: 210000, per: 'CPM', thousand: true, what: 'မြင်မှု', next: 'ဆိုင်အမည် ရှာသူ တိုးလား ကြည့်ပါ။' },
    }),
    adsScenario({
      want: 'ခဏခဏ မြင်စေချင်', objective: objective(['Reach', 'Traffic', 'Sales'], 0, `${THAI} ပွဲတော်ရက် လျှော့ဈေးကို မှတ်မိစေချင်လို့ Reach ကို ရွေးပါတယ်။`),
      goal: step('Frequency', 'Ad group', 'တစ်ယောက် ဘယ်နှခါ မြင်ရမလဲ', "ရက်တိုအတွင်း မှတ်မိစေချင်လို့ တစ်ယောက်ကို ပြမယ့်အကြိမ်ရေ ပိုထားတာပါ။ များလွန်းရင်တော့ စိတ်ရှုပ်ပြီး ကျော်သွားနိုင်ပါတယ်။", rows(['Goal', 'Reach'], ['Frequency cap', '1 ရက် 1 ခါ'], ['ရည်ရွယ်ချက်', 'မှတ်မိဖို့'])),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '25–44'], ['စိတ်ဝင်စားမှု', 'အစားအသောက်']], audienceText: "လူတူတွေကို အကြိမ်များများပြဖို့ Audience ကို နည်းနည်းကျဉ်းထားတာပါ။", bid: 1, bidText: 'Reach မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ TikTok အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: [['ဗီဒီယို', 'ဒေါင်လိုက် 9:16'], ['ပမာဏ', '4 ပုဒ် လှည့်ပြ'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'တစ်ပုဒ်တည်း ထပ်မပြဘဲ ဗီဒီယို ၄ ပုဒ် လှည့်ပြပါ။', people: [['ဒီနေ့ မမြင်ရသေးသူ', 88], ['မနေ့က မြင်သူ', 70], ['ဒီနေ့ မြင်ပြီးသူ', 4]], deliveryText: 'ဒီနေ့ မမြင်ရသေးသူကို အရင် ပြပါတယ်။',
      outcome: { icon: 'eye', label: 'Impressions', count: 168000, per: 'CPM', thousand: true, what: 'မြင်မှု', next: 'လျှော့ဈေးရက်မှာ ရောင်းအား တက်လား ယှဉ်ပါ။' },
    }),
    adsScenario({
      want: 'ဆိုင်အနီးပဲ မြင်စေချင်', objective: objective(['Reach', 'Traffic', 'Sales'], 0, `${THAI} ဆိုင်အနီးက လူသိစေချင်လို့ Reach ကို ရွေးပါတယ်။`),
      goal: step('Frequency', 'Ad group', 'တစ်ယောက် ဘယ်နှခါ မြင်ရမလဲ', "ရွေးထားတဲ့ဒေသမှာ လူနည်းလို့ တစ်ယောက်ကို ပြမယ့်အကြိမ်ရေ နည်းနည်းပိုထားတာပါ။", rows(['Goal', 'Reach'], ['Frequency cap', '4 ခါ / 7 ရက်'], ['ရည်ရွယ်ချက်', 'ဆိုင်ကို လာဖို့'])),
      audience: [['နေရာ', 'Chiang Mai'], ['အသက်', '18–54'], ['ဖယ်ထုတ်', 'နေရာ ဖယ်လို့ မရ']], audienceText: 'TikTok က နေရာ ဖယ်ထုတ်တာ မရလို့ ပြချင်တဲ့ နေရာကိုပဲ ရွေးပါ။ သေးလွန်းရင် ကြော်ငြာ ပြတာ နည်းသွားပါတယ်။', bid: 1, bidText: 'Reach မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ TikTok အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: [['ဗီဒီယို', 'ဆိုင်ရှေ့ ပုံ'], ['စာတန်း', 'လိပ်စာ၊ ဖွင့်ချိန်'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ဆိုင်ကို ဘယ်လိုလာရမလဲ ဗီဒီယိုထဲမှာ ပြပါ။', people: [['Chiang Mai မှာ နေသူ', 90], ['ခဏ လည်သူ', 48], ['မြို့ဝေးက လူ', 3]], deliveryText: 'ရွေးထားတဲ့ နေရာမှာ ရှိသူ၊ ပုံမှန် ရှိတတ်သူဆီ ပြပါတယ်။ တည်နေရာက ၁၀၀% မတိကျပါဘူး။',
      outcome: { icon: 'eye', label: 'Impressions', count: 140000, per: 'CPM', thousand: true, what: 'မြင်မှု', next: 'ဆိုင်လာသူကို "TikTok မှာ မြင်လား" မေးပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'CPM ဈေးကြီးတယ်', look: 'CPM', fix: 'နေရာနဲ့ အသက်ကို ချဲ့ပါ။ ဗီဒီယို အသစ် ထည့်ပါ။' },
    { sign: 'တစ်ယောက်တည်း ခဏခဏ မြင်', look: 'Frequency', fix: 'Frequency cap လျှော့ပါ။ Audience ချဲ့ပါ။' },
    { sign: 'မြင်ပေမဲ့ မမှတ်မိဘူး', look: '2-second views', fix: 'ဆိုင်အမည်ကို ပထမ ၃ စက္ကန့်အတွင်း ပြပါ။' },
  ],
};

const VIEW_GOALS = ['6-second views', '15-second views'];
const videoviews: Campaign = {
  name: 'Video views campaign', summary: 'ဗီဒီယိုကို စိတ်ဝင်တစား ကြည့်စေချင်ရင်', picture: 'gallery', firstChoice: 2,
  question: 'ဗီဒီယိုကို ဘယ်လောက် ကြာကြာ ကြည့်စေချင်လဲ။ Ads Manager ရတဲ့ နိုင်ငံအတွက်ပါ။',
  scenarios: [
    adsScenario({
      want: 'ကြည့်သူ များများ', objective: objective(['Reach', 'Video views', 'Traffic'], 1, `${THAI} အင်္ကျီ ဝတ်ပြတဲ့ ဗီဒီယိုကို ကြည့်စေချင်လို့ Video views ကို ရွေးပါတယ်။`), goal: goalStep(VIEW_GOALS, 0, 'ပေါ်ရုံ မဟုတ်ဘဲ ၆ စက္ကန့်လောက် ကြည့်သူ လိုချင်လို့ 6-second views ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '18–34'], ['စိတ်ဝင်စားမှု', 'Fashion']], audienceText: 'ကုန်ပစ္စည်းနဲ့ သက်ဆိုင်တဲ့ စိတ်ဝင်စားမှုတစ်ခုကိုပဲ ရွေးထားပါတယ်။', bid: 1, bidText: 'Video views မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: VIDEO_AD, adText: 'အစမှာ အကောင်းဆုံး အပိုင်းကို ထားပါ။', people: [['ဖက်ရှင် ကြည့်တတ်သူ', 89], ['ဖျော်ဖြေရေး ကြည့်သူ', 46], ['အမြဲ ကျော်သူ', 9]], deliveryText: 'ဗီဒီယို ဆက်ကြည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'play', label: '6-second views', count: 42000, per: 'Cost / view', what: 'ကြည့်မှု', next: 'ကြည့်ရှုဖူးသူတွေကို နောက်ပိုင်း Sales campaign နဲ့ ကြော်ငြာပြန်ပြနိုင်ပါတယ်။' },
    }),
    adsScenario({
      want: 'ကြာကြာ ကြည့်စေချင်', objective: objective(['Reach', 'Video views', 'Traffic'], 1, `${THAI} ပစ္စည်း အသုံးပြုနည်း ရှင်းပြတဲ့ ဗီဒီယိုမို့ Video views ကို ရွေးပါတယ်။`), goal: goalStep(VIEW_GOALS, 1, 'အဓိကအချက်ကို သိရတဲ့အထိ ဆက်ကြည့်စေချင်လို့ 15-second views ကို ရွေးပါတယ်။ ဈေးတော့ ပိုကြီးပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '25–44'], ['စိတ်ဝင်စားမှု', 'Beauty']], audienceText: 'ရှင်းပြတာကို နားထောင်မယ့်သူနဲ့ ကိုက်အောင် ရွေးပါတယ်။', bid: 1, bidText: 'Video views မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: [['ဗီဒီယို', '20–30 စက္ကန့်'], ['ပုံစံ', 'ပြဿနာနဲ့ ဖြေရှင်းနည်း'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'မေးခွန်း တစ်ခုနဲ့ စပြီး အဖြေကို နောက်မှ ပေးပါ။', people: [['လုပ်နည်း ကြည့်တတ်သူ', 87], ['အလှအပ ကြည့်သူ', 59], ['အမြဲ ကျော်သူ', 7]], deliveryText: 'ကြာကြာ ကြည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'play', label: '15-second views', count: 14000, per: 'Cost / view', what: 'ကြည့်မှု', next: "ဗီဒီယိုရဲ့ ဘယ်အပိုင်းရောက်ရင် လူတွေ ထွက်သွားလဲ ကြည့်ပြီး အဲဒီအပိုင်းကို ပြန်တည်းဖြတ်ပါ။" },
    }),
    adsScenario({
      want: 'ကြော်ငြာပြန်ပြဖို့ ကြည့်ရှုဖူးသူစာရင်း စုမယ်', objective: objective(['Reach', 'Video views', 'Traffic'], 1, `${THAI} Sales မစခင် စိတ်ဝင်စားသူ စာရင်း စုချင်လို့ Video views ကို ရွေးပါတယ်။`), goal: goalStep(VIEW_GOALS, 0, 'တကယ် စိတ်ဝင်စားသူကိုပဲ စုချင်လို့ 6-second views ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '18–44'], ['နောက်တဆင့်', 'Custom audience']], audienceText: 'ကြည့်ရှုဖူးသူတွေကို Custom audience စာရင်းအဖြစ် သိမ်းပြီး နောက်ကြော်ငြာမှာ အသုံးပြုပါမယ်။', bid: 1, bidText: 'Video views မှာ Target cost per result က မူလ ရွေးထားပြီးသားပါ။ အကြံပြုတဲ့ ဈေးနဲ့ စပါ။',
      ad: VIDEO_AD, adText: 'ပစ္စည်း အမျိုးမျိုး ပြပြီး ဘယ်ဟာကို ကြည့်သူ များလဲ ယှဉ်ပါ။', people: [['ဈေးဝယ် ကြည့်သူ', 84], ['ဖက်ရှင် ကြည့်သူ', 63], ['အမြဲ ကျော်သူ', 10]], deliveryText: 'ဒီအဆင့်မှာ အော်ဒါ မမျှော်လင့်ပါနဲ့။ စိတ်ဝင်စားသူ စုနေတာပါ။',
      outcome: { icon: 'play', label: '6-second views', count: 35000, per: 'Cost / view', what: 'ကြည့်မှု', next: 'ဒီလူတွေကို Sales campaign နဲ့ ပြန်ခေါ်ပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'ချက်ချင်း ကျော်ကြတယ်', look: '2-second views', fix: 'ပထမ ၂ စက္ကန့်ကို ပြန်ရိုက်ပါ။ Logo နဲ့ မစပါနဲ့။' },
    { sign: 'အလယ်မှာ ထွက်ကြတယ်', look: 'Average watch time', fix: 'ဗီဒီယိုကို ပိုတိုအောင် တည်းဖြတ်ပါ။ ၂–၃ စက္ကန့်တစ်ကြိမ် မြင်ကွင်းပြောင်းပါ။' },
    { sign: "ကြည့်သူများပေမဲ့ မဝယ်ကြဘူး", look: 'Objective', fix: 'ဒီ objective က ကြည့်သူကိုပဲ ရှာပါတယ်။ ဝယ်သူ လိုရင် Sales ကို သုံးပါ။' },
  ],
};

const traffic: Campaign = {
  name: 'Traffic campaign', summary: 'Website၊ အက်ပ်ကို လာကြည့်စေချင်ရင်', picture: 'travel', firstChoice: 2,
  question: "ကြော်ငြာကြည့်ပြီး ဘယ်နေရာကို ဝင်ကြည့်စေချင်လဲ။ ဒီသင်ခန်းစာက Ads Manager သုံးလို့ရတဲ့ နိုင်ငံတွေအတွက်ပါ။",
  scenarios: [
    adsScenario({
      want: 'ဝက်ဘ်ဆိုက်ဝင်ကြည့်မှု ရချင်တယ်', objective: objective(['Reach', 'Traffic', 'Sales'], 1, `${THAI} ခရီးစဉ် ဝက်ဘ်ဆိုက်ကို လာကြည့်စေချင်လို့ Traffic ကို ရွေးပါတယ်။`), goal: goalStep(['Landing page view', 'Click'], 0, 'နှိပ်ရုံ မဟုတ်ဘဲ စာမျက်နှာ ပွင့်တဲ့အထိ ရောက်သူ လိုချင်လို့ Landing page view ကို ရွေးပါတယ်။ Pixel တပ်ထားရပါမယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '25–44'], ['စိတ်ဝင်စားမှု', 'Travel']], audienceText: 'ခရီးသွား စိတ်ဝင်စားသူကို ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'နေရာ 3 ခု ပြ'], ['ခလုတ်', 'Learn more'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ဗီဒီယိုထဲက နေရာနဲ့ ဝက်ဘ်ဆိုက် စာမျက်နှာ တူပါစေ။',
      people: [['Link နှိပ်တတ်သူ', 88], ['ခရီးသွား ကြည့်သူ', 60], ['ကျော်ကြည့်သူ', 12]], deliveryText: 'Link နှိပ်ပြီး စာမျက်နှာ ပွင့်တဲ့အထိ စောင့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'click', label: 'Landing page views', count: 1400, per: 'Cost / view', what: 'ဝင်ကြည့်သူ', next: 'Website မှာ ဘယ်လောက် ကြာကြာ နေလဲ ကြည့်ပါ။' },
    }),
    adsScenario({
      want: 'ကလစ်အရေအတွက် ပိုရချင်တယ်', objective: objective(['Reach', 'Traffic', 'Sales'], 1, `${THAI} Blog ကို လူများများ ဖတ်စေချင်လို့ Traffic ကို ရွေးပါတယ်။`), goal: goalStep(['Landing page view', 'Click'], 1, 'Pixel မတပ်ရသေးလို့ Click ကို ရွေးပါတယ်။ ဈေးသက်သာပေမဲ့ စာမျက်နှာ မပွင့်ခင် ထွက်သူလည်း ပါပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '18–44'], ['စိတ်ဝင်စားမှု', 'မထား']], audienceText: 'ကျယ်ကျယ် ထားပြီး TikTok ကို ရှာခိုင်းပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'အကြောင်းအရာ အကျဉ်း'], ['ခလုတ်', 'Read more'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'အဖြေတစ်ဝက်ကို ဗီဒီယိုမှာ ပြောပြီး ကျန်တာကို ဝက်ဘ်ဆိုက်မှာ ဖတ်စေပါ။',
      people: [['နှိပ်တတ်သူ', 90], ['သတင်း ဖတ်သူ', 52], ['ကျော်ကြည့်သူ', 14]], deliveryText: 'နှိပ်တတ်သူကို ရှာပေးပါတယ်။',
      outcome: { icon: 'click', label: 'Clicks', count: 2800, per: 'CPC', what: 'click', next: "နှိပ်သူအရေအတွက်နဲ့ ဝက်ဘ်ဆိုက်ကို တကယ်ဝင်ကြည့်တဲ့အရေအတွက် ယှဉ်ကြည့်ပါ။ အရမ်းကွာနေရင် Pixel ချိတ်ပြီး Landing page view မှတ်တမ်းကို စစ်ပါ။" },
    }),
    adsScenario({
      want: 'ရှာနေသူကို ပြချင်', type: 0, typeText: 'TikTok မှာ "Chiang Mai trip" လို ရှာသူဆီ ပြချင်ရင် Search campaign ကို ရွေးလို့ ရပါတယ်။ ဒီနမူနာက Manual နဲ့ စပြီး ဘယ်စာလုံး ရှာလဲ အရင် လေ့လာပါတယ်။', objective: objective(['Reach', 'Traffic', 'Sales'], 1, `${THAI} ခရီးစဉ် ရှာနေသူကို ဝက်ဘ်ဆိုက်ကို ခေါ်ချင်လို့ Traffic ကို ရွေးပါတယ်။`), goal: goalStep(['Landing page view', 'Click'], 0, 'တကယ် ဖတ်မယ့်သူ လိုချင်လို့ Landing page view ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '25–54'], ['ရှာတဲ့ စာလုံး', 'chiang mai trip']], audienceText: 'ဗီဒီယို caption မှာ လူတွေ ရှာတဲ့ စာလုံး ထည့်ပါ။ နောက်မှ Search campaign ခွဲလုပ်ပါ။', bid: 0, bidText: MAX_TEXT, ad: [['Caption', 'chiang mai trip'], ['ခလုတ်', 'Book now'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: "လူတွေ ရှာနေတဲ့အရာကို ပေးနိုင်တယ်ဆိုတာ ဗီဒီယိုအစမှာတင် ပြပေးပါ။",
      people: [['ခရီးစဉ် ရှာနေသူ', 92], ['ခရီးသွား ကြည့်သူ', 57], ['ကျော်ကြည့်သူ', 8]], deliveryText: 'စိတ်ဝင်စားမှု ပြထားသူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'click', label: 'Landing page views', count: 1050, per: 'Cost / view', what: 'ဝင်ကြည့်သူ', next: 'ကောင်းတဲ့ စာလုံးကို Search campaign မှာ သီးသန့် သုံးပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'Click များပြီး ဝင်သူ နည်းတယ်', look: 'Landing page view', fix: 'Website ကို ပိုမြန်အောင် လုပ်ပါ။ Goal ကို Landing page view ပြောင်းပါ။' },
    { sign: 'မနှိပ်ကြဘူး', look: 'CTR', fix: 'ဗီဒီယိုထဲမှာ "လင့်ခ် နှိပ်ပါ" လို့ ပြောပါ။ ခလုတ် စာသား ပြောင်းပါ။' },
    { sign: 'ဝင်ပြီး မဝယ်ဘူး', look: 'Objective', fix: 'Pixel တပ်ပြီး Sales ကို ပြောင်းပါ။' },
  ],
};

const community: Campaign = {
  name: 'Community interaction campaign', heading: 'ဖန်တီးပုံ အဆင့်ဆင့်', summary: 'Follower၊ ပရိုဖိုင် ဝင်သူ တိုးချင်ရင်', picture: 'coffee', firstChoice: 2,
  question: "Follower တိုးချင်လား၊ ပရိုဖိုင်ဝင်ကြည့်သူ လိုချင်လား ရွေးပါ။ ဒီသင်ခန်းစာက Ads Manager သုံးလို့ရတဲ့ နိုင်ငံတွေအတွက်ပါ။",
  scenarios: [
    adsScenario({
      want: 'Follower တိုးချင်', objective: objective(['Traffic', 'Video views', 'Community interaction'], 2, `${THAI} ကော်ဖီဆိုင် အကောင့်ကို follow လုပ်စေချင်လို့ Community interaction ကို ရွေးပါတယ်။`), goal: goalStep(['Followers', 'Profile visits'], 0, 'Follow လုပ်မယ့်သူကို ရှာစေချင်လို့ Followers ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '18–34'], ['စိတ်ဝင်စားမှု', 'Food & drink']], audienceText: 'ဆိုင်ကို တကယ် လာနိုင်သူ ဖြစ်အောင် နေရာကို အရင် ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'Spark Ads (တင်ပြီးသား)'], ['Account', 'ဆိုင် account'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: "ကိုယ့်အကောင့်က ပို့စ်ကို ကြော်ငြာအဖြစ် သုံးထားမှ ကြည့်သူက အဲဒီအကောင့်ကို တန်း Follow လုပ်လို့ရပါတယ်။",
      people: [['ဆိုင် follow တတ်သူ', 87], ['ကော်ဖီ ကြည့်သူ', 61], ['ကျော်ကြည့်သူ', 10]], deliveryText: 'အလားတူ အကောင့်တွေကို follow လုပ်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'person', label: 'Followers', count: 1400, per: 'Cost / follower', what: 'follower', next: 'ပရိသတ်တွေ ဆက်ကြည့်ချင်လာအောင် တစ်ပတ်ကို ဗီဒီယို ၃ ပုဒ်လောက် ပုံမှန်တင်ပါ။' },
    }),
    adsScenario({
      want: 'Profile ဝင်စေချင်', objective: objective(['Traffic', 'Video views', 'Community interaction'], 2, `${THAI} Menu နဲ့ လိပ်စာကို ပရိုဖိုင်မှာ ကြည့်စေချင်လို့ Community interaction ကို ရွေးပါတယ်။`), goal: goalStep(['Followers', 'Profile visits'], 1, 'Profile ကို လာကြည့်စေချင်လို့ Profile visits ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '18–44'], ['စိတ်ဝင်စားမှု', 'Food & drink']], audienceText: 'ဆိုင်ကို လာနိုင်တဲ့ နေရာကိုပဲ ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'Spark Ads (တင်ပြီးသား)'], ['Profile မှာ', 'Menu ဗီဒီယို pin'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'Profile မှာ menu နဲ့ လိပ်စာ ပါတဲ့ ဗီဒီယိုကို pin ထားပါ။',
      people: [['Profile ဝင်တတ်သူ', 86], ['အစားအသောက် ကြည့်သူ', 64], ['ကျော်ကြည့်သူ', 11]], deliveryText: 'Profile ထဲ ဝင်ကြည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'eye', label: 'Profile visits', count: 2100, per: 'Cost / visit', what: 'ပရိုဖိုင် ဝင်သူ', next: 'ဆိုင်လာသူ တိုးလား ယှဉ်ကြည့်ပါ။' },
    }),
    adsScenario({
      want: 'LIVE ကြည့်သူ လိုချင်', objective: objective(['Traffic', 'Video views', 'Community interaction'], 2, `${THAI} ကော်ဖီ ဖျော်ပြတဲ့ LIVE ကို လူဝင်စေချင်လို့ Community interaction ကို ရွေးပါတယ်။`), goal: goalStep(['Followers', 'Profile visits', 'LIVE viewers'], 2, 'LIVE ထဲ ဝင်မယ့်သူကို ရှာစေချင်လို့ LIVE ကို ရွေးပါတယ်။ Account အလိုက် ဒီရွေးချယ်မှု အမည် ကွာနိုင်ပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '18–44'], ['ပြချိန်', 'LIVE လွှင့်ချိန်ပဲ']], audienceText: 'LIVE လွှင့်ချိန်နဲ့ ကြော်ငြာ ပြချိန် တူအောင် ထားပါ။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'LIVE တိုက်ရိုက် ပြ'], ['ကြာချိန်', '2 နာရီ'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ကင်မရာ၊ အလင်းနဲ့ အသံကို ကြိုစမ်းပါ။',
      people: [['LIVE ကြည့်တတ်သူ', 92], ['ကော်ဖီ ကြည့်သူ', 55], ['ဗီဒီယိုတိုပဲ ကြည့်သူ', 12]], deliveryText: 'LIVE ဝင်ကြည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'play', label: 'LIVE views', count: 7000, per: 'Cost / view', what: 'LIVE ကြည့်သူ', next: 'ပျမ်းမျှ ဘယ်နှမိနစ် နေလဲ ကြည့်ပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'Profile ဝင်ပြီး follow မလုပ်ဘူး', look: 'Profile', fix: "ဘာအကြောင်းတွေ တင်လေ့ရှိလဲ Bio မှာ ရေးထားပါ။ အကောင်းဆုံး ဗီဒီယို ၃ ခုကို ပရိုဖိုင်အပေါ်ဆုံးမှာ Pin လုပ်ထားပါ။" },
    { sign: 'Follower တိုးပြီး ကြည့်သူ မတိုးဘူး', look: 'Views / post', fix: 'ကြော်ငြာနဲ့ နေ့စဉ် ဗီဒီယို အကြောင်းအရာ တူအောင် လုပ်ပါ။' },
    { sign: 'Follower ဈေးကြီးတယ်', look: 'Cost / follower', fix: "ပုံမှန်တင်ထားတုန်း လူကြည့်များပြီးသား ပို့စ်နဲ့ ပြောင်းစမ်းပါ။" },
  ],
};

const LEAD_PLACES = ['TikTok Instant Form', 'Website', 'TikTok direct messages'];
const leads: Campaign = {
  name: 'Lead generation campaign', heading: 'ဖန်တီးပုံ အဆင့်ဆင့်', summary: "စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် ရချင်တဲ့အခါ", picture: 'class', firstChoice: 2,
  question: "ဖုန်းနံပါတ်နဲ့ စာရင်းပေးတဲ့သူတွေကို ဘယ်ကနေ ရချင်လဲ ရွေးပါ။ ဒီသင်ခန်းစာက Ads Manager သုံးလို့ရတဲ့ နိုင်ငံတွေအတွက်ပါ။",
  scenarios: [
    adsScenario({
      want: 'TikTok ထဲမှာ ဖောင်ဖြည့်စေချင်တယ်', objective: objective(['Traffic', 'Lead generation', 'Sales'], 1, `${THAI} သင်တန်း စာရင်းပေးသူ လိုချင်လို့ Lead generation ကို ရွေးပါတယ်။`), goal: goalStep(LEAD_PLACES, 0, 'App ထဲကနေ မထွက်ဘဲ ဖြည့်လို့ရတဲ့ Instant Form ကို ရွေးပါတယ်။ Website မလိုပါဘူး။', 'Optimization location'),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '18–34'], ['စိတ်ဝင်စားမှု', 'Education']], audienceText: 'သင်တန်း တက်နိုင်တဲ့ နေရာနဲ့ အသက်ကို ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'သင်တန်းခန်း ပုံရင်း'], ['Form မေးခွန်း', '3 ခုလောက်ပဲ'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: "မေးခွန်းများရင် ဖြည့်တဲ့သူ နည်းသွားနိုင်ပါတယ်။ တကယ်စိတ်ဝင်စားလား ပိုသေချာချင်ရင် စစ်မေးဖို့ မေးခွန်း ၁ ခု ထပ်ထည့်ပါ။",
      people: [['Form ဖြည့်တတ်သူ', 89], ['ပညာရေး ကြည့်သူ', 58], ['ဂိမ်း ကစားသူ', 13]], deliveryText: 'Form ဖြည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'form', label: 'Leads', count: 140, per: 'Cost / lead', what: 'စာရင်းပေးသူ', next: '၂၄ နာရီအတွင်း ဖုန်းပြန်ဆက်ပါ။' },
    }),
    adsScenario({
      want: 'ဝက်ဘ်ဆိုက်မှာ ဖောင်ဖြည့်စေချင်တယ်', objective: objective(['Traffic', 'Lead generation', 'Sales'], 1, `${THAI} Website မှာ စာရင်းပေးစေချင်လို့ Lead generation ကို ရွေးပါတယ်။`), goal: goalStep(LEAD_PLACES, 1, 'အသေးစိတ် ဖတ်ပြီးမှ ဖြည့်စေချင်လို့ Website ကို ရွေးပါတယ်။ Pixel တပ်ထားရပါမယ်။', 'Optimization location'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '22–44'], ['စိတ်ဝင်စားမှု', 'Education']], audienceText: 'Online သင်တန်းမို့ နိုင်ငံလုံး ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'ကျောင်းသား ပြောပြ'], ['ခလုတ်', 'Sign up'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ဈေးနှုန်းနဲ့ စတင်မယ့်ရက်ကို ဗီဒီယိုထဲ ထည့်ပါ။',
      people: [['Website မှာ ဖြည့်တတ်သူ', 88], ['ပညာရေး ကြည့်သူ', 54], ['ဂိမ်း ကစားသူ', 10]], deliveryText: "ဝက်ဘ်ဆိုက်မှာ ဖောင်ဖြည့်နိုင်တဲ့သူတွေကို ရှာပေးပါတယ်။ ဈေးပိုကြီးပေမဲ့ အသေးစိတ်ဖတ်ပြီးမှ ဖြည့်တာမို့ တကယ်စိတ်ဝင်စားသူ ပိုပါလာနိုင်ပါတယ်။",
      outcome: { icon: 'form', label: 'Leads', count: 84, per: 'Cost / lead', what: 'စာရင်းပေးသူ', next: "Instant Form ကနေရတဲ့သူတွေထဲက ဘယ်နှယောက် တကယ်သင်တန်းတက်လဲဆိုတာ စာရင်းမှတ်ပြီး ယှဉ်ကြည့်ပါ။" },
    }),
    adsScenario({
      want: 'TikTok မှာ စာပို့စုံစမ်းစေချင်တယ်', objective: objective(['Traffic', 'Lead generation', 'Sales'], 1, `${THAI} စာနဲ့ မေးမြန်းစေချင်လို့ Lead generation ကို ရွေးပါတယ်။`), goal: goalStep(LEAD_PLACES, 2, 'အရင် မေးပြီးမှ ဆုံးဖြတ်တတ်တဲ့ ဝယ်သူအတွက် TikTok direct messages ကို ရွေးပါတယ်။', 'Optimization location'),
      audience: [['နေရာ', 'Bangkok'], ['အသက်', '18 နဲ့ အထက်'], ['စိတ်ဝင်စားမှု', 'Education']], audienceText: 'ကိုယ်ပြန်လည်ဖြေဆိုပေးနိုင်တဲ့ ဘာသာစကား အသုံးများရာဒေသကို ရွေးပါ။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'မေးခွန်း ဖြေပြ'], ['ခလုတ်', 'Send message'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ဝယ်သူ မေးတတ်တဲ့ မေးခွန်းကို ဗီဒီယိုမှာ ဖြေပြပါ။',
      people: [['စာပို့တတ်သူ', 90], ['ပညာရေး ကြည့်သူ', 52], ['ကြည့်ရုံသူ', 15]], deliveryText: 'ဆိုင်တွေကို စာပို့တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'chat', label: 'Messages', count: 210, per: 'Cost / message', what: 'စာပို့သူ', next: 'စာပို့သူထဲက စာရင်းပေးသူ ရာနှုန်း တွက်ပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'စာရင်းများပြီး ဖုန်းမကိုင်ဘူး', look: 'Lead quality', fix: 'Form မှာ မေးခွန်း ၁ ခု ထပ်ထည့်ပါ။ ၂၄ နာရီအတွင်း ဆက်သွယ်ပါ။' },
    { sign: 'Form ဖွင့်ပြီး မဖြည့်ဘူး', look: 'Form completion', fix: 'မေးခွန်း လျှော့ပါ။ ဘာရမလဲ အပေါ်ဆုံးမှာ ရေးပါ။' },
    { sign: 'စာရင်း ဈေးကြီးတယ်', look: 'Cost / lead', fix: 'ဗီဒီယို ၃ ပုဒ် ထပ်စမ်းပါ။ Audience ချဲ့ပါ။' },
  ],
};

const APP_GOALS = ['Install', 'In-app event', 'Value'];
const app: Campaign = {
  name: 'App promotion campaign', heading: 'ဖန်တီးပုံ အဆင့်ဆင့်', summary: 'မိုဘိုင်းအက်ပ်ကို ဒေါင်းလုဒ်လုပ်ပြီး အသုံးပြုသူ ပိုများချင်တဲ့အခါ', picture: 'phone', firstChoice: 2,
  question: "အက်ပ်ထည့်သွင်းသူ လိုချင်လား၊ အက်ပ်ထဲမှာ အော်ဒါမှာသူ လိုချင်လား ရွေးပါ။ ဒီသင်ခန်းစာက Ads Manager သုံးလို့ရတဲ့ နိုင်ငံတွေအတွက်ပါ။",
  scenarios: [
    adsScenario({
      want: 'အက်ပ်ဒေါင်းလုဒ်လုပ်သူ ပိုရချင်တယ်', objective: objective(['Traffic', 'App promotion', 'Sales'], 1, `${THAI} အစားအသောက် မှာတဲ့ အက်ပ်ကို ထည့်စေချင်လို့ App promotion ကို ရွေးပါတယ်။`), goal: goalStep(APP_GOALS, 0, 'အခုမှ စလို့ Install ကို ရွေးပါတယ်။ ထည့်သူကို ရေတွက်ဖို့ အက်ပ်ကို Events Manager မှာ ချိတ်ထားရပါမယ်။'),
      audience: [['နေရာ', 'Thailand'], ['ဖုန်း', 'Android'], ['အသက်', '18–44']], audienceText: 'Android နဲ့ iOS ကို campaign ခွဲပါ။ တိုင်းတာပုံ မတူပါဘူး။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'App screen ပြ'], ['ခလုတ်', 'Download'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'App ကို တကယ် သုံးပြတဲ့ screen ထည့်ပါ။',
      people: [['App အသစ် စမ်းတတ်သူ', 88], ['အစားအသောက် ကြည့်သူ', 56], ['App မထည့်တတ်သူ', 9]], deliveryText: 'App ထည့်တတ်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'download', label: 'Installs', count: 350, per: 'Cost / install', what: 'ထည့်သူ', next: 'ထည့်ပြီး ဖွင့်မဖွင့် ဆက်ကြည့်ပါ။' },
    }),
    adsScenario({
      want: 'ပထမဆုံးအော်ဒါတင်သူ ရချင်တယ်', objective: objective(['Traffic', 'App promotion', 'Sales'], 1, `${THAI} App ထည့်ပြီး တကယ် မှာစေချင်လို့ App promotion ကို ရွေးပါတယ်။`), goal: goalStep(APP_GOALS, 1, "အက်ပ်ထည့်ပြီး အော်ဒါပါ မှာစေချင်လို့ In-app event ကို ရွေးပါ။ အက်ပ်ကနေ TikTok ဆီ Event မှတ်တမ်းတွေ ပို့ထားဖို့ လိုပါတယ်။"),
      audience: [['နေရာ', 'Bangkok'], ['ဖုန်း', 'Android'], ['အသက်', '18–44']], audienceText: 'ပို့ဆောင်ပေးနိုင်တဲ့ မြို့ကိုပဲ ရွေးပါတယ်။', bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'မှာပုံ 3 ဆင့်'], ['ကမ်းလှမ်းချက်', 'ပထမ အော်ဒါ လျှော့ဈေး'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ပထမ အော်ဒါ လျှော့ဈေးကို အစမှာ ပြပါ။',
      people: [['Online မှာတတ်သူ', 91], ['App အသစ် စမ်းတတ်သူ', 47], ['ဂိမ်း ကစားသူ', 12]], deliveryText: "အက်ပ်ထည့်ပြီး အော်ဒါမှာနိုင်တဲ့သူတွေကို ပိုရှာပေးပါတယ်။ ဒေါင်းလုဒ်တစ်ကြိမ်အတွက် ဈေးပိုကြီးပေမဲ့ တကယ်သုံးတဲ့သူ ပိုရလာနိုင်ပါတယ်။",
      outcome: { icon: 'bag', label: 'First orders', count: 84, per: 'Cost / order', what: 'ပထမ order', next: 'ဒုတိယ အော်ဒါ ပါ မှာလား စောင့်ကြည့်ပါ။' },
    }),
    adsScenario({
      want: 'တန်ဖိုးမြင့်အော်ဒါတွေ ရချင်တယ်', objective: objective(['Traffic', 'App promotion', 'Sales'], 1, `${THAI} App ထဲက ဝင်ငွေ တိုးချင်လို့ App promotion ကို ရွေးပါတယ်။`), goal: goalStep(APP_GOALS, 2, 'ငွေများများ သုံးမယ့်သူကို ရှာစေချင်လို့ Value ကို ရွေးပါတယ်။ Order တန်ဖိုး မှတ်တမ်း အများကြီး ရှိမှ ပေါ်တတ်ပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['ဖုန်း', 'Android'], ['အသက်', '25–54']], audienceText: "Audience ကို ကျယ်ကျယ်ထားပြီး ဘယ်သူက ဘယ်လောက်ဖိုး ဝယ်နိုင်လဲဆိုတာ TikTok ကို ခန့်မှန်းရှာခိုင်းပါမယ်။", bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', 'မိသားစု set'], ['ခလုတ်', 'Order now'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'တန်ဖိုးများတဲ့ set ကို အဓိက ပြပါ။',
      people: [['ငွေများများ သုံးသူ', 92], ['ပုံမှန် မှာသူ', 55], ['လျှော့ဈေးပဲ ဝယ်သူ', 18]], deliveryText: 'Order တန်ဖိုး များနိုင်သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'bag', label: 'Revenue', count: 60, revenue: 1260, per: 'ROAS', what: 'order', next: 'ကုန်ကျစရိတ် နုတ်ပြီး ကျန်မကျန် တွက်ပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'ထည့်ပြီး မသုံးကြဘူး', look: 'In-app event', fix: 'Goal ကို Install ကနေ In-app event ပြောင်းပါ။' },
    { sign: 'Install ဂဏန်း မကိုက်ဘူး', look: 'Events Manager', fix: "Install နဲ့ Event တွေ မှတ်တမ်းဝင်လား ပြန်စစ်ပါ။ iOS က ရလဒ်တွေက နောက်ကျမှ ပေါ်တတ်ပါတယ်။" },
    { sign: 'Store ရောက်ပြီး မထည့်ဘူး', look: 'Store page', fix: "App Store မှာ ပြထားတဲ့ပုံနဲ့ Review တွေကို ပြန်ကြည့်ပါ။ ကြော်ငြာမှာ ပြောထားတာနဲ့ အက်ပ်ကို တကယ်သုံးတဲ့အခါ ရတာ ကိုက်နေဖို့ လိုပါတယ်။" },
  ],
};

const sales: Campaign = {
  name: 'Sales campaign', summary: 'Website မှာ ဝယ်စေချင်ရင်', picture: 'shirt', firstChoice: 2,
  question: 'ဘယ်လို ဝယ်သူ လိုချင်လဲ။ Pixel တပ်ပြီးမှ သုံးပါ။ Ads Manager ရတဲ့ နိုင်ငံအတွက်ပါ။',
  scenarios: [
    adsScenario({
      want: 'အော်ဒါအရေအတွက် ပိုများချင်တယ်', objective: objective(['Traffic', 'Lead generation', 'Sales'], 2, `${THAI} Website မှာ အင်္ကျီ ဝယ်စေချင်လို့ Sales ကို ရွေးပါတယ်။`), goal: goalStep(['Conversion', 'Value'], 0, 'Order အရေအတွက် များများ လိုချင်လို့ Conversion ကို ရွေးပြီး event မှာ ဝယ်ပြီးတဲ့ event ကို ရွေးပါတယ်။'),
      audience: [['နေရာ', 'Thailand'], ['အသက်', '18–44'], ['စိတ်ဝင်စားမှု', 'မထား']], audienceText: "Pixel မှတ်တမ်းကို သုံးပြီး ဝယ်ဖြစ်နိုင်တဲ့သူတွေ TikTok က ရှာပေးမှာမို့ Audience ကို ကျယ်ကျယ်ထားပါ။", bid: 0, bidText: MAX_TEXT, ad: VIDEO_AD, adText: 'ဝတ်ပြတာ၊ အနီးကပ်ပြတာ၊ ဝယ်သူ ပြောတာ ၃ မျိုး စမ်းပါ။',
      people: [['Online ဝယ်တတ်သူ', 92], ['ဖက်ရှင် ကြည့်သူ', 53], ['ကျော်ကြည့်သူ', 8]], deliveryText: 'ဝယ်နိုင်ခြေ များတဲ့သူကို ဦးစားပေးပါတယ်။',
      outcome: { icon: 'bag', label: 'Purchases', count: 60, per: 'Cost / purchase', what: 'order', next: 'Order တစ်ခုက ရတဲ့ အမြတ်နဲ့ ယှဉ်ပါ။' },
    }),
    adsScenario({
      want: 'Smart+ နဲ့ အလိုအလျောက် စီမံမယ်', type: 2, typeText: 'Audience၊ placement၊ ဗီဒီယို ရွေးတာကို TikTok က လုပ်စေချင်လို့ Smart+ ကို ရွေးပါတယ်။ Placement ကို ကိုယ်တိုင် ရွေးလို့ မရတော့ပါဘူး။', objective: objective(['Traffic', 'Lead generation', 'Sales'], 2, `${THAI} အချိန် မရလို့ အလိုအလျောက် လုပ်စေချင်ပါတယ်။ Sales ကို ရွေးပါတယ်။`), goal: goalStep(['Conversion', 'Value'], 1, 'ဝင်ငွေ များများ လိုချင်လို့ Value ကို ရွေးပါတယ်။ Order တန်ဖိုးကို Pixel နဲ့ ပို့ထားရပါမယ်။'),
      audience: [['နေရာ', 'Thailand'], ['Audience', 'အလိုအလျောက်'], ['Placement', 'အလိုအလျောက်']], audienceText: "နေရာနဲ့ အသက်လို အခြေခံအချက်တွေပဲ သတ်မှတ်ပြီး ကျန်တဲ့ Audience ရွေးတာကို TikTok က လုပ်ပေးပါမယ်။", bid: 0, bidText: MAX_TEXT, ad: [['ဗီဒီယို', '10 ပုဒ်လောက်'], ['AI ပြင်ဆင်မှု', 'စစ်ပြီးမှ ဖွင့်'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: 'ဗီဒီယိုပုံစံ များလေ AI က နှိုင်းယှဉ်စမ်းသပ်နိုင်တာ ပိုများလေပါ။ AI က ပြင်ပေးတဲ့ ပုံစံကို အရင် ကြည့်ပါ။',
      people: [['တန်ဖိုးများ ဝယ်သူ', 90], ['Online ဝယ်တတ်သူ', 66], ['ကျော်ကြည့်သူ', 7]], deliveryText: "ဗီဒီယိုတွေကို လူအုပ်စုအမျိုးမျိုးဆီ စမ်းပြပြီး အဆင်ပြေတဲ့ဗီဒီယိုနဲ့ Audience အတွဲကို ပိုပြပေးပါတယ်။",
      outcome: { icon: 'bag', label: 'Revenue', count: 49, revenue: 1470, per: 'ROAS', what: 'order', next: "ဘယ်ဗီဒီယိုက အော်ဒါရလဲ ကြည့်ပြီး အဲဒီလိုဗီဒီယို ထပ်ဖန်တီးပါ။" },
    }),
    adsScenario({
      want: 'Cart ထည့်ပြီး မဝယ်သူ', objective: objective(['Traffic', 'Lead generation', 'Sales'], 2, `${THAI} ဝယ်ခါနီး ထွက်သွားသူကို ပြန်ခေါ်ချင်လို့ Sales ကို ရွေးပါတယ်။`), goal: goalStep(['Conversion', 'Value'], 0, 'ပြန်လာဝယ်စေချင်လို့ Conversion ကို ရွေးပါတယ်။'),
      audience: [['Custom audience', 'Cart ထည့်သူ'], ['ရက်', 'နောက်ဆုံး 30 ရက်'], ['ဖယ်ထား', 'ဝယ်ပြီးသူ']], audienceText: 'Pixel က မှတ်ထားတဲ့ cart ထည့်သူကို custom audience လုပ်ပါတယ်။ လူ အနည်းဆုံး ၁,၀၀၀ လောက် မရှိရင် ပြရခက်ပါတယ်။', bid: 1, bidText: TARGET_TEXT, ad: [['ဗီဒီယို', 'ဝယ်သူ ပြောပြ'], ['ကမ်းလှမ်းချက်', 'အခမဲ့ ပို့'], ['ဘာသာ', 'ထိုင်း၊ English']], adText: "ပို့ခဘယ်လောက်လဲ၊ လဲလို့ရလား စတဲ့ ဝယ်မယ်မဝယ်ဘူး စဉ်းစားနေစေတဲ့အချက်တွေကို ရှင်းပြပါ။",
      people: [['Cart ထည့်သူ', 94], ['ပစ္စည်း ကြည့်သူ', 40], ['ဝယ်ပြီးသူ', 3]], deliveryText: 'Cart ထည့်ပြီး မဝယ်သေးသူဆီပဲ ပြပါတယ်။ လူနည်းလို့ ဘတ်ဂျက် အကုန် မသုံးနိုင်တာ ပုံမှန်ပါ။',
      outcome: { icon: 'bag', label: 'Purchases', count: 70, per: 'Cost / purchase', what: 'order', next: 'တစ်ယောက်တည်း ခဏခဏ မြင်နေရင် ဗီဒီယို လဲပါ။' },
    }),
  ],
  fixNote: ADS_NOTE,
  fixes: [
    { sign: 'ငွေ မသုံးနိုင်ဘူး', look: 'Bid / Audience', fix: 'Target cost ကို တင်ပါ ဒါမှမဟုတ် Maximum results ပြောင်းပါ။ Audience ချဲ့ပါ။' },
    { sign: 'နှိပ်ပေမဲ့ မဝယ်ဘူး', look: 'Conversion rate', fix: 'Website ဈေးနှုန်း၊ ပို့ခက ဗီဒီယိုနဲ့ တူလား စစ်ပါ။' },
    { sign: 'အစက ကောင်းပြီး ကျသွားတယ်', look: 'Frequency', fix: "ဗီဒီယိုအသစ် ၃ ပုဒ်နဲ့ ထပ်စမ်းပါ။ TikTok မှာ ဗီဒီယိုတူကို ခဏခဏမြင်ရင် လူတွေ မြန်မြန်ပျင်းပြီး ကျော်သွားတတ်ပါတယ်။" },
  ],
};

/* ------------------------------ How-to guides --------------------------- */

const guide = (want: string, icon: Scenario['icon'], to: number, steps: [name: string, level: string, title: string, text: string, body: Body][]): Scenario => ({
  want, icon, counter: { to }, weekly: 0,
  steps: steps.map(([name, level, title, text, body], i) => todo(name, level, title, text, body, i === 9 ? 'Ready' : i === 7 || i === 8 ? 'Testing' : 'Setup')),
});

const COMMON_ACCOUNT: [string, string, string, string, Body][] = [
  ['လုံခြုံရေး', 'Settings ထဲက Security', 'Account ကို ကာကွယ်မယ်', 'ငွေပေးနည်း ချိတ်မှာမို့ 2-step verification ဖွင့်ပါ။ TikTok ဝန်ထမ်းဆိုပြီး ကုဒ် တောင်းရင် မပေးပါနဲ့။', checks('2-step verification', 'ဖုန်းနဲ့ အီးမေးလ် ချိတ်', 'Code မမျှဝေ')],
];
const account: Campaign = {
  name: 'TikTok account', heading: 'ပြင်ဆင်နည်း တဆင့်ချင်း', summary: "ကိုယ်သုံးမယ့်ပုံစံနဲ့ ကိုက်တဲ့အကောင့် ရွေးဖို့", picture: 'office', firstChoice: 2,
  question: 'ဘယ်လို သုံးမလဲ။ မြန်မာမှာ ရောင်းရင် Business Account က အကိုက်ဆုံးပါ။',
  scenarios: [
    guide('Business Account (ဆိုင်)', 'chat', 12, [
      ['ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', 'Promote သုံးဖို့ အသက် ၁၈ နှစ် ပြည့်ပြီးသား ဖြစ်ရပါမယ်။', checks('အသက် 18 ပြည့်ပြီး', 'ဆိုင်သုံး ဖုန်းနံပါတ်', 'ဆိုင် logo နဲ့ အမည်')],
      ['Account ဖွင့်မယ်', 'TikTok app', 'ဆိုင်သုံး အကောင့် သီးသန့် ဖွင့်မယ်', 'ကိုယ်ပိုင် အကောင့်နဲ့ မရောပါနဲ့။ ဆိုင်ဖုန်းနံပါတ်နဲ့ ဖွင့်မှ ဝန်ထမ်း ပြောင်းလည်း ပြဿနာ မရှိပါဘူး။', rows(['Username', 'ဆိုင်အမည်'], ['ဖုန်း', 'ဆိုင်သုံး နံပါတ်'], ['Bio', 'ဘာရောင်းလဲ၊ ပို့ခ'])],
      ['အမျိုးအစား', 'Settings ထဲက Account', 'Business Account ကို ပြောင်းမယ်', 'Get leads (စာ၊ ဖုန်း၊ form) goal တွေအတွက် Business Account လိုပါတယ်။ နောက်မှ Personal ကို ပြန်ပြောင်းလို့လည်း ရပါတယ်။', options(1, 'Personal Account', 'Business Account')],
      ...COMMON_ACCOUNT,
      ['အသံ', 'TikTok app', 'သီချင်း ကန့်သတ်ချက် သိထားမယ်', 'Business Account မှာ လူသိများတဲ့ သီချင်းအများစုကို အသုံးပြုခွင့် မရှိပါဘူး။ Commercial Music Library ထဲက အသံနဲ့ ကိုယ့်အသံကို သုံးပါ။', rows(['သုံးလို့ရ', 'Commercial sounds'], ['သုံးလို့ရ', 'ကိုယ့်အသံ'], ['မရ', 'နာမည်ကြီး သီချင်း'])],
      ['စာလက်ခံမယ်', 'Settings ထဲက Privacy', 'လူတိုင်း စာပို့လို့ ရအောင် ဖွင့်မယ်', 'Direct messages ကို Everyone ထားမှ ဝယ်သူအသစ်က စာပို့လို့ ရပါတယ်။', rows(['Direct messages', 'Everyone'], ['ဖြေမယ့်သူ', 'တာဝန်ခွဲထား'], ['ဖြေချိန်', '9–21 နာရီ'])],
      ['ငွေပေးနည်း', 'Promote', 'ဘာနဲ့ ပေးလို့ရလဲ ကြည့်မယ်', 'ပေါ်လာတဲ့ ငွေပေးနည်းက နိုင်ငံနဲ့ ဖုန်းအလိုက် ကွာပါတယ်။ Coins၊ Apple Pay၊ Google Pay က ၃၀% လောက် အပိုကြေး ပါနိုင်ပါတယ်။', rows(['ကတ်', 'ပေါ်ရင် ဒါသုံး'], ['Coins', 'အပိုကြေး ~30%'], ['Google Pay', 'အပိုကြေး ~30%'])],
      ['ဗီဒီယို တင်မယ်', 'TikTok app', 'ငွေမပေးခင် ဗီဒီယို ၁၀ ပုဒ်လောက် တင်မယ်', "ဘယ်လိုဗီဒီယိုမျိုးကို လူတွေကြိုက်လဲ သိပြီးမှ ငွေသုံးပါ။ ဗီဒီယိုမရှိသလောက်ဖြစ်နေတဲ့ အကောင့်ဆိုရင် လူတွေ ယုံဖို့ခက်နိုင်ပါတယ်။", checks('ပစ္စည်း ပြ 5 ပုဒ်', 'အသုံးပြုနည်း 3 ပုဒ်', 'ဝယ်သူ ပြော 2 ပုဒ်')],
      ['Promote စစ်မယ်', 'ဗီဒီယိုရဲ့ (…) ခလုတ်', 'Promote ခလုတ် ရလား စမ်းမယ်', "ကိုယ့်ဗီဒီယိုမှာ (…) ကို နှိပ်ပြီး Promote ကို ရွေးကြည့်ပါ။ Pay မနှိပ်မချင်း ငွေမဖြတ်ပါဘူး။ ခလုတ်သုံးမရရင် နှိပ်ကြည့်ပြီး ဘာကြောင့်လဲ ဖတ်ပါ။", rows(['နှိပ်ရမှာ', '(…) နှိပ်ပြီး Promote'], ['ကြည့်ရမှာ', 'ရတဲ့ goal တွေ'], ['ငွေ', 'Pay မနှိပ်ရင် မဖြတ်'])],
      ['အသင့်ဖြစ်ပြီ', 'သင် စစ်ရမှာ', 'Promote စလို့ ရပြီ', "အကောင်းဆုံး ဗီဒီယို ၁ ပုဒ်ကို ဘတ်ဂျက် နည်းနည်းနဲ့ စမ်းပါ။ စာလာမေးသူ ရချင်ရင် Promote Leads ကို ဆက်ကြည့်ပါ။", checks('Business Account', 'ဗီဒီယို 10 ပုဒ်', 'Promote ပေါ်ပြီ')],
    ]),
    guide('Personal (creator)', 'person', 25, [
      ['ပြင်ဆင်မယ်', 'မစခင်', 'ဘာအကြောင်း တင်မလဲ ရွေးမယ်', 'ဆိုင်မရှိဘဲ follower နဲ့ ကြည့်သူ တိုးချင်သူအတွက်ပါ။ အကြောင်းအရာ တစ်ခုတည်းကို စွဲစွဲမြဲမြဲ တင်ပါ။', checks('အသက် 18 ပြည့်ပြီး', 'အကြောင်းအရာ 1 ခု', 'ဖုန်း ကင်မရာ')],
      ['Profile', 'TikTok app', 'Profile ကို ရှင်းအောင် လုပ်မယ်', '၃ စက္ကန့်အတွင်း ဘာ အကောင့် လဲ သိရပါစေ။', rows(['ပုံ', 'မျက်နှာ ရှင်းရှင်း'], ['Bio', 'စာကြောင်း 1 ကြောင်း'], ['Pin', 'အကောင်းဆုံး 3 ပုဒ်'])],
      ['အမျိုးအစား', 'Settings ထဲက Account', 'Personal Account ထားမယ်', 'Creator ဆိုရင် Personal နဲ့ ထားလို့ ရပါတယ်။ ကြည့်သူ၊ follower၊ profile goal တွေ သုံးလို့ ရပေမဲ့ Get leads မရပါဘူး။', options(0, 'Personal Account', 'Business Account')],
      ...COMMON_ACCOUNT,
      ['အသံ', 'TikTok app', 'Promote လုပ်မယ့် ဗီဒီယိုမှာ အသံ ဂရုစိုက်မယ်', 'သီချင်း များများ သုံးလို့ ရပေမဲ့ Promote လုပ်ချင်တဲ့ ဗီဒီယိုမှာ commercial sound ဒါမှမဟုတ် ကိုယ့်အသံ ဖြစ်ရပါမယ်။', rows(['ပုံမှန် post', 'သီချင်း သုံးလို့ရ'], ['Promote မယ့် post', 'Commercial sound'], ['အလုံခြုံဆုံး', 'ကိုယ့်အသံ'])],
      ['Privacy', 'Settings ထဲက Privacy', 'Account ကို Public ထားမယ်', 'Private ဗီဒီယိုကို Promote လုပ်လို့ မရပါဘူး။', rows(['Account', 'Public'], ['ဗီဒီယို', 'Everyone'], ['Comment', 'ဖွင့်ထား'])],
      ['ငွေပေးနည်း', 'Promote', 'ဘာနဲ့ ပေးလို့ရလဲ ကြည့်မယ်', 'ပေါ်လာတဲ့ ငွေပေးနည်းက နိုင်ငံနဲ့ ဖုန်းအလိုက် ကွာပါတယ်။ Pay မနှိပ်ခင် အပိုကြေးကို ကြည့်ပါ။', rows(['ကတ်', 'ပေါ်ရင် ဒါသုံး'], ['Coins', 'အပိုကြေး ~30%'], ['Google Pay', 'အပိုကြေး ~30%'])],
      ['ဗီဒီယို တင်မယ်', 'TikTok app', 'ပုံစံ ၃ မျိုး စမ်းတင်မယ်', 'တစ်ပတ်မှာ ၃ ပုဒ်လောက် တင်ပြီး ဘယ်ပုံစံ ကြည့်သူ များလဲ မှတ်ပါ။', checks('ပုံစံ 3 မျိုး', 'တစ်ပတ် 3 ပုဒ်', '2 ပတ် ဆက်တိုက်')],
      ['ရလဒ် ယှဉ်မယ်', 'TikTok Studio', 'အကောင်းဆုံး ဗီဒီယို ရှာမယ်', 'TikTok Studio မှာ ကြည့်ချိန်၊ follow လုပ်သူကို ယှဉ်ပါ။ ရလဒ်အကောင်းဆုံး ဗီဒီယို ၁ ပုဒ်ကို ရွေးပြီး Promote လုပ်ပါ။', rows(['ကြည့်ရမှာ', 'Average watch time'], ['တွဲကြည့်', 'New followers'], ['ရွေးရမှာ', 'အကောင်းဆုံး 1 ပုဒ်'])],
      ['အသင့်ဖြစ်ပြီ', 'သင် စစ်ရမှာ', 'Promote စလို့ ရပြီ', 'More followers နဲ့ စပါ။ LIVE ကို Promote လုပ်ဖို့ follower ၁,၀၀၀ လိုပါတယ်။', checks('Public account', 'အကောင်းဆုံး 1 ပုဒ်', 'Commercial sound')],
    ]),
    guide('Ads Manager (တခြားနိုင်ငံ)', 'check', 3, [
      ['နိုင်ငံ စစ်မယ်', 'မစခင်', 'ကိုယ့်နိုင်ငံ ရမရ အရင် စစ်မယ်', 'မြန်မာက ကိုယ်တိုင် ဖွင့်လို့ရတဲ့ နိုင်ငံစာရင်းမှာ မပါပါဘူး။ ထိုင်း၊ စင်ကာပူလို နိုင်ငံမှာ တကယ် မှတ်ပုံတင်ထားတဲ့ လုပ်ငန်း ရှိမှ သုံးပါ။', rows(['Thailand', 'ဖွင့်လို့ ရ'], ['Singapore', 'ဖွင့်လို့ ရ'], ['Myanmar', 'စာရင်းမှာ မပါ'])],
      ['Business Center', 'business.tiktok.com', 'Business Center ဖွင့်မယ်', 'Ad account၊ TikTok account နဲ့ ဝန်ထမ်းတွေကို တစ်နေရာတည်းက စီမံဖို့ပါ။', rows(['အမည်', 'ကုမ္ပဏီ အမည်ရင်း'], ['Time zone', 'ရောင်းတဲ့ နိုင်ငံ'], ['Email', 'လုပ်ငန်းသုံး'])],
      ['Account', 'Business Center', 'Ad account ဖန်တီးမယ်', 'Admin ကပဲ ကြော်ငြာအကောင့် ဖန်တီးလို့ ရပါတယ်။ ရှိပြီးသား အကောင့် ဆိုရင် ချိတ်ပါ ဒါမှမဟုတ် ခွင့်တောင်းပါ။', options(0, 'Create new ad account', 'Link existing ad account', 'Request access')],
      ['နိုင်ငံနဲ့ ငွေကြေး', 'Ad account', 'နိုင်ငံနဲ့ ငွေကြေး ရွေးမယ်', 'မှတ်ပုံတင်တဲ့ နိုင်ငံက ဘယ်နိုင်ငံတွေကို ကြော်ငြာ ပြလို့ရလဲ ဆုံးဖြတ်ပါတယ်။ အမှန်အတိုင်း ဖြည့်ပါ၊ မှားရင် အကောင့် ပိတ်ခံရနိုင်ပါတယ်။', rows(['Country', 'Thailand'], ['Currency', 'THB'], ['Time zone', 'Bangkok'])],
      ['စာရွက်စာတမ်း', 'Ad account', 'လုပ်ငန်း အတည်ပြုမယ်', "တောင်းထားတဲ့ လုပ်ငန်းမှတ်ပုံတင်စာရွက်စာတမ်းကို တင်ပေးပါ။ စာရွက်ပေါ်က လုပ်ငန်းအမည်နဲ့ ဝက်ဘ်ဆိုက်ကအမည် တူရပါမယ်။", checks('လုပ်ငန်း မှတ်ပုံတင်', 'Website', 'အမည် တူညီ')],
      ['လူ ထည့်မယ်', 'Business Center', 'ဝန်ထမ်းကို တာဝန်အလိုက် အသုံးပြုခွင့်ပေးမယ်', 'Business Center မှာ Standard ပေးပြီး ကြော်ငြာအကောင့်မှာ Operator ပေးရင် ကြော်ငြာ လုပ်လို့ ရပါတယ်။ ကြည့်ရုံဆိုရင် Analyst ပေးပါ။', rows(['ပိုင်ရှင်', 'Admin'], ['ကြော်ငြာ လုပ်သူ', 'Operator'], ['ကြည့်ရုံသူ', 'Analyst'])],
      ['ငွေပေးနည်း', 'Payment', 'ငွေပေးချေနည်း သတ်မှတ်မယ်', 'ရတဲ့ နည်းတွေက မှတ်ပုံတင်တဲ့ နိုင်ငံအလိုက် ကွာပါတယ်။ တစ်ရက်စာ ဘတ်ဂျက် က ad group မှာ $20 ထက် ပိုရလို့ ငွေ ကြိုတွက်ပါ။', rows(['Ad group', '$20 / ရက် ထက် ပို'], ['Campaign', '$50 ထက် ပို'], ['14 ရက် စမ်းရင်', '$280 ထက် ပို'])],
      ['TikTok ချိတ်မယ်', 'Business Center', 'TikTok account ချိတ်မယ်', 'ကိုယ့် ပို့စ်တွေကို Spark Ads အဖြစ် သုံးဖို့ TikTok account ကို ချိတ်ပါ။', rows(['Account', 'ဆိုင် TikTok'], ['ခွင့်', 'ကြော်ငြာ ပြခွင့်'], ['သုံးမယ့်နေရာ', 'Spark Ads'])],
      ['ဘာသာစကား', 'Policy', 'ကြော်ငြာ ဘာသာ စစ်မယ်', 'ပြမယ့်နိုင်ငံ လက်ခံတဲ့ ဘာသာနဲ့ ရိုက်ရပါမယ်။ ထိုင်းမှာဆို ထိုင်းနဲ့ English ပါ။ မြန်မာလို ဗီဒီယိုက ထိုင်းမှာ ပယ်ခံရနိုင်ပါတယ်။', rows(['Thailand', 'ထိုင်း၊ English'], ['စစ်ရမှာ', 'အသံ၊ စာတန်း၊ website'], ['မြန်မာလို', 'ပယ်ခံရနိုင်'])],
      ['အသင့်ဖြစ်ပြီ', 'သင် စစ်ရမှာ', 'Campaign စလို့ ရပြီ', 'Website မှာ ရောင်းရင် Pixel ကို အရင် တပ်ပါ။ ပြီးမှ Sales campaign စပါ။', checks('Ad account အတည်ပြုပြီး', 'ငွေပေးနည်း ထည့်ပြီး', 'TikTok account ချိတ်ပြီး')],
    ]),
  ],
  fixTitle: 'အခက်အခဲ ကြုံရင်', fixNote: 'Ads Manager ဝယ်ပေးမယ်၊ ငှားပေးမယ် ဆိုတဲ့ အကောင့်တွေက ပိတ်ခံရလွယ်ပြီး ငွေဆုံးနိုင်ပါတယ်။',
  fixes: [
    { sign: 'Promote ခလုတ် မတွေ့ဘူး', look: 'TikTok app version', fix: 'App update လုပ်ပါ။ အသက် ၁၈ ပြည့်လား၊ အကောင့် က Public လား စစ်ပါ။ မရသေးရင် TikTok ကို report တင်ပါ။' },
    { sign: 'ငွေပေးလို့ မရဘူး', look: 'Payment method', fix: 'ကတ်မှာ နိုင်ငံခြား ငွေပေးချေမှု ဖွင့်ထားလား ဘဏ်ကို မေးပါ။ တခြား နည်းနဲ့ စမ်းပါ။' },
    { sign: 'Business Account မှာ သီချင်း ပျောက်သွားတယ်', look: 'Sounds', fix: 'ဒါက ပုံမှန်ပါ။ Commercial Music Library ထဲက ရွေးပါ။' },
  ],
};

const videoGuide = (want: string, idea: [string, string][], ideaText: string, hook: [string, string][], hookText: string, shots: string[], shotText: string, end: [string, string][], views: number) => guide(want, 'play', views, [
  ['အကြံ', 'မရိုက်ခင်', 'ဗီဒီယို တစ်ပုဒ်မှာ အချက် တစ်ခုပဲ ပြောမယ်', ideaText, rows(...idea)],
  ['ပထမ 3 စက္ကန့်', 'ရိုက်ကူးရေး', 'ဆက်ကြည့်ချင်အောင် စမယ်', hookText, rows(...hook)],
  ['ရိုက်မယ်', 'ရိုက်ကူးရေး', 'ဘာတွေ ရိုက်မလဲ စာရင်းလုပ်မယ်', shotText, checks(...shots)],
  ['ပုံစံ', 'ရိုက်ကူးရေး', 'ဖုန်းကို ဒေါင်လိုက် ကိုင်ရိုက်မယ်', 'မျက်နှာပြင် အပြည့် ဒေါင်လိုက် ရိုက်ပါ။ စာတန်းကို အောက်ဆုံးနဲ့ ညာဘက်အစွန်မှာ မထားပါနဲ့၊ TikTok ခလုတ်တွေနဲ့ ထပ်ပါတယ်။', rows(['အချိုး', '9:16 ဒေါင်လိုက်'], ['ကြာချိန်', '15–30 စက္ကန့်'], ['စာတန်း', 'အလယ်ပိုင်းမှာ'])],
  ['အသံ', 'တည်းဖြတ်', 'ကြော်ငြာလို့ ရတဲ့ အသံ သုံးမယ်', 'ကိုယ့်အသံနဲ့ ပြောတာ အကောင်းဆုံးပါ။ သီချင်း ထည့်ရင် Commercial Music Library ထဲက ရွေးမှ နောက်မှ Promote လုပ်လို့ ရပါတယ်။', options(0, 'ကိုယ့်အသံ', 'Commercial sound', 'နာမည်ကြီး သီချင်း')],
  ['အဆုံးသတ်', 'တည်းဖြတ်', 'ဘာဆက်လုပ်ရမလဲ ပြောမယ်', 'ကြည့်သူကို လုပ်စေချင်တာ တစ်ခုပဲ ပြောပါ။ ၂ ခု၊ ၃ ခု ပြောရင် ဘာမှ မလုပ်ဖြစ်ကြပါဘူး။', rows(...end)],
  ['Caption', 'တင်ခါနီး', 'လူရှာတဲ့ စာလုံးနဲ့ ရေးမယ်', 'TikTok မှာလည်း လူတွေ ရှာကြလို့ ပစ္စည်းအမည်၊ မြို့နဲ့ ဈေးနှုန်းကို caption မှာ ရေးပါ။ Hashtag ၃ ခုလောက်ပဲ ထည့်ပါ။', rows(['ပစ္စည်းအမည်', 'ထည့်'], ['ဈေးနှုန်း', 'ထည့်'], ['Hashtag', '3 ခုလောက်'])],
  ['အရင် တင်ကြည့်မယ်', 'TikTok app', 'ငွေမပေးဘဲ ၂ ရက် စောင့်ကြည့်မယ်', 'ကြော်ငြာ မလုပ်ခင် ပုံမှန် ပို့စ် အဖြစ် တင်ပါ။ လူကြိုက်မကြိုက် အခမဲ့ သိရပါတယ်။', rows(['ငွေ', 'မသုံးသေး'], ['စောင့်ချိန်', '2 ရက်'], ['ယှဉ်ရမှာ', 'တခြား ဗီဒီယိုနဲ့'])],
  ['ဂဏန်း ဖတ်မယ်', 'TikTok Studio', 'ဘယ်မှာ ထွက်သွားကြလဲ ကြည့်မယ်', "Retention graph မှာ ဘယ်အပိုင်းရောက်ရင် လူတွေ ကြည့်တာရပ်သွားလဲ ကြည့်ပါ။ နောက်ဗီဒီယိုမှာ အဲဒီအပိုင်းကို ပြောင်းရိုက်စမ်းပါ။", rows(['Watch time', 'ပျမ်းမျှ ကြည့်ချိန်'], ['Watched full video', 'အဆုံးထိ ကြည့်သူ'], ['Comment', 'ဈေးမေးသူ ရှိလား'])],
  ['Promote မလား', 'သင် ဆုံးဖြတ်ရမှာ', 'အကောင်းဆုံးကိုပဲ ငွေပေးမယ်', '၅ ပုဒ်မှာ အကောင်းဆုံး ၁ ပုဒ်ကိုပဲ Promote လုပ်ပါ။ ကျန်တာကို ဘာကြောင့် မကောင်းလဲ ကြည့်ပြီး ပြန်ရိုက်ပါ။', checks('တခြားဟာထက် ကြည့်သူများ', 'ဈေးမေးသူ ရှိ', 'Commercial sound')],
]);
const video: Campaign = {
  name: 'ဗီဒီယို ရိုက်နည်း', heading: 'တဆင့်ချင်း', summary: 'ကြော်ငြာအတွက် သင့်တော်တဲ့ ဗီဒီယိုဖန်တီးရန်', picture: 'clapper', firstChoice: 0,
  question: 'TikTok မှာ ဗီဒီယိုက အရေးကြီးဆုံးပါ။ ဘယ်ပုံစံ ရိုက်မလဲ။',
  scenarios: [
    videoGuide('ပစ္စည်း ပြ', [['ပစ္စည်း', 'အင်္ကျီ 1 ထည်'], ['အချက်', 'မတွန့်ဘူး'], ['ဝယ်သူ', 'ရုံးသွားသူ']], "အဝတ်အထည်ဆိုင်အတွက် နမူနာပါ။ “မတွန့်ဘူး” ဆိုတဲ့အချက်ကိုပဲ လက်တွေ့ပြပါမယ်။",
      [['ပြရမှာ', 'အင်္ကျီကို လုံးခြေ'], ['ပြောရမှာ', '"မတွန့်ဘူး၊ ကြည့်"'], ['မလုပ်ရ', 'Logo နဲ့ စ']], 'စကား မပြောခင် လုပ်ပြပါ။ အံ့သြစရာ တစ်ခု မြင်ရရင် ဆက်ကြည့်ကြပါတယ်။', ['လုံးခြေပြီး ပြန်ဖြန့်', 'ဝတ်ပြ ရှေ့နောက်', 'အနီးကပ် အသား'], 'တစ်ခန်းကို ၂–၃ စက္ကန့်ပဲ ရိုက်ပါ။ ခဏခဏ ပြောင်းမှ မပျင်းပါဘူး။', [['ပြောရမှာ', '"စာပို့ပြီး မှာပါ"'], ['ဈေးနှုန်း', 'စာတန်းနဲ့ ပြ'], ['Goal', 'Promote Leads']], 3200),
    videoGuide('လုပ်နည်း ပြ', [['ပစ္စည်း', 'မျက်နှာသစ်ဆေး'], ['အချက်', 'သုံးနည်း မှန်'], ['ဝယ်သူ', 'အသားအရေ ဂရုစိုက်သူ']], 'အသုံးဝင်တဲ့ အကြောင်းကို သင်ပေးရင် သိမ်းထားပြီး မျှဝေကြပါတယ်။ ရောင်းတာက နောက်မှ ပါလာပါတယ်။',
      [['ပြရမှာ', 'အများ မှားတာ'], ['ပြောရမှာ', '"ဒီလို မသုံးနဲ့"'], ['မလုပ်ရ', '"မင်္ဂလာပါ" နဲ့ စ']], 'အမှားကို အရင် ပြရင် ကိုယ်ရော မှားနေလား သိချင်ပြီး ဆက်ကြည့်ပါတယ်။', ['မှားတဲ့ ပုံစံ', 'မှန်တဲ့ 3 ဆင့်', 'သုံးပြီး ရလဒ်'], 'ဆေးလို ပျောက်ကင်းတယ် လို့ မပြောပါနဲ့။ ဆေးဘက်ဆိုင်ရာ အာမခံချက် ပါတဲ့ အလှကုန်ကို မြန်မာမှာ ကြော်ငြာခွင့် မရှိပါဘူး။', [['ပြောရမှာ', '"Follow ထားပါ"'], ['နောက်ပိုင်း', 'အပိုင်း 2'], ['Goal', 'More followers']], 5400),
    videoGuide('ဝယ်သူ ပြော', [['ပြောမယ့်သူ', 'ဝယ်သူ အစစ်'], ['အချက်', 'ဘာကြောင့် ပြန်ဝယ်'], ['ခွင့်ပြုချက်', 'အရင် ယူ']], 'ဆိုင်က ပြောတာထက် ဝယ်သူ ပြောတာကို လူပိုယုံပါတယ်။ ကြော်ငြာမှာ သုံးမယ်ဆိုတာ ကြိုပြောပြီး ခွင့်ယူပါ။',
      [['ပြရမှာ', 'ဝယ်သူ မျက်နှာ'], ['ပြောရမှာ', '"၃ ခါ ပြန်ဝယ်ပြီ"'], ['မလုပ်ရ', 'အတု ဖန်တီး']], 'အကောင်းဆုံး စကားတစ်ခွန်းကို အစမှာ ဖြတ်ထည့်ပါ။', ['ဝယ်သူ စကားပြော', 'ပစ္စည်း သုံးနေတာ', 'Chat မှတ်ချက်'], "ရေးထားတဲ့စာကို ဖတ်ခိုင်းတာထက် မေးခွန်းမေးပြီး သူ့စကားနဲ့ ဖြေခိုင်းပါ။ Chat မှတ်တမ်းပုံ သုံးရင် နာမည်နဲ့ ဖုန်းနံပါတ်ကို ဖုံးထားပါ။", [['ပြောရမှာ', '"Link နှိပ်ပါ"'], ['သက်သေ', 'Order ပုံ'], ['Goal', 'Website visits']], 2600),
  ],
  fixTitle: 'ဗီဒီယို မသွားရင်', fixNote: 'တစ်ပုဒ်တည်းကို မပြင်ဘဲ အသစ် ထပ်ရိုက်တာက ပိုမြန်ပါတယ်။',
  fixes: [
    { sign: 'ပထမ 3 စက္ကန့်မှာ ထွက်ကြတယ်', look: 'Watch time', fix: "ကြည့်ချင်စရာအကောင်းဆုံးအပိုင်းကို အစမှာ ထားပါ။ နှုတ်ဆက်စကားပြောနေတာ ကြာရင် အဲဒီအပိုင်းကို ဖြုတ်ပါ။" },
    { sign: 'ကြည့်ပေမဲ့ comment မရှိဘူး', look: 'Comments', fix: 'အဆုံးမှာ မေးခွန်း တစ်ခု မေးပါ။ ဥပမာ "ဘယ်အရောင် ကြိုက်လဲ"။' },
    { sign: 'ဈေးမေးတာပဲ များတယ်', look: 'Comments', fix: 'ဒါက ကောင်းတဲ့ လက္ခဏာပါ။ ဈေးနှုန်း စာတန်း ထည့်ပြီး Promote Leads လုပ်ပါ။' },
  ],
};

const SPARK_TAIL = (check: string[], numbers: [string, string][]): [string, string, string, string, Body][] => [
  ['ခလုတ်နဲ့ link', 'Ad', 'ဘယ်ကို ပို့မလဲ ထည့်မယ်', 'ခလုတ် စာသားနဲ့ ဝက်ဘ်ဆိုက်လင့်ခ် ထည့်ပါ။ Caption ကို နောက်မှ ပြင်လို့ မရလို့ Publish မနှိပ်ခင် စစ်ပါ။', rows(['Call to action', 'Shop now'], ['Destination', 'ပစ္စည်း စာမျက်နှာ'], ['Caption', 'နောက်မှ ပြင်မရ'])],
  ['Publish', 'Ads Manager', 'Publish all နှိပ်ပြီး စောင့်မယ်', 'Private ဗီဒီယိုကို သုံးရင် Public ဖြစ်သွားပါမယ်။ TikTok က စစ်ပြီးမှ စပြပါတယ်။', checks(...check)],
  ['ပြနေပြီ', 'TikTok စနစ်', 'For You feed မှာ ပြမယ်', 'ပုံမှန် ပို့စ် လိုပဲ ပေါ်ပြီး Sponsored စာတန်း ပါပါတယ်။ နှိပ်ရင် ဝက်ဘ်ဆိုက် ဒါမှမဟုတ် ပို့စ် ပိုင်ရှင်ရဲ့ ပရိုဖိုင်ကို ရောက်ပါတယ်။', rows(['ပေါ်ပုံ', 'ပုံမှန် ပို့စ် လို'], ['စာတန်း', 'Sponsored'], ['အမည်', 'Post ပိုင်ရှင်'])],
  ['ယှဉ်မယ်', 'Ads Manager', 'ရိုးရိုး ကြော်ငြာနဲ့ ယှဉ်မယ်', 'Spark Ads မှာ ရတဲ့ like၊ comment၊ follow က မူရင်း ပို့စ်မှာ ကျန်ခဲ့ပါတယ်။ ဒါက ရိုးရိုး ကြော်ငြာနဲ့ ကွာတဲ့ အချက်ပါ။', rows(...numbers)],
  ['ဆက်သုံးမယ်', 'သင် ဆုံးဖြတ်ရမှာ', 'ကောင်းတဲ့ ပို့စ်ကို ဆက်ချဲ့မယ်', 'ကောင်းနေရင် ဘတ်ဂျက်ကို ၂ ရက်တစ်ခါ နည်းနည်းချင်း တိုးပါ။ ခွင့်ပြုချက် သက်တမ်း မကုန်ခင် သက်တမ်းတိုးပါ။', checks('ရလဒ် ကောင်း', 'ခွင့်ပြုချက် ကျန်', 'Budget နည်းနည်းချင်း တိုး')],
];
const spark: Campaign = {
  name: 'Spark Ads', heading: 'လုပ်နည်း တဆင့်ချင်း', summary: 'တင်ထားပြီးသား ပို့စ်ကို ကြော်ငြာအဖြစ် အသုံးပြုရန်', picture: 'spark', firstChoice: 2,
  question: 'ဘယ်သူ့ ပို့စ်ကို သုံးမလဲ။ Ads Manager ရတဲ့ နိုင်ငံအတွက်ပါ။ မြန်မာမှာ Promote ကို သုံးပါ။',
  scenarios: [
    guide('ကိုယ့် post', 'heart', 480, [
      ['Post ရွေးမယ်', 'TikTok app', 'ကြည့်သူ များတဲ့ ပို့စ် ရွေးမယ်', "ပုံမှန်တင်ထားတုန်း ရလဒ်ကောင်းပြီးသား ပို့စ်ကို ရွေးပါ။ အသံနဲ့သီချင်းကလည်း ကြော်ငြာမှာ သုံးခွင့်ရှိရပါမယ်။", checks('ကြည့်သူ များ', 'Commercial sound', 'Caption မှန်ပြီး')],
      ['Account ချိတ်မယ်', 'Business Center', 'TikTok account ချိတ်မယ်', 'ကိုယ့် TikTok account ကို Business Center မှာ ချိတ်ရင် ပို့စ် တိုင်းကို ကုဒ် မလိုဘဲ သုံးလို့ ရပါတယ်။', rows(['Account', 'ဆိုင် TikTok'], ['ခွင့်', 'ကြော်ငြာ ပြခွင့်'], ['Code', 'မလို'])],
      ['Post ယူပုံ', 'Ads Manager', 'Post ကို ဘယ်ကနေ ယူမလဲ', 'ချိတ်ပြီးသား အကောင့်ထဲက ရွေးပါတယ်။', options(0, 'ချိတ်ထားတဲ့ account', 'Creator ရဲ့ video code', 'Creative library ကနေ တင်')],
      ['Campaign လုပ်မယ်', 'Ads Manager', 'Objective နဲ့ ad group လုပ်မယ်', 'ပုံမှန် campaign လိုပဲ objective၊ targeting၊ ဘတ်ဂျက် ထည့်ပါတယ်။', rows(['Objective', 'Sales'], ['Campaign type', 'Manual'], ['Budget', '$30 / ရက်'])],
      ['Post ထည့်မယ်', 'Ad', 'TikTok posts ထဲက ရွေးမယ်', 'Add videos or images နှိပ်ပြီး TikTok posts tab ထဲက ပို့စ်ကို ရွေးပါ။ ပြီးရင် Confirm နှိပ်ပါ။', rows(['1', 'Add videos or images'], ['2', 'TikTok posts tab'], ['3', 'Confirm'])],
      ...SPARK_TAIL(['Post က Public', 'Link မှန်', 'Caption မှန်'], [['Like၊ comment', 'Post မှာ ကျန်'], ['Follow', 'လုပ်လို့ ရ'], ['Profile', 'ဝင်ကြည့်လို့ ရ']]),
    ]),
    guide('Creator ရဲ့ post', 'heart', 920, [
      ['သဘောတူမယ်', 'မစခင်', 'Creator နဲ့ စာနဲ့ သဘောတူမယ်', 'ဘယ်နှရက် သုံးမလဲ၊ ဘယ်လောက် ပေးမလဲ၊ ဘယ်နိုင်ငံမှာ ပြမလဲ ကြိုပြောပါ။', rows(['ကာလ', '30 ရက်'], ['ကြေး', 'သဘောတူထား'], ['နိုင်ငံ', 'Thailand'])],
      ['Code ထုတ်မယ်', 'Creator ရဲ့ app', 'Creator က video code ထုတ်ပေးမယ်', 'Creator က ဗီဒီယိုမှာ (…) ကို နှိပ်ပြီး Ad settings ကို ဖွင့်ပါတယ်။ ပြီးရင် Generate ကို နှိပ်ပါတယ်။ ခွင့်ပြုရက် ရွေးပြီး ကုဒ်ကို ပို့ပေးပါတယ်။ Password မလိုပါဘူး။', rows(['1', '(…) နှိပ်ပြီး Ad settings'], ['2', 'ခွင့်ပြုရက် ရွေး'], ['3', 'Generate ပြီး Copy'])],
      ['Post ယူပုံ', 'Ads Manager', 'Post ကို ဘယ်ကနေ ယူမလဲ', 'Creator ပေးတဲ့ ကုဒ်နဲ့ ယူပါတယ်။', options(1, 'ချိတ်ထားတဲ့ account', 'Creator ရဲ့ video code', 'Creative library ကနေ တင်')],
      ['Campaign လုပ်မယ်', 'Ads Manager', 'Objective နဲ့ ad group လုပ်မယ်', 'Creator ရဲ့ ပရိသတ်နဲ့ ကိုက်တဲ့ နေရာနဲ့ အသက်ကို ရွေးပါ။', rows(['Objective', 'Sales'], ['Campaign type', 'Manual'], ['Budget', '$30 / ရက်'])],
      ['Code ထည့်မယ်', 'Ad', 'Add post မှာ ကုဒ် ထည့်မယ်', 'TikTok posts tab ထဲက Add post ကို နှိပ်ပြီး ကုဒ် ထည့်ပါ။ တစ်ခါမှာ ကုဒ် ၂၀ အထိ ရပါတယ်။', rows(['1', 'TikTok posts tab'], ['2', 'Add post'], ['3', 'Video code ထည့်'])],
      ...SPARK_TAIL(['Code သက်တမ်း ကျန်', 'Link မှန်', 'Paid partnership ဖော်ပြ'], [['Like၊ comment', 'Creator post မှာ'], ['Follow', 'Creator ဆီ ရောက်'], ['ယုံကြည်မှု', 'ပိုများတတ်']]),
    ]),
    guide('ဗီဒီယို အသစ် တင်မယ်', 'heart', 260, [
      ['ဗီဒီယို ပြင်မယ်', 'မစခင်', 'မတင်ရသေးတဲ့ ဗီဒီယို ပြင်မယ်', 'TikTok မှာ မတင်ရသေးတဲ့ ဗီဒီယိုကို Ads Manager ကနေ အကောင့်ထဲ တင်ပြီး ကြော်ငြာလုပ်တဲ့ နည်းပါ။', checks('ဒေါင်လိုက် 9:16', 'Commercial sound', 'ဘာသာ မှန်')],
      ['Account ချိတ်မယ်', 'Business Center', 'တင်ခွင့် ပေးမယ်', 'Business Center မှာ ချိတ်ထားတဲ့ TikTok account ဆီပဲ တင်လို့ ရပါတယ်။', rows(['Account', 'ဆိုင် TikTok'], ['ခွင့်', 'Post တင်ခွင့်'], ['Code', 'မလို'])],
      ['Post ယူပုံ', 'Ads Manager', 'Post ကို ဘယ်ကနေ ယူမလဲ', 'Creative library ထဲက ဗီဒီယိုကို အကောင့်ထဲ တင်ပါတယ်။', options(2, 'ချိတ်ထားတဲ့ account', 'Creator ရဲ့ video code', 'Creative library ကနေ တင်')],
      ['Campaign လုပ်မယ်', 'Ads Manager', 'Objective နဲ့ ad group လုပ်မယ်', 'ပုံမှန် campaign လိုပဲ ထည့်ပါတယ်။', rows(['Objective', 'Sales'], ['Campaign type', 'Manual'], ['Budget', '$30 / ရက်'])],
      ['ဗီဒီယို ထည့်မယ်', 'Ad', 'Your Library ထဲက ရွေးမယ်', 'Your Library tab ထဲက ဗီဒီယို ရွေးပြီး Identity မှာ ကိုယ့် TikTok account ကို ရွေးပါ။', rows(['1', 'Your Library tab'], ['2', 'Confirm'], ['3', 'Identity: ဆိုင် account'])],
      ...SPARK_TAIL(['Identity မှန်', 'Link မှန်', 'Caption မှန်'], [['Post အသစ်', 'Account မှာ ရှိ'], ['Like၊ comment', 'Post မှာ ကျန်'], ['Follow', 'လုပ်လို့ ရ']]),
    ]),
  ],
  fixTitle: 'အခက်အခဲ ကြုံရင်', fixNote: 'ခွင့်ပြုချက် သက်တမ်း ကုန်ရင် ကြော်ငြာ ရပ်သွားလို့ ရက်ကို မှတ်ထားပါ။',
  fixes: [
    { sign: 'Code မမှန်ဘူး ပေါ်တယ်', look: 'Video code', fix: 'သက်တမ်း ကုန်လား စစ်ပါ။ Creator ကို ကုဒ် အသစ် ထုတ်ခိုင်းပါ။' },
    { sign: 'Caption ပြင်မရဘူး', look: 'Ad details', fix: 'ခွင့်ပြုပြီးရင် ပြင်လို့ မရပါဘူး။ Post အသစ် တင်ရပါမယ်။' },
    { sign: 'Duet၊ Stitch post မရဘူး', look: 'Post type', fix: 'ပါတဲ့ creator အားလုံးရဲ့ ကုဒ် လိုပါတယ်။ ရိုးရိုး ပို့စ် သုံးတာ ပိုလွယ်ပါတယ်။' },
  ],
};

const pixelGuide = (want: string, g: { prep: string[]; prepText: string; method: number; methodText: string; install: Body; installText: string; events: Body; eventsText: string; settings: Body; settingsText: string }) => guide(want, 'check', 4, [
  ['ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', g.prepText, checks(...g.prep)],
  ['Events Manager', 'Ads Manager', 'Events Manager ဖွင့်မယ်', 'Ads Manager ဘယ်ဘက်အပေါ်က menu ကို နှိပ်ပြီး Events Manager ကို ရွေးပါ။ ပြီးရင် Connect data source ကို နှိပ်ပါ။', rows(['1', 'Events Manager'], ['2', 'Connect data source'], ['3', 'Web'])],
  ['ချိတ်မယ့် နည်း', 'Events Manager', 'ဘယ်လို ချိတ်မလဲ ရွေးမယ်', g.methodText, options(g.method, 'Partner setup', 'Manual setup')],
  ['Pixel ဖန်တီးမယ်', 'Events Manager', 'Pixel အမည် ပေးမယ်', 'Website အမည်နဲ့ တူအောင် ပေးပါ။ Website တစ်ခုကို pixel တစ်ခု သုံးပါ။', rows(['Pixel အမည်', 'ဆိုင်အမည်'], ['အများဆုံး', 'စာလုံး 128'], ['Website', '1 ခုကို 1 ခု'])],
  ['Website မှာ တပ်မယ်', 'Website', 'Website နဲ့ ချိတ်မယ်', g.installText, g.install],
  ['Event သတ်မှတ်မယ်', 'Events Manager', 'ဘာတွေ ရေတွက်မလဲ', g.eventsText, g.events],
  ['တန်ဖိုးနဲ့ ခွင့်ပြုချက်', 'Website', 'တန်ဖိုး ပို့ပြီး ခွင့်ပြုချက် ယူမယ်', g.settingsText, g.settings],
  ['စမ်းကြည့်မယ်', 'Test events', 'ဖုန်းနဲ့ စမ်းကြည့်မယ်', 'Test Events မှာ ဝက်ဘ်ဆိုက်လင့်ခ် ထည့်ရင် QR code ထွက်ပါတယ်။ TikTok app နဲ့ scan ဖတ်ပြီး ပစ္စည်းကြည့်၊ cart ထည့်၊ အော်ဒါ စမ်းတင်ပါ။', checks('QR code scan', 'Cart စမ်းထည့်', 'Order စမ်းတင်')],
  ['Diagnostics', 'Events Manager', 'အမှား ရှိမရှိ စစ်မယ်', 'Diagnostics tab မှာ ပြဿနာ ရှိရင် ပြပါတယ်။ Chrome မှာ TikTok Pixel Helper နဲ့လည်း စစ်လို့ ရပါတယ်။', rows(['Events Manager', 'Diagnostics tab'], ['Chrome', 'TikTok Pixel Helper'], ['တိုက်စစ်', 'ဆိုင် အော်ဒါ စာရင်း'])],
  ['ကြော်ငြာမှာ သုံးမယ်', 'Ads Manager', 'Sales campaign နဲ့ ချိတ်မယ်', 'Sales campaign ရဲ့ ad group မှာ ဒီ pixel နဲ့ ဝယ်ပြီးတဲ့ event ကို ရွေးပါ။', rows(['Objective', 'Sales'], ['Data', 'ဒီ pixel'], ['Event', 'ဝယ်ပြီးတဲ့ event'])],
]);
const pixel: Campaign = {
  name: 'TikTok Pixel', heading: 'တပ်ဆင်ချိတ်ဆက်နည်း အဆင့်ဆင့်', summary: "ဘယ်ကြော်ငြာက အော်ဒါရလဲ သိဖို့", picture: 'pixel', firstChoice: 2,
  question: "ဝက်ဘ်ဆိုက်ကို ဘာနဲ့တည်ဆောက်ထားလဲ ရွေးပါ။ Pixel ချိတ်ဖို့ Ads Manager အကောင့် ရှိရပါမယ်။",
  scenarios: [
    pixelGuide('Shopify လို platform', { prep: ['Ads Manager account', 'Shopify admin', 'Website link'], prepText: 'Platform သုံးရင် ကုဒ် မရေးဘဲ ချိတ်လို့ ရပါတယ်။', method: 0, methodText: 'Shopify၊ Google Tag Manager လို platform တွေအတွက် Partner setup ကို ရွေးပါတယ်။', install: rows(['Platform', 'Shopify'], ['ထည့်ရမှာ', 'TikTok app'], ['Code', 'မလို']), installText: 'Shopify မှာ TikTok app ထည့်ပြီး ကိုယ့် ကြော်ငြာအကောင့်နဲ့ pixel ကို ရွေးပါ။ Code ထပ်မထည့်ပါနဲ့၊ ၂ ခါ ရေတွက်သွားပါမယ်။', events: checks('ပစ္စည်း ကြည့်တာ', 'Cart ထည့်တာ', 'ဝယ်တာ'), eventsText: 'Platform က အဓိက event တွေကို အလိုအလျောက် ပို့ပေးတတ်ပါတယ်။ ၃ ခုလုံး ပါလား စစ်ပါ။', settings: rows(['Value', 'Order အတိုင်း'], ['Currency', 'ဆိုင် ငွေကြေး'], ['Privacy policy', 'ရေးထား']), settingsText: 'Order တန်ဖိုး ပါမှ ROAS တွက်လို့ ရပါတယ်။ ကြည့်သူရဲ့ အချက်အလက် စုတာကို privacy policy မှာ ရေးပါ။' }),
    pixelGuide('Code ကိုယ်တိုင် ထည့်မယ်', { prep: ['Ads Manager account', 'Website code ပြင်ခွင့်', 'Website link'], prepText: 'ကိုယ်တိုင် ရေးထားတဲ့ ဝက်ဘ်ဆိုက် အတွက်ပါ။ Code ပြင်နိုင်သူ လိုပါတယ်။', method: 1, methodText: 'ကိုယ်တိုင် ရေးထားတဲ့ ဝက်ဘ်ဆိုက် မို့ Manual setup ကို ရွေးပါတယ်။', install: rows(['ထည့်ရမှာ', 'Base code'], ['နေရာ', '<head> ထဲ'], ['စာမျက်နှာ', 'အကုန်လုံး']), installText: 'Base code ကို copy လုပ်ပြီး စာမျက်နှာတိုင်းရဲ့ <head> ထဲ ထည့်ပါ။ တစ်ခါပဲ ထည့်ပါ။', events: rows(['နည်း', 'Event Builder'], ['Code', 'မရေးလည်း ရ'], ['အရေးကြီးဆုံး', 'ဝယ်ပြီးတဲ့ event']), eventsText: 'Event Builder နဲ့ ဝက်ဘ်ဆိုက် ပေါ်က ခလုတ်ကို နှိပ်ပြပြီး event သတ်မှတ်လို့ ရပါတယ်။ တန်ဖိုး ပြောင်းလဲရင် ကုဒ်နဲ့ ရေးပါ။', settings: rows(['Value', 'Order ပမာဏ'], ['Currency', 'THB'], ['Privacy policy', 'ရေးထား']), settingsText: 'Order ပမာဏကို အတိအကျ ပို့ပါ။ ပုံသေ ဂဏန်း မထည့်ပါနဲ့။ ခွင့်ပြုချက် လိုတဲ့ နိုင်ငံမှာ ခွင့်ပြုပြီးမှ pixel ဖွင့်ပါ။' }),
    pixelGuide('Pixel နဲ့ Events API', { prep: ['Ads Manager account', 'Developer', 'Server ဝင်ခွင့်'], prepText: 'Browser က pixel ကို ပိတ်ထားရင် အော်ဒါ တချို့ ပျောက်ပါတယ်။ Server ကနေပါ ပို့ရင် ပိုပြည့်စုံလို့ TikTok က ၂ ခုလုံး တွဲသုံးဖို့ အကြံပြုပါတယ်။', method: 1, methodText: 'Developer နဲ့ လုပ်မှာမို့ Manual setup ကို ရွေးပါတယ်။ Platform တချို့မှာ Partner setup ကလည်း ၂ ခုလုံး လုပ်ပေးပါတယ်။', install: rows(['Website', 'Pixel base code'], ['Server', 'Events API'], ['Access token', 'လျှို့ဝှက် ထား']), installText: 'Access token ကို server မှာပဲ သိမ်းပါ။ Website code ထဲ ဒါမှမဟုတ် chat ထဲ မထည့်ပါနဲ့။', events: rows(['event', '၂ ဖက် တူ'], ['event_id', '၂ ဖက် တူ'], ['ရေတွက်ပုံ', 'Order 1 ခုကို 1 ခါ']), eventsText: 'Order တစ်ခုကို pixel နဲ့ server ၂ နေရာက ပို့လို့ event_id တူအောင် ထားပါ။ ဒါမှ TikTok က တစ်ခါပဲ ရေတွက်ပါတယ်။', settings: rows(['Value', 'Order ပမာဏ'], ['ဖုန်း၊ email', 'Hash လုပ်ပြီးမှ'], ['ခွင့်ပြုချက်', 'အရင် ယူ']), settingsText: 'ဖုန်းနံပါတ်၊ အီးမေးလ်ကို hash လုပ်ပြီးမှ ပို့ပါ။ ဝယ်သူရဲ့ ခွင့်ပြုချက်ကို အရင် ယူပါ။' }),
  ],
  fixTitle: 'အခက်အခဲ ကြုံရင်', fixNote: 'မြန်မာမှာ Ads Manager မရသေးလို့ ဒါက တခြားနိုင်ငံမှာ ရောင်းသူအတွက်ပါ။',
  fixes: [
    { sign: 'Event မပေါ်ဘူး', look: 'Test Events', fix: 'Ad blocker ပိတ်ပြီး ပြန်စမ်းပါ။ Base code စာမျက်နှာတိုင်း ပါလား စစ်ပါ။' },
    { sign: 'Order ၁ ခုကို ၂ ခါ ရေ', look: 'event_id', fix: 'Platform app နဲ့ ကုဒ် ၂ ခုလုံး ထည့်ထားလား စစ်ပါ။ event_id တူအောင် လုပ်ပါ။' },
    { sign: 'ROAS မပေါ်ဘူး', look: 'Value၊ currency', fix: 'ဝယ်ပြီးတဲ့ event မှာ value နဲ့ currency ပါလား စစ်ပါ။' },
  ],
};

export const tiktokTopics = {
  account, video,
  'promote-views': promoteViews, 'promote-leads': promoteLeads, 'promote-sales': promoteSales,
  reach, videoviews, traffic, community, leads, app, sales, spark, pixel,
};
export type TiktokTopicId = keyof typeof tiktokTopics;
