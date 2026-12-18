/*
 * Content for <CampaignFlow />. Edit text and numbers here; no drawing code.
 *
 * Option names follow Meta's Help Center table of performance goals by
 * objective and conversion location (facebook.com/business/help/416997652473726).
 * Learning phase and budget rules: business/help/112167992830700 and 153514848493595.
 * All results, scores and budgets are made up.
 */

import { LEARNING_TARGET } from './learning';

export type Body =
  /** A radio list in which one option gets picked. */
  | { kind: 'options'; items: string[]; picked: number; note?: string }
  | { kind: 'rows'; items: [label: string, value: string][] }
  | { kind: 'checks'; items: string[] }
  /** Likelihood bars (0-100). The highest one is shown the ad. */
  | { kind: 'people'; items: [label: string, score: number][] }
  /** Results so far against the roughly 50 a week Meta needs. */
  | { kind: 'learning'; count: number }
  /** Cost per result of versions A and B. `winner` is null when it is too close to call. */
  | { kind: 'versus'; costs: [number, number]; winner: 0 | 1 | null }
  /** The third row is highlighted. */
  | { kind: 'result'; items: [label: string, value: number, prefix: string, decimals: number][] };

export interface Step {
  name: string;
  /** Where the choice is made: Campaign, Ad set, Ad ... */
  level: string;
  title: string;
  text: string;
  body: Body;
  status: 'Draft' | 'In review' | 'Learning' | 'Learning limited' | 'Active' | 'Setup' | 'Testing' | 'Ready' | 'Under review' | 'Eligible' | 'Plan' | 'Create' | 'Check' | 'Measure';
  /** Drawing in the middle during this step, instead of the campaign's own. */
  picture?: Campaign['picture'];
}

export interface Scenario {
  /** Button label: what the advertiser wants. */
  want: string;
  icon: 'heart' | 'play' | 'chat' | 'bag' | 'eye' | 'click' | 'form' | 'download' | 'person' | 'check';
  /** Counter under the ad while it is being delivered. Leave out when there is nothing to count. */
  counter?: { to: number; prefix?: string };
  /** Optimization events in the sample week. Decides whether the learning phase completes. */
  weekly: number;
  /** Extra advice when `weekly` is too low. */
  limitedTip?: string;
  /** Eight steps here; `complete` adds the budget level and learning phase, making ten. The ring takes eight or ten. */
  steps: Step[];
}

/** A problem seen in the results, the number that shows it, and what to change. */
export interface Fix { sign: string; look: string; fix: string }

export interface Campaign {
  name: string;
  /** Title text after the name, when the usual one does not fit. */
  heading?: string;
  /** One line for the campaign list. */
  summary: string;
  question: string;
  picture: 'coffee' | 'shirt' | 'bakery' | 'travel' | 'class' | 'phone' | 'cart' | 'versus' | 'bid' | 'catalog' | 'shield' | 'office' | 'pixel' | 'search' | 'keyword' | 'video' | 'display' | 'gallery' | 'channels' | 'promote' | 'live' | 'clapper' | 'spark' | 'message';
  scenarios: Scenario[];
  /** Step (from 0) to jump to when another scenario is picked. Default 2. */
  firstChoice?: number;
  fixes: Fix[];
  /** Heading and intro above `fixes`, when the usual ones do not fit. */
  fixTitle?: string;
  fixNote?: string;
}

const money = (n: number) => `$${n.toFixed(2)}`;
const count = (n: number) => n.toLocaleString('en-US');
const DAYS = 7;

/* ------------------------------ Engagement ------------------------------ */

const ENGAGEMENT_DAILY = 5;
const ENGAGEMENT_SPEND = ENGAGEMENT_DAILY * DAYS;

const engagementScenario = (g: {
  want: string; icon: Scenario['icon']; location: 0 | 1; type: string; goals: string[]; goalText: string;
  ad: [string, string][]; odds: [number, number, number]; deliveryText: string; result: string; results: number; resultText: string;
}): Scenario => ({
  want: g.want,
  icon: g.icon,
  counter: { to: g.results },
  weekly: g.results,
  steps: [
    {
      name: 'Objective', level: 'Campaign', status: 'Draft', title: 'ကြော်ငြာရည်ရွယ်ချက် (Objective) ရွေးမယ်',
      text: "Objective က ဒီ Campaign နဲ့ ဘာရချင်လဲဆိုတာ ရွေးတာပါ။ Objective ၆ မျိုးထဲက ဒီနမူနာမှာ Engagement ကို သုံးပါမယ်။",
      body: { kind: 'options', items: ['Traffic', 'Engagement', 'Sales'], picked: 1 },
    },
    {
      name: 'Conversion location', level: 'Ad set', status: 'Draft', title: "ဘယ်နေရာမှာ တုံ့ပြန်စေချင်လဲ ရွေးမယ်",
      text: `${g.location === 0 ? "ကြော်ငြာပေါ်မှာ Like / Comment လုပ်စေချင်လို့ On your ad" : 'Messenger လို အက်ပ်ထဲမှာ စကားပြောစေချင်လို့ Messaging apps'} ကို ရွေးပြီး အမျိုးအစားမှာ ${g.type} ကို ရွေးပါ။ ဒီနေရာမှာ ဘာရွေးထားလဲဆိုတာပေါ်မူတည်ပြီး နောက်မှာ ရွေးလို့ရတဲ့ Performance goal တွေ ကွာသွားပါမယ်။`,
      body: { kind: 'options', items: ['On your ad', 'Messaging apps', 'Website'], picked: g.location, note: g.type },
    },
    {
      name: 'Performance goal', level: 'Ad set', status: 'Draft', title: "Performance goal ရွေးမယ်", text: g.goalText,
      body: { kind: 'options', items: g.goals, picked: 0 },
    },
    {
      name: "Audience နဲ့ ဘတ်ဂျက်", level: 'Ad set', status: 'Draft', title: "ဘယ်သူတွေကို ပြမလဲ၊ ဘတ်ဂျက်ဘယ်လောက်သုံးမလဲ သတ်မှတ်မယ်",
      text: `ဘယ်သူတွေကို ပြမလဲ၊ ဘယ်နေရာတွေမှာ ပြမလဲ၊ ဘတ်ဂျက်ဘယ်လောက် သုံးမလဲ သတ်မှတ်ပါ။ တစ်ရက် $${ENGAGEMENT_DAILY} နဲ့ ${DAYS} ရက်ဆိုရင် စုစုပေါင်း $${ENGAGEMENT_SPEND} ပါ။`,
      body: { kind: 'rows', items: [['Audience', 'ရန်ကုန်၊ အသက် 18–35'], ['Placements', 'Feed, Reels, Stories'], ['Budget', `$${ENGAGEMENT_DAILY} × ${DAYS} ရက်`]] },
    },
    {
      name: 'ကြော်ငြာ', level: 'Ad', status: 'Draft', title: 'ကြော်ငြာ ထည့်ပြီး Publish နှိပ်မယ်',
      text: "ကြော်ငြာမှာ သုံးမယ့်ပုံ ဒါမှမဟုတ် ဗီဒီယိုနဲ့ စာသားကို ထည့်ပါ။ Like လိုချင်တာလား၊ စာလာမေးစေချင်တာလားဆိုတာနဲ့ ကိုက်အောင် အကြောင်းအရာကို ပြင်ဆင်ပါ။",
      body: { kind: 'rows', items: g.ad },
    },
    {
      name: 'Review', level: 'Meta စနစ်', status: 'In review', title: 'Meta က စစ်ဆေးမယ်',
      text: "Meta က ပုံ၊ ဗီဒီယိုနဲ့ စာသားတွေ မူဝါဒနဲ့ ကိုက်မကိုက် စစ်ပါမယ်။ ပုံမှန်အားဖြင့် ၂၄ နာရီအတွင်း စစ်ပြီး အတည်ပြုပြီးမှ ကြော်ငြာစပြပါမယ်။",
      body: { kind: 'checks', items: ['ပုံ၊ ဗီဒီယိုနဲ့ စာသား', 'Audience သတ်မှတ်ချက်', "ကြော်ငြာပြဖို့ ခွင့်ပြုချက်"] },
    },
    {
      name: 'ဘယ်သူ့ကို ပြမလဲ', level: 'Meta စနစ်', status: 'Active', title: "ကိုယ်ရွေးထားတဲ့ Goal နဲ့ ကိုက်မယ့်သူတွေကို ပြမယ်",
      text: `${g.deliveryText} ဘယ်ကြော်ငြာကို ပြမလဲဆိုတာ လေလံနဲ့ ဆုံးဖြတ်ပါတယ်။ Bid ဘယ်လောက်ပေးထားလဲ၊ ကြည့်မယ့်သူက တုံ့ပြန်နိုင်ခြေရှိလား၊ ကြော်ငြာက အရည်အသွေးကောင်းလားဆိုတာတွေကို Meta က ထည့်တွက်ပါတယ်။`,
      body: { kind: 'people', items: [['Like လုပ်တတ်သူ', g.odds[0]], ['ဗီဒီယို ကြည့်တတ်သူ', g.odds[1]], ['စာပို့တတ်သူ', g.odds[2]]] },
    },
    {
      name: 'ရလဒ်', level: "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", status: 'Active', title: "ဘာရလာလဲ ကြည့်ပြီး လိုတာပြင်မယ်",
      text: `$${ENGAGEMENT_SPEND} သုံးပြီး ${g.resultText} ${count(g.results)} ရလို့ တစ်ခုကို ${money(ENGAGEMENT_SPEND / g.results)} ကျပါတယ်။ Ads Manager ရဲ့ Results မှာ ကိုယ်ရွေးထားတဲ့ Performance goal အတွက် ရတဲ့ရလဒ်ကို ပြပါတယ်။`,
      body: { kind: 'result', items: [['Amount spent', ENGAGEMENT_SPEND, '$', 0], [`Results (${g.result})`, g.results, '', 0], ['Cost per result', ENGAGEMENT_SPEND / g.results, '$', 2]] },
    },
  ],
});

const engagement: Campaign = {
  name: 'Engagement campaign',
  summary: "Like / Comment၊ စာလာမေးသူ ဒါမှမဟုတ် ဗီဒီယိုကြည့်သူ ပိုလိုချင်တဲ့အခါ",
  question: "ကော်ဖီဆိုင်အတွက် ဘာရလဒ်လိုချင်လဲ ရွေးကြည့်ပါ။ ရွေးလိုက်တာအလိုက် Performance goal ဘယ်လိုပြောင်းသွားလဲ ကြည့်နိုင်ပါတယ်။",
  picture: 'coffee',
  fixes: [
    { sign: 'မြင်ပေမဲ့ မတုံ့ပြန်ကြ', look: 'Reach နဲ့ Post engagements', fix: "ပုံ ဒါမှမဟုတ် ပထမစာကြောင်းကို အရင်ပြောင်းစမ်းပါ။ လူတွေ ဝင်ဖြေချင်မယ့် ရိုးရိုးမေးခွန်းတစ်ခု ထည့်ကြည့်ပါ။" },
    { sign: 'စာလာမေးပေမဲ့ မဝယ်ကြ', look: 'Conversations နဲ့ အော်ဒါ အရေအတွက်', fix: "ဈေးနှုန်းကို ကြော်ငြာထဲမှာ တစ်ခါတည်း ရေးထားပါ။ စာလာမေးရင် အချိန်မီ ပြန်ဖြေပေးပါ။" },
    { sign: 'Like တက်ပေမဲ့ ရောင်းအား မတက်', look: 'ရွေးထားတဲ့ performance goal', fix: "ဒီ Goal က Like လုပ်နိုင်တဲ့သူတွေကို ရှာပေးတာပါ။ တကယ်ဝယ်မယ့်သူ လိုချင်ရင် Sales campaign ကို စဉ်းစားပါ။" },
  ],
  scenarios: [
    engagementScenario({
      want: 'ပို့စ်မှာ Like နဲ့ Comment ပိုရချင်တယ်', icon: 'heart', location: 0, type: 'Post engagement',
      goals: ['Maximize engagement with a post', 'Maximize daily unique reach', 'Maximize number of impressions'],
      goalText: "Like၊ Comment၊ Share ပိုရချင်လို့ Maximize engagement with a post ကို ရွေးပါ။ Reach ကို ရွေးထားရင်တော့ Like များဖို့ထက် လူများများဆီ ရောက်ဖို့ကို ဦးစားပေးပါမယ်။",
      ad: [['Format', 'ပုံ'], ['စာသား', "လူတွေ ဝင်ဖြေချင်မယ့် မေးခွန်း"], ['Page', 'မနက်ခင်း ကော်ဖီ']],
      odds: [72, 34, 26], deliveryText: 'Like၊ comment လုပ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'Post engagements', results: 1750, resultText: 'Like၊ comment၊ share စတဲ့ တုံ့ပြန်မှု',
    }),
    engagementScenario({
      want: 'ဗီဒီယို ကြည့်စေချင်တယ်', icon: 'play', location: 0, type: 'Video views',
      goals: ['Maximize ThruPlay views', 'Maximize 2-second continuous video views'],
      goalText: "ဗီဒီယိုကို ဆုံးအောင် ဒါမှမဟုတ် အနည်းဆုံး ၁၅ စက္ကန့် ကြည့်စေချင်ရင် ThruPlay ကို ရွေးပါ။ ခဏလေး ကြည့်ရုံပဲ လိုချင်ရင် 2-second ကို ရွေးပါ။",
      ad: [['Format', 'ဗီဒီယို'], ['အစ ၃ စက္ကန့်', 'စိတ်ဝင်စားစရာ ပြ'], ['Page', 'မနက်ခင်း ကော်ဖီ']],
      odds: [31, 76, 24], deliveryText: 'ဗီဒီယို ဆုံးအောင် ကြည့်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'ThruPlays', results: 3500, resultText: 'ဗီဒီယို ကြည့်မှု',
    }),
    engagementScenario({
      want: "Chat မှာ စာလာမေးသူ ပိုရချင်တယ်", icon: 'chat', location: 1, type: 'Click to message',
      goals: ['Maximize number of conversations', 'Maximize number of leads through messaging', 'Maximize number of link clicks'],
      goalText: "Messenger မှာ စာလာမေးစေချင်လို့ Maximize number of conversations ကို ရွေးပါ။ Link clicks ကို ရွေးရင်တော့ နှိပ်ကြည့်ပြီး စာမပို့တဲ့သူတွေပါ ရလာနိုင်ပါတယ်။",
      ad: [['Format', 'ပုံ'], ['ခလုတ်', 'Send message'], ['Page', 'မနက်ခင်း ကော်ဖီ']],
      odds: [33, 22, 70], deliveryText: 'ဆိုင်တွေဆီ စာပို့လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'Conversations', results: 70, resultText: "Chat အသစ်",
    }),
  ],
};

/* --------------------------------- Sales -------------------------------- */

const SALES_DAILY = 10;
const SALES_SPEND = SALES_DAILY * DAYS;
const WEBSITE_GOALS = ['Maximize number of conversions', 'Maximize value of conversions', 'Maximize number of landing page views'];

const salesScenario = (g: {
  want: string; counter: Scenario['counter']; weekly: number; limitedTip?: string; location: 0 | 1; locationText: string; goals: string[]; goal: number; goalText: string;
  event: Pick<Step, 'name' | 'title' | 'text' | 'body'>; button: string; people: [string, number][]; deliveryText: string;
  result: [string, number, string, number][]; resultText: string;
}): Scenario => ({
  want: g.want,
  icon: 'bag',
  counter: g.counter,
  weekly: g.weekly,
  limitedTip: g.limitedTip,
  steps: [
    {
      name: 'Objective', level: 'Campaign', status: 'Draft', title: 'ကြော်ငြာရည်ရွယ်ချက် (Objective) ရွေးမယ်',
      text: "အော်ဒါပိုရချင်လို့ Sales ကို ရွေးပါ။ Like နဲ့ စာလာမေးသူ လိုချင်တာဆိုရင်တော့ Engagement ကို ရွေးနိုင်ပါတယ်။",
      body: { kind: 'options', items: ['Engagement', 'Leads', 'Sales'], picked: 2 },
    },
    {
      name: 'Conversion location', level: 'Ad set', status: 'Draft', title: 'ဘယ်မှာ ရောင်းမလဲ ရွေးမယ်',
      text: `${g.locationText} ဒီနေရာမှာ ဘာရွေးထားလဲဆိုတာပေါ်မူတည်ပြီး နောက်မှာ ရွေးလို့ရတဲ့ Performance goal တွေ ကွာသွားပါမယ်။`,
      body: { kind: 'options', items: ['Website', 'Messaging apps', 'App'], picked: g.location, note: g.location === 1 ? 'Messenger' : undefined },
    },
    {
      name: 'Performance goal', level: 'Ad set', status: 'Draft', title: "Performance goal ရွေးမယ်", text: g.goalText,
      body: { kind: 'options', items: g.goals, picked: g.goal },
    },
    { level: 'Ad set', status: 'Draft', ...g.event },
    {
      name: "Audience နဲ့ ဘတ်ဂျက်", level: 'Ad set', status: 'Draft', title: "ဘယ်သူတွေကို ပြမလဲ၊ ဘတ်ဂျက်ဘယ်လောက်သုံးမလဲ သတ်မှတ်မယ်",
      text: `ပို့ပေးနိုင်တဲ့ မြို့တွေကိုပဲ ရွေးပါ။ တစ်ရက် $${SALES_DAILY} နဲ့ ${DAYS} ရက်ဆိုရင် စုစုပေါင်း $${SALES_SPEND} ပါ။`,
      body: { kind: 'rows', items: [['Audience', 'ရန်ကုန်၊ မန္တလေး၊ 20–45'], ['Placements', 'Feed, Reels, Stories'], ['Budget', `$${SALES_DAILY} × ${DAYS} ရက်`]] },
    },
    {
      name: 'ကြော်ငြာနဲ့ Review', level: 'Ad', status: 'In review', title: 'ကြော်ငြာ ထည့်ပြီး Publish နှိပ်မယ်',
      text: "ပစ္စည်းပုံ၊ ဈေးနှုန်းနဲ့ နှိပ်စေချင်တဲ့ခလုတ်ကို ထည့်ပါ။ Publish နှိပ်ပြီးရင် Meta က မူဝါဒနဲ့ ကိုက်မကိုက် စစ်ပါမယ်။ ပုံမှန်အားဖြင့် ၂၄ နာရီအတွင်း ပြီးပါတယ်။",
      body: { kind: 'rows', items: [['Format', 'ပစ္စည်းပုံနဲ့ ဈေးနှုန်း'], ['ခလုတ်', g.button], ['Meta review', '၂၄ နာရီခန့်အတွင်း']] },
    },
    {
      name: 'ဘယ်သူ့ကို ပြမလဲ', level: 'Meta စနစ်', status: 'Active', title: "ကိုယ်ရွေးထားတဲ့ Goal နဲ့ ကိုက်မယ့်သူတွေကို ပြမယ်",
      text: `${g.deliveryText} ဘယ်ကြော်ငြာကို ပြမလဲဆိုတာ လေလံနဲ့ ဆုံးဖြတ်ပါတယ်။ Bid ဘယ်လောက်ပေးထားလဲ၊ ကြည့်မယ့်သူက ဝယ်ဖြစ်နိုင်လား၊ ကြော်ငြာက အရည်အသွေးကောင်းလားဆိုတာတွေကို Meta က ထည့်တွက်ပါတယ်။`,
      body: { kind: 'people', items: g.people },
    },
    { name: 'ရလဒ်', level: "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", status: 'Active', title: "ဘာရလာလဲ ကြည့်ပြီး လိုတာပြင်မယ်", text: g.resultText, body: { kind: 'result', items: g.result } },
  ],
});

/** Purchases and total order value per example, so every ratio is derived. */
const ORDERS = { most: { n: 14, value: 210 }, value: { n: 10, value: 280 }, chat: { n: 10, value: 140 } };

const sales: Campaign = {
  name: 'Sales campaign',
  summary: "အော်ဒါပိုရချင်တဲ့အခါ",
  question: "အဝတ်အထည်ဆိုင်အတွက် ဘယ်လိုရောင်းချင်လဲ ရွေးကြည့်ပါ။ ရွေးလိုက်တာအလိုက် Performance goal နဲ့ မှတ်တမ်းတင်ရမယ့် Event ဘယ်လိုပြောင်းသွားလဲ ကြည့်နိုင်ပါတယ်။",
  picture: 'shirt',
  fixes: [
    { sign: 'မြင်ပေမဲ့ မနှိပ်ကြ', look: 'CTR (link click-through rate)', fix: 'ပစ္စည်းပုံနဲ့ ဈေးနှုန်း ပြပုံကို အရင်လဲပါ။ Audience ကို နောက်မှ ပြင်ပါ။' },
    { sign: 'Cart ထဲ ထည့်ပေမဲ့ မဝယ်ကြ', look: 'Add to cart နဲ့ Purchases', fix: "ပို့ခကြီးနေလား၊ ငွေပေးချေရတာ ခက်လား၊ အော်ဒါဖောင်ဖြည့်ရတာ အဆင်ပြေလား စစ်ပါ။ အော်ဒါနည်းတာက ကြော်ငြာကြောင့်တင် မဟုတ်ဘဲ ဝယ်ယူရခက်နေတာကြောင့်လည်း ဖြစ်နိုင်ပါတယ်။" },
    { sign: 'ရောင်းရပေမဲ့ မမြတ်', look: 'ROAS နဲ့ တစ်ခုချင်း အမြတ်', fix: "ROAS 1 ဆိုရင် ကြော်ငြာဖိုးသုံးသလောက် ရောင်းရတာပါ။ ပစ္စည်းအရင်းနဲ့ တခြားကုန်ကျစရိတ်တွေ မနုတ်ရသေးလို့ အမြတ်ရပြီလို့ မဆိုနိုင်ပါဘူး။ အရင်းကိုပါ ထည့်တွက်ပြီး တန်ဖိုးပိုများတဲ့ ပစ္စည်းအတွဲတွေနဲ့ စမ်းကြည့်ပါ။" },
  ],
  scenarios: [
    salesScenario({
      want: 'ဝက်ဘ်ဆိုက်မှာ အော်ဒါတင်သူ ပိုများချင်တယ်', counter: { to: ORDERS.most.n }, weekly: ORDERS.most.n, limitedTip: 'Purchase အစား Add to cart လို ပိုဖြစ်လွယ်တဲ့ event ကို ခဏ သုံးတာလည်း ရပါတယ်။', location: 0,
      locationText: 'ဝယ်သူက ဝက်ဘ်ဆိုက်မှာ အော်ဒါ တင်မှာမို့ Website ကို ရွေးပါတယ်။',
      goals: WEBSITE_GOALS, goal: 0,
      goalText: "အော်ဒါများများ ရချင်လို့ Maximize number of conversions ကို ရွေးပါ။ Landing page views ကို ရွေးရင် ဝင်ကြည့်သူ များလာပေမဲ့ အော်ဒါလိုက်တက်မယ်လို့ မဆိုနိုင်ပါဘူး။",
      event: {
        name: 'Pixel နဲ့ Event', title: "ဘာလုပ်တာကို မှတ်တမ်းတင်မလဲ Conversion event ရွေးမယ်",
        text: "ဝက်ဘ်ဆိုက်မှာ ဝယ်ယူမှုတွေကို Meta သိအောင် Pixel ချိတ်ထားဖို့ လိုပါတယ်။ အော်ဒါရချင်လို့ Purchase ကို ရွေးပါ။",
        body: { kind: 'options', items: ['View content', 'Add to cart', 'Purchase'], picked: 2 },
      },
      button: 'Shop now',
      people: [['ကြည့်ရုံ ကြည့်သူ', 22], ['Link နှိပ်ရုံ နှိပ်သူ', 38], ['ဝယ်လေ့ရှိသူ', 74]],
      deliveryText: 'Online မှာ ဝယ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: [['Amount spent', SALES_SPEND, '$', 0], ['Results (Purchases)', ORDERS.most.n, '', 0], ['Cost per result', SALES_SPEND / ORDERS.most.n, '$', 2]],
      resultText: `$${SALES_SPEND} သုံးပြီး order ${ORDERS.most.n} ခု ရလို့ တစ်ခုကို ${money(SALES_SPEND / ORDERS.most.n)} ကျပါတယ်။ အရှုံးမပေါ်ဖို့ အော်ဒါတစ်ခုက ကျန်တဲ့အမြတ်ဟာ အဲဒီအော်ဒါရဖို့ ကုန်တဲ့ကြော်ငြာဖိုးထက် များရပါမယ်။`,
    }),
    salesScenario({
      want: 'ဝက်ဘ်ဆိုက်က ရောင်းရငွေ ပိုများချင်တယ်', counter: { to: ORDERS.value.value, prefix: '$' }, weekly: ORDERS.value.n, location: 0,
      locationText: 'ဝယ်သူက ဝက်ဘ်ဆိုက်မှာ အော်ဒါ တင်မှာမို့ Website ကို ရွေးပါတယ်။',
      goals: WEBSITE_GOALS, goal: 1,
      goalText: "အော်ဒါအရေအတွက်ထက် ရောင်းရငွေ ပိုတက်ချင်လို့ Maximize value of conversions ကို ရွေးပါ။ အော်ဒါနည်းနိုင်ပေမဲ့ တစ်အော်ဒါချင်း ဝယ်တဲ့တန်ဖိုး ပိုများလာနိုင်ပါတယ်။",
      event: {
        name: 'Pixel နဲ့ Event', title: 'Purchase event နဲ့ ဈေးနှုန်း ပို့မယ်',
        text: "Purchase event ပို့တဲ့အခါ ဘယ်လောက်ဖိုး ဝယ်သွားလဲဆိုတာပါ Meta ဆီ ပို့ရပါမယ်။ ဝယ်ယူမှုမှတ်တမ်း လုံလုံလောက်လောက်ရှိမှ ဒီ Goal ကို သုံးလို့ရပါတယ်။",
        body: { kind: 'rows', items: [['Dataset', 'Meta Pixel'], ['Conversion event', 'Purchase'], ['Order တန်ဖိုး', 'event နဲ့အတူ ပို့']] },
      },
      button: 'Shop now',
      people: [['ကြည့်ရုံ ကြည့်သူ', 18], ['တစ်ထည်တည်း ဝယ်သူ', 46], ['များများ ဝယ်သူ', 75]],
      deliveryText: 'တစ်ခါဝယ်ရင် များများ ဝယ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: [['Amount spent', SALES_SPEND, '$', 0], ['Purchase value', ORDERS.value.value, '$', 0], ['ROAS', ORDERS.value.value / SALES_SPEND, '', 2]],
      resultText: `$${SALES_SPEND} သုံးပြီး order ${ORDERS.value.n} ခုကနေ $${ORDERS.value.value} ရောင်းရပါတယ်။ ROAS ${(ORDERS.value.value / SALES_SPEND).toFixed(2)} ဆိုတာ ကြော်ငြာဖိုး $1 တိုင်းအတွက် $${ORDERS.value.value / SALES_SPEND} ရောင်းရတာပါ။`,
    }),
    salesScenario({
      want: 'Messenger ကနေ ရောင်းချင်တယ်', counter: { to: ORDERS.chat.n }, weekly: ORDERS.chat.n, limitedTip: 'Order နည်းသေးရင် conversations goal နဲ့ အရင်စတာလည်း ရပါတယ်။', location: 1,
      locationText: "ဝက်ဘ်ဆိုက်မရှိဘဲ Chat ကနေ အော်ဒါယူမှာမို့ Messaging apps ကို ရွေးပါ။",
      goals: ['Maximize number of purchases through messaging', 'Maximize number of conversions', 'Maximize number of link clicks'], goal: 0,
      goalText: "Chat မှာ တကယ်ဝယ်ဖြစ်မယ့်သူတွေ ရှာချင်လို့ Maximize number of purchases through messaging ကို ရွေးပါ။",
      event: {
        name: 'Order မှတ်တမ်း', title: 'Chat ထဲက အော်ဒါကို မှတ်မယ်',
        text: "Chat ကနေ ရောင်းရတိုင်း Meta Business Suite မှာ အော်ဒါလုပ်ပြီး စာရင်းမှတ်ပါ။ ရက် ၃၀ အတွင်း ၅ ခုလောက် မှတ်တမ်းရှိမှ ဒီ Goal ကို သုံးလို့ရပါတယ်။ မှတ်တမ်းမရှိသေးရင် Engagement မှာ စာလာမေးသူ ရှာတဲ့ Goal နဲ့ အရင်စနိုင်ပါတယ်။",
        body: { kind: 'rows', items: [['Event', 'Purchase'], ['ဘယ်မှာ မှတ်မလဲ', 'Meta Business Suite'], ['လိုအပ်ချက်', 'ရက် ၃၀ အတွင်း ၅ ခုလောက်']] },
      },
      button: 'Send message',
      people: [['ကြည့်ရုံ ကြည့်သူ', 20], ['မေးရုံ မေးသူ', 41], ['Chat ကနေ ဝယ်သူ', 72]],
      deliveryText: 'Messenger ကနေ ဝယ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: [['Amount spent', SALES_SPEND, '$', 0], ['Results (Purchases)', ORDERS.chat.n, '', 0], ['Cost per result', SALES_SPEND / ORDERS.chat.n, '$', 2]],
      resultText: `$${SALES_SPEND} သုံးပြီး chat ကနေ order ${ORDERS.chat.n} ခု ရလို့ တစ်ခုကို ${money(SALES_SPEND / ORDERS.chat.n)} ကျပါတယ်။ စာပြန်မြန်လေ ဝယ်သူ လက်လွတ်တာ နည်းလေပါ။`,
    }),
  ],
};

/* ------------- Steps shared by the four campaigns below ------------- */

const OBJECTIVES = ['Awareness', 'Traffic', 'Engagement', 'Leads', 'App promotion', 'Sales'];

const objectiveStep = (name: string, text: string): Step => {
  const at = OBJECTIVES.indexOf(name);
  const from = Math.min(Math.max(at - 1, 0), OBJECTIVES.length - 3); // the card fits three
  return { name: 'Objective', level: 'Campaign', status: 'Draft', title: 'ကြော်ငြာရည်ရွယ်ချက် (Objective) ရွေးမယ်', text, body: { kind: 'options', items: OBJECTIVES.slice(from, from + 3), picked: at - from } };
};
const locationStep = (items: string[], picked: number, text: string): Step => ({
  name: 'Conversion location', level: 'Ad set', status: 'Draft', title: "ကြော်ငြာကြည့်ပြီး ဘယ်နေရာမှာ ဆက်လုပ်စေချင်လဲ ရွေးမယ်",
  text: `${text} ဒီနေရာမှာ ဘာရွေးထားလဲဆိုတာပေါ်မူတည်ပြီး နောက်မှာ ရွေးလို့ရတဲ့ Performance goal တွေ ကွာသွားပါမယ်။`, body: { kind: 'options', items, picked },
});
const goalStep = (goals: string[], picked: number, text: string): Step => ({
  name: 'Performance goal', level: 'Ad set', status: 'Draft', title: "Performance goal ရွေးမယ်", text, body: { kind: 'options', items: goals, picked },
});
const audienceStep = (audience: string, age: string, text: string): Step => ({
  name: 'Audience', level: 'Ad set', status: 'Draft', title: "ကြော်ငြာပြသမယ့် Audienceကို သတ်မှတ်မယ်", text,
  body: { kind: 'rows', items: [['နေရာ', audience], ['အသက်', age], ['Placements', 'Feed, Reels, Stories']] },
});
const budgetStep = (daily: number, extra = ''): Step => ({
  name: "ဘတ်ဂျက်နဲ့ ပြမယ့်ရက်", level: 'Ad set', status: 'Draft', title: "ဘတ်ဂျက်ဘယ်လောက်နဲ့ ဘယ်နှရက်ပြမလဲ သတ်မှတ်မယ်",
  text: `တစ်ရက် $${daily} နဲ့ ${DAYS} ရက်ဆိုရင် စုစုပေါင်း $${daily * DAYS} ပါ။${extra}`,
  body: { kind: 'rows', items: [['Daily budget', `$${daily}`], ['Schedule', `${DAYS} ရက်`], ['စုစုပေါင်း', `$${daily * DAYS}`]] },
});
const audienceBudgetStep = (daily: number, audience: string, text: string): Step => ({
  name: "Audience နဲ့ ဘတ်ဂျက်", level: 'Ad set', status: 'Draft', title: "ဘယ်သူတွေကို ပြမလဲ၊ ဘတ်ဂျက်ဘယ်လောက်သုံးမလဲ သတ်မှတ်မယ်",
  text: `${text} တစ်ရက် $${daily} နဲ့ ${DAYS} ရက်ဆိုရင် စုစုပေါင်း $${daily * DAYS} ပါ။`,
  body: { kind: 'rows', items: [['Audience', audience], ['Placements', 'Feed, Reels, Stories'], ['Budget', `$${daily} × ${DAYS} ရက်`]] },
});
const adStep = (format: string, button: string, text: string): Step => ({
  name: 'ကြော်ငြာနဲ့ Review', level: 'Ad', status: 'In review', title: 'ကြော်ငြာ ထည့်ပြီး Publish နှိပ်မယ်',
  text: `${text} Publish နှိပ်ပြီးရင် Meta က မူဝါဒနဲ့ ကိုက်မကိုက် စစ်ပါမယ်။ ပုံမှန်အားဖြင့် ၂၄ နာရီအတွင်း ပြီးပါတယ်။`,
  body: { kind: 'rows', items: [['Format', format], ['ခလုတ်', button], ['Meta review', '၂၄ နာရီခန့်အတွင်း']] },
});
const deliveryStep = (people: [string, number][], text: string): Step => ({
  name: 'ဘယ်သူ့ကို ပြမလဲ', level: 'Meta စနစ်', status: 'Active', title: "ကိုယ်ရွေးထားတဲ့ Goal နဲ့ ကိုက်မယ့်သူတွေကို ပြမယ်",
  text: `${text} ဘယ်ကြော်ငြာကို ပြမလဲဆိုတာ လေလံနဲ့ ဆုံးဖြတ်ပါတယ်။ Bid ဘယ်လောက်ပေးထားလဲ၊ ကိုယ်လိုချင်တဲ့ရလဒ် ရနိုင်ခြေရှိလား၊ ကြော်ငြာက အရည်အသွေးကောင်းလားဆိုတာတွေကို Meta က ထည့်တွက်ပါတယ်။`,
  body: { kind: 'people', items: people },
});
const resultStep = (items: [string, number, string, number][], text: string): Step => ({
  name: 'ရလဒ်', level: "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", status: 'Active', title: "ဘာရလာလဲ ကြည့်ပြီး လိုတာပြင်မယ်", text, body: { kind: 'result', items },
});

/* ------------------------------- Awareness ------------------------------ */

const AWARENESS_DAILY = 5;
const AWARENESS_SPEND = AWARENESS_DAILY * DAYS;
const AWARENESS_GOALS = ['Maximize reach of ads', 'Maximize number of impressions', 'Maximize ad recall lift'];

const awarenessScenario = (g: {
  want: string; goal: 0 | 1 | 2; goalText: string; budgetText?: string; people: [string, number][]; deliveryText: string; results: number; result: Step;
}): Scenario => ({
  want: g.want, icon: 'eye', counter: { to: g.results }, weekly: g.results,
  steps: [
    objectiveStep('Awareness', "ဆိုင်အသစ်အကြောင်း လူသိလာဖို့ အရင်လုပ်မှာမို့ Awareness ကို ရွေးပါ။ ဒီအဆင့်မှာ အော်ဒါထက် လူသိလာဖို့ကို အဓိကထားပါတယ်။"),
    {
      name: 'Conversion location', level: 'Ad set', status: 'Draft', title: 'ဒီအဆင့် ရွေးစရာ မလိုပါဘူး',
      text: "Awareness မှာ လူတွေ ဘယ်နေရာကို နှိပ်သွားမလဲဆိုတဲ့ Conversion location ရွေးဖို့ မလိုပါဘူး။ ဒီနမူနာမှာ Performance goal ကို တန်းရွေးပါ။",
      body: { kind: 'rows', items: [['Website', 'မလို'], ['Messaging apps', 'မလို'], ['နောက်အဆင့်', 'Performance goal']] },
    },
    goalStep(AWARENESS_GOALS, g.goal, g.goalText),
    audienceStep('ဆိုင်အနီး 5 km', '18–55', "ဆိုင်ကို လာနိုင်တဲ့ အနီးအနားကလူတွေကို ရွေးပါ။ Awareness လုပ်တဲ့အခါ Audience ကို အလွန်ကျဉ်းအောင် မရွေးထားပါနဲ့။"),
    budgetStep(AWARENESS_DAILY, g.budgetText),
    adStep('ဆိုင်ပုံ ဒါမှမဟုတ် ဗီဒီယိုတို', 'Learn more', 'ဆိုင်နာမည်နဲ့ logo ကို အစကတည်းက မြင်သာအောင် ထည့်ပါတယ်။'),
    deliveryStep(g.people, g.deliveryText),
    g.result,
  ],
});

const awareness: Campaign = {
  name: 'Awareness campaign',
  summary: "လုပ်ငန်းကို လူပိုသိစေချင်တဲ့အခါ",
  question: "မုန့်ဆိုင်အသစ်အတွက် လူများများမြင်စေချင်လား၊ မှတ်မိစေချင်လား ရွေးကြည့်ပါ။ ရွေးလိုက်တာအလိုက် Performance goal ပြောင်းသွားပါမယ်။",
  picture: 'bakery',
  fixes: [
    { sign: "လူတွေဆီရောက်ဖို့ ကြော်ငြာဖိုးများနေတယ်", look: 'CPM', fix: 'Audience ကျဉ်းလွန်းရင် ချဲ့ပါ။ Placement များများ ဖွင့်ပေးပါ။' },
    { sign: 'လူတစ်ယောက်တည်း ခဏခဏ မြင်နေ', look: 'Frequency', fix: 'Audience ကို ချဲ့ပါ ဒါမှမဟုတ် ကြော်ငြာပုံ အသစ် လဲပါ။' },
    { sign: 'ဗီဒီယိုကို ကျော်သွားကြ', look: '3-second plays နဲ့ ThruPlays', fix: 'ပထမ ၃ စက္ကန့်မှာ ဆိုင်နာမည်နဲ့ အဓိကအချက်ကို ပြပါ။' },
  ],
  scenarios: [
    awarenessScenario({
      want: 'လူများများ မြင်စေချင်တယ်', goal: 0,
      goalText: 'တစ်ယောက်ကို ခဏခဏ ပြတာထက် လူသစ်များများ မြင်စေချင်လို့ Maximize reach of ads ကို ရွေးပါတယ်။',
      budgetText: ' Reach goal မှာ တစ်ယောက်ကို ဘယ်နှစ်ကြိမ်အထိ ပြမလဲ ဆိုတာလည်း ကန့်သတ်နိုင်ပါတယ်။',
      people: [['မမြင်ဖူးသေးသူ', 78], ['တစ်ခါ မြင်ဖူးသူ', 40], ['ခဏခဏ မြင်ဖူးသူ', 15]], deliveryText: 'ကြော်ငြာကို မမြင်ဖူးသေးတဲ့ လူသစ်တွေကို ဦးစားပေး ပြပါတယ်။',
      results: 35000,
      result: resultStep([['Amount spent', AWARENESS_SPEND, '$', 0], ['Reach', 35000, '', 0], ['Cost per 1,000 reached', AWARENESS_SPEND / 35, '$', 2]],
        `$${AWARENESS_SPEND} သုံးပြီး လူ 35,000 မြင်သွားလို့ လူ 1,000 ကို ${money(AWARENESS_SPEND / 35)} ကျပါတယ်။ ဒီ campaign မှာ အော်ဒါ အရေအတွက်နဲ့ မတိုင်းပါနဲ့။`),
    }),
    awarenessScenario({
      want: 'အကြိမ်များများ ပြချင်တယ်', goal: 1,
      goalText: 'ပွဲတော်လို အချိန်တိုမှာ ထပ်ခါထပ်ခါ မြင်စေချင်လို့ Maximize number of impressions ကို ရွေးပါတယ်။ လူတစ်ယောက်က အကြိမ်များများ မြင်ရနိုင်ပါတယ်။',
      people: [['ရှားရှားပါးပါး သုံးသူ', 20], ['တစ်ရက်တစ်ခါ သုံးသူ', 44], ['ခဏခဏ သုံးသူ', 76]], deliveryText: 'Facebook၊ Instagram ကို ခဏခဏ သုံးသူတွေဆီ အကြိမ်များများ ရောက်နိုင်ပါတယ်။',
      results: 50000,
      result: resultStep([['Amount spent', AWARENESS_SPEND, '$', 0], ['Impressions', 50000, '', 0], ['CPM', AWARENESS_SPEND / 50, '$', 2]],
        `$${AWARENESS_SPEND} သုံးပြီး အကြိမ် 50,000 ပြနိုင်လို့ အကြိမ် 1,000 ကို ${money(AWARENESS_SPEND / 50)} ကျပါတယ်။ ဒါကို CPM လို့ ခေါ်ပါတယ်။`),
    }),
    awarenessScenario({
      want: 'မှတ်မိစေချင်တယ်', goal: 2,
      goalText: "ကြော်ငြာမြင်ပြီး ဆိုင်ကို မှတ်မိစေချင်လို့ Maximize ad recall lift ကို ရွေးပါ။ ၂ ရက်အတွင်း ပြန်မေးရင် မှတ်မိနိုင်မယ့်လူ ဘယ်လောက်ရှိလဲဆိုတာ Meta က ခန့်မှန်းပေးပါတယ်။",
      people: [['ကျော်သွားတတ်သူ', 18], ['ခဏ ကြည့်သူ', 43], ['သေချာ ကြည့်သူ', 73]], deliveryText: 'ကြော်ငြာကို သေချာကြည့်ပြီး မှတ်မိနိုင်ခြေ များတဲ့သူတွေကို ဦးစားပေး ပြပါတယ်။',
      results: 1750,
      result: resultStep([['Amount spent', AWARENESS_SPEND, '$', 0], ['Estimated ad recall lift', 1750, '', 0], ['Cost per result', AWARENESS_SPEND / 1750, '$', 2]],
        `$${AWARENESS_SPEND} သုံးပြီး မှတ်မိနိုင်တဲ့လူ 1,750 လောက်ရှိမယ်လို့ ခန့်မှန်းထားတာပါ။ တကယ်မေးပြီး ရေတွက်ထားတာ မဟုတ်ပါဘူး။`),
    }),
  ],
};

/* -------------------------------- Traffic ------------------------------- */

const TRAFFIC_DAILY = 5;
const TRAFFIC_SPEND = TRAFFIC_DAILY * DAYS;
const TRAFFIC_LOCATIONS = ['Website', 'Instagram profile', 'Calls'];

const trafficScenario = (g: {
  want: string; location: 0 | 1 | 2; locationText: string; goals: string[]; goalText: string; button: string; adText: string;
  people: [string, number][]; deliveryText: string; result: string; results: number; resultText: string;
}): Scenario => ({
  want: g.want, icon: 'click', counter: { to: g.results }, weekly: g.results,
  steps: [
    objectiveStep('Traffic', "ဝက်ဘ်ဆိုက်နဲ့ ပရိုဖိုင်ကို ဝင်ကြည့်စေချင်တာ၊ ဖုန်းဆက်လာစေချင်တာဆိုရင် Traffic ကို ရွေးပါ။ အော်ဒါရဖို့က အဓိကဆိုရင်တော့ Sales ကို စဉ်းစားပါ။"),
    locationStep(TRAFFIC_LOCATIONS, g.location, g.locationText),
    goalStep(g.goals, 0, g.goalText),
    audienceStep('မြန်မာ တစ်နိုင်ငံလုံး', '20–50', 'ခရီးသွားချင်သူ ဘယ်မြို့မှာမဆို ရှိနိုင်လို့ နေရာကို ကျယ်ကျယ် ရွေးပါတယ်။'),
    budgetStep(TRAFFIC_DAILY),
    adStep('ခရီးစဉ် ပုံ', g.button, g.adText),
    deliveryStep(g.people, g.deliveryText),
    resultStep([['Amount spent', TRAFFIC_SPEND, '$', 0], [g.result, g.results, '', 0], ['Cost per result', TRAFFIC_SPEND / g.results, '$', 2]],
      `$${TRAFFIC_SPEND} သုံးပြီး ${g.resultText} ${count(g.results)} ရလို့ တစ်ခုကို ${money(TRAFFIC_SPEND / g.results)} ကျပါတယ်။ ရောက်လာပြီး ဘာဆက်လုပ်လဲ ဆိုတာကိုပါ ကြည့်ပါ။`),
  ],
});

const traffic: Campaign = {
  name: 'Traffic campaign',
  summary: "ဝက်ဘ်ဆိုက်နဲ့ Instagram ပရိုဖိုင်ကို ဝင်ကြည့်စေချင်တဲ့အခါ၊ ဖုန်းဆက်မေးစေချင်တဲ့အခါ",
  question: "ခရီးသွားအေဂျင်စီအတွက် ကြော်ငြာမြင်ပြီး ဘယ်ကိုသွားစေချင်လဲ ရွေးပါ။ ရွေးထားတဲ့နေရာအလိုက် Performance goal ဘယ်လိုကွာလဲ ကြည့်နိုင်ပါတယ်။",
  picture: 'travel',
  fixes: [
    { sign: 'မြင်ပေမဲ့ မနှိပ်ကြ', look: 'CTR (link click-through rate)', fix: 'ပုံနဲ့ ခေါင်းစဉ်ကို အရင်လဲပါ။ နှိပ်ရင် ဘာရမလဲ ရှင်းရှင်း ရေးပါ။' },
    { sign: 'နှိပ်ပေမဲ့ စာမျက်နှာ မရောက်ကြ', look: 'Link clicks နဲ့ Landing page views', fix: 'Website ပွင့်တာ နှေးနေနိုင်ပါတယ်။ ဖုန်းနဲ့ ကိုယ်တိုင် ဖွင့်စစ်ပါ။' },
    { sign: 'ရောက်ပေမဲ့ ချက်ချင်း ထွက်ကြ', look: 'Website မှာ နေတဲ့ ကြာချိန်', fix: 'ကြော်ငြာမှာ ပြောထားတာကို စာမျက်နှာ အပေါ်ဆုံးမှာ ပြပါ။' },
  ],
  scenarios: [
    trafficScenario({
      want: "ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", location: 0, locationText: 'ခရီးစဉ်တွေကို ဝက်ဘ်ဆိုက်မှာ ဖတ်စေချင်လို့ Website ကို ရွေးပါတယ်။',
      goals: ['Maximize number of landing page views', 'Maximize number of link clicks', 'Maximize daily unique reach'],
      goalText: "လင့်ခ်နှိပ်ရုံထက် စာမျက်နှာကို တကယ်ဖွင့်ကြည့်သူ လိုချင်လို့ Landing page views ကို ရွေးပါ။ ဖွင့်ကြည့်တာကို မှတ်တမ်းတင်ဖို့ ဝက်ဘ်ဆိုက်မှာ Meta Pixel ချိတ်ထားဖို့ လိုပါတယ်။",
      button: 'Learn more', adText: 'ကြော်ငြာနဲ့ ဝက်ဘ်ဆိုက် စာမျက်နှာက အကြောင်းအရာ တူဖို့ လိုပါတယ်။',
      people: [['ကျော်သွားတတ်သူ', 16], ['Link နှိပ်ရုံ နှိပ်သူ', 45], ['စာမျက်နှာ ဖတ်တတ်သူ', 74]], deliveryText: 'Link နှိပ်ပြီး စာမျက်နှာကို တကယ် ကြည့်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'Landing page views', results: 500, resultText: 'ဝက်ဘ်ဆိုက် ဝင်ကြည့်မှု',
    }),
    trafficScenario({
      want: 'Instagram ပရိုဖိုင် ဝင်ကြည့်သူ ပိုရချင်တယ်', location: 1, locationText: 'ခရီးစဉ်ပုံတွေကို Instagram မှာ ကြည့်စေချင်လို့ Instagram profile ကို ရွေးပါတယ်။',
      goals: ['Maximize number of Instagram profile visits'],
      goalText: "Instagram profile အတွက် Goal တစ်မျိုးပဲ ရှိပါတယ်။ ပရိုဖိုင်ကို ဝင်ကြည့်နိုင်တဲ့သူတွေကို ရှာပေးမှာပါ။",
      button: 'Visit Instagram profile', adText: "ကြော်ငြာမဖန်တီးခင် ပရိုဖိုင်မှာ ပုံတွေ၊ လိပ်စာနဲ့ ဆက်သွယ်ရမယ့်နည်းလမ်းတွေ ပြည့်ပြည့်စုံစုံ ထည့်ထားပါ။",
      people: [['Facebook ပဲ သုံးသူ', 19], ['Like ပဲ လုပ်သူ', 41], ['Profile ဝင်ကြည့်သူ', 75]], deliveryText: 'Instagram profile တွေကို ဝင်ကြည့်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'Profile visits', results: 700, resultText: 'ပရိုဖိုင် ဝင်ကြည့်မှု',
    }),
    trafficScenario({
      want: 'ဖုန်းခေါ်စေချင်တယ်', location: 2, locationText: 'ဖုန်းနဲ့ တိုက်ရိုက် မေးစေချင်လို့ Calls ကို ရွေးပါတယ်။',
      goals: ['Maximize number of calls'],
      goalText: "Calls အတွက် Goal တစ်မျိုးပဲ ရှိပါတယ်။ ခလုတ်နှိပ်ပြီး ဖုန်းဆက်လာနိုင်တဲ့သူတွေကို ရှာပေးမှာပါ။",
      button: 'Call now', adText: 'ဖုန်းကိုင်နိုင်တဲ့ အချိန်ကို ကြော်ငြာစာသားမှာ ထည့်ရေးပါ။',
      people: [['စာပဲ ပို့တတ်သူ', 34], ['ကြည့်ရုံ ကြည့်သူ', 17], ['ဖုန်းခေါ်တတ်သူ', 71]], deliveryText: 'ကြော်ငြာကနေ ဖုန်းခေါ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: 'Calls', results: 35, resultText: 'ဖုန်းခေါ်မှု',
    }),
  ],
};

/* --------------------------------- Leads -------------------------------- */

const LEADS_DAILY = 10;
const LEADS_SPEND = LEADS_DAILY * DAYS;
const LEADS_AUDIENCE = audienceBudgetStep(LEADS_DAILY, 'ရန်ကုန်၊ အသက် 18–35', 'သင်တန်း တက်နိုင်တဲ့ နေရာနဲ့ အသက်အရွယ်ကို ရွေးပါတယ်။');

const leadsScenario = (g: {
  want: string; location: 0 | 1 | 2; locationText: string; goals: string[]; goalText: string; middle: [Step, Step]; button: string; adText: string;
  people: [string, number][]; deliveryText: string; results: number; resultText: string;
}): Scenario => ({
  want: g.want, icon: 'form', counter: { to: g.results }, weekly: g.results,
  steps: [
    objectiveStep('Leads', "စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် ရချင်လို့ Leads ကို ရွေးပါ။ အချက်အလက်ရလာပြီးရင် ကိုယ့်ဘက်က ပြန်ဆက်သွယ်ပေးရပါမယ်။"),
    locationStep(['Instant forms', 'Messenger', 'Website'], g.location, g.locationText),
    goalStep(g.goals, 0, g.goalText),
    ...g.middle,
    adStep('သင်တန်း အကြောင်း ပုံ', g.button, g.adText),
    deliveryStep(g.people, g.deliveryText),
    resultStep([['Amount spent', LEADS_SPEND, '$', 0], ['Results (Leads)', g.results, '', 0], ['Cost per result', LEADS_SPEND / g.results, '$', 2]],
      `$${LEADS_SPEND} သုံးပြီး lead ${g.results} ခု ရလို့ တစ်ခုကို ${money(LEADS_SPEND / g.results)} ကျပါတယ်။ ${g.resultText}`),
  ],
});

const leads: Campaign = {
  name: 'Leads campaign',
  summary: "စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် ရချင်တဲ့အခါ",
  question: "သင်တန်းကို စိတ်ဝင်စားသူတွေ ဘယ်ကနေ စာရင်းပေးစေချင်လဲ ရွေးပါ။ ရွေးလိုက်တာအလိုက် ဖောင်နဲ့ Campaign ပြင်ဆင်ရမယ့်အဆင့်တွေ ကွာသွားပါမယ်။",
  picture: 'class',
  fixes: [
    { sign: 'Lead တစ်ခု ဈေးကြီးနေ', look: 'Cost per result', fix: 'Form မေးခွန်း လျှော့ပါ။ Audience ကို ချဲ့ပါ။' },
    { sign: 'Lead ရပေမဲ့ ဖုန်းမကိုင်ကြ', look: 'ဆက်သွယ်လို့ ရသူ အရေအတွက်', fix: "ဖုန်းနံပါတ်ရတာနဲ့ မြန်မြန်ပြန်ဆက်ပါ။ တကယ်သင်တန်းတက်ချင်တာလား သိရအောင် ဖောင်မှာ မေးခွန်းတစ်ခု ထည့်မေးပါ။" },
    { sign: 'Form ဖွင့်ပေမဲ့ မဖြည့်ကြ', look: 'Form ဖွင့်သူနဲ့ Leads', fix: 'မေးခွန်း တိုတိုထားပါ။ အချက်အလက်ကို ဘာအတွက် သုံးမလဲ ရှင်းပြပါ။' },
  ],
  scenarios: [
    leadsScenario({
      want: 'Facebook ထဲမှာ ဖောင်ဖြည့်စေချင်တယ်', location: 0, locationText: 'Facebook ထဲကနေ မထွက်ဘဲ form ဖြည့်စေချင်လို့ Instant forms ကို ရွေးပါတယ်။',
      goals: ['Maximize number of leads', 'Maximize number of qualified leads'],
      goalText: "ဖောင်ဖြည့်သူများများ ရချင်လို့ Maximize number of leads ကို ရွေးပါ။ Qualified leads က တကယ်ဝယ်နိုင်တဲ့သူတွေကို ပိုရှာပေးတာပါ။ အဲဒါသုံးဖို့ ဘယ် Lead တွေ ဝယ်ဖြစ်လဲဆိုတဲ့မှတ်တမ်းကို Meta ဆီ ပြန်ပို့ရပါတယ်။",
      middle: [LEADS_AUDIENCE, {
        name: 'Instant form', level: 'Ad', status: 'Draft', title: 'ဖောင်မှာ မေးခွန်းတွေ ထည့်မယ်',
        text: "လိုတဲ့အချက်တွေကိုပဲ မေးပါ။ မေးခွန်းများရင် ဖောင်ဖြည့်သူ နည်းသွားနိုင်ပါတယ်။ နည်းလွန်းရင်လည်း တကယ်စိတ်မဝင်စားသူတွေ ပါလာနိုင်ပါတယ်။ Privacy policy လင့်ခ်လည်း ထည့်ပေးရပါမယ်။",
        body: { kind: 'checks', items: ['နာမည်', 'ဖုန်းနံပါတ်', 'ဘယ်သင်တန်း စိတ်ဝင်စားလဲ'] },
      }],
      button: 'Sign up', adText: 'သင်တန်းကြေး၊ ရက်နဲ့ ဘာရမလဲ ဆိုတာကို ရှင်းရှင်း ရေးပါတယ်။',
      people: [['ကြည့်ရုံ ကြည့်သူ', 19], ['Link နှိပ်ရုံ နှိပ်သူ', 37], ['Form ဖြည့်တတ်သူ', 76]], deliveryText: 'Form ဖြည့်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      results: 56, resultText: 'Lead ရတာနဲ့ မြန်မြန် ဖုန်းဆက်ပါ၊ ကြာရင် မေ့သွားတတ်ပါတယ်။',
    }),
    leadsScenario({
      want: "Messenger ထဲမှာ နာမည်နဲ့ ဖုန်းနံပါတ် ယူမယ်", location: 1, locationText: "Chat ထဲမှာ မေးခွန်းမေးပြီး နာမည်နဲ့ ဖုန်းနံပါတ် ယူချင်လို့ Messenger ကို ရွေးပါ။",
      goals: ['Maximize number of leads', 'Maximize number of leads through messaging'],
      goalText: "Chat ထဲက မေးခွန်းတွေကို ဖြေပြီး အချက်အလက်ပေးမယ့်သူတွေ ရှာချင်လို့ Maximize number of leads ကို ရွေးပါ။ ဒုတိယရွေးစရာက အကောင့်တိုင်းမှာ မပေါ်သေးပါဘူး။",
      middle: [LEADS_AUDIENCE, {
        name: 'Chat မေးခွန်း', level: 'Ad', status: 'Draft', title: 'အလိုအလျောက် မေးမယ့် စာ ရေးမယ်',
        text: 'ခလုတ်နှိပ်တာနဲ့ Messenger က မေးခွန်းတွေ တစ်ခုချင်း အလိုအလျောက် မေးပေးပါတယ်။ မေးခွန်းတွေ ပြီးတဲ့အခါ ဝန်ထမ်းက ဆက်ပြီး စကားပြောနိုင်ပါတယ်။',
        body: { kind: 'checks', items: ['ဘယ်သင်တန်း စိတ်ဝင်စားလဲ', 'ဘယ်အချိန် အားလဲ', 'ဖုန်းနံပါတ်'] },
      }],
      button: 'Send message', adText: 'ဘာမေးလို့ ရလဲ ဆိုတာ ကြော်ငြာမှာ ထည့်ရေးပါတယ်။',
      people: [['ကြည့်ရုံ ကြည့်သူ', 18], ['Hi ပဲ ပို့တတ်သူ', 42], ['မေးခွန်း ဖြေတတ်သူ', 72]], deliveryText: 'Chat မှာ မေးခွန်းတွေ ပြီးအောင် ဖြေလေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      results: 40, resultText: 'Messenger မှာ စကားပြောထားတဲ့မှတ်တမ်း ရှိနေတာကြောင့် နောက်တစ်ကြိမ် ပြန်ဆက်သွယ်ရ လွယ်ပါတယ်။',
    }),
    leadsScenario({
      want: 'ဝက်ဘ်ဆိုက်မှာ စာရင်းပေးသွင်းစေချင်တယ်', location: 2, locationText: 'ကိုယ့် ဝက်ဘ်ဆိုက် က form မှာ စာရင်းပေးစေချင်လို့ Website ကို ရွေးပါတယ်။',
      goals: ['Maximize number of leads', 'Maximize number of qualified leads'],
      goalText: 'Website မှာ စာရင်းပေးသူ များများ လိုချင်လို့ Maximize number of leads ကို ရွေးပါတယ်။',
      middle: [{
        name: 'Pixel နဲ့ Event', level: 'Ad set', status: 'Draft', title: "ဘာလုပ်တာကို မှတ်တမ်းတင်မလဲ Conversion event ရွေးမယ်",
        text: "ဝက်ဘ်ဆိုက်မှာ Meta Pixel ချိတ်ပြီး ဖောင်ပို့ပြီးတိုင်း Lead event မှတ်တမ်းဝင်အောင် လုပ်ထားပါ။ ဒါမှ ဖောင်ဖြည့်သူ ဘယ်လောက်ရလဲ Meta က သိနိုင်ပါတယ်။",
        body: { kind: 'options', items: ['Contact', 'Lead', 'Complete registration'], picked: 1 },
      }, LEADS_AUDIENCE],
      button: 'Sign up', adText: 'ခလုတ်နှိပ်ရင် form ရှိတဲ့ စာမျက်နှာကို တန်းရောက်အောင် လင့်ခ် ထည့်ပါတယ်။',
      people: [['ကြည့်ရုံ ကြည့်သူ', 17], ['Website ဝင်ရုံ ဝင်သူ', 43], ['စာရင်း ပေးတတ်သူ', 73]], deliveryText: 'Website တွေမှာ စာရင်းပေးလေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      results: 28, resultText: 'Instant form ထက် ဈေးပိုတတ်ပေမဲ့ ပိုစိတ်ဝင်စားသူ ဖြစ်နိုင်ပါတယ်။',
    }),
  ],
};

/* ----------------------------- App promotion ---------------------------- */

const APP_DAILY = 10;
const APP_SPEND = APP_DAILY * DAYS;
const APP_GOALS = ['Maximize number of app installs', 'Maximize number of app events', 'Maximize value of conversions'];

const appScenario = (g: {
  want: string; counter: Scenario['counter']; weekly: number; limitedTip?: string; goal: 0 | 1 | 2; goalText: string; event: Pick<Step, 'text' | 'body'>; button: string; adText: string;
  people: [string, number][]; deliveryText: string; result: Step;
}): Scenario => ({
  want: g.want, icon: 'download', counter: g.counter, weekly: g.weekly, limitedTip: g.limitedTip,
  steps: [
    objectiveStep('App promotion', 'မိုဘိုင်းအက်ပ်ကို ဒေါင်းလုဒ်လုပ်ပြီး အသုံးပြုစေချင်လို့ App promotion ကို ရွေးပါတယ်။'),
    {
      name: 'App ရွေး', level: 'Ad set', status: 'Draft', title: 'ဘယ် အက်ပ်ကို ကြော်ငြာမလဲ ရွေးမယ်',
      text: "ဒီ Campaign မှာ Conversion location အစား App Store နဲ့ ကြော်ငြာမယ့်အက်ပ်ကို ရွေးပါ။ အက်ပ်ကို Meta မှာ အရင်မှတ်ပုံတင်ထားရပါမယ်။",
      body: { kind: 'options', items: ['Google Play', 'Apple App Store'], picked: 0 },
    },
    goalStep(APP_GOALS, g.goal, g.goalText),
    { name: 'App event', level: 'Ad set', status: 'Draft', title: "အက်ပ်ထဲမှာ ဘာလုပ်ကြလဲ မှတ်တမ်းတင်မယ်", ...g.event },
    audienceBudgetStep(APP_DAILY, 'ရန်ကုန်၊ Android သုံးသူ', 'ပို့ပေးနိုင်တဲ့ မြို့နဲ့ အက်ပ် ထည့်လို့ရတဲ့ ဖုန်းကို ရွေးပါတယ်။'),
    adStep('App သုံးပုံ ဗီဒီယိုတို', g.button, g.adText),
    deliveryStep(g.people, g.deliveryText),
    g.result,
  ],
});

const app: Campaign = {
  name: 'App promotion campaign',
  summary: 'မိုဘိုင်းအက်ပ်ကို ဒေါင်းလုဒ်လုပ်ပြီး အသုံးပြုသူ ပိုများချင်တဲ့အခါ',
  question: "အစားအသောက်ပို့တဲ့အက်ပ်အတွက် ဘာရချင်လဲ ရွေးကြည့်ပါ။ ရွေးလိုက်တာအလိုက် Performance goal နဲ့ မှတ်တမ်းတင်ရမယ့် Event ပြောင်းသွားပါမယ်။",
  picture: 'phone',
  fixes: [
    { sign: 'Store ရောက်ပေမဲ့ အက်ပ် မထည့်ကြ', look: 'Link clicks နဲ့ App installs', fix: 'Store စာမျက်နှာက ပုံ၊ review နဲ့ အက်ပ် အရွယ်အစားကို စစ်ပါ။' },
    { sign: 'App ထည့်ပေမဲ့ မသုံးကြ', look: 'App events', fix: 'Goal ကို app installs ကနေ app events ကို ပြောင်းကြည့်ပါ။' },
    { sign: 'Event တွေ မပေါ်', look: 'Events Manager', fix: 'Meta SDK ဒါမှမဟုတ် MMP တပ်ထားပုံကို ပြန်စစ်ပါ။' },
  ],
  scenarios: [
    appScenario({
      want: 'အက်ပ်ဒေါင်းလုဒ်လုပ်သူ ပိုများချင်တယ်', counter: { to: 100 }, weekly: 100, goal: 0,
      goalText: 'အက်ပ်အသစ်ဖြစ်လို့ ဒေါင်းလုဒ်လုပ်သူ များများရဖို့ Maximize number of app installs ကို ရွေးပါတယ်။ ဒေါင်းလုဒ်လုပ်ပြီးနောက် ဆက်သုံးမသုံးကိုတော့ ဒီရည်ရွယ်ချက်က အဓိကမထားပါဘူး။',
      event: {
        text: "အက်ပ်ထည့်သွင်းသူတွေကို ရေတွက်နိုင်ဖို့ Meta SDK ဒါမှမဟုတ် အက်ပ်ရလဒ်တွေ မှတ်တမ်းတင်ပေးတဲ့ MMP ကို ချိတ်ဆက်ထားပါ။",
        body: { kind: 'rows', items: [['တိုင်းတာပုံ', 'Meta SDK / MMP'], ['Event', 'App install'], ['စစ်ဆေးရန်', 'Events Manager']] },
      },
      button: 'Install now', adText: 'App က ဘာကူညီပေးလဲ ဆိုတာ ပထမ ၃ စက္ကန့်မှာ ပြပါတယ်။',
      people: [['ကြည့်ရုံ ကြည့်သူ', 18], ['Store ဝင်ရုံ ဝင်သူ', 44], ['App ထည့်တတ်သူ', 77]], deliveryText: 'App အသစ်တွေ ထည့်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: resultStep([['Amount spent', APP_SPEND, '$', 0], ['Results (App installs)', 100, '', 0], ['Cost per result', APP_SPEND / 100, '$', 2]],
        `$${APP_SPEND} သုံးပြီး အက်ပ် ထည့်သူ 100 ရလို့ တစ်ယောက်ကို ${money(APP_SPEND / 100)} ကျပါတယ်။ ထည့်ပြီး ဘယ်နှစ်ယောက် ဆက်သုံးလဲ ဆက်ကြည့်ပါ။`),
    }),
    appScenario({
      want: 'အက်ပ်ထဲမှာ အော်ဒါတင်သူ ရချင်တယ်', counter: { to: 20 }, weekly: 20, limitedTip: 'Purchase အစား Add to cart လို ပိုဖြစ်လွယ်တဲ့ event ကို ခဏ သုံးတာလည်း ရပါတယ်။', goal: 1,
      goalText: "အက်ပ်ထည့်သွင်းပြီး အော်ဒါပါ မှာစေချင်လို့ Maximize number of app events ကို ရွေးပါ။",
      event: {
        text: "App event မှာ ကိုယ်လိုချင်တဲ့ လုပ်ဆောင်ချက်ကို ရွေးပါ။ ဒီနမူနာက အော်ဒါလိုချင်လို့ Purchase ကို ရွေးထားတာပါ။ အက်ပ်ထဲမှာ Meta SDK ဒါမှမဟုတ် MMP ချိတ်ထားဖို့ လိုပါတယ်။",
        body: { kind: 'options', items: ['Complete registration', 'Add to cart', 'Purchase'], picked: 2 },
      },
      button: 'Order now', adText: 'ပထမဆုံး အော်ဒါ အတွက် လျှော့ဈေးလို အကြောင်းပြချက် ထည့်နိုင်ပါတယ်။',
      people: [['App ထည့်ရုံ ထည့်သူ', 39], ['တစ်ခါပဲ ဖွင့်သူ', 21], ['App မှာ ဝယ်တတ်သူ', 74]], deliveryText: 'App ထဲမှာ ဝယ်လေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: resultStep([['Amount spent', APP_SPEND, '$', 0], ['Results (Purchases)', 20, '', 0], ['Cost per result', APP_SPEND / 20, '$', 2]],
        `$${APP_SPEND} သုံးပြီး အက်ပ်ထဲက order 20 ရလို့ တစ်ခုကို ${money(APP_SPEND / 20)} ကျပါတယ်။ Install ထက် ဈေးပိုပေမဲ့ တကယ် ဝယ်သူတွေပါ။`),
    }),
    appScenario({
      want: 'အက်ပ်ကနေ ရောင်းရငွေ ပိုများချင်တယ်', counter: { to: 175, prefix: '$' }, weekly: 12, goal: 2,
      goalText: 'Order အရေအတွက်ထက် ရောင်းရငွေ များများ လိုချင်လို့ Maximize value of conversions ကို ရွေးပါတယ်။',
      event: {
        text: 'Purchase event နဲ့အတူ အော်ဒါ တန်ဖိုးကိုပါ ပို့ပေးရပါတယ်။ ဝယ်ယူမှုမှတ်တမ်း လုံလောက်တဲ့အခါမှ ဒီရည်ရွယ်ချက်ကို အသုံးပြုနိုင်ပါတယ်။',
        body: { kind: 'rows', items: [['တိုင်းတာပုံ', 'Meta SDK / MMP'], ['Event', 'Purchase'], ['Order တန်ဖိုး', 'event နဲ့အတူ ပို့']] },
      },
      button: 'Order now', adText: 'မိသားစု set လို တန်ဖိုးကြီးတဲ့ menu ကို ပြနိုင်ပါတယ်။',
      people: [['App ထည့်ရုံ ထည့်သူ', 20], ['နည်းနည်း မှာသူ', 45], ['များများ မှာသူ', 75]], deliveryText: 'တစ်ခါမှာရင် များများ မှာလေ့ရှိသူတွေကို ဦးစားပေး ပြပါတယ်။',
      result: resultStep([['Amount spent', APP_SPEND, '$', 0], ['Purchase value', 175, '$', 0], ['ROAS', 175 / APP_SPEND, '', 2]],
        `$${APP_SPEND} သုံးပြီး $175 ရောင်းရလို့ ROAS ${(175 / APP_SPEND).toFixed(2)} ပါ။ ကြော်ငြာဖိုး $1 တိုင်းအတွက် $${175 / APP_SPEND} ရောင်းရတာပါ။`),
    }),
  ],
};

/* -------------------- Steps every campaign goes through ------------------- */

/** Ad sets usually leave the learning phase after about this many results in a week. */

const budgetLevelStep: Step = {
  name: "ဘတ်ဂျက် ဘယ်မှာ ထားမလဲ", level: 'Campaign', status: 'Draft', title: "Campaign မှာ ဘတ်ဂျက်ထားမလား၊ Ad set တစ်ခုချင်းစီမှာ ထားမလား ရွေးမယ်",
  text: "ဒီနမူနာမှာ Ad set တစ်ခုပဲ ရှိလို့ Ad set budget ကို ရွေးပါ။ Ad set ၂ ခုနဲ့အထက်ရှိပြီး အဆင်ပြေတဲ့အုပ်စုမှာ ဘတ်ဂျက်ပိုသုံးစေချင်ရင် Campaign budget ကို သုံးနိုင်ပါတယ်။",
  body: { kind: 'options', items: ['Campaign budget (Advantage+)', 'Ad set budget'], picked: 1 },
};

const learningStep = (weekly: number, tip?: string): Step => ({
  name: 'Learning phase', level: 'Meta စနစ်', status: 'Learning', title: "ဘယ်သူတွေကို ပြရင် အဆင်ပြေလဲ Meta က စမ်းကြည့်နေတဲ့အချိန်",
  text: weekly >= LEARNING_TARGET
    ? `ဒီအချိန်မှာ ရလဒ်တွေ မတည်ငြိမ်သေးနိုင်လို့ ခဏခဏ ရပ်တာ၊ ပြင်တာ မလုပ်ဘဲ စောင့်ကြည့်ပါ။ တစ်ပတ်အတွင်း ရလဒ် ${LEARNING_TARGET} ခန့် ပြည့်ရင် ပြီးတတ်ပါတယ်။ ဒီနမူနာမှာ ရလဒ် ${count(weekly)} ခုရလို့ လိုတဲ့အရေအတွက် ပြည့်ပါတယ်။`
    : `တစ်ပတ်အတွင်း ရလဒ် ${LEARNING_TARGET} ခန့် လိုပေမဲ့ ${weekly} ပဲရလို့ Learning limited ပြနိုင်ပါတယ်။ ကြော်ငြာကတော့ ဆက်ပြနေပါမယ်။ ဘတ်ဂျက်တိုးဖို့၊ Audience ချဲ့ဖို့ ဒါမှမဟုတ် Ad set တွေ ပေါင်းဖို့ လိုမလို ကြည့်ပါ။${tip ? ` ${tip}` : ''}`,
  body: { kind: 'learning', count: weekly },
});

/* ------------------------------ Retargeting ----------------------------- */
/* Meta: business/help/666509013483225, 1090330204367211, 221146184973131, 273363992030035. */

const RETARGET_DAILY = 5;
const RETARGET_SPEND = RETARGET_DAILY * DAYS;

const retargetingScenario = (g: {
  want: string; icon: Scenario['icon']; source: 0 | 1 | 2; sourceText: string; event: string; retention: number; size: number; audienceText: string;
  objective: string; objectiveText: string; goals: string[]; goalText: string; include: string; exclude: string; excludeText: string;
  ad: [string, string]; adText: string; people: [string, number][]; deliveryText: string; results: number; result: string; resultText: string; limitedTip?: string;
}): Scenario => ({
  want: g.want, icon: g.icon, counter: { to: g.results }, weekly: g.results, limitedTip: g.limitedTip,
  steps: [
    {
      name: 'ဘယ်သူ့ကို ပြန်ခေါ်မလဲ', level: 'Audiences', status: 'Draft', title: 'သင့်လုပ်ငန်းကို စိတ်ဝင်စားဖူးသူစာရင်း ရွေးမယ်', text: g.sourceText,
      body: { kind: 'options', items: ['Website', 'Facebook Page', 'Video'], picked: g.source },
    },
    {
      name: 'Custom audience', level: 'Audiences', status: 'Draft', title: "ပြန်ပြချင်တဲ့သူတွေအတွက် Custom audience ဖန်တီးမယ်",
      text: `${g.audienceText} ${g.retention} ရက် ကျော်သွားရင် စာရင်းကနေ အလိုအလျောက် ထွက်သွားပြီး အသစ်ဝင်သူတွေ ထပ်ပေါင်းပါတယ်။`,
      body: { kind: 'rows', items: [['Event', g.event], ['Audience retention', `${g.retention} ရက်`], ['လူဦးရေ', `${count(g.size)} ခန့်`]] },
    },
    objectiveStep(g.objective, g.objectiveText),
    goalStep(g.goals, 0, g.goalText),
    {
      name: 'Include နဲ့ Exclude', level: 'Ad set', status: 'Draft', title: "ဘယ်သူတွေကို ပြမလဲ၊ ဘယ်သူတွေကို ဖယ်ထားမလဲ ရွေးမယ်",
      text: `${g.excludeText} Advantage+ Audience ဖွင့်ထားရင် ကိုယ်ရွေးထားတဲ့စာရင်းအပြင်ကလူတွေကိုပါ ပြနိုင်ပါတယ်။ ဒါကြောင့် Retargeting မှာ မသုံးဖို့ Meta က အကြံပြုထားပါတယ်။`,
      body: { kind: 'rows', items: [['Include', g.include], ['Exclude', g.exclude], ['Advantage+ audience', 'ပိတ်']] },
    },
    budgetStep(RETARGET_DAILY, " Audience ထဲမှာ လူနည်းလို့ ဘတ်ဂျက်အများကြီး မလိုပါဘူး။ များလွန်းရင် လူတူတွေကိုပဲ ခဏခဏ ပြနေပါလိမ့်မယ်။"),
    adStep(g.ad[0], g.ad[1], g.adText),
    { ...deliveryStep(g.people, g.deliveryText), status: 'Learning' },
    learningStep(g.results, g.limitedTip),
    {
      ...resultStep(
        [['Amount spent', RETARGET_SPEND, '$', 0], [`Results (${g.result})`, g.results, '', 0], ['Cost per result', RETARGET_SPEND / g.results, '$', 2]],
        `$${RETARGET_SPEND} သုံးပြီး ${g.resultText} ${count(g.results)} ရလို့ တစ်ခုကို ${money(RETARGET_SPEND / g.results)} ကျပါတယ်။ Frequency ကိုပါ ကြည့်ပြီး တက်လာရင် ကြော်ငြာပုံ လဲပါ။`,
      ),
      status: g.results >= LEARNING_TARGET ? 'Active' : 'Learning limited',
    },
  ],
});

const retargeting: Campaign = {
  name: 'Retargeting campaign',
  summary: 'ဝင်ကြည့်ဖူးသူ၊ စာပို့စုံစမ်းဖူးသူတွေကို ကြော်ငြာပြန်ပြချင်တဲ့အခါ',
  question: "အဝတ်အထည်ဆိုင်အတွက် ဘယ်သူတွေကို ကြော်ငြာပြန်ပြချင်လဲ ရွေးပါ။ ရွေးထားတဲ့လူတွေအလိုက် Audience နဲ့ Performance goal ဘယ်လိုသတ်မှတ်မလဲ ကြည့်နိုင်ပါတယ်။",
  picture: 'cart',
  firstChoice: 0,
  fixes: [
    { sign: 'လူတစ်ယောက်တည်း ခဏခဏ မြင်နေ', look: 'Frequency', fix: 'ကြော်ငြာပုံ အသစ် လဲပါ။ Retention ရက် တိုးပါ ဒါမှမဟုတ် ဘတ်ဂျက် လျှော့ပါ။' },
    { sign: "ကြော်ငြာသိပ်မပြဘူး", look: 'Audience လူဦးရေ', fix: "Audience ထဲမှာ လူနည်းနေတာ ဖြစ်နိုင်ပါတယ်။ Traffic ဒါမှမဟုတ် Engagement နဲ့ လူအသစ်တွေကို အရင်ပြပြီး Audience တည်ဆောက်ပါ။" },
    { sign: 'ဝယ်ပြီးသူတွေ ထပ်မြင်နေ', look: 'Exclude စာရင်း', fix: "ဝယ်ပြီးသူ Audienceကို Exclude ထဲ ထည့်ထားလား ပြန်စစ်ပါ။" },
  ],
  scenarios: [
    retargetingScenario({
      want: 'Cart ထဲ ထည့်ပြီး မဝယ်သူ', icon: 'bag', source: 0, sourceText: "ဝက်ဘ်ဆိုက်မှာ Cart ထဲ ပစ္စည်းထည့်ပြီး မဝယ်သေးတဲ့သူတွေကို ပြန်ပြမှာမို့ Website ကို ရွေးပါ။ Meta Pixel ချိတ်ထားဖို့ လိုပါတယ်။",
      event: 'Add to cart', retention: 30, size: 1500, audienceText: 'Add to cart လုပ်ခဲ့သူတွေကို စာရင်းလုပ်ပါတယ်။',
      objective: 'Sales', objectiveText: 'ဝယ်ဖို့ နီးစပ်နေသူတွေကို ဝယ်စေချင်တာမို့ Sales ကို ရွေးပါတယ်။',
      goals: ['Maximize number of conversions', 'Maximize value of conversions', 'Maximize number of landing page views'],
      goalText: 'Order အပြီးသတ်စေချင်လို့ Maximize number of conversions ကို ရွေးပြီး event မှာ Purchase ကို ရွေးပါတယ်။',
      include: 'Add to cart 30 ရက်', exclude: 'Purchase 30 ရက်', excludeText: 'ဝယ်ပြီးသူကို ထပ်မပြဖို့ Purchase လုပ်ပြီးသူတွေကို ဖယ်ပါတယ်။',
      ad: ['ကြည့်ခဲ့တဲ့ ပစ္စည်းပုံ', 'Shop now'], adText: "ဆိုင်ကို သိပြီးသားသူတွေမို့ အစကနေ ပြန်မိတ်ဆက်စရာ မလိုပါဘူး။ ပို့ခဘယ်လောက်လဲ၊ လဲလို့ရလား စတဲ့ ဝယ်မယ်မဝယ်ဘူး ဆုံးဖြတ်ရခက်စေတဲ့အချက်တွေကို ရှင်းပြပါ။",
      people: [['ဝယ်ပြီးသူ (ဖယ်)', 0], ['Cart ထည့်ရုံသူ', 45], ['ပြန်ဝယ်နိုင်သူ', 78]], deliveryText: "Audience ထဲက ဝယ်ဖြစ်နိုင်တဲ့သူတွေကို ပိုပြပါတယ်။",
      results: 10, result: 'Purchases', resultText: 'order', limitedTip: 'Retargeting မှာ လူနည်းလို့ ဒီလို ဖြစ်တာ များပါတယ်။',
    }),
    retargetingScenario({
      want: 'စာပို့ဖူးပြီး မဝယ်သူ', icon: 'chat', source: 1, sourceText: 'Page ကို စာပို့မေးပြီး မဝယ်ဖြစ်သူတွေကို ပြန်ခေါ်မှာမို့ Facebook Page ကို ရွေးပါတယ်။ Website နဲ့ Pixel မလိုပါဘူး။',
      event: 'Page ကို စာပို့သူ', retention: 90, size: 2400, audienceText: 'Page ကို စာပို့ခဲ့သူတွေကို စာရင်းလုပ်ပါတယ်။',
      objective: 'Engagement', objectiveText: 'Chat ပြန်စချင်တာမို့ Engagement ကို ရွေးပြီး conversion location မှာ Messaging apps ကို ရွေးပါတယ်။',
      goals: ['Maximize number of conversations', 'Maximize number of leads through messaging', 'Maximize number of link clicks'],
      goalText: 'စကားပြန်ပြောစေချင်လို့ Maximize number of conversations ကို ရွေးပါတယ်။',
      include: 'စာပို့သူ 90 ရက်', exclude: 'ဝယ်ပြီးသူ စာရင်း', excludeText: "Chat ကနေ ဝယ်ပြီးသူတွေရဲ့ ဖုန်းနံပါတ်ကို Customer list အဖြစ် တင်ပြီး Audience ကနေ ဖယ်ထားနိုင်ပါတယ်။ အသုံးပြုခွင့်ပေးထားတဲ့ အချက်အလက်တွေကိုပဲ သုံးပါ။",
      ad: ['ပစ္စည်းအသစ် ပုံ', 'Send message'], adText: 'ပစ္စည်းအသစ် ဒါမှမဟုတ် အရင်မေးခဲ့တဲ့ ဈေးနှုန်းနဲ့ size ကို ပြပေးပါ။',
      people: [['ဝယ်ပြီးသူ (ဖယ်)', 0], ['တစ်ခါပဲ မေးဖူးသူ', 42], ['စာပြန်နိုင်သူ', 74]], deliveryText: "Audience ထဲက စာပြန်ပို့နိုင်တဲ့သူတွေကို ပိုပြပါတယ်။",
      results: 56, result: 'Conversations', resultText: "Chat အသစ်",
    }),
    retargetingScenario({
      want: 'ဗီဒီယို ကြည့်ဖူးသူ', icon: 'click', source: 2, sourceText: 'ဗီဒီယို ကြည့်ဖူးပေမဲ့ ဝက်ဘ်ဆိုက် မရောက်သေးသူတွေကို ခေါ်မှာမို့ Video ကို ရွေးပါတယ်။ လူများများ ရလွယ်တဲ့ နည်းပါ။',
      event: 'ThruPlay ကြည့်သူ', retention: 60, size: 5200, audienceText: 'ဗီဒီယိုကို ဆုံးအောင် ဒါမှမဟုတ် ၁၅ စက္ကန့် ကြည့်ခဲ့သူတွေကို စာရင်းလုပ်ပါတယ်။',
      objective: 'Traffic', objectiveText: 'စိတ်ဝင်စားသူတွေကို ဝက်ဘ်ဆိုက် ဆီ ခေါ်ချင်တာမို့ Traffic ကို ရွေးပါတယ်။',
      goals: ['Maximize number of landing page views', 'Maximize number of link clicks', 'Maximize daily unique reach'],
      goalText: 'Website တကယ် ပွင့်အောင် စောင့်ကြည့်သူ လိုချင်လို့ Maximize number of landing page views ကို ရွေးပါတယ်။',
      include: 'ThruPlay 60 ရက်', exclude: 'Website ဝင်ပြီးသူ', excludeText: 'Website ရောက်ပြီးသူကို ထပ်ခေါ်စရာ မလိုလို့ ဖယ်ပါတယ်။',
      ad: ['ပစ္စည်း ၃ မျိုး carousel', 'Shop now'], adText: 'ဗီဒီယိုထဲက ပစ္စည်းကို ဆက်ပြပြီး ဈေးနှုန်း ထည့်ပေးပါ။',
      people: [['Website ရောက်ပြီး (ဖယ်)', 0], ['ကြည့်ရုံ ကြည့်သူ', 40], ['Link နှိပ်နိုင်သူ', 72]], deliveryText: 'Audience ထဲမှာ ဝက်ဘ်ဆိုက် ဝင်နိုင်ခြေ များသူကို ဦးစားပေး ပြပါတယ်။',
      results: 140, result: 'Landing page views', resultText: 'ဝက်ဘ်ဆိုက် ဝင်ကြည့်မှု',
    }),
  ],
};

/* -------------------------------- A/B test ------------------------------ */
/* Meta: business/help/1738164643098669, 290009911394576, 1376548572415613. */

const TEST_DAILY = 5;
const TEST_SPEND = TEST_DAILY * DAYS; // per version

const abScenario = (g: {
  want: string; variable: 0 | 1 | 2; question: string; guess: string; hypothesisText: string; variableText: string;
  a: string; b: string; versionText: string; results: [number, number]; winner: 0 | 1 | null; resultText: string;
}): Scenario => {
  const costs = g.results.map((n) => TEST_SPEND / n);
  return {
    want: g.want, icon: 'click', counter: { to: g.results[0] + g.results[1] }, weekly: Math.min(...g.results),
    steps: [
      {
        name: 'မေးခွန်း', level: 'မစခင်', status: 'Draft', title: "ဘာကို စမ်းချင်တာလဲ အရင်ဆုံးဖြတ်မယ်", text: g.hypothesisText,
        body: { kind: 'rows', items: [['သိချင်တာ', g.question], ['ခန့်မှန်းချက်', g.guess], ['တိုင်းမှာ', 'Cost per result']] },
      },
      {
        name: 'ပြောင်းမယ့် အချက်', level: 'A/B test', status: 'Draft', title: 'တစ်ချက်တည်း ရွေးပြီး ပြောင်းမယ်',
        text: `${g.variableText} တစ်ခါမှာ တစ်ချက်ပဲ ပြောင်းပါ။ ၂ ချက် ပြောင်းရင် ဘယ်ဟာကြောင့် ကောင်းသွားလဲ မသိနိုင်တော့ပါဘူး။`,
        body: { kind: 'options', items: ['ကြော်ငြာပုံ၊ စာသား', 'Audience', 'Placements'], picked: g.variable },
      },
      {
        name: 'Version A နဲ့ B', level: 'A/B test', status: 'Draft', title: 'နှိုင်းယှဉ်စမ်းသပ်မယ့် ပုံစံနှစ်မျိုး ပြင်ဆင်မယ်', text: `${g.versionText} ကျန်တာ အားလုံး တူရပါမယ်။`,
        body: { kind: 'rows', items: [['Version A', g.a], ['Version B', g.b], ['ကျန်တာ အားလုံး', 'အတူတူ']] },
      },
      {
        name: 'စမ်းမယ့် နည်း', level: 'Ads Manager', status: 'Draft', title: 'Test ဖန်တီးမယ်',
        text: "ရှိပြီးသား Campaign ကို ပွားပြီး တစ်ချက်ပြောင်းစမ်းနိုင်ပါတယ်။ ရှိပြီးသား ၂ ခုကိုလည်း ယှဉ်နိုင်ပါတယ်။ တစ်ခုစီ အလှည့်ကျ ဖွင့်ပိတ်ပြီး ယှဉ်ရင် အချိန်နဲ့အခြေအနေ မတူတော့လို့ ဘယ်ဟာပိုကောင်းလဲ အတိအကျ သိဖို့ခက်ပါတယ်။",
        body: { kind: 'options', items: ['ပွားပြီး တစ်ချက် ပြောင်း', 'ရှိပြီးသား ၂ ခု ယှဉ်'], picked: 0 },
      },
      {
        name: "နှစ်ဖက်ကို ဘတ်ဂျက်တူတူထားမယ်", level: 'Ad set', status: 'Draft', title: "စမ်းမယ့် ကြော်ငြာနှစ်ဖက်ကို ဘတ်ဂျက်တူတူထားမယ်",
        text: `တစ်ဖက်ကို တစ်ရက် $${TEST_DAILY} စီ ${DAYS} ရက်ဆိုရင် စုစုပေါင်း $${TEST_SPEND * 2} ပါ။ ပွားပြီး လုပ်ရင် ဘတ်ဂျက်ပါ ပွားသွားလို့ စုစုပေါင်းကို သတိထားပါ။`,
        body: { kind: 'rows', items: [['Version A', `$${TEST_DAILY} × ${DAYS} ရက်`], ['Version B', `$${TEST_DAILY} × ${DAYS} ရက်`], ['စုစုပေါင်း', `$${TEST_SPEND * 2}`]] },
      },
      {
        name: 'စမ်းမယ့် ရက်', level: 'A/B test', status: 'Draft', title: 'အနည်းဆုံး ၇ ရက် ထားမယ်',
        text: 'Meta က အနည်းဆုံး ၇ ရက် အကြံပြုပြီး အများဆုံး ၃၀ ရက် ထားနိုင်ပါတယ်။ ဝယ်ဖို့ ၇ ရက်ထက် ပိုစဉ်းစားတတ်တဲ့ ပစ္စည်းဆိုရင် ၁၀ ရက်လောက် ထားပါ။',
        body: { kind: 'rows', items: [['အနည်းဆုံး', '7 ရက်'], ['အများဆုံး', '30 ရက်'], ['ဒီနမူနာ', `${DAYS} ရက်`]] },
      },
      {
        name: 'Publish နဲ့ Review', level: 'Meta စနစ်', status: 'In review', title: 'Publish နှိပ်ပြီး Meta က စစ်မယ်',
        text: "Publish မနှိပ်ခင် နှစ်ဖက်မှာ မတူတာ ၂ ချက်မဟုတ်ဘဲ စမ်းချင်တဲ့တစ်ချက်ပဲလား ပြန်စစ်ပါ။ ဒီ Audience ကို တခြား Campaign မှာ တစ်ပြိုင်တည်း မသုံးပါနဲ့။",
        body: { kind: 'checks', items: ['ကွာတာ တစ်ချက်တည်း', 'ဘတ်ဂျက်နဲ့ ရက် တူ', 'Audience မထပ်'] },
      },
      {
        name: 'လူ ခွဲပြမယ်', level: 'Meta စနစ်', status: 'Active', title: 'Meta က ပရိသတ်ကို အုပ်စုနှစ်စု ခွဲပြမယ်',
        text: "တစ်ယောက်ကို ကြော်ငြာတစ်မျိုးပဲ မြင်ရအောင် Meta က လူတွေကို အုပ်စုခွဲပေးပါတယ်။ ဒါမှ နှစ်ဖက်ကို အခြေအနေတူတူနဲ့ ယှဉ်ကြည့်လို့ရမှာပါ။",
        body: { kind: 'rows', items: [['Version A မြင်သူ', '50%'], ['Version B မြင်သူ', '50%'], ['၂ ခုလုံး မြင်သူ', 'မရှိ']] },
      },
      {
        name: 'စောင့်မယ်', level: "ကိုယ်လုပ်ရမယ့်အပိုင်း", status: 'Active', title: 'ပြီးတဲ့အထိ မပြင်ဘဲ စောင့်မယ်',
        text: "အစရက်တွေမှာ တစ်ဖက်က ပိုကောင်းနေပေမဲ့ နောက်ရက်တွေမှာ ပြောင်းသွားနိုင်ပါတယ်။ သတ်မှတ်ရက် ပြည့်တဲ့အထိ ဘာမှမပြင်ဘဲ စောင့်ကြည့်ပါ။",
        body: { kind: 'checks', items: ['တစ်ဖက်ကို မပိတ်', 'ဘတ်ဂျက် မပြင်', 'ကြော်ငြာ မလဲ'] },
      },
      {
        name: 'ရလဒ်', level: 'Experiments', status: 'Active', title: g.winner === null ? "ဘယ်ပုံစံပိုကောင်းလဲ မသေချာသေးပါဘူး" : `Version ${'AB'[g.winner]} က ပိုကောင်းတယ်`,
        text: `Version A က တစ်ခုကို ${money(costs[0])}၊ B က ${money(costs[1])} ကျပါတယ်။ ${g.resultText}`,
        body: { kind: 'versus', costs: [costs[0], costs[1]], winner: g.winner },
      },
    ],
  };
};

const abtest: Campaign = {
  name: 'A/B test',
  summary: 'ဘယ်ကြော်ငြာ ပိုကောင်းလဲ သေချာသိချင်ရင်',
  question: "ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တဲ့ အဝတ်အထည်ဆိုင်အတွက် ဘာကိုပြောင်းစမ်းမလဲ ရွေးပါ။",
  picture: 'versus',
  firstChoice: 0,
  fixTitle: 'A/B test မှာ မှားတတ်တာတွေ',
  fixNote: 'ရလဒ်ကို ယုံလို့ရအောင် ဒီအချက်တွေကို စစ်ပါ။',
  fixes: [
    { sign: "ဘယ်ပုံစံပိုကောင်းလဲ မသေချာဘူး", look: 'တစ်ဖက်စီရဲ့ Results', fix: 'ရက် ဒါမှမဟုတ် ဘတ်ဂျက် တိုးပြီး ပြန်စမ်းပါ။ ပိုကွာခြားတဲ့ version ကို စမ်းကြည့်ပါ။' },
    { sign: "ဘာကြောင့် ပိုကောင်းလာလဲ မသိဘူး", look: 'ကွာခြားချက် အရေအတွက်', fix: 'တစ်ချက်တည်းပဲ ပြောင်းပြီး ပြန်စမ်းပါ။' },
    { sign: 'ဈေးသက်သာပေမဲ့ ရောင်းအား မတက်', look: 'Cost per result နဲ့ order', fix: "နှိပ်သူရဖို့ ဈေးသက်သာပေမဲ့ အော်ဒါပါရမယ်လို့ မဆိုနိုင်ပါဘူး။ Purchase ကို တိုင်းတဲ့ Test နဲ့ ထပ်စမ်းပါ။" },
  ],
  scenarios: [
    abScenario({
      want: 'ကြော်ငြာပုံ နှိုင်းယှဉ်မယ်', variable: 0, question: "ဘယ်ကြော်ငြာပုံ ပိုကောင်းလဲ", guess: 'လူဝတ်ထားတဲ့ ပုံ',
      hypothesisText: '“လူဝတ်ထားတဲ့ ပုံက ပစ္စည်းချည်း ပုံထက် ဈေးသက်သာမယ်” လို့ တိုင်းလို့ရတဲ့ ခန့်မှန်းချက် ထားပါတယ်။',
      variableText: 'ပုံကို စမ်းမှာမို့ ကြော်ငြာပုံကိုပဲ ပြောင်းပါတယ်။', a: 'ပစ္စည်းချည်း ပုံ', b: 'လူဝတ်ထားတဲ့ ပုံ', versionText: "စာသား၊ ခလုတ်၊ Audienceကို မပြောင်းဘဲ ပုံကိုပဲ လဲပါတယ်။",
      results: [120, 175], winner: 1, resultText: "ဒီနမူနာမှာ ခန့်မှန်းထားတဲ့အတိုင်း B က ပိုကောင်းပါတယ်။ A ကိုပိတ်ပြီး ဘတ်ဂျက်ကို B မှာ သုံးပါ။ နောက်ဖန်တီးမယ့် ကြော်ငြာတွေမှာလည်း ဒီပုံစံကို သုံးကြည့်ပါ။",
    }),
    abScenario({
      want: 'ပရိသတ်အုပ်စု နှိုင်းယှဉ်မယ်', variable: 1, question: "ဘယ် Audience က ပိုအဆင်ပြေလဲ", guess: 'Lookalike',
      hypothesisText: '“ဝယ်ဖူးသူနဲ့ တူတဲ့ Lookalike က ဖက်ရှင် စိတ်ဝင်စားသူထက် ဈေးသက်သာမယ်” လို့ ခန့်မှန်းပါတယ်။',
      variableText: "လူကို စမ်းမှာမို့ Audienceကိုပဲ ပြောင်းပါတယ်။", a: 'ဖက်ရှင် စိတ်ဝင်စားသူ', b: 'Lookalike', versionText: "ကြော်ငြာကို မပြောင်းဘဲ Audienceကိုပဲ လဲပါတယ်။",
      results: [140, 106], winner: 0, resultText: "ဒီနမူနာမှာ ခန့်မှန်းထားသလို မဖြစ်ခဲ့ပေမဲ့ ဘယ်ပုံစံပိုကောင်းလဲ သိလိုက်ရပါတယ်။ ဘတ်ဂျက်အများကြီး မသုံးခင် သိရတာမို့ အသုံးဝင်ပါတယ်။ A ကို ဆက်သုံးပါ။",
    }),
    abScenario({
      want: "ပြမယ့်နေရာတွေကို ယှဉ်စမ်းမယ်", variable: 2, question: "ဘယ်နေရာမှာ ပြရင် ပိုအဆင်ပြေလဲ", guess: 'Reels ချည်း',
      hypothesisText: '“Reels မှာပဲ ပြရင် နေရာအစုံ ပြတာထက် ဈေးသက်သာမယ်” လို့ ခန့်မှန်းပါတယ်။',
      variableText: 'ပြမယ့်နေရာကို စမ်းမှာမို့ placements ကိုပဲ ပြောင်းပါတယ်။', a: 'နေရာ အစုံ', b: 'Reels ချည်း', versionText: "ကြော်ငြာနဲ့ Audienceကို မပြောင်းဘဲ ပြမယ့်နေရာကိုပဲ လဲပါတယ်။",
      results: [134, 130], winner: null, resultText: 'ကွာတာ နည်းလွန်းလို့ ဘယ်ဟာ ပိုကောင်းလဲ မပြောနိုင်သေးပါဘူး။ ရက် တိုးပြီး ပြန်စမ်းပါ ဒါမှမဟုတ် တခြားအချက်ကို စမ်းပါ။',
    }),
  ],
};

/* ------------------------------ Bid strategy ---------------------------- */
/* Meta: business/help/1619591734742116, 272336376749096, 1113453135474912, 586282251886816. */

const BID_DAILY = 45;
const BID_BUDGET = BID_DAILY * DAYS;
const SHIRT = { price: 15, cost: 9 };
const SHIRT_PROFIT = SHIRT.price - SHIRT.cost; // the most one order may cost in ads
const BREAK_EVEN_ROAS = SHIRT.price / SHIRT_PROFIT;

const bidScenario = (g: {
  want: string; profitText: string; goal: 0 | 1; goalText: string; strategies: string[]; picked: number; strategyText: string;
  amount: [string, string][]; amountTitle: string; amountText: string; auction: [cheap: string, dear: string, aim: string]; auctionText: string;
  spent: number; orders: number; value: number; byValue?: boolean; resultText: string;
}): Scenario => {
  const left = (g.value * SHIRT_PROFIT) / SHIRT.price - g.spent;
  return {
    want: g.want, icon: 'bag', counter: g.byValue ? { to: g.value, prefix: '$' } : { to: g.orders }, weekly: g.orders,
    steps: [
      {
        name: 'အမြတ် တွက်မယ်', level: 'မစခင်', status: 'Draft', title: 'Order တစ်ခုကို ဘယ်လောက် ပေးနိုင်လဲ တွက်မယ်', text: g.profitText,
        body: { kind: 'rows', items: [['ရောင်းဈေး', `$${SHIRT.price}`], ['ပစ္စည်းဖိုးနဲ့ ပို့ခ', `$${SHIRT.cost}`], ['ကျန်တဲ့ အမြတ်', `$${SHIRT_PROFIT}`]] },
      },
      objectiveStep('Sales', 'Order လိုချင်တာမို့ Sales ကို ရွေးပါတယ်။ Bid strategy ကို တခြား objective တွေမှာလည်း သုံးနိုင်ပါတယ်။'),
      goalStep(WEBSITE_GOALS, g.goal, `${g.goalText} ဒီမှာရွေးထားတဲ့ Goal အလိုက် သုံးလို့ရတဲ့ Bid strategy ကွာပါတယ်။`),
      {
        name: 'Bid strategy', level: 'Ad set', status: 'Draft', title: 'Bid strategy ရွေးမယ်', text: g.strategyText,
        body: { kind: 'options', items: g.strategies, picked: g.picked },
      },
      { name: 'ရည်မှန်းစရိတ် ဒါမှမဟုတ် အချိုး', level: 'Ad set', status: 'Draft', title: g.amountTitle, text: g.amountText, body: { kind: 'rows', items: g.amount } },
      budgetStep(BID_DAILY, ' တစ်ပတ်ကို ရလဒ် 50 ကနေ 100 လောက် ရနိုင်တဲ့ ဘတ်ဂျက်ဆိုရင် goal ထားတာ ပိုအလုပ်ဖြစ်ပါတယ်။'),
      adStep('ပစ္စည်းပုံနဲ့ ဈေးနှုန်း', 'Shop now', 'Bid ဘယ်လောက်ကောင်းကောင်း ကြော်ငြာ မကောင်းရင် ဈေးကြီးတတ်ပါတယ်။'),
      {
        name: 'လေလံပွဲ', level: 'Meta စနစ်', status: 'Learning', title: 'Meta က ကိုယ့်အစား လေလံဆွဲမယ်', text: g.auctionText,
        body: { kind: 'rows', items: [['ဈေးသက်သာချိန်', g.auction[0]], ['ဈေးကြီးချိန်', g.auction[1]], ['ဦးစားပေးတာ', g.auction[2]]] },
      },
      learningStep(g.orders),
      resultStep(
        g.byValue
          ? [['Amount spent', g.spent, '$', 0], ['Purchase value', g.value, '$', 0], ['ROAS', g.value / g.spent, '', 2]]
          : [['Amount spent', g.spent, '$', 0], ['Results (Purchases)', g.orders, '', 0], ['Cost per result', g.spent / g.orders, '$', 2]],
        `ဘတ်ဂျက် $${BID_BUDGET} ထဲက $${g.spent} သုံးပြီး order ${g.orders} ခု ရပါတယ်။ ပစ္စည်းဖိုးနဲ့ ကြော်ငြာဖိုး နုတ်ပြီး $${Math.round(left)} ခန့် ကျန်ပါတယ်။ ${g.resultText}`,
      ),
    ],
  };
};

const bidding: Campaign = {
  name: 'Bid strategy',
  summary: 'ကြော်ငြာဖိုးကို ထိန်းချင်ရင်',
  question: "အဝတ်အထည်ဆိုင်အတွက် ကြော်ငြာဖိုးကို ဘယ်လိုထိန်းမလဲ ရွေးပါ။ ဘတ်ဂျက်တူပေမဲ့ Bid strategy မတူရင် ရလာတဲ့အော်ဒါနဲ့ ကုန်ကျစရိတ် ကွာနိုင်ပါတယ်။",
  picture: 'bid',
  firstChoice: 2,
  fixNote: 'တစ်ခါပြင်ပြီးတိုင်း အနည်းဆုံး 7 ရက် စောင့်ပြီးမှ ပြန်ဆုံးဖြတ်ပါ။',
  fixes: [
    { sign: 'ဘတ်ဂျက် မကုန်ဘဲ ကျန်နေ', look: 'Amount spent နဲ့ Budget', fix: "သတ်မှတ်ထားတဲ့ Goal က လက်ရှိရလဒ်နဲ့ ယှဉ်ရင် ရဖို့ခက်လွန်းနေတာ ဖြစ်နိုင်ပါတယ်။ Cost goal ကို နည်းနည်းတိုးပါ ဒါမှမဟုတ် ROAS goal ကို နည်းနည်းလျှော့ပါ။" },
    { sign: 'တစ်ခုချင်း ဈေး တက်လာ', look: 'Cost per result', fix: "Highest volume မှာ ရလဒ်တစ်ခုရဖို့ ဘယ်လောက်အထိ သုံးမလဲဆိုတာ မကန့်သတ်ထားပါဘူး။ တစ်ပတ်ကို ရလဒ် 50 ကျော်ရလာရင် Cost per result goal ကို စမ်းကြည့်ပါ။" },
    { sign: 'တစ်ရက်နဲ့တစ်ရက် ဈေး မတူ', look: 'တစ်ပတ် ပျမ်းမျှ', fix: "Goal က ပျမ်းမျှကုန်ကျစရိတ်ကို ထိန်းဖို့ပါ။ တစ်ရက်ချင်း မတူနိုင်လို့ တစ်ရက်စာကြည့်ပြီး ချက်ချင်းမပြင်ပါနဲ့။" },
  ],
  scenarios: [
    bidScenario({
      want: 'Order များများ ရချင်တယ်', profitText: `တစ်ထည်ရောင်းရင် $${SHIRT_PROFIT} ကျန်ပါတယ်။ ကြော်ငြာဖိုးက တစ်ခုကို $${SHIRT_PROFIT} ထက် ကျော်ရင် ရှုံးပါမယ်။`,
      goal: 0, goalText: 'Order အရေအတွက် လိုချင်လို့ Maximize number of conversions ကို ရွေးပါတယ်။',
      strategies: ['Highest volume', 'Cost per result goal', 'Bid cap'], picked: 0,
      strategyText: "ဘတ်ဂျက်အတွင်း အော်ဒါများများရဖို့ Highest volume ကို သုံးပါ။ ရလဒ်တစ်ခုရဖို့ ဘယ်လောက်ပေးမလဲ မသတ်မှတ်ထားရင် ဒီနည်းကို ပုံမှန်ရွေးပေးထားပါတယ်။ အခုမှစသူအတွက် သုံးရလွယ်ပါတယ်။",
      amountTitle: 'Goal ကို ဗလာ ထားမယ်', amountText: 'ပမာဏ ဖြည့်စရာ မလိုပါဘူး။ ဒါပေမဲ့ တစ်ခုကို ဘယ်လောက်ကျမလဲ Meta က အာမမခံလို့ ကိုယ်တိုင် စောင့်ကြည့်ရပါမယ်။',
      amount: [['Cost per result goal', 'ဗလာ'], ['အများဆုံး ပေးနိုင်တာ', `$${SHIRT_PROFIT}`], ['ဘတ်ဂျက်', 'ကုန်အောင် သုံး']],
      auction: ['ဝင်ယှဉ်', 'ဝင်ယှဉ်', "ဘတ်ဂျက်အတွင်း ရလဒ်များများရဖို့"], auctionText: 'ကြော်ငြာပြတိုင်း လေလံပွဲ ဝင်ရပါတယ်။ Highest volume က ဘတ်ဂျက်အတွင်း ရလဒ်အများဆုံးရဖို့ ဦးစားပေးလို့ ဈေးကြီးချိန်မှာလည်း ဆက်ယှဉ်ပါတယ်။',
      spent: BID_BUDGET, orders: 70, value: 70 * SHIRT.price, resultText: 'Order အများဆုံး ရပေမဲ့ တစ်ခုချင်း ဈေး ပိုကြီးပါတယ်။',
    }),
    bidScenario({
      want: 'တစ်ခုကို $4 လောက်ပဲ ပေးချင်တယ်', profitText: `တစ်ထည်ရောင်းရင် $${SHIRT_PROFIT} ကျန်ပါတယ်။ အမြတ် ကျန်ချင်လို့ အော်ဒါ တစ်ခုကို ကြော်ငြာဖိုး $4 လောက်ပဲ ပေးမယ်လို့ ဆုံးဖြတ်ပါတယ်။`,
      goal: 0, goalText: 'Order အရေအတွက် လိုချင်လို့ Maximize number of conversions ကို ရွေးပါတယ်။',
      strategies: ['Highest volume', 'Cost per result goal', 'Bid cap'], picked: 1,
      strategyText: 'ပျမ်းမျှ ကုန်ကျစရိတ်ကို ထိန်းချင်လို့ Cost per result goal ကို ရွေးပါတယ်။ Bid cap က လေလံတစ်ခုချင်းရဲ့ အမြင့်ဆုံးဈေးကို ကိုယ်တိုင် တွက်တတ်သူအတွက်ပါ။',
      amountTitle: "တစ်ခုရဖို့ ပျမ်းမျှဘယ်လောက် သုံးချင်လဲ ထည့်မယ်", amountText: "ပျမ်းမျှ $4 ဝန်းကျင်ရအောင် Meta က ကြိုးစားပေးတာပါ။ အတိအကျ အဲဒီဈေးနဲ့ရမယ်လို့ အာမခံတာ မဟုတ်ပါဘူး။ ဈေးနိမ့်လွန်းရင် ကြော်ငြာမပြနိုင်သလောက် ဖြစ်သွားနိုင်ပါတယ်။",
      amount: [['Cost per result goal', '$4.00'], ['အများဆုံး ပေးနိုင်တာ', `$${SHIRT_PROFIT}`], ['ဘတ်ဂျက်', 'ကျန်နိုင်']],
      auction: ['ဝင်ယှဉ်', 'လျှော့ယှဉ်', 'ပျမ်းမျှ $4 ဝန်းကျင်'], auctionText: 'ကြော်ငြာပြတိုင်း လေလံပွဲ ဝင်ရပါတယ်။ ပျမ်းမျှ $4 ဝန်းကျင် ရောက်ဖို့ Meta က bid ကို အတိုးအလျှော့ လုပ်ပြီး ဈေးကြီးချိန်မှာ လျှော့သုံးပါတယ်။',
      spent: 232, orders: 58, value: 58 * SHIRT.price, resultText: 'Order နည်းသွားပေမဲ့ တစ်ခုချင်း ဈေး သက်သာပြီး အမြတ် ပိုကျန်ပါတယ်။',
    }),
    bidScenario({
      want: '$1 သုံးရင် $3.5 ရောင်းရချင်တယ်', profitText: `$${SHIRT.price} ရောင်းမှ $${SHIRT_PROFIT} ကျန်လို့ ROAS ${BREAK_EVEN_ROAS.toFixed(1)} က အရင်းကျေတဲ့ အမှတ်ပါ။ အမြတ်ရဖို့ ဒီထက် မြင့်ရပါမယ်။`,
      goal: 1, goalText: 'ရောင်းရငွေကို တိုင်းချင်လို့ Maximize value of conversions ကို ရွေးပါတယ်။',
      strategies: ['Highest value', 'ROAS goal'], picked: 1,
      strategyText: 'ကြော်ငြာဖိုးနဲ့ ရောင်းရငွေ အချိုးကို ထိန်းချင်လို့ ROAS goal ကို ရွေးပါတယ်။ Value goal သုံးခွင့် ရထားတဲ့ အကောင့် ဖြစ်ဖို့ လိုပါတယ်။',
      amountTitle: 'လိုချင်တဲ့ ROAS ဖြည့်မယ်', amountText: 'ROAS goal 3.5 ဆိုတာ ကြော်ငြာဖိုး $1 တိုင်းအတွက် ပျမ်းမျှ $3.50 ရောင်းရဖို့ပါ။ အာမခံချက် မဟုတ်ပါဘူး။ ရည်မှန်းချက် မြင့်လွန်းရင် ကြော်ငြာပြသမှု အလွန်နည်းသွားနိုင်ပါတယ်။',
      amount: [['ROAS goal', '3.500'], ['အရင်းကျေ ROAS', BREAK_EVEN_ROAS.toFixed(3)], ['ဘတ်ဂျက်', 'ကျန်နိုင်']],
      auction: ['ဝင်ယှဉ်', 'လျှော့ယှဉ်', 'ပျမ်းမျှ ROAS 3.5'], auctionText: 'ကြော်ငြာပြတိုင်း လေလံပွဲ ဝင်ရပါတယ်။ များများ ဝယ်နိုင်သူအတွက် bid ပိုပေးပြီး ROAS ကျမယ့်အချိန်မှာ Meta က လျှော့သုံးပါတယ်။',
      spent: 280, orders: 52, value: 994, byValue: true, resultText: 'Order နည်းပေမဲ့ တစ်ခုချင်း တန်ဖိုး ပိုကြီးပါတယ်။',
    }),
  ],
};

/* -------------------------------- Catalog ------------------------------- */
/* Meta: business/help/397103717129942, 120193522268735. Formerly "Advantage+ catalog ads". */

const CATALOG_DAILY = 25;
const CATALOG_SPEND = CATALOG_DAILY * DAYS;

const catalogScenario = (g: {
  want: string; sets: string[]; set: number; setText: string; audience: string; audienceText: string; adText: string;
  products: [string, number][]; productText: string; orders: number; resultText: string; limitedTip?: string;
}): Scenario => ({
  want: g.want, icon: 'bag', counter: { to: g.orders }, weekly: g.orders, limitedTip: g.limitedTip,
  steps: [
    {
      name: 'Catalog', level: 'Commerce Manager', status: 'Draft', title: 'ပစ္စည်းစာရင်း တင်မယ်',
      text: 'ပစ္စည်းတစ်ခုချင်းရဲ့ ပုံ၊ ဈေးနဲ့ လက်ကျန်ကို စာရင်းတစ်ခုထဲ တင်ပါတယ်။ ပစ္စည်းတိုင်းအတွက် ကြော်ငြာ တစ်ခုစီ လုပ်စရာ မလိုတော့ပါဘူး။',
      body: { kind: 'rows', items: [['ပစ္စည်း', '120 မျိုး'], ['ဖြည့်ရမှာ', 'ပုံ၊ ဈေး၊ လက်ကျန်'], ['Website နဲ့', 'ဈေး တူရမယ်']] },
    },
    {
      name: 'Pixel ချိတ်မယ်', level: 'Events Manager', status: 'Draft', title: 'Catalog နဲ့ Pixel ကို ချိတ်မယ်',
      text: "ဘယ်ပစ္စည်းကို ကြည့်လဲ၊ ဝယ်လဲဆိုတာ မှတ်တမ်းတင်ဖို့ပါ။ ဝက်ဘ်ဆိုက်က Product ID နဲ့ Catalog ထဲက ID တူရပါမယ်။ Match rate က 75% ကျော်သင့်ပြီး 90% ကျော်ရင် အကောင်းဆုံးပါ။",
      body: { kind: 'checks', items: ['View content', 'Add to cart', 'Purchase'] },
    },
    { name: 'Product set', level: 'Catalog', status: 'Draft', title: 'ဘယ်ပစ္စည်းတွေ ပြမလဲ ရွေးမယ်', text: g.setText, body: { kind: 'options', items: g.sets, picked: g.set } },
    objectiveStep('Sales', 'ဝယ်သူ လိုချင်လို့ Sales ကို ရွေးပါတယ်။ Catalog ချိတ်ထားရင် Product data ကို အလိုအလျောက် ဖွင့်ပေးထားပါတယ်။ Traffic နဲ့ Engagement လို objective တွေမှာလည်း သုံးနိုင်ပါတယ်။'),
    goalStep(WEBSITE_GOALS, 0, 'Maximize number of conversions ကို ရွေးပြီး event မှာ Purchase ကို ရွေးပါတယ်။ View content ထက် Purchase ကို ရွေးရင် ပြမယ့်ပစ္စည်း ပိုကိုက်နိုင်ပါတယ်။'),
    audienceBudgetStep(CATALOG_DAILY, g.audience, g.audienceText),
    {
      name: 'ကြော်ငြာနဲ့ Review', level: 'Ad', status: 'In review', title: 'Product media ရွေးပြီး Publish နှိပ်မယ်',
      text: `Creative source မှာ Product media ကို ရွေးရင် ပုံနဲ့ ဈေးကို catalog ကနေ ယူပါတယ်။ ${g.adText}`,
      body: { kind: 'rows', items: [['Creative source', 'Product media'], ['Format', 'Carousel'], ['ခလုတ်', 'Shop now']] },
    },
    {
      name: 'ဘယ်ပစ္စည်း ပြမလဲ', level: 'Meta စနစ်', status: 'Learning', title: 'လူတစ်ယောက်စီကို မတူတဲ့ပစ္စည်း ပြမယ်', text: g.productText,
      body: { kind: 'people', items: g.products },
    },
    learningStep(g.orders, g.limitedTip),
    {
      ...resultStep(
        [['Amount spent', CATALOG_SPEND, '$', 0], ['Results (Purchases)', g.orders, '', 0], ['Cost per result', CATALOG_SPEND / g.orders, '$', 2]],
        `$${CATALOG_SPEND} သုံးပြီး order ${g.orders} ခု ရလို့ တစ်ခုကို ${money(CATALOG_SPEND / g.orders)} ကျပါတယ်။ ${g.resultText}`,
      ),
      status: g.orders >= LEARNING_TARGET ? 'Active' : 'Learning limited',
    },
  ],
});

const catalog: Campaign = {
  name: 'Catalog ကြော်ငြာ',
  summary: 'ကုန်ပစ္စည်းအမျိုးအစားများစွာကို ကြော်ငြာချင်တဲ့အခါ',
  question: 'အင်္ကျီ 120 မျိုး ရောင်းတဲ့ဆိုင်က ဘယ်သူ့ကို ရောင်းချင်လဲ ရွေးကြည့်ပါ။ လူတစ်ယောက်စီကို သူနဲ့ကိုက်တဲ့ ပစ္စည်း ပြပေးပါမယ်။',
  picture: 'catalog',
  fixes: [
    { sign: 'မဆိုင်တဲ့ ပစ္စည်း ပြနေ', look: 'Catalog match rate', fix: 'Website က product ID နဲ့ catalog ID တူမတူ စစ်ပါ။ 75% အောက်ဆိုရင် event တပ်ထားပုံ ပြန်ကြည့်ပါ။' },
    { sign: 'ကုန်သွားတဲ့ ပစ္စည်း ပြနေ', look: 'Catalog က လက်ကျန်နဲ့ ဈေး', fix: 'Catalog ကို ပုံမှန် update လုပ်ပါ။ Website ဈေးနဲ့ အမြဲ တူပါစေ။' },
    { sign: 'ပစ္စည်း တချို့ပဲ ပြနေ', look: 'Product set ထဲက အရေအတွက်', fix: 'All products ကို သုံးကြည့်ပါ။ Commerce Manager မှာ ပစ္စည်း error ရှိမရှိ စစ်ပါ။' },
  ],
  scenarios: [
    catalogScenario({
      want: 'ကြည့်ဖူးသူကို ပြန်ခေါ်မယ်', sets: ['All products', 'ရောင်းအားကောင်း', 'ဈေးလျှော့'], set: 0,
      setText: "ကြည့်ဖူးတဲ့ပစ္စည်းက Catalog ထဲက ဘယ်ပစ္စည်းမဆို ဖြစ်နိုင်လို့ All products ကို ရွေးပါ။ ပစ္စည်းများလေ Meta က ရွေးပြနိုင်တာ များလေပါ။",
      audience: 'ကြည့်ပြီး မဝယ်သူ', audienceText: 'ပစ္စည်း ကြည့်ဖူးပြီး မဝယ်သူကို ထည့်ပြီး ဝယ်ပြီးသူကို ဖယ်ပါတယ်။',
      adText: 'သူကြည့်ခဲ့တဲ့ ပစ္စည်းကို အလိုအလျောက် ပြပေးပါတယ်။',
      products: [['သူကြည့်ခဲ့တဲ့ အင်္ကျီ', 80], ['ဆင်တူ အင်္ကျီ', 52], ['တခြား ပစ္စည်း', 18]], productText: 'အင်္ကျီအနီ ကြည့်ခဲ့သူကို အင်္ကျီအနီနဲ့ ဆင်တူတာတွေ ပြပါတယ်။ တခြားသူကိုတော့ သူကြည့်ခဲ့တာ ပြပါတယ်။',
      orders: 54, resultText: 'စိတ်ဝင်စားပြီးသားသူတွေမို့ ဈေးသက်သာတတ်ပေမဲ့ လူဦးရေ အကန့်အသတ် ရှိပါတယ်။',
    }),
    catalogScenario({
      want: 'ဝယ်သူအသစ် ရှာမယ်', sets: ['All products', 'ရောင်းအားကောင်း', 'ဈေးလျှော့'], set: 0,
      setText: 'ဘယ်သူ ဘာကြိုက်မလဲ မသိသေးလို့ All products ကို ရွေးပါတယ်။ Meta ကလည်း ဒီပစ္စည်းအုပ်စုကို အကြံပြုထားပါတယ်။',
      audience: 'ရန်ကုန်၊ မန္တလေး၊ 20–45', audienceText: 'ဆိုင်ကို မရောက်ဖူးသေးတဲ့ လူများများကို ရွေးပါတယ်။',
      adText: 'Website မရောက်ဖူးသူကိုလည်း စိတ်ဝင်စားနိုင်တာ ပြပေးပါတယ်။',
      products: [['ရောင်းကောင်း အင်္ကျီ', 46], ['သူကြိုက်တတ်တဲ့ ပုံစံ', 70], ['တခြား ပစ္စည်း', 20]], productText: 'ဆိုင်ကို မသိသေးပေမဲ့ သူ စိတ်ဝင်စားတတ်တာတွေကို ကြည့်ပြီး ကိုက်နိုင်တဲ့ ပစ္စည်းကို ရွေးပြပါတယ်။',
      orders: 28, resultText: "လူအသစ်တွေကို ရှာရတာမို့ စိတ်ဝင်စားဖူးသူတွေကို ပြန်ပြတာထက် ဈေးပိုကြီးနိုင်ပါတယ်။ ဒါပေမဲ့ ရောင်းအားဆက်တက်ဖို့ လူအသစ်တွေလည်း ရနေဖို့ လိုပါတယ်။",
    }),
    catalogScenario({
      want: 'ဝယ်ဖူးသူကို ထပ်ရောင်းမယ်', sets: ['All products', 'ဘောင်းဘီနဲ့ အိတ်', 'ဈေးလျှော့'], set: 1,
      setText: 'အင်္ကျီ ဝယ်ပြီးသူကို တွဲဝတ်လို့ရတာ ပြချင်လို့ ဘောင်းဘီနဲ့ အိတ် set ကို ရွေးပါတယ်။',
      audience: 'အင်္ကျီ ဝယ်ပြီးသူ', audienceText: 'အင်္ကျီ ဝယ်ပြီးသူကို ထည့်ပြီး ဘောင်းဘီနဲ့ အိတ် ဝယ်ပြီးသူကို ဖယ်ပါတယ်။',
      adText: '“ဝယ်ထားတဲ့ အင်္ကျီနဲ့ တွဲဝတ်ဖို့” လို စာသား ထည့်ပါ။',
      products: [['တွဲဝတ်လို့ရတဲ့ ဘောင်းဘီ', 74], ['အိတ်', 50], ['ဝယ်ပြီးသား အင်္ကျီ', 0]], productText: 'ရွေးထားတဲ့ set ထဲကပဲ ပြတာမို့ ဝယ်ပြီးသား အင်္ကျီကို ထပ်မပြပါဘူး။',
      orders: 40, resultText: 'ဆိုင်ကို ယုံပြီးသားသူတွေမို့ ထပ်ရောင်းရတာ ပိုလွယ်တတ်ပါတယ်။',
    }),
  ],
};

/* -------------------------- Special Ad Category ------------------------- */
/* Meta: business/help/298000447747885, 2220749868045706, 2150157295276323 (countries needing authorization). */

const SPECIAL_DAILY = 10;
const SPECIAL_SPEND = SPECIAL_DAILY * DAYS;

const specialScenario = (g: {
  want: string; icon: Scenario['icon']; check: [string, string][]; checkText: string; permission: Body; permissionText: string;
  objective: string; objectiveText: string; categories: string[]; category: number; categoryText: string; country: [string, string][]; countryText: string;
  audience: [string, string][]; audienceText: string; ad: [string, string][]; adText: string; delivery: Body; deliveryText: string;
  results: number; result: string; resultText: string; perThousand?: boolean;
}): Scenario => {
  const unit = g.perThousand ? 1000 : 1;
  return {
    want: g.want, icon: g.icon, counter: { to: g.results }, weekly: g.results,
    steps: [
      { name: 'အရင် စစ်မယ်', level: 'မစခင်', status: 'Draft', title: 'ဒီစည်းမျဉ်းနဲ့ ဆိုင်လား စစ်မယ်', text: g.checkText, body: { kind: 'rows', items: g.check } },
      { name: 'ခွင့်ပြုချက်', level: 'မစခင်', status: 'Draft', title: 'ကြိုတင် ခွင့်ပြုချက် လိုလား', text: g.permissionText, body: g.permission },
      objectiveStep(g.objective, g.objectiveText),
      { name: 'Special Ad Category', level: 'Campaign', status: 'Draft', title: 'Category ကြေညာမယ်', text: g.categoryText, body: { kind: 'options', items: g.categories, picked: g.category } },
      { name: 'နိုင်ငံ', level: 'Campaign', status: 'Draft', title: 'ဘယ်နိုင်ငံမှာ ပြမလဲ ရွေးမယ်', text: g.countryText, body: { kind: 'rows', items: g.country } },
      {
        name: 'Audience', level: 'Ad set', status: 'Draft', title: "ရွေးလို့ရတဲ့ Audienceကို ကြည့်မယ်",
        text: `${g.audienceText} ဘတ်ဂျက်က တစ်ရက် $${SPECIAL_DAILY} နဲ့ ${DAYS} ရက်ပါ။`, body: { kind: 'rows', items: g.audience },
      },
      {
        name: 'ကြော်ငြာနဲ့ Review', level: 'Ad', status: 'In review', title: 'ကြော်ငြာ ထည့်ပြီး Publish နှိပ်မယ်', text: g.adText, body: { kind: 'rows', items: g.ad },
      },
      { name: 'ကြော်ငြာ ပြမယ်', level: 'Meta စနစ်', status: 'Learning', title: "ကန့်သတ်ထားတဲ့အတိုင်း ပြမယ်", text: g.deliveryText, body: g.delivery },
      learningStep(g.results),
      resultStep(
        [['Amount spent', SPECIAL_SPEND, '$', 0], [`Results (${g.result})`, g.results, '', 0], [g.perThousand ? 'Cost per 1,000' : 'Cost per result', (SPECIAL_SPEND / g.results) * unit, '$', 2]],
        `$${SPECIAL_SPEND} သုံးပြီး ${count(g.results)} ရလို့ ${g.perThousand ? 'လူ ၁၀၀၀ ကို' : 'တစ်ခုကို'} ${money((SPECIAL_SPEND / g.results) * unit)} ကျပါတယ်။ ${g.resultText}`,
      ),
    ],
  };
};

const special: Campaign = {
  name: 'Special Ad Category',
  summary: 'အိမ်၊ အလုပ်၊ ငွေကြေး ဒါမှမဟုတ် နိုင်ငံရေး၊ လူမှုရေး ကြော်ငြာဆိုရင်',
  question: 'ဘာကြော်ငြာလဲ၊ ဘယ်နိုင်ငံမှာ ပြမလဲပေါ် မူတည်ပြီး စည်းမျဉ်း ကွာပါတယ်။ ရွေးကြည့်ပါ။',
  picture: 'shield',
  firstChoice: 0,
  fixTitle: 'ကြော်ငြာ ပယ်ခံရရင် ဘာစစ်မလဲ',
  fixNote: 'စည်းမျဉ်းတွေ ပြောင်းတတ်လို့ ကြော်ငြာ မဖန်တီးခင် Meta Help Center မှာ ပြန်စစ်ပါ။ ဒါက ဥပဒေ အကြံပေးချက် မဟုတ်ပါဘူး။',
  fixes: [
    { sign: 'Category မရွေးလို့ ပယ်ခံရ', look: 'Campaign အဆင့်က Category', fix: 'ကိုက်ညီတဲ့ category နဲ့ နိုင်ငံကို ရွေးပြီး ကြော်ငြာကို ပြန်ဖန်တီးပါ။' },
    { sign: 'အသက်၊ Lookalike ရွေးမရတော့', look: 'ရွေးထားတဲ့ Category နဲ့ နိုင်ငံ', fix: 'ပုံမှန်ပါ။ ဘယ်သူနဲ့ ကိုက်လဲ ဆိုတာကို ကြော်ငြာစာသားမှာ ရှင်းရှင်း ရေးပါ။' },
    { sign: 'နိုင်ငံရေး ကြော်ငြာ ပယ်ခံရ', look: 'Authorization နဲ့ တည်နေရာ', fix: 'ID နဲ့ “Paid for by” ပြီးလား စစ်ပါ။ ကြော်ငြာဖန်တီးသူက ပြသမယ့်နိုင်ငံ ပြင်ပမှာ ရှိနေရင်လည်း ငြင်းပယ်ခံရနိုင်ပါတယ်။' },
  ],
  scenarios: [
    specialScenario({
      want: 'အလုပ်ခေါ်စာ (ကနေဒါမှာ ပြ)', icon: 'form',
      check: [['ကြော်ငြာမှာ', 'အလုပ်ခေါ်စာ'], ['ပြမယ့်နိုင်ငံ', 'ကနေဒါ'], ['ကန့်သတ်ချက်', 'ရှိ']],
      checkText: 'အိမ်ရာနဲ့ အလုပ်အကိုင်ဆိုင်ရာ ကြော်ငြာတွေကို US၊ ကနေဒါနဲ့ ဥရောပနိုင်ငံတချို့မှာ ပြသရင် သက်ဆိုင်ရာ Category ကို သတ်မှတ်ရပါတယ်။ ငွေကြေး ဝန်ဆောင်မှုလည်း US မှာ ပြရင် ကြေညာရပါတယ်။',
      permission: { kind: 'rows', items: [['ID အတည်ပြု', 'မလို'], ['Paid for by', 'မလို'], ['Category ကြေညာ', 'လို']] },
      permissionText: 'အလုပ်ခေါ်စာအတွက် ID အတည်ပြုစရာ မလိုပါဘူး။ Category ကြေညာဖို့ပဲ လိုပါတယ်။',
      objective: 'Leads', objectiveText: 'လျှောက်လွှာ လိုချင်လို့ Leads ကို ရွေးပါတယ်။ Category က objective နဲ့ မတူပါဘူး၊ သီးသန့် ထပ်ရွေးရတာပါ။',
      categories: ['Employment', 'Housing', 'Financial products and services'], category: 0,
      categoryText: 'Special Ad Categories မှာ Employment ကို ရွေးပါတယ်။ မရွေးဘဲ ကြော်ငြာဖန်တီးရင် ငြင်းပယ်ခံရနိုင်ပါတယ်။',
      country: [['Category', 'Employment'], ['Countries', 'Canada'], ['Audience', 'ကန့်သတ်ခံရ']],
      countryText: "Category အောက်က Countries မှာ ကြော်ငြာပြမယ့်နိုင်ငံကို ရွေးပါ။ နိုင်ငံအလိုက် Audience ရွေးလို့ရတာတွေ ကွာနိုင်ပါတယ်။",
      audience: [['အသက်', '18 ကနေ 65 ကျော်ထိ ပုံသေ'], ['ကျား / မ', 'ရွေးမရ'], ['Lookalike၊ Exclude', 'မရ']],
      audienceText: 'အသက်၊ ကျားမ၊ စာတိုက်ကုဒ်နဲ့ ခွဲပြလို့ မရတော့ပါဘူး။ လူကို မတရား ခွဲခြားတာ မဖြစ်အောင် ကာကွယ်ထားတာပါ။',
      ad: [['Format', 'အလုပ်ခွင် ပုံ'], ['စာသား', 'လိုတဲ့ ကျွမ်းကျင်မှု'], ['ခလုတ်', 'Apply now']],
      adText: "Audience ကို အရမ်းကျဉ်းအောင် ရွေးလို့မရတဲ့အတွက် လိုအပ်တဲ့ကျွမ်းကျင်မှုကို ကြော်ငြာထဲမှာ ရှင်းရှင်းရေးပါ။ “အသက် ၃၀ အောက်သာ” လို ခွဲခြားတဲ့စာသား မရေးပါနဲ့။",
      delivery: { kind: 'people', items: [['ကြည့်ရုံ ကြည့်သူ', 24], ['အလုပ် ရှာနေသူ', 58], ['လျှောက်နိုင်သူ', 76]] },
      deliveryText: 'Audience ကျယ်ပေမဲ့ လျှောက်နိုင်ခြေ များသူကို Meta က ဦးစားပေး ရှာပေးပါတယ်။',
      results: 56, result: 'Leads', resultText: 'Audience ကို မကျဉ်းနိုင်ပေမဲ့ ကြော်ငြာစာသား ရှင်းရင် ကိုက်တဲ့သူ ရနိုင်ပါတယ်။',
    }),
    specialScenario({
      want: 'အိမ်ရောင်း (မြန်မာမှာပဲ ပြ)', icon: 'chat',
      check: [['ကြော်ငြာမှာ', 'အိမ်ခြံမြေ'], ['ပြမယ့်နိုင်ငံ', 'မြန်မာ'], ['ကန့်သတ်ချက်', 'မသက်ရောက်']],
      checkText: 'မြန်မာက လုပ်ငန်းတစ်ခုက မြန်မာမှာပဲ ပြရင် အိမ်ခြံမြေ ကန့်သတ်ချက် မသက်ရောက်ပါဘူး။ US၊ ကနေဒါ၊ ဥရောပ တချို့ကိုပါ ပြရင်တော့ သက်ရောက်ပါတယ်။',
      permission: { kind: 'rows', items: [['ID အတည်ပြု', 'မလို'], ['Paid for by', 'မလို'], ['Category ကြေညာ', 'မဖြစ်မနေ မဟုတ်']] },
      permissionText: 'ဒီနမူနာအတွက် ကြိုတင် လုပ်စရာ မရှိပါဘူး။ ပြမယ့်နိုင်ငံ ပြောင်းရင် ပြန်စစ်ပါ။',
      objective: 'Engagement', objectiveText: 'Messenger မှာ လာမေးစေချင်လို့ Engagement ကို ရွေးပါတယ်။',
      categories: ['Housing', 'Employment', 'မရွေးဘဲ ဆက်သွား'], category: 2,
      categoryText: 'မြန်မာမှာပဲ ပြမှာမို့ category မရွေးဘဲ ဆက်သွားပါတယ်။ Ads Manager က ရွေးခိုင်းရင်တော့ Housing ကို ရွေးပါ။',
      country: [['Category', 'မရွေး'], ['Location', 'ရန်ကုန်'], ['Audience', 'ပုံမှန်']],
      countryText: 'Ad set မှာ ရန်ကုန်ကိုပဲ ရွေးပါတယ်။ နိုင်ငံရပ်ခြားက မြန်မာတွေကိုပါ ပြချင်ပြီး US ဒါမှမဟုတ် ကနေဒါ ပါလာရင် Housing ကို ကြေညာရပါမယ်။',
      audience: [['အသက်', '30–55'], ['ကျား / မ', 'အားလုံး'], ['Lookalike၊ Exclude', 'ရ']],
      audienceText: 'Audience ကို ပုံမှန်အတိုင်း ရွေးနိုင်ပါတယ်။ ဒါပေမဲ့ လူမျိုး၊ ဘာသာလို အချက်နဲ့ ခွဲခြားတာကို ဘယ်နိုင်ငံမှာမှ ခွင့်မပြုပါဘူး။',
      ad: [['Format', 'အိမ်ပုံ carousel'], ['စာသား', 'ဈေး၊ နေရာ၊ အကျယ်'], ['ခလုတ်', 'Send message']],
      adText: 'ဈေးနှုန်းနဲ့ နေရာကို ထည့်ရေးပါ။ Publish နှိပ်ပြီးရင် Meta က မူဝါဒနဲ့ ကိုက်မကိုက် စစ်ပါတယ်။',
      delivery: { kind: 'people', items: [['ကြည့်ရုံ ကြည့်သူ', 26], ['ဈေး မေးရုံသူ', 48], ['စာပို့နိုင်သူ', 74]] },
      deliveryText: "ရွေးထားတဲ့ Audienceထဲမှာ စာပို့နိုင်ခြေ များသူကို ဦးစားပေး ပြပါတယ်။",
      results: 62, result: 'Conversations', resultText: 'မေးသူတိုင်း ဝယ်မှာ မဟုတ်လို့ ချိန်းကြည့်သူ ဘယ်နှယောက်လဲ ကိုပါ မှတ်ပါ။',
    }),
    specialScenario({
      want: 'နိုင်ငံရေး၊ လူမှုရေး (မြန်မာ)', icon: 'eye',
      check: [['ကြော်ငြာမှာ', 'လူမှုရေး အမြင်'], ['ပြမယ့်နိုင်ငံ', 'မြန်မာ'], ['ခွင့်ပြုချက်', 'လို']],
      checkText: 'လူမှုရေး၊ ရွေးကောက်ပွဲ ဒါမှမဟုတ် နိုင်ငံရေး ကြော်ငြာကို မြန်မာမှာ ပြရင် ကြိုတင် ခွင့်ပြုချက် လိုပါတယ်။ EU မှာတော့ ဒီကြော်ငြာတွေကို ပြသခွင့် မရှိတော့ပါဘူး။',
      permission: { kind: 'checks', items: ['ID အတည်ပြု', '“Paid for by” ဖန်တီး', 'Ad account နဲ့ ချိတ်'] },
      permissionText: "ID နဲ့ ကိုယ့်အမည်ကို အတည်ပြုပြီး ကြော်ငြာဖိုးပေးသူရဲ့အမည် ဖြည့်ရပါမယ်။ ဖြည့်ထားတဲ့အမည်၊ ဖုန်းနဲ့ အီးမေးလ်က အများကြည့်လို့ရတဲ့ Ad Library မှာ ပေါ်နိုင်လို့ မဖြည့်ခင် သေချာစဉ်းစားပါ။",
      objective: 'Awareness', objectiveText: 'အကြောင်းအရာကို လူများများ သိစေချင်လို့ Awareness ကို ရွေးပါတယ်။',
      categories: ['Housing', 'Employment', 'Social issues, elections or politics'], category: 2,
      categoryText: 'Social issues, elections or politics ကို ရွေးပါတယ်။ မရွေးဘဲ ကြော်ငြာဖန်တီးပြီး Meta က စစ်တွေ့ရင် campaign ငြင်းပယ်ခံရပါမယ်။',
      country: [['Countries', 'Myanmar'], ['ဖန်တီးသူ ရှိရမယ့်နေရာ', 'မြန်မာထဲမှာ'], ['Audience', 'ပုံမှန်']],
      countryText: 'ခွင့်ပြုချက် ရထားတဲ့ နိုင်ငံမှာပဲ ပြနိုင်ပါတယ်။ ကြော်ငြာဖန်တီးသူက ပြသမယ့်နိုင်ငံ ပြင်ပမှာ ရှိတယ်လို့ Meta က ယူဆရင် ကြော်ငြာ ပယ်ခံရပါတယ်။',
      audience: [['အသက်', '18 ကနေ 65 ကျော်ထိ'], ['ကျား / မ', 'အားလုံး'], ['နေရာ', 'မြန်မာ']],
      audienceText: "ဒီ category က Audience ရွေးစရာကို မလျှော့ပါဘူး။ ကန့်သတ်ချက်က ဘယ်သူ ကြော်ငြာဖန်တီးခွင့်ရှိလဲ ဆိုတာမှာပါ။",
      ad: [['Format', 'ပုံ ဒါမှမဟုတ် ဗီဒီယို'], ['အပေါ်မှာ', 'Paid for by …'], ['ခလုတ်', 'Learn more']],
      adText: 'ကြော်ငြာအပေါ်မှာ “Paid for by” နဲ့ ငွေပေးသူ အမည် ပေါ်ပါတယ်။ Publish နှိပ်ပြီးရင် Meta က စစ်ပါတယ်။',
      delivery: { kind: 'rows', items: [['ကြော်ငြာပေါ်မှာ', 'Paid for by'], ['Ad Library', 'အများ ကြည့်နိုင်'], ['သိမ်းထားချိန်', '7 နှစ်']] },
      deliveryText: 'ကြော်ငြာကို Ad Library မှာ 7 နှစ် သိမ်းထားပါတယ်။ ကြော်ငြာ ပိတ်လိုက်ရင်လည်း အများက ဆက်ကြည့်နိုင်ပါတယ်။',
      results: 28000, result: 'Reach', resultText: 'ရောက်တဲ့ လူဦးရေနဲ့ frequency ကို တွဲကြည့်ပါ။', perThousand: true,
    }),
  ],
};

/* ---------------------- Business Manager (portfolio) -------------------- */
/* Meta: business/help/1710077379203657, 720478807965744, 915885887059947, 2169003770027706, 1717412048538897. */

export const rows = (...items: [string, string][]): Body => ({ kind: 'rows', items });
export const checks = (...items: string[]): Body => ({ kind: 'checks', items });
export const options = (picked: number, ...items: string[]): Body => ({ kind: 'options', items, picked });
/** One step of a setup guide. */
export const todo = (name: string, level: string, title: string, text: string, body: Body, status: Step['status'] = 'Setup'): Step => ({ name, level, title, text, body, status });

const businessScenario = (g: {
  want: string; people: number; businessName: string; page: 0 | 1 | 2; pageText: string; account: 0 | 1 | 2; accountText: string;
  pay: Body; payText: string; invite: Body; inviteTitle: string; inviteText: string; access: Body; accessText: string; ready: Body; readyText: string;
}): Scenario => ({
  want: g.want, icon: 'person', counter: { to: g.people }, weekly: 0,
  steps: [
    todo('ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', 'ကိုယ်ပိုင် Facebook profile နဲ့ ဝင်ရပါတယ်။ Profile အတု မသုံးပါနဲ့၊ ပိတ်ခံရရင် လုပ်ငန်း အကောင့် ပါ ဝင်မရ ဖြစ်နိုင်ပါတယ်။', checks('ကိုယ်ပိုင် Facebook profile', 'လုပ်ငန်းသုံး email', 'လုပ်ငန်း အမည်')),
    todo('Portfolio ဖန်တီးမယ်', 'Business Suite', 'Business portfolio ဖန်တီးမယ်', 'business.facebook.com ကို ဝင်ပြီး ဘယ်ဘက်အပေါ် Home အောက်က menu ကို ဖွင့်ပါ။ Create a business portfolio ကို နှိပ်ပါ။ Business Manager ကို အခု ဒီအမည်နဲ့ ခေါ်ပါတယ်။', rows(['Website', 'business.facebook.com'], ['နှိပ်ရမှာ', 'Create a business portfolio'], ['ကိုယ်တိုင် ဖန်တီးခွင့်', 'အများဆုံး 2 ခု'])),
    todo('အမည် ဖြည့်မယ်', 'Business Suite', 'အမည်နဲ့ အီးမေးလ် ဖြည့်မယ်', 'ဖောက်သည်တွေ သိထားတဲ့ လုပ်ငန်းအမည်အတိုင်း ဖြည့်ပါ။ အထူးသင်္ကေတတွေ ထည့်လို့ မရပါဘူး။ ပြီးရင် Create ကို နှိပ်ပါ။', rows(['Portfolio အမည်', g.businessName], ['ကိုယ့်အမည်', 'အမည်ရင်း'], ['Email', 'လုပ်ငန်းသုံး email'])),
    todo('လုံခြုံရေး', 'Settings', "အကောင့်ကို လုံခြုံအောင် အရင်လုပ်မယ်", "အီးမေးလ်ထဲ ရောက်လာတဲ့လင့်ခ်ကို နှိပ်ပြီး အတည်ပြုပါ။ Two-factor authentication ဖွင့်ထားရင် စကားဝှက်သိသွားရင်တောင် တခြားသူ ဝင်ဖို့ ပိုခက်ပါတယ်။ Code ကို ဘယ်သူ့ကိုမှ မပေးပါနဲ့။", checks('Email အတည်ပြု', 'Two-factor authentication ဖွင့်', 'Recovery code သိမ်း')),
    todo('Page ထည့်မယ်', 'Settings ထဲက Pages', 'Facebook Page ထည့်မယ်', g.pageText, options(g.page, 'Add an existing Facebook Page', 'Create a new Facebook Page', 'Request shared access')),
    todo('Ad account', 'Settings ထဲက Ad accounts', 'Ad account ထည့်မယ်', g.accountText, options(g.account, 'Create a new ad account', 'Claim an existing ad account', 'Request to share an ad account')),
    todo('ငွေပေးချေမှု', 'Billing', 'ငွေပေးချေနည်း သတ်မှတ်မယ်', g.payText, g.pay),
    todo('လူ ထည့်မယ်', 'Settings', g.inviteTitle, g.inviteText, g.invite),
    todo('ခွင့်ပြုချက်', 'Settings', 'တာဝန်အလိုက် အသုံးပြုခွင့်ပေးမယ်', g.accessText, g.access),
    todo('အသင့်ဖြစ်ပြီ', 'သင် စစ်ရမှာ', 'ကြော်ငြာ စတင်လို့ ရပြီ', g.readyText, g.ready, 'Ready'),
  ],
});

const CURRENCY_TEXT = 'ငွေကြေးနဲ့ အချိန်ဇုန်ကို သေချာရွေးပါ။ နောက်မှ ပြောင်းရင် ဒီအကောင့် ပိတ်သွားပြီး အသစ် ဖွင့်ရပါတယ်။';

const business: Campaign = {
  name: 'Business Manager', heading: 'အကောင့်ဖွင့်နည်း အဆင့်ဆင့်',
  summary: "Page၊ ကြော်ငြာအကောင့်နဲ့ ဝန်ထမ်းတွေကို ဘာသုံးခွင့်ပေးမလဲ တစ်နေရာတည်းကနေ စီမံဖို့",
  question: "Business Manager ကို အခု Business portfolio လို့ ခေါ်ပါတယ်။ ကိုယ့်လုပ်ငန်းနဲ့ ကိုက်တဲ့နမူနာကို ရွေးပါ။ Page နဲ့ ကြော်ငြာအကောင့် ချိတ်ရမယ့်နည်း မတူတာကို ကြည့်နိုင်ပါတယ်။",
  picture: 'office', firstChoice: 4,
  fixTitle: 'အခက်အခဲ ကြုံရင်',
  fixNote: 'Menu အမည်တွေက အကောင့် အလိုက် နည်းနည်း ကွာနိုင်ပါတယ်။',
  fixes: [
    { sign: 'လူ ထည့်လို့ မရ', look: 'Settings ထဲက Business info', fix: 'Email အတည်ပြုပြီးလား စစ်ပါ။ Full access ရှိသူပဲ လူထည့်နိုင်ပါတယ်။' },
    { sign: 'Page ထည့်လို့ မရ', look: 'Page ပိုင်ရှင်', fix: 'တခြား portfolio ထဲ ရောက်နေနိုင်ပါတယ်။ ပိုင်ရှင်ကို ဆက်သွယ်ပြီး လက်ရှိချိတ်ဆက်မှု ဖြုတ်ခိုင်းပါ၊ ဒါမှမဟုတ် အသုံးပြုခွင့် တောင်းပါ။' },
    { sign: 'ဝန်ထမ်းထွက်ပြီး ဝင်မရတော့', look: 'Settings ထဲက People', fix: 'ယုံရသူ ၂ ယောက်ကို Full access အမြဲ ပေးထားပါ။ ထွက်သွားသူကို ချက်ချင်း ဖယ်ပါ။' },
  ],
  scenarios: [
    businessScenario({
      want: 'ကိုယ်တိုင် လုပ်မယ်', people: 2, businessName: 'ဆိုင်အမည်', page: 0,
      pageText: 'Settings ထဲက Pages မှာ Add ကို နှိပ်ပြီး ရှိပြီးသား Page ကို ထည့်ပါ။ Page အမည် ဒါမှမဟုတ် လင့်ခ်ကို ဖြည့်ရပါတယ်။ Page မရှိသေးရင် အသစ် ဖန်တီးပါ။',
      account: 0, accountText: `အခုမှ စမှာမို့ အသစ် ဖန်တီးပါတယ်။ ${CURRENCY_TEXT}`,
      pay: rows(['Payment method', 'ကိုယ်ပိုင် ကတ်'], ['Currency', 'USD'], ['Time zone', 'Asia/Yangon']),
      payText: 'ကြော်ငြာဖိုး ဖြတ်မယ့် ကတ်ကို ကိုယ်တိုင် ဖြည့်ပါ။ ကတ်နံပါတ်ကို chat ကနေ ဘယ်သူ့ကိုမှ မပို့ပါနဲ့။',
      invite: rows(['သင်', 'Full access'], ['ယုံရသူ 1 ယောက်', 'Full access'], ['တခြားသူ', 'မလိုသေး']),
      inviteTitle: 'အရန်စီမံပေးနိုင်သူတစ်ဦး ထည့်မယ်', inviteText: "တစ်ယောက်တည်းလုပ်ရင်လည်း ယုံရတဲ့သူတစ်ယောက်ကို ထည့်ထားပါ။ ကိုယ့်ပရိုဖိုင် ဝင်မရရင် သူက လုပ်ငန်းအကောင့်ကို ဆက်စီမံပေးလို့ ရပါမယ်။",
      access: rows(['Page', 'Full'], ['Ad account', 'Full'], ['Portfolio', 'Full']),
      accessText: 'ဒီနမူနာမှာ ကိုယ်တိုင်က ပိုင်ရှင်ဖြစ်လို့ Full access ပေးထားပါတယ်။ နောက်မှ ဝန်ထမ်း ထပ်ထည့်ရင် လိုသလောက်ပဲ ပေးပါ။',
      ready: checks('Page ချိတ်ပြီး', 'Ad account ရပြီး', 'ငွေပေးချေမှု ထည့်ပြီး'),
      readyText: 'Website ရှိရင် Meta Pixel ကို ဆက်တပ်ပါ။ မရှိရင် Engagement campaign နဲ့ တန်းစနိုင်ပါတယ်။ Account အသစ်မှာ feature တချို့ ချက်ချင်း မရသေးတာ ပုံမှန်ပါ။',
    }),
    businessScenario({
      want: 'ဝန်ထမ်းတွေနဲ့ လုပ်မယ်', people: 4, businessName: 'ကုမ္ပဏီ အမည်', page: 0,
      pageText: 'ကုမ္ပဏီ Page ကို ထည့်ပါတယ်။ ထည့်လိုက်ရင် Page ကို လုပ်ငန်းက ပိုင်သွားပါတယ်။ အရင်က access ရှိသူတွေ ဆက်သုံးနိုင်လို့ မလိုသူကို ပြန်ဖယ်ပါ။',
      account: 1, accountText: 'ဝန်ထမ်းက ကိုယ်ပိုင် အကောင့်နဲ့ ကြော်ငြာဖန်တီးနေခဲ့ရင် Claim လုပ်ပြီး ကုမ္ပဏီ portfolio ထဲ ရွှေ့ပါ။ ရွှေ့ပြီးရင် အသုံးပြုခွင့်တွေကို Business portfolio ကနေ စီမံရပါတယ်။',
      pay: rows(['Payment method', 'ကုမ္ပဏီ ကတ်'], ['ဝန်ထမ်း ကတ်', 'မသုံးသင့်'], ['Invoice', 'Billing မှာ ယူ']),
      payText: 'ဝန်ထမ်းရဲ့ ကတ်အစား ကုမ္ပဏီ ကတ်ကို သုံးပါ။ ဝန်ထမ်း ထွက်သွားရင် ကြော်ငြာ ရပ်မသွားတော့ပါဘူး။',
      invite: rows(['ကြော်ငြာဖန်တီးသူ', 'ဖိတ်ပြီး'], ['Page စာပြန်သူ', 'ဖိတ်ပြီး'], ['စာရင်းကိုင်', 'ဖိတ်ပြီး']),
      inviteTitle: 'People ကနေ ဖိတ်မယ်', inviteText: 'People မှာ Invite people ကို နှိပ်ပြီး သူ့ Facebook account ရဲ့ အီးမေးလ်ကို ဖြည့်ပါ။ သူက လက်ခံမှ ဝင်လို့ရပါတယ်။ Password မျှသုံးစရာ မလိုပါဘူး။',
      access: rows(['ကြော်ငြာဖန်တီးသူ', 'Ad account'], ['Page စာပြန်သူ', 'Messages ပဲ'], ['စာရင်းကိုင်', 'ကြည့်ခွင့်ပဲ']),
      accessText: "ဝန်ထမ်းတစ်ယောက်ချင်းစီကို သူလုပ်ရမယ့်အလုပ်အတွက် လိုတဲ့ Access ပဲပေးပါ။ လူတိုင်းကို Full access ပေးရင် မတော်တဆဖျက်မိတာနဲ့ လုံခြုံရေးပြဿနာတွေ ဖြစ်နိုင်ပါတယ်။",
      ready: checks('Full access ရှိသူ 2 ယောက်', 'တစ်ယောက်စီ ခွင့်ပြုချက်', 'Two-factor အားလုံး ဖွင့်'),
      readyText: 'လစဉ် People စာရင်းကို ပြန်ကြည့်ပြီး ထွက်သွားသူကို ဖယ်ပါ။ ပြီးရင် Meta Pixel ကို ဆက်တပ်ပါ။',
    }),
    businessScenario({
      want: 'ဖောက်သည်လုပ်ငန်းအတွက် စီမံပေးမယ်', people: 3, businessName: 'Agency အမည်', page: 2,
      pageText: 'ဖောက်သည်ရဲ့ Page ကို ကိုယ့်လုပ်ငန်းပိုင်အဖြစ် မထည့်ဘဲ Request shared access နဲ့ အသုံးပြုခွင့် တောင်းပါ။ Page က client ပိုင်နေဆဲပါ။',
      account: 2, accountText: "Request to share ကို ရွေးပါ။ Ad account က Client ရဲ့ Portfolio ထဲမှာပဲ ရှိနေပြီး ကိုယ့်ဘက်က သုံးခွင့်ပဲ ရပါမယ်။ အလုပ်ပြီးရင် ပိုင်ရှင်ပြောင်းစရာမလိုဘဲ Access ဖြုတ်လိုက်လို့ရပါတယ်။",
      pay: rows(['Payment method', 'Client ရဲ့ ကတ်'], ['ထည့်ရမယ့်သူ', 'Client ကိုယ်တိုင်'], ['Agency ခ', 'သီးသန့် တောင်း']),
      payText: 'ကြော်ငြာဖိုးကို client က သူ့ အကောင့်မှာ ကိုယ်တိုင် ထည့်တာ အရှင်းဆုံးပါ။ Client ရဲ့ ကတ်အချက်အလက်ကို မတောင်းပါနဲ့။',
      invite: rows(['Client ကို ပေးရမှာ', 'Portfolio ID'], ['Client နှိပ်ရမှာ', 'Partners မှာ Add'], ['ဝန်ထမ်း', 'People မှာ ထည့်']),
      inviteTitle: 'Partner အဖြစ် ချိတ်မယ်', inviteText: 'ကိုယ့် portfolio ID ကို client ဆီ ပို့ပါ။ Client က Partners မှာ ID ထည့်ပြီး Page နဲ့ ကြော်ငြာအကောင့်ကို ရွေးပေးရပါတယ်။',
      access: rows(['Page', 'Partial access'], ['Ad account', 'ကြော်ငြာ စီမံခွင့်'], ['ပိုင်ဆိုင်မှု', 'Client ဆီမှာပဲ']),
      accessText: 'Client က partial access ပဲ ပေးရင် လုံလောက်ပါတယ်။ ပိုင်ရှင်ကပဲ အခြား Business portfolio ဆီ အသုံးပြုခွင့် ထပ်ပေးနိုင်ပါတယ်။',
      ready: checks('Client ရဲ့ Page မြင်ရ', 'Client ရဲ့ Ad account မြင်ရ', "ဝန်ထမ်းတစ်ယောက်ချင်းစီကို လိုတဲ့ Access ပေးပြီး"),
      readyText: 'Client အသစ်တိုင်းမှာ ဒီအဆင့် 5 ကနေ ပြန်စပါ။ Client တစ်ခုစီရဲ့ ကြော်ငြာအကောင့်ကို မရောပါနဲ့။',
    }),
  ],
};

/* ------------------------------- Meta Pixel ----------------------------- */
/* Meta: business/help/952192354843755, 2040882565969969, 2041148702652965. */

const pixelScenario = (g: {
  want: string; need: string; method: 0 | 1; methodText: string; connect: Body; connectText: string; install: Body; installTitle: string; installText: string;
  eventText: string; extra: Step;
}): Scenario => ({
  want: g.want, icon: 'check', counter: { to: 3 }, weekly: 0,
  steps: [
    todo('ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', "Meta Pixel က ဝက်ဘ်ဆိုက်မှာ ဘာဝင်ကြည့်လဲ၊ Cart ထဲ ဘာထည့်လဲ၊ ဘာဝယ်လဲဆိုတာ Meta ဆီ ပို့ပေးတဲ့ကုဒ်ပါ။ ဝက်ဘ်ဆိုက်မရှိဘဲ Messenger ကနေပဲ ရောင်းရင် မလိုသေးပါဘူး။", checks('Website', 'Business portfolio', g.need)),
    todo('Events Manager', 'Events Manager', 'Connect data ကို နှိပ်မယ်', 'Events Manager ကို ဖွင့်ပြီး Connect data ကို နှိပ်ပါ။ Web ကို ရွေးပြီး Connect ကို နှိပ်ပါ။', rows(['1', 'Connect data'], ['2', 'Web'], ['3', 'Connect'])),
    todo('Pixel ဖန်တီးမယ်', 'Events Manager', 'အမည်ပေးပြီး ဖန်တီးမယ်', 'လုပ်ငန်းအမည်နဲ့ ပေးပြီး Create pixel ကို နှိပ်ပါ။ ဝက်ဘ်ဆိုက်တစ်ခုအတွက် Pixel တစ်ခု သုံးထားရင် စီမံရ ပိုရှင်းပါတယ်။ ပြီးရင် ဝက်ဘ်ဆိုက်လင့်ခ် ထည့်ပြီး Check ကို နှိပ်ပါ။', rows(['Pixel အမည်', 'ဆိုင်အမည်'], ['Pixel ID', 'အလိုအလျောက် ရ'], ['Website', 'လင့်ခ် ထည့်'])),
    todo('တပ်မယ့် ပုံစံ', 'Events Manager', 'ဘယ်ပုံစံ တပ်မလဲ ရွေးမယ်', g.methodText, options(g.method, 'Conversions API and Meta Pixel', 'Meta Pixel only')),
    todo('ချိတ်မယ့် နည်း', 'Events Manager', 'ဘယ်လို ချိတ်မလဲ ရွေးမယ်', g.connectText, g.connect),
    todo('Website မှာ တပ်မယ်', 'Website', g.installTitle, g.installText, g.install),
    todo('Event သတ်မှတ်မယ်', 'Website', 'ဘာတွေ မှတ်မလဲ သတ်မှတ်မယ်', `${g.eventText} Purchase မှာ ဝယ်တဲ့ ပမာဏနဲ့ ငွေကြေးကိုပါ ပို့ပါ၊ ဒါမှ ROAS သိရပါမယ်။`, rows(['View content', 'ပစ္စည်း စာမျက်နှာ'], ['Add to cart', 'Cart ထည့်တဲ့ ခလုတ်'], ['Purchase', 'Order ပြီးတဲ့ စာမျက်နှာ'])),
    todo('စမ်းကြည့်မယ်', 'Test events', 'Event တကယ် ရောက်လား စမ်းမယ်', 'Test events မှာ ဝက်ဘ်ဆိုက်လင့်ခ် ထည့်ပြီး Open website ကို နှိပ်ပါ။ ပစ္စည်းကြည့်၊ cart ထည့်၊ အော်ဒါ စမ်းတင်ပါ။ စမ်းနေတုန်း Test events စာမျက်နှာကို မပိတ်ပါနဲ့။', checks('View content', 'Add to cart', 'Purchase'), 'Testing'),
    g.extra,
    todo('ကြော်ငြာမှာ သုံးမယ်', 'Ads Manager', 'Sales campaign နဲ့ ချိတ်မယ်', 'Pixel ကို ကြော်ငြာအကောင့်နဲ့ ချိတ်ပြီး Sales campaign မှာ Purchase event ကို ရွေးပါ။ အချက်အလက်တွေ ပေါ်လာဖို့ မိနစ် ၃၀ ဒါမှမဟုတ် ဒီထက်ပို စောင့်ရနိုင်ပါတယ်။', rows(['Ad account', 'ချိတ်ပြီး'], ['Objective', 'Sales'], ['Conversion event', 'Purchase']), 'Ready'),
  ],
});

const dedupeStep = todo('နှစ်ခါ မရေတွက်မိအောင်', 'Events Manager', 'Order တစ်ခုကို တစ်ခါပဲ ရေတွက်စေမယ်', 'Pixel နဲ့ Conversions API က အော်ဒါ တစ်ခုတည်းကို နှစ်နေရာက ပို့ပါတယ်။ Event အမည်နဲ့ event ID တူရင် Meta က တစ်ခုပဲ ရေတွက်ပါတယ်။ Test events မှာ ပြန်စစ်ပါ။', rows(['Event အမည်', '၂ ဖက် တူရမယ်'], ['Event ID', '၂ ဖက် တူရမယ်'], ['ရေတွက်ပုံ', 'Order 1 ခုကို 1 ခါ']), 'Testing');

const pixel: Campaign = {
  name: 'Meta Pixel', heading: 'တပ်ဆင်ချိတ်ဆက်နည်း အဆင့်ဆင့်',
  summary: "ဝက်ဘ်ဆိုက်မှာ ရတဲ့အော်ဒါတွေကို Meta မှာ မှတ်တမ်းကြည့်နိုင်ဖို့",
  question: "ဝက်ဘ်ဆိုက်ကို ဘာနဲ့တည်ဆောက်ထားလဲ ရွေးပါ။ သုံးထားတဲ့စနစ်အလိုက် Pixel ချိတ်ရမယ့်နည်း ကွာပါတယ်။",
  picture: 'pixel', firstChoice: 3,
  fixTitle: 'အခက်အခဲ ကြုံရင်',
  fixNote: 'Website မှာ ဘာအချက်အလက် စုလဲ ဆိုတာကို privacy policy မှာ ရေးထားပါ။ နိုင်ငံတချို့မှာ ကြည့်သူရဲ့ ခွင့်ပြုချက်ပါ လိုပါတယ်။',
  fixes: [
    { sign: 'Event လုံးဝ မပေါ်', look: 'Test events', fix: 'Code က စာမျက်နှာတိုင်းမှာ ပါလား စစ်ပါ။ Ad blocker ပိတ်ပြီး ပြန်စမ်းပါ။' },
    { sign: 'အော်ဒါတစ်ခုကို နှစ်ကြိမ် ရေတွက်နေခြင်း', look: 'Event ID', fix: 'Code ၂ ခါ ထည့်မိလား ကြည့်ပါ။ Conversions API ပါ သုံးရင် event ID တူအောင် လုပ်ပါ။' },
    { sign: 'ROAS မပေါ်', look: 'Purchase ရဲ့ Parameters', fix: 'Purchase event မှာ ပမာဏ (value) နဲ့ ငွေကြေး (currency) ပါလား စစ်ပါ။' },
  ],
  scenarios: [
    pixelScenario({
      want: 'Shopify လို platform သုံးတယ်', need: 'Platform ရဲ့ admin ဝင်ခွင့်', method: 0,
      methodText: "ဒီနမူနာမှာ Meta Pixel နဲ့ Conversions API ကို တွဲချိတ်ပါမယ်။ Pixel က Browser ကနေ၊ Conversions API က ဝက်ဘ်ဆိုက်စနစ်ကနေ တိုက်ရိုက်ပို့ပေးလို့ မှတ်တမ်းပိုစုံလာနိုင်ပါတယ်။",
      connect: options(0, 'Set up with partner integration', 'Meta-enabled Conversions API', 'Set up manually'),
      connectText: 'Partner integration ကို ရွေးပြီး ကိုယ်သုံးတဲ့ platform ကို ရှာပါ။ Code ရေးစရာ မလိုလို့ အလွယ်ဆုံးပါ။',
      installTitle: 'Platform ထဲမှာ ချိတ်မယ်', installText: 'Platform ရဲ့ admin ထဲ ဝင်ပြီး Meta account နဲ့ ချိတ်ပါ။ Business portfolio၊ Page နဲ့ Pixel ကို ရွေးပေးပြီး အဆုံးထိ လိုက်လုပ်ပါ။',
      install: rows(['ဘယ်မှာ', 'Platform admin'], ['ရွေးရမှာ', 'Portfolio၊ Page၊ Pixel'], ['Code', 'မလို']),
      eventText: 'Platform က event အများစုကို အလိုအလျောက် ပို့ပေးလေ့ရှိပါတယ်။', extra: dedupeStep,
    }),
    pixelScenario({
      want: 'Code ကိုယ်တိုင် ထည့်မယ်', need: 'Website code ပြင်ခွင့်', method: 1,
      methodText: 'ကိုယ်တိုင် စတပ်မှာမို့ Meta Pixel only နဲ့ အရင်စပါတယ်။ အဆင်ပြေမှ Conversions API ကို ထပ်ထည့်နိုင်ပါတယ်။',
      connect: options(0, 'Install code manually', 'Check for partner'),
      connectText: 'Install code manually ကို ရွေးရင် base code ပေါ်လာပါတယ်။ Copy ကူးထားပါ။',
      installTitle: 'Base code ကို ထည့်မယ်', installText: 'Base code ကို စာမျက်နှာတိုင်းရဲ့ head အပိုင်းထဲ ထည့်ပါ။ Theme မှာ header တစ်ခုတည်း သုံးရင် တစ်နေရာတည်း ထည့်ရုံပါ။ မပြင်ခင် backup ယူပါ။',
      install: rows(['ထည့်ရမယ့်နေရာ', '<head> အတွင်း'], ['ဘယ်စာမျက်နှာ', 'အားလုံး'], ['မထည့်ခင်', 'Backup ယူ']),
      eventText: 'Event setup tool နဲ့ ခလုတ်ကို နှိပ်ပြီး သတ်မှတ်နိုင်သလို ကုဒ်နဲ့လည်း ထည့်နိုင်ပါတယ်။',
      extra: todo('Conversions API', 'Events Manager', 'နောက်မှ Conversions API ထပ်ထည့်မယ်', 'Ad blocker လို အကြောင်းတွေကြောင့် Pixel ချည်း သုံးရင် event တချို့ လွတ်နိုင်ပါတယ်။ ဒါကြောင့် Meta က Conversions API ကို တွဲသုံးဖို့ အကြံပြုပါတယ်။', rows(['Pixel', 'Browser ကနေ ပို့'], ['Conversions API', 'Server ကနေ ပို့'], ['၂ ခုတွဲရင်', 'Event ID တူရမယ်']), 'Testing'),
    }),
    pixelScenario({
      want: 'Developer ကို ပေးလုပ်မယ်', need: 'Developer ရဲ့ email', method: 0,
      methodText: "Developer ရှိလို့ ၂ ခုလုံး တစ်ခါတည်း ချိတ်ခိုင်းပါမယ်။ ဒါဆို နောက်မှ ပြန်ချိတ်ရတဲ့အလုပ် လျော့သွားပါမယ်။",
      connect: options(2, 'Set up with partner integration', 'Meta-enabled Conversions API', 'Set up manually'),
      connectText: 'Set up manually ကို ရွေးပြီး မှတ်ချင်တဲ့ event တွေကို ရွေးပါ။ အဆုံးမှာ Developer ဆီ ပေးနိုင်တဲ့ တပ်ဆင်နည်းလမ်းညွှန်ကို ပြပေးပါတယ်။',
      installTitle: 'လမ်းညွှန်ကို ပို့မယ်', installText: 'လမ်းညွှန်ကို developer ဆီ အီးမေးလ်နဲ့ ပို့ပါ။ ကိုယ့် စကားဝှက် မပေးဘဲ Pixel ကို သုံးခွင့်ပဲ ပေးပါ။ Access token ကို chat မှာ မပို့ပါနဲ့။',
      install: rows(['ပို့ရမှာ', 'Setup လမ်းညွှန်'], ['ပေးရမှာ', 'Pixel သုံးခွင့်'], ['မပေးရ', 'Password']),
      eventText: 'ဘယ်စာမျက်နှာမှာ ဘယ် event လိုလဲ စာရင်းလုပ်ပြီး ပေးပါ။', extra: dedupeStep,
    }),
  ],
};

/* The topics above already have ten steps, so they skip this. */
const complete = (c: Campaign): Campaign => ({
  ...c,
  scenarios: c.scenarios.map((x) => {
    const [objective, ...rest] = x.steps;
    const result = rest.pop()!;
    const delivery = rest.pop()!;
    return {
      ...x,
      steps: [
        objective, budgetLevelStep, ...rest, { ...delivery, status: 'Learning' }, learningStep(x.weekly, x.limitedTip),
        { ...result, status: x.weekly >= LEARNING_TARGET ? 'Active' : 'Learning limited' },
      ],
    };
  }),
});

export const campaigns = {
  awareness: complete(awareness), traffic: complete(traffic), engagement: complete(engagement),
  leads: complete(leads), app: complete(app), sales: complete(sales),
  retargeting, abtest, bidding, catalog, special,
  business, pixel,
};
export type CampaignId = keyof typeof campaigns;
