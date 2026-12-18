/*
 * Google Ads content for <CampaignFlow />. Edit text and numbers here.
 *
 * Follows Google Ads Help (support.google.com/google-ads/answer/...):
 * campaign types 2567043, Search 9510373, match types 7478529, responsive
 * search ads 7684791, Performance Max 10724817, Demand Gen 13695777, Display's
 * move to Demand Gen 17051545, App 6247380, Shopping 2454022, Ad Rank 1722122,
 * languages 6333734 and 1722078, unsupported language adspolicy/answer/15576420,
 * locations 1722043, learning 13020501, web conversions 16560108, sign-up 6366720.
 * All results, scores and budgets are made up.
 */
import { checks, options, rows, todo } from './campaigns';
import type { Campaign, Scenario, Step } from './campaigns';

const DAYS = 14; // Google suggests judging over two conversion cycles or two weeks, whichever is longer
const n0 = (n: number) => n.toLocaleString('en-US');
const usd = (n: number) => `$${n.toFixed(2)}`;

const GOALS = ['Sales', 'Leads', 'Website traffic'];
const step = (name: string, level: string, title: string, text: string, body: Step['body'], status: Step['status'] = 'Draft') => todo(name, level, title, text, body, status);

interface Outcome {
  icon: Scenario['icon'];
  /** What is counted, e.g. Conversions. */
  label: string;
  count: number;
  /** Third row. Cost divided by the count unless a value is given. */
  per: string;
  revenue?: number;
  /** Cost per 1,000 rather than per one. */
  thousand?: boolean;
  /** Says what happened; the spend comes first. */
  text: (spend: string, each: string) => string;
}

/** The ten steps every Google campaign shares; `middle` holds the four that differ by type. */
const flow = (g: {
  want: string; daily: number;
  goal: Step; type: Step; middle: [Step, Step, Step, Step];
  people: [string, number][]; deliveryTitle: string; deliveryText: string;
  learning?: Step; outcome: Outcome;
}): Scenario => {
  const spend = g.daily * DAYS;
  const o = g.outcome;
  const each = o.revenue ? o.revenue / spend : (spend / o.count) * (o.thousand ? 1000 : 1);
  return {
    want: g.want, icon: o.icon, counter: { to: o.count }, weekly: 0,
    steps: [
      g.goal, g.type, ...g.middle,
      step('Budget နဲ့ Publish', 'Campaign', 'တစ်ရက်စာ ဘတ်ဂျက် ထည့်ပြီး Publish နှိပ်မယ်', `တစ်ရက် ပျမ်းမျှ $${g.daily} ထားပါမယ်။ တချို့ရက် ပိုသုံးပြီး တချို့ရက် လျော့သုံးနိုင်ပေမဲ့ တစ်လတာ ပျမ်းမျှက သတ်မှတ်ထားတဲ့ဘတ်ဂျက်နဲ့ ကိုက်အောင် Google က ထိန်းပေးပါတယ်။ ကြော်ငြာကို ပုံမှန်အားဖြင့် အလုပ်လုပ်ရက် ၁ ရက်အတွင်း စစ်ပေးပါတယ်။`, rows(['တစ်ရက်စာ', `$${g.daily}`], [`${DAYS} ရက်စာ`, `$${n0(spend)}`], ['စစ်ချိန်', '~1 ရက်']), 'Under review'),
      step('ဘယ်သူ့ကို ပြမလဲ', 'Google စနစ်', g.deliveryTitle, g.deliveryText, { kind: 'people', items: g.people }, 'Learning'),
      g.learning ?? step('စောင့်ကြည့်မယ်', "ကိုယ်လုပ်ရမယ့်အပိုင်း", 'Google လေ့လာနေချိန် စောင့်မယ်', 'Learning ဆိုတဲ့ status က အများဆုံး ၇ ရက်ပဲ ပေါ်ပြီး ကြော်ငြာက ပုံမှန် ပြနေပါတယ်။ ရလဒ်ကို ၂ ပတ်လောက် စောင့်ပြီးမှ ဆုံးဖြတ်ပါ။', rows(['Learning status', 'အများဆုံး 7 ရက်'], ['ရလဒ် ဆုံးဖြတ်ဖို့', `${DAYS} ရက်`], ['ဒီအတွင်း', 'ခဏခဏ မပြင်ပါနဲ့']), 'Learning'),
      step('ရလဒ်', "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", "ဘာရလာလဲ ကြည့်ပြီး လိုတာပြင်မယ်", o.text(`$${n0(spend)}`, o.revenue ? each.toFixed(1) : usd(each)), {
        kind: 'result',
        items: [['Cost', spend, '$', 0], o.revenue ? [o.label, o.revenue, '$', 0] : [o.label, o.count, '', 0], [o.per, each, o.revenue ? '' : '$', o.revenue ? 1 : 2]],
      }, 'Eligible'),
    ],
  };
};

const goalStep = (items: string[], picked: number, text: string) => step('Objective', 'Campaign', 'ကြော်ငြာရည်ရွယ်ချက်ကို ရွေးမယ်', text, options(picked, ...items));
const typeStep = (items: string[], picked: number, text: string) => step('Campaign type', 'Campaign', 'Campaign အမျိုးအစား ရွေးမယ်', text, options(picked, ...items));
const bidStep = (items: string[], picked: number, text: string, level = 'Campaign') => step('Bidding', level, "Google ကို ဘာရလဒ်ရှာခိုင်းမလဲ ရွေးမယ်", text, options(picked, ...items));
const placeStep = (place: string, text: string) => step('နေရာ', 'Campaign', "ဘယ်ဒေသမှာ ကြော်ငြာပြမလဲ ရွေးမယ်", `${text} မြန်မာဘာသာက Google Ads ရဲ့ ဘာသာစကား စာရင်းမှာ မပါသေးလို့ ကြော်ငြာကို English နဲ့ ရေးပါ။`, rows(['Locations', place], ['Location options', 'Presence'], ['ကြော်ငြာ ဘာသာ', 'English']));
const PRESENCE = "Presence ဆိုရင် ကိုယ်ရွေးထားတဲ့ဒေသမှာ ရှိနေတဲ့သူတွေကို ပြပါတယ်။ Presence or interest ဆိုရင်တော့ အဲဒီဒေသကို စိတ်ဝင်စားတဲ့ အခြားနေရာကလူတွေလည်း ပါလာနိုင်ပါတယ်။";

const perConversion = (icon: Scenario['icon'], count: number, what: string): Outcome => ({
  icon, label: 'Conversions', count, per: 'Cost / conv.',
  text: (spend, each) => `${spend} သုံးပြီး ${what} ${n0(count)} ရလို့ တစ်ခုကို ${each} ကျပါတယ်။ တစ်ခုရဖို့ ဒီလောက်ကုန်တာ ကိုယ့်လုပ်ငန်းအတွက် ကိုက်လား တွက်ပြီးမှ ဘတ်ဂျက်တိုးပါ။`,
});
const perValue = (count: number, revenue: number): Outcome => ({
  icon: 'bag', label: 'Conv. value', count, revenue, per: 'Conv. value / cost',
  text: (spend, each) => `${spend} သုံးပြီး order ${n0(count)} ခုက $${n0(revenue)} ဖိုး ရလို့ ${each} ဆ ပြန်ရပါတယ်။ ကုန်ပစ္စည်းအရင်းနဲ့ အခြားကုန်ကျစရိတ်တွေ နုတ်ပြီး အမြတ်ကျန်သလား တွက်ပါ။`,
});

/* -------------------------------- Search -------------------------------- */

const SEARCH_BIDS = ['Conversions', 'Conversion value', 'Clicks'];
const searchScenario = (g: {
  want: string; goal: number; goalText: string; bid: number; bidText: string; keywords: [string, string][]; keywordText: string;
  ad: [string, string][]; adText: string; people: [string, number][]; outcome: Outcome; place: string;
}) => flow({
  want: g.want, daily: 10, people: g.people, outcome: g.outcome,
  goal: goalStep(GOALS, g.goal, g.goalText),
  type: typeStep(['Search', 'Performance Max', 'Demand Gen'], 0, "Search ကြော်ငြာက Google မှာ ကိုယ့်ပစ္စည်းနဲ့ ဝန်ဆောင်မှုကို ရှာနေတဲ့သူတွေ မြင်ရတဲ့ စာသားကြော်ငြာပါ။ ဝယ်ဖို့၊ သုံးဖို့ ရှာနေပြီးသားသူတွေကို ပြနိုင်လို့ အခုမှစသူအတွက် သင့်တော်ပါတယ်။"),
  middle: [
    bidStep(SEARCH_BIDS, g.bid, g.bidText),
    placeStep(g.place, PRESENCE),
    step('Keywords', 'Ad group', "ဘာရိုက်ရှာရင် ကြော်ငြာပေါ်စေချင်လဲ ရွေးမယ်", g.keywordText, rows(...g.keywords)),
    step('ကြော်ငြာ', 'Ad', 'စာသား ကြော်ငြာ ရေးမယ်', g.adText, rows(...g.ad)),
  ],
  deliveryTitle: 'ရှာလိုက်တိုင်း လေလံပွဲ ဝင်မယ်',
  deliveryText: "တစ်ယောက်ယောက် ရှာလိုက်တိုင်း Google က Ad Rank တွက်ပြီး ဘယ်ကြော်ငြာပြမလဲ၊ ဘယ်နေရာမှာထားမလဲ ဆုံးဖြတ်ပါတယ်။ Bid အပြင် ကြော်ငြာ၊ ဝက်ဘ်ဆိုက်နဲ့ ရှာထားတဲ့အကြောင်းအရာ ကိုက်မကိုက်ပါ ကြည့်လို့ ဈေးပိုပေးတိုင်း အပေါ်ဆုံးရမယ်လို့ မဆိုနိုင်ပါဘူး။",
});

const search: Campaign = {
  name: 'Search campaign', summary: 'Google မှာ ရှာနေသူဆီ စာသား ကြော်ငြာ ပြချင်ရင်', picture: 'search', firstChoice: 0,
  question: "Google မှာ ရှာတဲ့သူတွေ ကြော်ငြာမြင်ပြီး ဘာလုပ်စေချင်လဲ။ အောက်ကနမူနာတစ်ခုကို ရွေးပါ။",
  scenarios: [
    searchScenario({
      want: 'ဖုန်းဆက်စေချင်တယ်', goal: 1, goalText: "အဲကွန်းပြင်တဲ့ဆိုင်အတွက် နမူနာပါ။ ဖုန်းဆက်မေးတဲ့သူ ပိုလိုချင်လို့ Leads ကို ရွေးပါ။",
      bid: 0, bidText: 'ဖုန်းဆက်မယ့်သူကို ရှာစေချင်လို့ Conversions ကို ရွေးပါတယ်။ ဖုန်းဆက်တာကို conversion အဖြစ် အရင် သတ်မှတ်ထားဖို့ လိုပါတယ်။',
      place: 'ရန်ကုန်', keywords: [['Phrase', '"aircon repair"'], ['Exact', '[aircon service yangon]'], ['Negative', '-jobs']], keywordText: "အဲကွန်းပြင်ဖို့ ရှာတဲ့သူတွေ ရိုက်လေ့ရှိတဲ့စကားလုံးတွေ ထည့်ပါ။ အလုပ်ရှာတာလို ကိုယ့်ဝန်ဆောင်မှုနဲ့ မဆိုင်တဲ့ရှာဖွေမှုတွေကို Negative keyword နဲ့ ဖယ်ပါ။",
      ad: [['Headlines', 'အများဆုံး 15 ခု'], ['Descriptions', 'အများဆုံး 4 ခု'], ['Asset', 'ဖုန်းနံပါတ် (Call)']], adText: "ကြော်ငြာနဲ့ ဝက်ဘ်ဆိုက် နှစ်ခုလုံး အင်္ဂလိပ်လို ရေးပါ။ ခေါင်းစဉ်တွေကို Google က တွဲစမ်းပြီး အဆင်ပြေတာကို ပိုပြပေးပါတယ်။ ဖုန်းနံပါတ်ကို Call asset နဲ့ ထည့်ရင် ကြော်ငြာကနေ တိုက်ရိုက်ဖုန်းဆက်လို့ ရပါတယ်။",
      people: [['ပြင်ဆိုင် ရှာနေသူ', 92], ['ဈေးကြည့်နေသူ', 45], ['ကိုယ်တိုင် ပြင်မယ့်သူ', 14]], outcome: perConversion('person', 28, 'ဖုန်းဆက်သူ'),
    }),
    searchScenario({
      want: 'ဝက်ဘ်ဆိုက်မှာ အော်ဒါတင်သူ ပိုရချင်တယ်', goal: 0, goalText: 'ဥပမာက မွေးနေ့ကိတ် ရောင်းတဲ့ ဝက်ဘ်ဆိုက် ပါ။ Order လိုချင်လို့ Sales ကို ရွေးပါတယ်။',
      bid: 0, bidText: "ဝယ်ဖြစ်နိုင်တဲ့သူတွေ ရှာပေးဖို့ Conversions ကို ရွေးပါ။ အော်ဒါတန်ဖိုးတွေ ကွာပြီး မှတ်တမ်းလည်း စုမိလာရင် Conversion value ကို ပြောင်းသုံးနိုင်ပါတယ်။",
      place: 'ရန်ကုန်', keywords: [['Phrase', '"birthday cake delivery"'], ['Exact', '[order birthday cake]'], ['Negative', '-recipe']], keywordText: "ကိတ်ဝယ်မယ့်သူတွေ ရိုက်လေ့ရှိတဲ့စကားလုံးကို ရွေးပါ။ ကိတ်လုပ်နည်း ရှာသူကို မပြချင်လို့ recipe ကို Negative keyword အဖြစ် ထည့်ထားတာပါ။",
      ad: [['Headlines', 'အများဆုံး 15 ခု'], ['Descriptions', 'အများဆုံး 4 ခု'], ['Final URL', 'ကိတ် စာမျက်နှာ']], adText: 'ခေါင်းစဉ်မှာ keyword၊ ဈေးနှုန်းနဲ့ ပို့ချိန် ထည့်ပါ။ ကြော်ငြာလင့်ခ်က ကိတ်မှာယူနိုင်တဲ့ စာမျက်နှာဆီ တိုက်ရိုက်ရောက်ရပါမယ်။',
      people: [['မှာဖို့ ရှာနေသူ', 90], ['ပုံစံ ကြည့်နေသူ', 48], ['လုပ်နည်း ရှာသူ', 10]], outcome: perConversion('bag', 20, 'order'),
    }),
    searchScenario({
      want: "ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", goal: 2, goalText: 'ဥပမာက ခရီးသွား အကြောင်း ရေးတဲ့ ဝက်ဘ်ဆိုက် ပါ။ လာဖတ်သူ လိုချင်လို့ Website traffic ကို ရွေးပါတယ်။',
      bid: 2, bidText: "ဘတ်ဂျက်အတွင်း နှိပ်သူများများရဖို့ Clicks ကို ရွေးပါ။ တစ်ချက်နှိပ်ဖို့ ဈေးမကြီးလွန်းအောင် အများဆုံးပေးမယ့် Bid ကို ကန့်သတ်ထားနိုင်ပါတယ်။",
      place: 'မြန်မာ', keywords: [['Broad', 'bagan travel guide'], ['Phrase', '"bagan itinerary"'], ['Negative', '-photos']], keywordText: 'စကားလုံးမတူပေမဲ့ အဓိပ္ပာယ်ဆက်စပ်တဲ့ ရှာဖွေမှုတွေမှာပါ ကြော်ငြာပြချင်လို့ Broad match ကို ထည့်ထားပါတယ်။ Search terms ကို ပုံမှန် စစ်ပေးပါ။',
      ad: [['Headlines', 'အများဆုံး 15 ခု'], ['Descriptions', 'အများဆုံး 4 ခု'], ['Asset', 'Sitelinks']], adText: 'Sitelinks ထည့်ထားရင် ကြော်ငြာအောက်မှာ တခြား စာမျက်နှာ လင့်ခ်တွေပါ ပေါ်နိုင်ပါတယ်။',
      people: [['ခရီးစဉ် ရှာနေသူ', 88], ['ဟိုတယ် ရှာနေသူ', 52], ['ဓာတ်ပုံ ရှာနေသူ', 12]],
      outcome: { icon: 'click', label: 'Clicks', count: 700, per: 'Avg. CPC', text: (s, e) => `${s} သုံးပြီး click ၇၀၀ ရလို့ တစ်ခုကို ${e} ကျပါတယ်။ ဝင်ကြည့်သူတွေက စာမျက်နှာကို ဆက်ဖတ်သလား၊ ချက်ချင်းထွက်သွားသလား Google Analytics မှာ စစ်ပါ။` },
    }),
  ],
  fixNote: '၂ ပတ်လောက် ပြပြီးမှ ဆုံးဖြတ်ပါ။ တစ်ခါမှာ တစ်ခုပဲ ပြင်ပါ။',
  fixes: [
    { sign: 'ကြော်ငြာ မပေါ်သလောက်ပဲ', look: 'Search impr. share', fix: 'Budget နည်းလို့လား၊ Ad Rank နိမ့်လို့လား ခွဲကြည့်ပါ။ Keyword ကျဉ်းလွန်းရင် phrase match ထည့်ပါ။' },
    { sign: 'မြင်ပေမဲ့ မနှိပ်ကြဘူး', look: 'CTR', fix: "လူတွေ ရှာလေ့ရှိတဲ့စကားလုံးနဲ့ ဈေးနှုန်းကို ခေါင်းစဉ်မှာ ထည့်ပါ။ မဆိုင်တဲ့ရှာဖွေမှုတွေကို Negative keyword နဲ့ ဖယ်ပါ။" },
    { sign: 'နှိပ်ပေမဲ့ မဝယ်၊ ဖုန်းမဆက်', look: 'Conv. rate', fix: "Conversion တွေ မှန်မှန်ကန်ကန် မှတ်တမ်းဝင်လား အရင်စစ်ပါ။ ကြော်ငြာမှာ ပြောထားတာနဲ့ လင့်ခ်နှိပ်ပြီး ရောက်သွားတဲ့စာမျက်နှာက အကြောင်းအရာ ကိုက်လားလည်း ကြည့်ပါ။" },
  ],
};

/* ---------------------------- Performance Max --------------------------- */

const pmaxScenario = (g: {
  want: string; goals: string[]; goal: number; goalText: string; bid: number; bidText: string; place: string; placeText: string; assets: [string, string][]; assetText: string;
  signal: [string, string][]; people: [string, number][]; outcome: Outcome;
}) => flow({
  want: g.want, daily: 30, people: g.people, outcome: g.outcome,
  goal: goalStep(g.goals, g.goal, g.goalText),
  type: typeStep(['Search', 'Performance Max', 'Demand Gen'], 1, "Campaign တစ်ခုနဲ့ Search၊ YouTube၊ Display၊ Discover၊ Gmail နဲ့ Maps စတဲ့ နေရာစုံမှာ ပြနိုင်ပါတယ်။ ဘယ်နေရာမှာ ပြမလဲ Google က ရွေးပေးပါတယ်။"),
  middle: [
    bidStep(['Conversions', 'Conversion value'], g.bid, g.bidText),
    placeStep(g.place, g.placeText),
    step('Asset group', 'Asset group', 'ပုံ၊ ဗီဒီယို၊ စာသား ထည့်မယ်', g.assetText, rows(...g.assets)),
    step('Audience signal', 'Asset group', 'ဘယ်လိုလူ ဖြစ်နိုင်လဲ အရိပ်အမြွက် ပေးမယ်', "ဒီ Audience ကို ရွေးထားလို့ အဲဒီလူတွေကိုပဲ ပြမှာ မဟုတ်ပါဘူး။ Google က ဘယ်လိုလူတွေကို စရှာရမလဲဆိုတဲ့ Signal အဖြစ် သုံးတာပါ။ အဲဒီကနေ ဝယ်ဖြစ်နိုင်တဲ့ လူအသစ်တွေကို ဆက်ရှာပေးပါတယ်။", rows(...g.signal)),
  ],
  deliveryTitle: "နေရာစုံမှာ ဝယ်ဖြစ်နိုင်တဲ့သူတွေကို ရှာမယ်",
  deliveryText: "လေလံဝင်တိုင်း အော်ဒါ ဒါမှမဟုတ် စုံစမ်းမှုရနိုင်ခြေကို ခန့်မှန်းပြီး Bid ပေးပါတယ်။ အဆင်ပြေတဲ့နေရာမှာ ဘတ်ဂျက်ပိုသုံးဖို့လည်း အလိုအလျောက် ညှိပေးပါတယ်။",
});

const LOGO_ASSETS: [string, string][] = [['စာသား', 'ခေါင်းစဉ်၊ ဖော်ပြချက်'], ['ပုံ', 'အလျားလိုက်၊ လေးထောင့်'], ['ဗီဒီယိုနဲ့ logo', 'ကိုယ်ပိုင် ထည့်ပါ']];
const pmax: Campaign = {
  name: 'Performance Max', heading: 'ကြော်ငြာတစ်ခု ဖန်တီးပုံအဆင့်ဆင့်', summary: 'Campaign တစ်ခုတည်းနဲ့ Google နေရာစုံမှာ ပြချင်ရင်', picture: 'channels', firstChoice: 0,
  question: "ဘာရလဒ် လိုချင်လဲ။ Conversion tracking တပ်ပြီးမှ သုံးသင့်တဲ့ campaign ပါ။",
  scenarios: [
    pmaxScenario({
      want: "ဝက်ဘ်ဆိုက်ကနေ အော်ဒါရချင်တယ်", goals: GOALS, goal: 0, goalText: 'ဥပမာက အဝတ်အထည် ရောင်းတဲ့ ဝက်ဘ်ဆိုက် ပါ။ Order လိုချင်လို့ Sales ကို ရွေးပါတယ်။',
      bid: 1, bidText: "တန်ဖိုးများများ ဝယ်မယ့်သူတွေ လိုချင်လို့ Conversion value ကို ရွေးပါ။ Conversion ပို့တဲ့အခါ အော်ဒါတန်ဖိုးပါ ထည့်ပို့ရပါမယ်။ မှတ်တမ်းစုမိလာမှ Target ROAS ထည့်ပါ။",
      place: 'မြန်မာ', placeText: PRESENCE, assets: LOGO_ASSETS, assetText: "နေရာစုံမှာ ပြလို့ရအောင် ပုံနဲ့ ဗီဒီယိုကို အရွယ်အစားစုံ ထည့်ပေးပါ။ ဗီဒီယိုမထည့်ရင် Google က ပုံတွေကို သုံးပြီး ဖန်တီးပေးနိုင်လို့ ကိုယ်လိုချင်တဲ့ပုံစံနဲ့ ဗီဒီယိုတစ်ခု ထည့်ပေးတာ ပိုကောင်းပါတယ်။",
      signal: [['Search themes', 'buy shirts online'], ['Your data', 'အရင် ဝယ်ဖူးသူ'], ['Interests', 'Online ဈေးဝယ်သူ']],
      people: [['ဝယ်ဖို့ ရှာနေသူ', 88], ['ဖက်ရှင် ဗီဒီယို ကြည့်သူ', 60], ['သတင်း ဖတ်သူ', 15]], outcome: perValue(40, 1470),
    }),
    pmaxScenario({
      want: "စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် လိုချင်တယ်", goals: GOALS, goal: 1, goalText: 'ဥပမာက English သင်တန်းပါ။ စာရင်းပေးသူ လိုချင်လို့ Leads ကို ရွေးပါတယ်။',
      bid: 0, bidText: 'စာရင်းပေးသူ တစ်ယောက်စီ တန်ဖိုး တူလို့ Conversions ကို ရွေးပါတယ်။ Target CPA ကို မှတ်တမ်း စုမိမှ ထည့်ပါ။',
      place: 'ရန်ကုန်', placeText: PRESENCE, assets: LOGO_ASSETS, assetText: "ကိုယ့်သင်တန်းခန်းပုံနဲ့ တကယ်တက်နေတဲ့ သင်တန်းသားတွေပါတဲ့ ဗီဒီယိုကို သုံးပါ။ သင်တန်းကြေးနဲ့ ဖွင့်မယ့်ရက်ကို ခေါင်းစဉ်မှာ ထည့်ပေးပါ။",
      signal: [['Search themes', 'english class yangon'], ['Your data', 'Website လာဖူးသူ'], ['Interests', 'ပညာရေး']],
      people: [['သင်တန်း ရှာနေသူ', 90], ['English ဗီဒီယို ကြည့်သူ', 58], ['ဂိမ်း ကစားသူ', 16]], outcome: perConversion('form', 105, 'စာရင်းပေးသူ'),
    }),
    pmaxScenario({
      want: 'ဆိုင်ကို လာရောက်သူ ပိုများချင်တယ်', goals: ['Sales', 'Leads', 'Local store visits and promotions'], goal: 2, goalText: 'ဥပမာက ကော်ဖီဆိုင်ပါ။ ဆိုင်ကို လူလာစေချင်လို့ Local store visits and promotions ကို ရွေးပါတယ်။ Google Business Profile ချိတ်ထားရပါမယ်။',
      bid: 0, bidText: "လမ်းညွှန်ခလုတ်နှိပ်တာနဲ့ ဖုန်းဆက်တာကို Conversion အဖြစ် သတ်မှတ်ပါ။ ဆိုင်ကို တကယ်ရောက်လာတဲ့သူတွေ ရေတွက်ပေးတဲ့ Store visits ကိုတော့ အကောင့်တိုင်း သုံးလို့မရပါဘူး။",
      place: 'ဆိုင် အနီး 5 km', placeText: 'ဆိုင်ကို လာနိုင်တဲ့ အကွာအဝေးပဲ ရွေးပါ။ ဝေးလွန်းရင် မြင်ပေမဲ့ မလာကြပါဘူး။', assets: [['စာသား', 'လိပ်စာ၊ ဖွင့်ချိန်'], ['ပုံ', 'ဆိုင်နဲ့ ကော်ဖီ'], ['Business Profile', 'ချိတ်ပြီးသား']], assetText: 'ဆိုင်လိပ်စာ၊ ဖွင့်ချိန်နဲ့ ပရိုမိုးရှင်းကို ထည့်ပါ။ Maps မှာ ပေါ်ဖို့ Business Profile က အချက်အလက် မှန်ရပါမယ်။',
      signal: [['Search themes', 'coffee shop near me'], ['Your data', 'မလိုသေးပါ'], ['Interests', 'ကော်ဖီ ကြိုက်သူ']],
      people: [['အနီးမှာ ဆိုင် ရှာသူ', 93], ['Maps ကြည့်နေသူ', 64], ['မြို့ဝေးက လူ', 8]], outcome: perConversion('person', 210, 'လမ်းညွှန် နှိပ်သူ'),
    }),
  ],
  fixNote: "ဘယ်နေရာမှာ ပြမလဲကို Google က ရွေးပေးပါတယ်။ ကိုယ့်ဘက်ကတော့ Conversion မှန်မမှန် စစ်တာ၊ ပုံနဲ့စာသား ပြောင်းတာ၊ မလိုချင်တဲ့နေရာတွေ ဖယ်တာ လုပ်နိုင်ပါတယ်။",
  fixes: [
    { sign: 'စာရင်းပေးသူ များပေမဲ့ အတုတွေ', look: 'Conversion goals', fix: 'တကယ် ဆက်သွယ်လို့ ရသူ၊ ဝယ်သူကို conversion အဖြစ် ပြန်ပို့ပေးပါ။' },
    { sign: 'ဘယ်နေရာမှာ သုံးသွားလဲ မသိဘူး', look: 'Channel performance', fix: 'Channel အလိုက် ရလဒ် ကြည့်ပါ။ မလိုချင်တဲ့ ဝက်ဘ်ဆိုက်တွေကို placement exclusion နဲ့ ဖယ်ပါ။' },
    { sign: 'ကိုယ့်ဆိုင်အမည် ရှာသူဆီပဲ ပြနေ', look: 'Search terms', fix: 'ဝယ်သူ အသစ် လိုချင်ရင် brand exclusion သုံးပါ။ ဆိုင်အမည်နဲ့ ဆက်စပ်တဲ့ ရှာဖွေမှုတွေအတွက် Search campaign သီးသန့် ဖန်တီးပါ။' },
  ],
};

/* ------------------------------- Shopping ------------------------------- */

const COUNTRY_TEXT = 'ဥပမာက ထိုင်းမှာ ရောင်းတာပါ။ Merchant Center ရဲ့ နိုင်ငံ၊ ငွေကြေး စာရင်းမှာ မြန်မာ မတွေ့ရသေးလို့ (၂၀၂၆ ဒီဇင်ဘာ) ရောင်းမယ့် နိုင်ငံ ပါမပါ အရင်စစ်ပါ။';
const shoppingScenario = (g: {
  want: string; pmax?: boolean; bid: [string[], number, string]; products: Step; people: [string, number][]; outcome: Outcome;
}) => flow({
  want: g.want, daily: 20, people: g.people, outcome: g.outcome,
  goal: goalStep(GOALS, 0, 'ပစ္စည်း ရောင်းချင်လို့ Sales ကို ရွေးပါတယ်။ Website မှာ ဈေးနဲ့ ပစ္စည်းစာမျက်နှာ ရှိပြီးသား ဖြစ်ရပါမယ်။'),
  type: typeStep(['Shopping', 'Performance Max', 'Search'], g.pmax ? 1 : 0, g.pmax ? 'Performance Max မှာ Merchant Center ချိတ်ထားရင် Shopping ကြော်ငြာအပြင် YouTube၊ Gmail လို နေရာတွေမှာပါ ပစ္စည်းတွေ ပြပါတယ်။' : 'Shopping ကြော်ငြာက ရှာဖွေနေသူကို ကုန်ပစ္စည်းပုံ၊ ဈေးနှုန်းနဲ့ ဆိုင်အမည် တစ်ခါတည်း ပြသပါတယ်။ ဈေးနှုန်းကို သိပြီးမှ ဝင်ကြည့်ကြတာကြောင့် ဝယ်ယူနိုင်ခြေရှိသူ ပိုပါလာနိုင်ပါတယ်။'),
  middle: [
    step('Merchant Center', 'Campaign', 'Merchant Center account ချိတ်မယ်', COUNTRY_TEXT, rows(['Merchant Center', 'ချိတ်ပြီးသား'], ['ရောင်းမယ့် နိုင်ငံ', 'Thailand'], ['ငွေကြေး', 'THB'])),
    step('ပစ္စည်း စာရင်း', 'Merchant Center', 'ပစ္စည်း အချက်အလက် စစ်မယ်', "Shopping မှာ Keyword ထည့်စရာ မလိုပါဘူး။ ရှာထားတာနဲ့ ကိုယ့်ပစ္စည်းအချက်အလက် ကိုက်မှ ပြပေးတာမို့ ပစ္စည်းအမည်ကို တိတိကျကျ ရေးပါ။", rows(['Title', 'Linen Shirt Men White'], ['ပုံနဲ့ ဈေးနှုန်း', 'Website နဲ့ တူရမယ်'], ['Stock', 'In stock'])),
    bidStep(...g.bid),
    g.products,
  ],
  deliveryTitle: 'ရှာတာနဲ့ ကိုက်တဲ့ ပစ္စည်းကို ပြမယ်',
  deliveryText: "ရှာထားတဲ့စကားလုံးနဲ့ ပစ္စည်းအမည်၊ အမျိုးအစား ကိုက်တာကို ရွေးပြပါတယ်။ မဆိုင်တဲ့ရှာဖွေမှုတွေကို Negative keyword နဲ့ ဖယ်နိုင်ပါတယ်။",
});

const shopping: Campaign = {
  name: 'Shopping campaign', summary: 'ပစ္စည်းပုံနဲ့ ဈေးနှုန်း တန်းပြချင်ရင်', picture: 'catalog', firstChoice: 4,
  question: 'ပစ္စည်းတွေကို ဘယ်လို ရောင်းချင်လဲ။ Merchant Center account အရင် လိုပါတယ်။',
  scenarios: [
    shoppingScenario({
      want: 'ပစ္စည်း အကုန် ပြချင်တယ်', bid: [['Maximize clicks', 'Target ROAS', 'Manual CPC'], 0, 'အခုမှ စတာမို့ ဘယ်ပစ္စည်း ရောင်းကောင်းလဲ သိဖို့ Maximize clicks နဲ့ စပါတယ်။ Order မှတ်တမ်း စုမိမှ Target ROAS ကို ပြောင်းပါ။'],
      products: step('Product groups', 'Ad group', 'ပစ္စည်း အုပ်စုဖွဲ့မယ်', "ပစ္စည်းတွေကို အုပ်စုတစ်ခုတည်းထားရင် Bid တူတူပေးထားတာပါ။ အစမှာ ဒီလိုစမ်းပြီး ဘယ်ပစ္စည်းပိုရောင်းရလဲ သိလာမှ အုပ်စုခွဲပါ။", rows(['အုပ်စု', 'All products'], ['ပစ္စည်း', '120 မျိုး'], ['Bid', 'အကုန် တူတူ'])),
      people: [['ရှပ်အင်္ကျီ ရှာနေသူ', 86], ['ဖက်ရှင် ရှာနေသူ', 50], ['ချုပ်နည်း ရှာသူ', 9]], outcome: perConversion('bag', 35, 'order'),
    }),
    shoppingScenario({
      want: 'အမြတ်များတာကို ဦးစားပေးမယ်', bid: [['Maximize clicks', 'Target ROAS', 'Manual CPC'], 1, "ကြော်ငြာဖိုးရဲ့ ၄ ဆ ရောင်းရချင်လို့ Target ROAS ကို 400% ထားပါ။ အော်ဒါတန်ဖိုးမှတ်တမ်း ရှိပြီးမှ သုံးပါ။ Goal မြင့်လွန်းရင် ကြော်ငြာသိပ်မပြနိုင်တော့ပါဘူး။"],
      products: step('Product groups', 'Ad group', 'အမြတ်အလိုက် ခွဲမယ်', 'Merchant Center မှာ custom label နဲ့ အမြတ်များ၊ အမြတ်နည်း တံဆိပ်ကပ်ပြီး အုပ်စုခွဲပါတယ်။ Target မတူစေချင်ရင် ad group ဒါမှမဟုတ် campaign ခွဲပါ။', rows(['အမြတ်များ', 'Target 400%'], ['အမြတ်နည်း', 'Target 600%'], ['ရောင်းမထွက်', 'ဖယ်ထားမယ်'])),
      people: [['ဝယ်နိုင်ခြေ များသူ', 91], ['ဈေးယှဉ်နေသူ', 47], ['ကြည့်ရုံသူ', 15]], outcome: perValue(32, 1180),
    }),
    shoppingScenario({
      want: 'Performance Max နဲ့ ရောင်းမယ်', pmax: true, bid: [['Conversions', 'Conversion value'], 1, 'Order တန်ဖိုး များတာကို ရှာစေချင်လို့ Conversion value ကို ရွေးပါတယ်။ နေရာနဲ့ bid ကို Google က အလိုအလျောက် ညှိပါတယ်။'],
      products: step('Asset group', 'Asset group', 'ပစ္စည်းနဲ့ ပုံတွေ တွဲမယ်', 'ပစ္စည်း အမျိုးအစား တစ်ခုကို asset group တစ်ခု ခွဲပါ။ ဒါမှ ပုံ၊ စာသားနဲ့ ပစ္စည်း ကိုက်ပါမယ်။', rows(['ပစ္စည်း', 'ရှပ်အင်္ကျီ 40 မျိုး'], ['ပုံနဲ့ ဗီဒီယို', 'ရှပ်အင်္ကျီပဲ'], ['Audience signal', 'အရင် ဝယ်ဖူးသူ'])),
      people: [['ပစ္စည်း ရှာနေသူ', 87], ['Website လာဖူးသူ', 72], ['ဗီဒီယို ကြည့်နေသူ', 30]], outcome: perValue(34, 1260),
    }),
  ],
  fixNote: 'ကြော်ငြာ မပြရင် campaign ထက် Merchant Center ကို အရင် စစ်ပါ။',
  fixes: [
    { sign: 'ပစ္စည်း လုံးဝ မပေါ်ဘူး', look: 'Merchant Center', fix: 'ပယ်ခံထားလား၊ ဈေးနှုန်းနဲ့ stock က ဝက်ဘ်ဆိုက်နဲ့ ကိုက်လား စစ်ပါ။' },
    { sign: 'မဆိုင်တဲ့ ရှာဖွေမှုမှာ ပေါ်နေ', look: 'Search terms', fix: 'Negative keyword ထည့်ပါ။ ပစ္စည်းအမည်ကို ပိုတိကျအောင် ပြင်ပါ။' },
    { sign: 'နှိပ်ပေမဲ့ မဝယ်ဘူး', look: 'Conv. rate', fix: 'ပြိုင်ဘက်နဲ့ ဈေးနှုန်း၊ ပို့ခ ယှဉ်ကြည့်ပါ။ ပုံကို ပိုရှင်းအောင် လဲပါ။' },
  ],
};

/* --------------------------------- Video -------------------------------- */

const videoScenario = (g: {
  want: string; type: number; typeText: string; bid: string; bidText: string; ad: [string, string][]; adText: string;
  audience: [string, string][]; people: [string, number][]; deliveryText: string; outcome: Outcome;
}) => flow({
  want: g.want, daily: 10, people: g.people, outcome: g.outcome,
  goal: goalStep(['Sales', 'Website traffic', 'YouTube reach, views, and engagements'], 2, 'အရင်က Awareness and consideration လို့ ခေါ်ခဲ့ပါတယ်။ ဝယ်သူ လိုချင်တာဆိုရင် Video အစား Demand Gen ကို သုံးပါ။'),
  type: typeStep(['Video', 'Demand Gen', 'Display'], 0, 'Video campaign က YouTube နဲ့ တခြား ဗီဒီယို နေရာတွေမှာ ပြပါတယ်။ ဗီဒီယိုကို YouTube မှာ အရင် တင်ထားရပါမယ်။'),
  middle: [
    step('Campaign subtype', 'Campaign', 'ဗီဒီယို ပြပုံ ရွေးမယ်', g.typeText, options(g.type, 'Video reach', 'Video views', 'Ad sequence')),
    step('Bidding', 'Campaign', 'ဘယ်လို ငွေပေးမလဲ ကြည့်မယ်', g.bidText, rows(['Bid strategy', g.bid], ['တွက်ပုံ', g.bid === 'Target CPV' ? 'ကြည့်မှုအလိုက်' : 'မြင်မှု 1,000 အလိုက်'], ['ထိန်းနိုင်တာ', 'ပျမ်းမျှ ဈေး'])),
    step('Audience', 'Ad group', 'ဘယ်သူ ကြည့်စေချင်လဲ ရွေးမယ်', 'အသက်၊ နေရာ၊ စိတ်ဝင်စားမှုနဲ့ ရွေးပါတယ်။ ကျဉ်းလွန်းရင် ဈေးကြီးတတ်လို့ စတုန်းက ၁ ခု၊ ၂ ခုပဲ ထားပါ။', rows(...g.audience)),
    step('ကြော်ငြာ', 'Ad', 'YouTube ဗီဒီယို လင့်ခ် ထည့်မယ်', g.adText, rows(...g.ad)),
  ],
  deliveryTitle: 'YouTube ကြည့်နေသူဆီ ပြမယ်', deliveryText: g.deliveryText,
});

const video: Campaign = {
  name: 'Video campaign', summary: 'YouTube မှာ ဗီဒီယို ပြချင်ရင်', picture: 'video',
  question: 'YouTube မှာ ဗီဒီယိုကို ဘယ်လို ပြချင်လဲ။ ရွေးကြည့်ပါ။',
  scenarios: [
    videoScenario({
      want: 'လူများများ မြင်စေချင်တယ်', type: 0, typeText: 'ဥပမာက မုန့်ဆိုင် အသစ်ပါ။ အမည်ကို လူများများ မြင်စေချင်လို့ Video reach ကို ရွေးပါတယ်။',
      bid: 'Target CPM', bidText: "ကြော်ငြာပြတဲ့အကြိမ် ၁,၀၀၀ အတွက် ပျမ်းမျှဘယ်လောက်ပေးမလဲ ထည့်ပါ။ ဈေးနိမ့်လွန်းရင် ကြော်ငြာသိပ်မပြနိုင်တော့ပါဘူး။", audience: [['နေရာ', 'ရန်ကုန်'], ['အသက်', '18–44'], ['Segment', 'အစားအသောက် ကြိုက်သူ']],
      ad: [['Bumper', '6 စက္ကန့်အထိ'], ['Skippable', 'ကျော်လို့ ရတယ်'], ['Logo', 'ပထမ 5 စက္ကန့်မှာ']], adText: 'ကြည့်ရှုသူတွေက ဗီဒီယိုကို ကျော်သွားနိုင်လို့ ဆိုင်အမည်နဲ့ ကုန်ပစ္စည်းကို ပထမ ၅ စက္ကန့်အတွင်း ပြပါ။',
      people: [['မမြင်ဖူးသေးသူ', 84], ['၁ ခါ မြင်ဖူးသူ', 46], ['ခဏခဏ မြင်ပြီးသူ', 14]], deliveryText: 'တစ်ယောက်တည်း ထပ်ခါထပ်ခါ မပြဘဲ လူအသစ်ဆီ ပိုရောက်အောင် ပြပါတယ်။ တစ်ယောက် ဘယ်နှခါ မြင်ရမလဲ frequency cap နဲ့ ကန့်သတ်လို့ ရပါတယ်။',
      outcome: { icon: 'eye', label: 'Impressions', count: 56000, per: 'Avg. CPM', thousand: true, text: (s, e) => `${s} သုံးပြီး ၅၆,၀၀၀ ခါ မြင်လို့ ၁,၀၀၀ ကို ${e} ကျပါတယ်။ ဆိုင်အမည် ရှာသူ တိုးလာလားပါ ဆက်ကြည့်ပါ။` },
    }),
    videoScenario({
      want: 'ဗီဒီယို ကြည့်စေချင်တယ်', type: 1, typeText: 'ဥပမာက အင်္ကျီ ဝတ်ပြတဲ့ ဗီဒီယိုပါ။ စိတ်ဝင်တစား ကြည့်သူ လိုချင်လို့ Video views ကို ရွေးပါတယ်။',
      bid: 'Target CPV', bidText: "View တစ်ကြိမ်ရဖို့ ပျမ်းမျှဘယ်လောက်ပေးမလဲ ထည့်ပါ။ ကြော်ငြာပေါ်လာရုံကို View လို့ မရေတွက်ပါဘူး။", audience: [['နေရာ', 'မြန်မာ'], ['အသက်', '18–34'], ['Segment', 'ဖက်ရှင် ကြိုက်သူ']],
      ad: [['Skippable in-stream', 'ဗီဒီယို အရှေ့မှာ'], ['In-feed', 'ရှာတဲ့ စာရင်းမှာ'], ['Shorts', 'ဒေါင်လိုက် ဗီဒီယို']], adText: "ဗီဒီယိုပုံစံစုံ ထည့်ပေးရင် ကြည့်သူပိုရနိုင်တဲ့နေရာကို Google က ရွေးပြပါတယ်။ Shorts မှာ ပြဖို့ ဒေါင်လိုက်ဗီဒီယိုလည်း ထည့်ပါ။",
      people: [['ဖက်ရှင် ကြည့်တတ်သူ', 89], ['ဂီတ ကြည့်သူ', 44], ['အမြဲ ကျော်သူ', 11]], deliveryText: 'အဆုံးထိ ဒါမှမဟုတ် ကြာကြာ ကြည့်တတ်သူကို ဦးစားပေးပါတယ်။ ကြည့်ဖူးသူ စာရင်းကို နောက်မှ ပြန်ပြဖို့ သုံးလို့ ရပါတယ်။',
      outcome: { icon: 'play', label: 'Views', count: 7000, per: 'Avg. CPV', text: (s, e) => `${s} သုံးပြီး ကြည့်မှု ၇,၀၀၀ ရလို့ တစ်ခုကို ${e} ကျပါတယ်။ ဘယ်စက္ကန့်မှာ ထွက်သွားကြလဲ YouTube Studio မှာ ကြည့်ပါ။` },
    }),
    videoScenario({
      want: 'ဇာတ်လမ်း အစဉ်လိုက် ပြချင်တယ်', type: 2, typeText: 'ဥပမာက ခရီးသွား လုပ်ငန်းပါ။ ဗီဒီယိုတွေကို လူတစ်ယောက်ချင်း အစဉ်လိုက် ပြချင်လို့ Ad sequence ကို ရွေးပါတယ်။',
      bid: 'Target CPM', bidText: 'မြင်မှု ၁,၀၀၀ အလိုက် တွက်ပါတယ်။ အစဉ်လိုက် ပြဖို့ လူတစ်ယောက်ကို အကြိမ်များများ ပြရလို့ ဘတ်ဂျက် ပိုလိုပါတယ်။', audience: [['နေရာ', 'ရန်ကုန်၊ မန္တလေး'], ['အသက်', '25–54'], ['Segment', 'ခရီးသွား ကြိုက်သူ']],
      ad: [['ဗီဒီယို 1', 'နေရာ မိတ်ဆက်'], ['ဗီဒီယို 2', 'ခရီးစဉ် အသေးစိတ်'], ['ဗီဒီယို 3', 'ဈေးနှုန်းနဲ့ ဖုန်း']], adText: "ဗီဒီယိုတစ်ပုဒ်ချင်း ကြည့်ရင်လည်း နားလည်အောင် ဖန်တီးထားပါ။ လူတိုင်းက အစအဆုံး ဆက်ကြည့်မှာ မဟုတ်ပါဘူး။",
      people: [['ဗီဒီယို 2 မြင်ရမယ့်သူ', 90], ['ဗီဒီယို 1 ကျော်သူ', 38], ['ဗီဒီယို 3 ပြီးသူ', 12]], deliveryText: 'ဗီဒီယို ၁ ကို မြင်ပြီးသူဆီ ဗီဒီယို ၂ ဆက်ပြပါတယ်။ ကျော်သွားသူကို တခြား ဗီဒီယို ပြဖို့လည်း သတ်မှတ်လို့ ရပါတယ်။',
      outcome: { icon: 'play', label: 'Impressions', count: 35000, per: 'Avg. CPM', thousand: true, text: (s, e) => `${s} သုံးပြီး ၃၅,၀၀၀ ခါ မြင်လို့ ၁,၀၀၀ ကို ${e} ကျပါတယ်။ ဗီဒီယို ၃ ထိ ဘယ်နှယောက် ရောက်လဲ ကြည့်ပါ။` },
    }),
  ],
  fixNote: "Setting တွေ ပြောင်းမစမ်းခင် ဗီဒီယိုက ကြည့်ချင်စရာ ဖြစ်လား အရင်ကြည့်ပါ။ အကြောင်းအရာနဲ့ ရိုက်ကူးတင်ဆက်ပုံက ရလဒ်အပေါ် အများကြီး သက်ရောက်ပါတယ်။",
  fixes: [
    { sign: 'ချက်ချင်း ကျော်ကြတယ်', look: 'View rate', fix: 'ပထမ ၅ စက္ကန့်ကို ပြန်ရိုက်ပါ။ Logo ကိုပဲ ပြပြီး စတာထက် ကုန်ပစ္စည်းအသုံးပြုပုံ ဒါမှမဟုတ် ဖောက်သည်ကြုံနေရတဲ့ပြဿနာနဲ့ စပါ။' },
    { sign: 'ဈေးကြီးတယ်', look: 'CPM / CPV', fix: 'Audience ကို ချဲ့ပါ။ ပုံစံ အမျိုးမျိုး ထည့်ပါ။' },
    { sign: 'ကလေး ဗီဒီယိုတွေမှာ ပေါ်နေ', look: 'Where ads showed', fix: 'မဆိုင်တဲ့ channel နဲ့ အကြောင်းအရာကို ဖယ်ထုတ်ပါ။' },
  ],
};

/* -------------------------------- Display ------------------------------- */

const displayScenario = (g: {
  want: string; goal: number; goalText: string; bid: number; bidText: string; target: [string, string][]; targetText: string; people: [string, number][]; deliveryText: string; outcome: Outcome;
}) => flow({
  want: g.want, daily: 10, people: g.people, outcome: g.outcome,
  goal: goalStep(['Sales', 'Leads', 'YouTube reach, views, and engagements'], g.goal, g.goalText),
  type: typeStep(['Display', 'Demand Gen', 'Search'], 0, 'Website နဲ့ အက်ပ်တွေထဲမှာ ပုံကြော်ငြာ ပြပါတယ်။ Google က Display ကို Demand Gen ထဲ ပြောင်းနေလို့ Display မတွေ့ရင် Demand Gen ထဲက Display Network ကို ရွေးပါ။'),
  middle: [
    placeStep('မြန်မာ', PRESENCE),
    bidStep(['Conversions', 'Viewable impressions'], g.bid, g.bidText),
    step('Targeting', 'Ad group', 'ဘယ်သူ့ကို ပြမလဲ ရွေးမယ်', g.targetText, rows(...g.target)),
    step('ကြော်ငြာ', 'Ad', 'Responsive display ad လုပ်မယ်', 'ပုံ၊ logo နဲ့ စာသား ထည့်ထားရင် Google က နေရာအလိုက် အရွယ်အစား ညှိပြပါတယ်။ ပုံထဲမှာ စာ များများ မထည့်ပါနဲ့။', rows(['ပုံ', 'အလျားလိုက်၊ လေးထောင့်'], ['Logo', 'လေးထောင့်'], ['စာသား', 'ခေါင်းစဉ်၊ ဖော်ပြချက်'])),
  ],
  deliveryTitle: 'Website ကြည့်နေသူဆီ ပြမယ်', deliveryText: g.deliveryText,
});

const display: Campaign = {
  name: 'Display campaign', summary: 'တခြား website၊ အက်ပ်တွေမှာ ပုံ ပြချင်ရင်', picture: 'display', firstChoice: 0,
  question: 'ပုံကြော်ငြာကို ဘယ်သူ့ကို ပြချင်လဲ။ Display က Demand Gen ထဲ ပြောင်းနေဆဲပါ။',
  scenarios: [
    displayScenario({
      want: 'ဝင်ကြည့်ဖူးသူကို ကြော်ငြာပြန်ပြမယ်', goal: 0, goalText: 'ကြည့်ပြီး မဝယ်သေးသူကို ပြန်ခေါ်ပြီး ရောင်းချင်လို့ Sales ကို ရွေးပါတယ်။', bid: 0, bidText: 'ပြန်လာဝယ်မယ့်သူကို ရှာစေချင်လို့ Conversions ကို ရွေးပါတယ်။',
      target: [['Your data', 'Cart ထည့်ပြီး မဝယ်သူ'], ['ဖယ်ထားမယ်', 'ဝယ်ပြီးသူ'], ['Optimized targeting', 'ပိတ်ထား']], targetText: "Google tag က မှတ်ထားတဲ့ ဝင်ကြည့်ဖူးသူစာရင်းကို သုံးပါ။ အဲဒီလူတွေကိုပဲ ပြချင်ရင် Optimized targeting ကို ပိတ်ထားပါ။ ဖွင့်ထားရင် လူအသစ်တွေကိုပါ ပြနိုင်ပါတယ်။",
      people: [['Cart ထည့်ဖူးသူ', 88], ['ပစ္စည်း ကြည့်ဖူးသူ', 54], ['ဝယ်ပြီးသူ', 6]], deliveryText: 'လာဖူးသူက သတင်း ဖတ်နေချိန်၊ အက်ပ် သုံးနေချိန်မှာ ကြော်ငြာ ပြန်မြင်ရပါတယ်။ လူနည်းလွန်းရင် မပြနိုင်ပါဘူး။', outcome: perConversion('bag', 18, 'order'),
    }),
    displayScenario({
      want: 'ပရိသတ်အသစ် ရှာမယ်', goal: 1, goalText: 'ဥပမာက English သင်တန်းပါ။ စာရင်းပေးမယ့်သူ အသစ် လိုချင်လို့ Leads ကို ရွေးပါတယ်။', bid: 0, bidText: 'စာရင်းပေးမယ့်သူကို ရှာစေချင်လို့ Conversions ကို ရွေးပါတယ်။',
      target: [['In-market', 'ပညာရေး ရှာနေသူ'], ['Custom segment', 'english class'], ['Optimized targeting', 'ဖွင့်ထား']], targetText: 'In-market က ဝယ်ဖို့ ရှာဖွေနေသူတွေပါ။ Optimized targeting ဖွင့်ထားရင် ဒီကစပြီး ဖြစ်နိုင်ခြေ များတဲ့ လူအသစ်ကို ဆက်ရှာပေးပါတယ်။',
      people: [['သင်တန်း ရှာနေသူ', 82], ['စာအုပ် ဖတ်သူ', 43], ['ဂိမ်း ကစားသူ', 13]], deliveryText: "Search လို ဝန်ဆောင်မှုကို ရှာနေတုန်း ပြတာမဟုတ်ဘဲ တခြားအကြောင်းအရာ ကြည့်နေတုန်း ပြတာပါ။ ဒါကြောင့် နှိပ်သူများပေမဲ့ ဖောင်ဖြည့်တဲ့သူက Search လောက် မများနိုင်ပါဘူး။", outcome: perConversion('form', 25, 'စာရင်းပေးသူ'),
    }),
    displayScenario({
      want: "ကိုယ့်လုပ်ငန်းအမည်ကို လူသိစေချင်တယ်", goal: 2, goalText: 'ဥပမာက မုန့်ဆိုင် အသစ်ပါ။ အမည်ကို မြင်ဖူးစေချင်လို့ YouTube reach, views, and engagements ကို ရွေးပါတယ်။', bid: 1, bidText: 'တကယ် မျက်စိရှေ့ ရောက်တဲ့ ကြော်ငြာအတွက်ပဲ ငွေပေးချင်လို့ Viewable impressions ကို ရွေးပါတယ်။',
      target: [['Affinity', 'အစားအသောက် ကြိုက်သူ'], ['အသက်', '18–44'], ['ဖယ်ထားမယ်', 'ဂိမ်း အက်ပ်တွေ']], targetText: 'Affinity က ရေရှည် စိတ်ဝင်စားမှုအလိုက် ခွဲတာပါ။ ဂိမ်း အက်ပ်တွေမှာ မတော်တဆ နှိပ်တာ များလို့ ဖယ်ထားတာ ကောင်းပါတယ်။',
      people: [['မုန့် ကြိုက်သူ', 80], ['ဟင်းချက်သူ', 52], ['ဂိမ်း ကစားသူ', 10]], deliveryText: "ကြော်ငြာရဲ့ အနည်းဆုံးတစ်ဝက်ကို ၁ စက္ကန့်ကြာ မြင်ရမှ မြင်နိုင်တဲ့ပြသမှုတစ်ကြိမ်အဖြစ် ရေတွက်ပါတယ်။",
      outcome: { icon: 'eye', label: 'Viewable impr.', count: 70000, per: 'Avg. vCPM', thousand: true, text: (s, e) => `${s} သုံးပြီး ၇၀,၀၀၀ ခါ မြင်လို့ ၁,၀၀၀ ကို ${e} ကျပါတယ်။ ဒီ campaign ကို အော်ဒါနဲ့ မတိုင်းပါနဲ့။` },
    }),
  ],
  fixNote: 'Display မှာ ကြော်ငြာ ပေါ်တဲ့ နေရာက အရေးကြီးဆုံးပါ။ တစ်ပတ်တစ်ခါ စစ်ပါ။',
  fixes: [
    { sign: 'Click များပြီး ချက်ချင်း ထွက်', look: 'Where ads showed', fix: 'ဂိမ်း အက်ပ်နဲ့ အရည်အသွေး နိမ့်တဲ့ ဝက်ဘ်ဆိုက်တွေကို ဖယ်ထုတ်ပါ။' },
    { sign: 'လာဖူးသူဆီ မပြနိုင်ဘူး', look: 'Audience size', fix: 'ရက် ၃၀ အစား ၉၀ လို ချဲ့ပါ။ Google tag အလုပ်လုပ်လား စစ်ပါ။' },
    { sign: 'တစ်ယောက်တည်း ခဏခဏ မြင်', look: 'Avg. impr. freq.', fix: 'Frequency cap ထားပါ။ ပုံ အသစ် လဲပါ။' },
  ],
};

/* ------------------------------ Demand Gen ------------------------------ */

const demandScenario = (g: {
  want: string; goal: number; goalText: string; bid: number; bidText: string; audience: [string, string][]; audienceText: string; ad: [string, string][]; adText: string; people: [string, number][]; outcome: Outcome;
}) => flow({
  want: g.want, daily: 20, people: g.people, outcome: g.outcome,
  goal: goalStep(GOALS, g.goal, g.goalText),
  type: typeStep(['Search', 'Performance Max', 'Demand Gen'], 2, 'Demand Gen က Facebook ကြော်ငြာလိုပဲ မရှာသေးတဲ့သူကို ပုံ၊ ဗီဒီယိုနဲ့ ဆွဲဆောင်ပါတယ်။ YouTube၊ Shorts၊ Discover နဲ့ Gmail မှာ ပေါ်ပါတယ်။'),
  middle: [
    bidStep(['Conversions', 'Conversion value', 'Clicks'], g.bid, g.bidText),
    step('Channels', 'Ad group', 'ဘယ်နေရာတွေမှာ ပြမလဲ ရွေးမယ်', 'စတုန်းက Google ရဲ့ နေရာအကုန် ထားပါ။ ဗီဒီယိုချည်း ပြချင်ရင် YouTube တစ်ခုတည်း၊ ဝက်ဘ်ဆိုက်တွေမှာ ပြချင်ရင် Display Network ရွေးလို့ ရပါတယ်။', checks('YouTube နဲ့ Shorts', 'Discover နဲ့ Gmail', 'Google Display Network')),
    step('Audience', 'Ad group', 'ဘယ်သူ့ကို ပြမလဲ ရွေးမယ်', g.audienceText, rows(...g.audience)),
    step('ကြော်ငြာ', 'Ad', 'ပုံနဲ့ ဗီဒီယို ထည့်မယ်', g.adText, rows(...g.ad)),
  ],
  deliveryTitle: 'စိတ်ဝင်စားနိုင်သူဆီ ပုံနဲ့ ပြမယ်',
  deliveryText: 'ရှာတဲ့ စာလုံး မဟုတ်ဘဲ လူရဲ့ စိတ်ဝင်စားမှုကို ကြည့်ပြီး ပြပါတယ်။ ပုံက ရပ်ကြည့်ချင်စရာ ဖြစ်ဖို့ အရေးကြီးပါတယ်။',
});

const demandgen: Campaign = {
  name: 'Demand Gen campaign', summary: 'YouTube၊ Discover မှာ ပုံ၊ ဗီဒီယိုနဲ့ ဆွဲဆောင်ချင်ရင်', picture: 'gallery', firstChoice: 0,
  question: "ကိုယ့်ပစ္စည်းကို မရှာသေးတဲ့သူတွေကို ပုံနဲ့ ဗီဒီယိုပြပြီး ဘာလုပ်စေချင်လဲ။",
  scenarios: [
    demandScenario({
      want: "အော်ဒါ ပိုရချင်တယ်", goal: 0, goalText: 'ဥပမာက အဝတ်အထည် ဝက်ဘ်ဆိုက် ပါ။ Order လိုချင်လို့ Sales ကို ရွေးပါတယ်။', bid: 0, bidText: 'ဝယ်မယ့်သူကို ရှာစေချင်လို့ Conversions ကို ရွေးပါတယ်။ Target CPA ထည့်ရင် တစ်ရက်စာ ဘတ်ဂျက် က အဲဒီ ပမာဏရဲ့ ၁၅ ဆ ရှိသင့်လို့ စတုန်းက မထည့်သေးပါဘူး။',
      audience: [['Interests', 'ဖက်ရှင် ကြိုက်သူ'], ['နေရာ', 'မြန်မာ'], ['Optimized targeting', 'ဖွင့်ထား']], audienceText: 'စိတ်ဝင်စားမှုနဲ့ စပြီး optimized targeting ကို ဖွင့်ထားပါတယ်။ Google က ဝယ်နိုင်ခြေ များတဲ့ လူအသစ်ကိုပါ ဆက်ရှာပေးပါတယ်။',
      ad: [['ဗီဒီယို', '3 ခု အနည်းဆုံး'], ['ပုံ', '3 ခု အနည်းဆုံး'], ['Product feed', 'ရှိရင် ချိတ်']], adText: 'အမျိုးအစား တစ်ခုစီ အနည်းဆုံး ၃ ခု ထည့်ဖို့ Google က အကြံပြုပါတယ်။ ဒေါင်လိုက် ဗီဒီယို ပါမှ Shorts မှာ ကောင်းကောင်း ပေါ်ပါတယ်။',
      people: [['ဖက်ရှင် ဗီဒီယို ကြည့်သူ', 85], ['Online ဈေးဝယ်သူ', 70], ['သတင်း ဖတ်သူ', 18]], outcome: perConversion('bag', 40, 'order'),
    }),
    demandScenario({
      want: "ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", goal: 2, goalText: 'ဥပမာက ခရီးသွား ဝက်ဘ်ဆိုက် ပါ။ လာကြည့်သူ လိုချင်လို့ Website traffic ကို ရွေးပါတယ်။', bid: 2, bidText: 'Conversion မှတ်တမ်း မရှိသေးလို့ Clicks နဲ့ စပါတယ်။ မှတ်တမ်း စုမိလာရင် Conversions ကို ပြောင်းပါ။',
      audience: [['Interests', 'ခရီးသွား ကြိုက်သူ'], ['နေရာ', 'ရန်ကုန်၊ မန္တလေး'], ['Optimized targeting', 'ဖွင့်ထား']], audienceText: "ခရီးသွားတာ စိတ်ဝင်စားတဲ့သူတွေကို ရွေးပါ။ ရွေးချယ်စရာတွေ အများကြီးထပ်ထည့်ပြီး Audience အရမ်းကျဉ်းသွားအောင် မလုပ်ပါနဲ့။",
      ad: [['ပုံ', '3 ခု အနည်းဆုံး'], ['Carousel', 'နေရာ 4 ခု'], ['ခလုတ်', 'Learn more']], adText: 'Carousel နဲ့ ခရီးစဉ် တစ်ခုချင်းကို ကတ်တစ်ကတ်စီ ပြပါတယ်။ ကတ်တိုင်းမှာ သက်ဆိုင်ရာ စာမျက်နှာ လင့်ခ် ထည့်ပါ။',
      people: [['ခရီးသွား ကြည့်သူ', 87], ['ဓာတ်ပုံ ကြိုက်သူ', 55], ['စီးပွားရေး ဖတ်သူ', 17]],
      outcome: { icon: 'click', label: 'Clicks', count: 2000, per: 'Avg. CPC', text: (s, e) => `${s} သုံးပြီး click ၂,၀၀၀ ရလို့ တစ်ခုကို ${e} ကျပါတယ်။ Click သက်သာပေမဲ့ ဝင်ပြီး ဆက်ကြည့်မကြည့် စစ်ပါ။` },
    }),
    demandScenario({
      want: 'ဝယ်ဖူးသူနဲ့ အလားတူပရိသတ်ကို ရှာမယ်', goal: 0, goalText: 'ဝယ်သူ စာရင်း ရှိပြီးသား ဆိုင်ပါ။ တူတဲ့ လူအသစ်ဆီ ရောင်းချင်လို့ Sales ကို ရွေးပါတယ်။', bid: 1, bidText: 'တန်ဖိုးများတဲ့ အော်ဒါကို ရှာစေချင်လို့ Conversion value ကို ရွေးပါတယ်။ Order တန်ဖိုး ပို့ထားဖို့ လိုပါတယ်။',
      audience: [['Lookalike', 'ဝယ်ဖူးသူ စာရင်း'], ['ကျယ်ပြန့်မှု', 'Balanced'], ['ဖယ်ထားမယ်', 'ဝယ်ပြီးသူ']], audienceText: "Lookalike က ဝယ်ဖူးသူ၊ ဝက်ဘ်ဆိုက်ဝင်ဖူးသူ၊ YouTube ကြည့်ဖူးသူတွေနဲ့ ဆင်တူတဲ့ လူအသစ်တွေကို ရှာပေးတာပါ။ Audience ကို ချဲ့လေ လူပိုများလာပေမဲ့ မူရင်းဝယ်သူတွေနဲ့ ဆင်တူမှု နည်းလာနိုင်ပါတယ်။",
      ad: [['ဗီဒီယို', 'ဝယ်သူ ပြောပြတာ'], ['ပုံ', '3 ခု အနည်းဆုံး'], ['ခလုတ်', 'Shop now']], adText: "ဆိုင်ကို မသိသေးတဲ့သူတွေ မြင်မှာမို့ ယုံကြည်စေမယ့်အချက်တွေ ထည့်ပါ။ ဝယ်ဖူးသူရဲ့ပုံနဲ့ Review သုံးမယ်ဆိုရင် အရင်ခွင့်တောင်းပါ။",
      people: [['ဝယ်ဖူးသူနဲ့ တူသူ', 91], ['နည်းနည်း တူသူ', 50], ['မတူသူ', 12]], outcome: perValue(26, 980),
    }),
  ],
  fixNote: 'ရှာနေသူ မဟုတ်လို့ Search လောက် မြန်မြန် မဝယ်ပါဘူး။ ၂ ပတ် စောင့်ပြီးမှ ဆုံးဖြတ်ပါ။',
  fixes: [
    { sign: 'မနှိပ်ကြဘူး', look: 'CTR', fix: 'ပုံနဲ့ ပထမ ၂ စက္ကန့်ကို လဲပါ။ ပစ္စည်း သုံးနေတဲ့ ပုံက ပိုကောင်းတတ်ပါတယ်။' },
    { sign: 'နှိပ်ပေမဲ့ မဝယ်ဘူး', look: 'Conv. rate', fix: 'ပုံမှာ ဈေးနှုန်း ထည့်ပါ။ Landing page က ဖုန်းမှာ မြန်လား စစ်ပါ။' },
    { sign: 'ငွေ မသုံးနိုင်ဘူး', look: 'Target CPA', fix: 'Target ကို ဖြေလျှော့ပါ ဒါမှမဟုတ် ဖြုတ်ပါ။ Audience ကို ချဲ့ပါ။' },
  ],
};

/* ---------------------------------- App --------------------------------- */

const appLearning = step('စောင့်ကြည့်မယ်', "ကိုယ်လုပ်ရမယ့်အပိုင်း", 'Conversion ၁၀၀ ပြည့်အောင် စောင့်မယ်', "Conversion ၁၀၀ မပြည့်သေးရင် Bid၊ နေရာ၊ Objective နဲ့ အဆင်ပြေနေတဲ့ပုံတွေကို မပြောင်းပါနဲ့။ ခဏခဏပြင်ရင် Google က ပြန်စမ်းနေရလို့ ရလဒ်တည်ငြိမ်ဖို့ ပိုကြာနိုင်ပါတယ်။", checks('Bid ခဏခဏ မပြောင်း', 'ကောင်းနေတဲ့ ပုံ မဖြုတ်', 'ရည်ရွယ်ချက် မပြောင်း'), 'Learning');
const appScenario = (g: {
  want: string; type: 0 | 1; typeText: string; bid: number; bidText: string; trackText: string; track: string[]; ad: [string, string][]; adText: string; people: [string, number][]; outcome: Outcome;
}) => flow({
  want: g.want, daily: 30, people: g.people, outcome: g.outcome, learning: appLearning,
  goal: goalStep(['Sales', 'Leads', 'App promotion'], 2, 'App အတွက်မို့ App promotion ကို ရွေးပါတယ်။ App က Google Play ဒါမှမဟုတ် App Store မှာ တင်ပြီးသား ဖြစ်ရပါမယ်။'),
  type: step('Campaign subtype', 'Campaign', 'App campaign ပုံစံ ရွေးမယ်', g.typeText, options(g.type, 'App installs', 'App engagement', 'App pre-registration')),
  middle: [
    step('App ချိတ်မယ်', 'Campaign', 'App ရွေးပြီး တိုင်းတာမှု ချိတ်မယ်', g.trackText, checks(...g.track)),
    placeStep('မြန်မာ', 'App ကို သုံးလို့ရတဲ့ နိုင်ငံပဲ ရွေးပါ။'),
    bidStep(['Install volume', 'In-app actions', 'In-app action value'], g.bid, g.bidText),
    step('ကြော်ငြာ', 'Ad group', 'စာသား၊ ပုံ၊ ဗီဒီယို ထည့်မယ်', g.adText, rows(...g.ad)),
  ],
  deliveryTitle: 'Play၊ YouTube၊ Search မှာ ပြမယ်',
  deliveryText: 'ထည့်ပေးထားတဲ့ စာသား၊ ပုံနဲ့ store စာမျက်နှာကို တွဲပြီး ကြော်ငြာ အမျိုးမျိုး စမ်းပါတယ်။ ကောင်းတာကို ပိုပြပါတယ်။',
});

const APP_ADS: [string, string][] = [['စာသား', 'ခေါင်းစဉ်၊ ဖော်ပြချက်'], ['ပုံ', 'App screen ပုံ'], ['ဗီဒီယို', 'ဒေါင်လိုက်၊ အလျားလိုက်']];
const app: Campaign = {
  name: 'App campaign', summary: 'မိုဘိုင်းအက်ပ်ကို ဒေါင်းလုဒ်လုပ်ပြီး အသုံးပြုသူ ပိုများချင်တဲ့အခါ', picture: 'phone', firstChoice: 1,
  question: "အစားအသောက်မှာတဲ့အက်ပ်အတွက် နမူနာပါ။ အက်ပ်ထည့်သွင်းသူ လိုချင်လား၊ အော်ဒါမှာသူ လိုချင်လား ရွေးကြည့်ပါ။",
  scenarios: [
    appScenario({
      want: 'အက်ပ်ဒေါင်းလုဒ်လုပ်သူ ပိုများချင်တယ်', type: 0, typeText: 'လူအသစ် ထည့်စေချင်လို့ App installs ကို ရွေးပါတယ်။', track: ['Google Play က အက်ပ် ရွေး', 'Install ရေတွက်', 'ငွေပေးချေမှု ထည့်ပြီး'], trackText: 'App အမည်ကို ရှာပြီး ရွေးပါတယ်။ Android app ရဲ့ install ကို Google Play က ရေတွက်ပေးနိုင်ပါတယ်။',
      bid: 0, bidText: 'အခုမှ စတာမို့ ထည့်သူ များများ ရအောင် Install volume ကို ရွေးပြီး ထည့်သူ တစ်ယောက်ကို ဘယ်လောက် ပေးမလဲ သတ်မှတ်ပါတယ်။', ad: APP_ADS, adText: 'App ထဲက တကယ့် screen ကို ပြပါ။ ဗီဒီယို ဒေါင်လိုက်၊ အလျားလိုက် ၂ မျိုးလုံး ထည့်ပါ။',
      people: [['App အသစ် စမ်းတတ်သူ', 88], ['အစားအသောက် ရှာသူ', 62], ['App မထည့်တတ်သူ', 9]], outcome: { ...perConversion('download', 700, 'ထည့်သူ'), label: 'Installs', per: 'Cost / install' },
    }),
    appScenario({
      want: 'ပထမဆုံးအော်ဒါတင်သူ ရချင်တယ်', type: 0, typeText: "အက်ပ်ထည့်သွင်းပြီး အော်ဒါပါ မှာဖြစ်မယ့်သူတွေ လိုချင်လို့ App installs ကို ရွေးပါ။ Bidding မှာ ဘယ်သူတွေ ရှာစေချင်လဲ ဆက်သတ်မှတ်ပါမယ်။", track: ['App ရွေး', 'Firebase ဒါမှမဟုတ် MMP ချိတ်', 'first_order event သတ်မှတ်'], trackText: "အက်ပ်ထဲမှာ ဘာလုပ်ကြလဲ မှတ်တမ်းဝင်ဖို့ Google Analytics for Firebase ဒါမှမဟုတ် MMP ချိတ်ထားရပါမယ်။",
      bid: 1, bidText: "အက်ပ်ထည့်ပြီး အော်ဒါမှာသူ ရှာချင်လို့ In-app actions ကို ရွေးပါ။ ဒေါင်းလုဒ်တစ်ကြိမ်အတွက် ဈေးပိုကြီးနိုင်ပေမဲ့ တကယ်သုံးတဲ့သူ ပိုရလာနိုင်ပါတယ်။", ad: APP_ADS, adText: 'ပထမဆုံး အော်ဒါ အတွက် လျှော့ဈေး၊ ပို့ချိန်ကို စာသားထဲ ထည့်ပါ။',
      people: [['Online မှာတတ်သူ', 90], ['App အသစ် စမ်းတတ်သူ', 48], ['ဂိမ်း ကစားသူ', 14]], outcome: { ...perConversion('bag', 105, 'ပထမဆုံး order'), label: 'In-app actions', per: 'Cost / action' },
    }),
    appScenario({
      want: 'ဒေါင်းလုဒ်လုပ်ထားသူတွေ အက်ပ်ကို ပြန်သုံးစေချင်တယ်', type: 1, typeText: 'App ထည့်ပြီးသားသူကို ပြန်ခေါ်ချင်လို့ App engagement ကို ရွေးပါတယ်။ ထည့်သူ အများကြီး ရှိမှ ရနိုင်လို့ အက်ပ် အသစ်မှာ မပေါ်တတ်ပါဘူး။', track: ['App ရွေး', 'Firebase ဒါမှမဟုတ် MMP ချိတ်', 'Deep link စမ်း'], trackText: 'ကြော်ငြာ နှိပ်ရင် အက်ပ်ထဲက စာမျက်နှာကို တန်းရောက်အောင် deep link လိုပါတယ်။',
      bid: 1, bidText: 'ပြန်လာပြီး အော်ဒါမှာစေချင်လို့ In-app actions ကို ရွေးပါတယ်။', ad: [['စာသား', '20% off this week'], ['ပုံ', 'ဟင်းပွဲ အသစ်'], ['Link', 'App ထဲက menu']], adText: 'ပြန်ဖွင့်ချင်စရာ အကြောင်း တစ်ခု ပေးပါ။ ဥပမာ လျှော့ဈေး၊ ဟင်းပွဲ အသစ်။',
      people: [['ရက် 30 မဖွင့်သူ', 84], ['တစ်ခါ မှာဖူးသူ', 73], ['နေ့တိုင်း သုံးသူ', 16]], outcome: { ...perConversion('bag', 140, 'ပြန်မှာသူ'), label: 'In-app actions', per: 'Cost / action' },
    }),
  ],
  fixNote: 'Conversion ၁၀၀ မပြည့်ခင် အကြီးအကျယ် မပြောင်းပါနဲ့။',
  fixes: [
    { sign: 'ထည့်ပြီး မသုံးကြဘူး', look: 'In-app actions', fix: "Install volume အစား In-app actions ကို ပြောင်းပါ။ အက်ပ်စဖွင့်ပြီး အော်ဒါမှာတဲ့အထိ လုပ်ရမယ့်အဆင့်တွေကို လွယ်အောင် ပြင်ပါ။" },
    { sign: 'Store ကို ရောက်ပေမဲ့ မထည့်ဘူး', look: 'Play Console', fix: 'App ပုံ၊ ဖော်ပြချက်နဲ့ review တွေကို ပြင်ပါ။' },
    { sign: 'ပြတာ နည်းတယ်', look: 'Target CPI / CPA', fix: 'Target ပမာဏကို သင့်တော်သလောက် တိုးညှိပါ။ ပုံနဲ့ ဗီဒီယို ပိုထည့်ပါ။' },
  ],
};

/* -------------------------------- Account ------------------------------- */

const accountScenario = (g: {
  want: string; people: number; ready: string; prep: string[]; prepText: string; payText: string; pay: [string, string][]; link: Step; access: Step; verify: [string, string][]; verifyText: string; final: [string, string][]; finalText: string;
}): Scenario => ({
  want: g.want, icon: 'person', counter: { to: g.people }, weekly: 0,
  steps: [
    todo('ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', g.prepText, checks(...g.prep)),
    todo('Account ဖွင့်မယ်', 'ads.google.com', 'လုပ်ငန်းအမည်နဲ့ ဝက်ဘ်ဆိုက် ဖြည့်မယ်', 'ads.google.com မှာ Google account နဲ့ ဝင်ပါ။ လုပ်ငန်းအမည်နဲ့ ဝက်ဘ်ဆိုက်ကို ဖြည့်ပါ။ Account အမည်ထဲမှာ ဝက်ဘ်ဆိုက်လင့်ခ် ထည့်လို့ မရပါဘူး။', rows(['Website', 'ads.google.com'], ['လုပ်ငန်းအမည်', 'အများသိတဲ့ အမည်'], ['URL', 'ကိုယ့် website'])),
    todo('ချိတ်မယ်', 'Account setup', 'ရှိပြီးသား အကောင့်တွေ ချိတ်မယ်', 'YouTube channel နဲ့ Google Business Profile ရှိရင် ဒီမှာ ချိတ်လို့ ရပါတယ်။ မရှိသေးရင် ကျော်ပြီး နောက်မှ ချိတ်ပါ။', rows(['YouTube channel', 'ရှိရင် ချိတ်'], ['Business Profile', 'ဆိုင်ရှိရင် ချိတ်'], ['မရှိသေးရင်', 'ကျော်လို့ ရတယ်'])),
    todo('Campaign ကျော်မယ်', 'Account setup', 'Campaign မလုပ်သေးဘဲ အကောင့် ပဲ ဖွင့်မယ်', "အကောင့်စဖွင့်ရင် ကြော်ငြာပါ တစ်ခါတည်း ဖန်တီးခိုင်းတတ်ပါတယ်။ ဘာလုပ်မလဲ မစီစဉ်ရသေးရင် ငွေမကုန်မိအောင် ကျော်ထားပြီး အကောင့်ကိုပဲ အရင်ဖွင့်နိုင်ပါတယ်။", options(1, 'Campaign တန်းလုပ်မယ်', 'Account ပဲ အရင် ဖွင့်မယ်')),
    todo('နိုင်ငံနဲ့ ငွေကြေး', 'Billing', 'နောက်မှ ပြင်ရခက်တာတွေ ရွေးမယ်', 'Billing country၊ အချိန်ဇုန်နဲ့ ငွေကြေးကို သေချာရွေးပါ။ ငွေကြေးကို နောက်မှ ပြောင်းလို့ မရပါဘူး။ ငွေပေးလို့ရတဲ့ နည်းတွေကလည်း ဒီရွေးချယ်မှုပေါ် မူတည်ပါတယ်။', rows(['Billing country', 'Myanmar (Burma)'], ['Time zone', 'Yangon'], ['Currency', 'USD'])),
    todo('ငွေပေးချေမှု', 'Billing', 'ငွေပေးချေနည်း သတ်မှတ်မယ်', g.payText, rows(...g.pay)),
    g.link,
    g.access,
    todo('အတည်ပြုမယ်', 'Admin ထဲက Policy', 'ကြော်ငြာရှင် ဘယ်သူလဲ အတည်ပြုမယ်', g.verifyText, rows(...g.verify)),
    todo('အသင့်ဖြစ်ပြီ', 'သင် စစ်ရမှာ', g.ready, g.finalText, rows(...g.final), 'Ready'),
  ],
});

const PAYMENT: [string, string][] = [['ငွေပေးနည်း', 'Visa / Mastercard'], ['ကတ် စစ်ဆေးမှု', 'ယာယီ ဖြတ်နိုင်'], ['ပြန်ရချိန်', '~1 ပတ်']];
const twoStep = todo('လုံခြုံရေး', 'Google Account', 'Account ကို ကာကွယ်မယ်', 'ကတ် ချိတ်ထားလို့ hack ခံရရင် ငွေ ဆုံးရှုံးနိုင်ပါတယ်။ 2-Step Verification ဖွင့်ပါ။ Google ဝန်ထမ်းပါလို့ ပြောပြီး စကားဝှက်တောင်းတဲ့ အီးမေးလ်နဲ့ ဖုန်းခေါ်ဆိုမှုတွေကို မယုံပါနဲ့။', checks('2-Step Verification ဖွင့်', 'Recovery ဖုန်း ထည့်', 'Password မမျှဝေ'));
const account: Campaign = {
  name: 'Google Ads account', heading: 'အကောင့်ဖွင့်နည်း အဆင့်ဆင့်', summary: "အကောင့်ဖွင့်ပြီး ငွေပေးနည်းချိတ်ဖို့၊ အဖွဲ့ဝင်တွေ ထည့်ဖို့", picture: 'office', firstChoice: 7,
  question: "ကိုယ်တိုင်သုံးမှာလား၊ ဝန်ထမ်းတွေနဲ့ သုံးမှာလား၊ Client အတွက် စီမံမှာလား ရွေးပါ။ အဲဒီအပေါ်မူတည်ပြီး Access ပေးပုံနဲ့ အကောင့်အတည်ပြုပုံ ကွာပါမယ်။",
  scenarios: [
    accountScenario({
      want: 'ကိုယ်တိုင် လုပ်မယ်', people: 1, ready: 'Campaign စလုပ်လို့ ရပြီ', prep: ['Google account (Gmail)', 'English website', 'Visa / Mastercard'], prepText: 'ကြော်ငြာ အများစုက ဝက်ဘ်ဆိုက် လိုပါတယ်။ Google Ads က မြန်မာဘာသာကို မပံ့ပိုးသေးလို့ ကြော်ငြာရော၊ ဝင်လာမယ့် စာမျက်နှာပါ English နဲ့ ရှိဖို့ လိုပါတယ်။',
      pay: PAYMENT, payText: 'ကတ်ထည့်ရင် စစ်ဆေးဖို့ ငွေ နည်းနည်း ယာယီ ဖြတ်တတ်ပြီး အများအားဖြင့် တစ်ပတ်အတွင်း ပြန်ရပါတယ်။ တချို့ အကောင့်တွေက ကြိုတင်ငွေ ပေးရနိုင်ပါတယ်။', link: twoStep,
      access: todo('ခွင့်ပြုချက်', 'Admin ထဲက Access', 'ကိုယ်တစ်ယောက်တည်း Admin ထားမယ်', "ကိုယ်က Admin ဖြစ်ပြီးသားပါ။ အရေးပေါ် ဝင်မရတဲ့အချိန် ကူညီနိုင်ဖို့ ယုံရတဲ့သူတစ်ယောက်ကို အီးမေးလ်နဲ့ ဖိတ်ပြီး Admin ထပ်ပေးထားနိုင်ပါတယ်။", rows(['သင်', 'Admin'], ['အရန် email', 'Admin'], ['တခြားသူ', 'မလိုသေး'])),
      verify: [['Account type', 'Individual'], ['စာရွက်စာတမ်း', 'မှတ်ပုံတင်လို ID'], ['အမည်', 'Payments profile နဲ့ တူရမယ်']], verifyText: 'Admin ထဲက Policy ကို ဖွင့်ပြီး Account အောက်မှာ Start task ကို နှိပ်ပါ။ အစိုးရ ထုတ်ပေးတဲ့ ဓာတ်ပုံပါ ID ကို ရောင်စုံ ရှင်းရှင်း ရိုက်တင်ပါ။ အမည် မတူရင် ပယ်ခံရတတ်ပါတယ်။',
      final: [['Account', 'ဖွင့်ပြီး'], ['ငွေပေးချေမှု', 'ထည့်ပြီး'], ['နောက်တဆင့်', 'Conversion tracking']], finalText: 'Campaign မစခင် conversion tracking ကို အရင် တပ်ပါ။ ဒါမှ ဘယ်ကြော်ငြာက ဝယ်သူ ရလဲ သိနိုင်ပါတယ်။',
    }),
    accountScenario({
      want: 'ဝန်ထမ်းတွေနဲ့ လုပ်မယ်', people: 4, ready: 'အဖွဲ့လိုက် သုံးလို့ ရပြီ', prep: ['လုပ်ငန်းပိုင် Google account', 'ဝန်ထမ်း အီးမေးလ် စာရင်း', 'ကုမ္ပဏီ မှတ်ပုံတင်'], prepText: 'ဝန်ထမ်းရဲ့ Gmail နဲ့ မဖွင့်ပါနဲ့။ လုပ်ငန်းပိုင် အကောင့်နဲ့ ဖွင့်မှ ဝန်ထမ်း ထွက်သွားရင် ပြဿနာ မရှိပါဘူး။',
      pay: [['Account type', 'Organization'], ['ငွေပေးနည်း', 'လုပ်ငန်း ကတ်'], ['Billing access', 'စာရင်းကိုင်']], payText: 'Account type ကို Organization ထားပြီး ကုမ္ပဏီ အမည်ရင်း ဖြည့်ပါ။ နောက်မှ အတည်ပြုတဲ့အခါ ဒီအမည်နဲ့ စာရွက်စာတမ်း တူရပါမယ်။', link: twoStep,
      access: todo('ခွင့်ပြုချက်', 'Admin ထဲက Access', 'ဝန်ထမ်း ဖိတ်ပြီး ခွင့်ခွဲပေးမယ်', 'Password မမျှဘဲ အီးမေးလ်နဲ့ ဖိတ်ပါ။ Standard က campaign ပြင်လို့ ရပေမဲ့ လူထည့်လို့ မရပါဘူး။ ကြည့်ရုံ လိုသူကို Read only ပေးပါ။', rows(['ကြော်ငြာ လုပ်သူ', 'Standard'], ['မန်နေဂျာ', 'Read only'], ['စာရင်းကိုင်', 'Billing'])),
      verify: [['Account type', 'Organization'], ['စာရွက်စာတမ်း', 'မှတ်ပုံတင် လက်မှတ်'], ['ကိုယ်စားလှယ်', 'ဓာတ်ပုံပါ ID']], verifyText: 'Admin ထဲက Policy ကို ဖွင့်ပြီး Account အောက်မှာ Start task ကို နှိပ်ပါ။ ကုမ္ပဏီ မှတ်ပုံတင် စာရွက်စာတမ်းနဲ့ ကိုယ်စားလှယ်ရဲ့ ID လိုပါတယ်။ Email နဲ့ မပို့ဘဲ Google Ads ထဲမှာပဲ တင်ပါ။',
      final: [['Admin', '2 ယောက်'], ['ဝန်ထမ်း', 'ဖိတ်ပြီး'], ['နောက်တဆင့်', 'Conversion tracking']], finalText: 'Admin ၂ ယောက် ထားပါ။ ဝန်ထမ်း ထွက်တဲ့နေ့မှာ access ကို ချက်ချင်း ဖယ်ပါ။',
    }),
    accountScenario({
      want: 'ဖောက်သည်လုပ်ငန်းအတွက် စီမံပေးမယ်', people: 5, ready: 'Client account စီမံလို့ ရပြီ', prep: ['ကိုယ့် Google account', 'Client ရဲ့ Customer ID', 'သဘောတူညီချက်'], prepText: 'Client ရဲ့ အကောင့်ကို client ကိုယ်တိုင် ပိုင်သင့်ပါတယ်။ ကိုယ်က ချိတ်ပြီး စီမံပေးရုံပါ။ ဒါမှ အလုပ်ပြီးရင် ပြဿနာ မရှိပါဘူး။',
      pay: [['ကတ် ပိုင်ရှင်', 'Client'], ['ဝန်ဆောင်ခ', 'သီးသန့် ယူပါ'], ['Budget', 'စာနဲ့ သဘောတူ']], payText: 'Client ရဲ့ ကတ်ကို client account ထဲမှာ client ကိုယ်တိုင် ထည့်ပါစေ။ ကတ်နံပါတ်ကို chat ကနေ မတောင်းပါနဲ့။',
      link: todo('Manager account', 'Manager account', 'Manager account ဖွင့်မယ်', 'Account များများကို တစ်နေရာတည်းက စီမံဖို့ manager account (MCC) ကို သီးသန့် ဖွင့်ပါတယ်။ အခမဲ့ပါ။', rows(['ရှာရမှာ', 'Google Ads Manager'], ['သုံးလို့ရတာ', 'Client အများကြီး'], ['ကုန်ကျစရိတ်', 'အခမဲ့'])),
      access: todo('Client ချိတ်မယ်', 'Manager account', 'Client ဆီ ချိတ်ဖို့ တောင်းမယ်', 'Client ရဲ့ Customer ID (ဂဏန်း ၁၀ လုံး) ထည့်ပြီး တောင်းဆိုပါ။ Client က သူ့ အကောင့်ထဲမှာ လက်ခံပေးမှ ချိတ်ပါတယ်။ Password လုံးဝ မလိုပါဘူး။', rows(['ထည့်ရမှာ', 'Customer ID'], ['လက်ခံရမယ့်သူ', 'Client (Admin)'], ['Password', 'မတောင်းပါနဲ့'])),
      verify: [['အတည်ပြုသူ', 'Client'], ['စာရွက်စာတမ်း', 'Client ရဲ့ဟာ'], ['တင်ရမယ့်နေရာ', 'Google Ads ထဲမှာ']], verifyText: 'အတည်ပြုရမှာက ကြော်ငြာရှင် client ပါ။ Client အများကြီးရဲ့ စာရွက်စာတမ်းကို ဖိုင်တစ်ခုတည်းမှာ ရောမတင်ပါနဲ့။',
      final: [['Client account', 'ချိတ်ပြီး'], ['ပိုင်ရှင်', 'Client'], ['နောက်တဆင့်', 'Conversion tracking']], finalText: 'အလုပ်ပြီးရင် ချိတ်ထားတာကို ဖြုတ်ပါ။ Campaign မှတ်တမ်းတွေက client account ထဲမှာ ကျန်ခဲ့ပါတယ်။',
    }),
  ],
  fixTitle: 'အခက်အခဲ ကြုံရင်', fixNote: 'Google ဝန်ထမ်း ဆိုပြီး စကားဝှက် ဒါမှမဟုတ် ကုဒ် တောင်းရင် မပေးပါနဲ့။',
  fixes: [
    { sign: 'ကြော်ငြာကို Unsupported language နဲ့ ပယ်တယ်', look: 'Ads ထဲက Status', fix: 'ကြော်ငြာ စာသားနဲ့ ဝင်လာမယ့် စာမျက်နှာကို English ပြောင်းပြီး ပြန်သိမ်းပါ။ ခဏခဏ ပယ်ခံရရင် အကောင့် ပါ ထိခိုက်နိုင်ပါတယ်။' },
    { sign: 'ကတ် မလက်ခံဘူး', look: 'Billing ထဲက Payment methods', fix: 'အွန်လိုင်းနဲ့ နိုင်ငံခြားငွေပေးချေမှု ဖွင့်ထားလား ဘဏ်ကို မေးပါ။ တခြား ကတ်နဲ့ စမ်းပါ။' },
    { sign: 'Account ပိတ်ခံရတယ်', look: 'Account ထဲက Policy', fix: 'အကြောင်းရင်း ဖတ်ပြီး အရင်ပြင်ပါ။ ပြီးမှ appeal တင်ပါ။ Account အသစ် ထပ်မဖွင့်ပါနဲ့။' },
    { sign: 'အတည်ပြုတာ ပယ်ခံရတယ်', look: 'Admin ထဲက Policy', fix: 'Payments profile အမည်နဲ့ ID က အမည် တူအောင် ပြင်ပါ။ ပုံကို ရှင်းအောင် ပြန်ရိုက်ပါ။' },
  ],
};

/* -------------------------- Conversion tracking ------------------------- */

const conversionScenario = (g: {
  want: string; events: number; prep: string[]; prepText: string; connect: Step; tag: Step; category: number; categoryText: string; define: Step; settings: [string, string][]; settingsText: string; test: string[]; testText: string; check: [string, string][]; checkText: string;
}): Scenario => ({
  want: g.want, icon: 'check', counter: { to: g.events }, weekly: 0,
  steps: [
    todo('ပြင်ဆင်မယ်', 'မစခင်', 'လိုအပ်တဲ့အချက်တွေကို အရင်ပြင်ဆင်မယ်', g.prepText, checks(...g.prep)),
    todo('Goals ဖွင့်မယ်', 'Google Ads', 'Conversion action အသစ် ဖန်တီးမယ်', "ဘယ်ဘက်က Goals ထဲက Summary ကို ဖွင့်ပြီး Create conversion action ကို နှိပ်ပါ။ Conversion က ဝယ်တာ၊ ဖောင်ဖြည့်တာလို ကြော်ငြာကနေ ရချင်တဲ့လုပ်ဆောင်ချက်ပါ။", rows(['1', 'Goals'], ['2', 'Summary'], ['3', 'Create conversion action'])),
    g.connect,
    g.tag,
    todo('အမျိုးအစား', 'Google Ads', 'ဘာကို ရေတွက်မလဲ ရွေးမယ်', g.categoryText, options(g.category, 'Purchase', 'Submit lead form', 'Page view')),
    g.define,
    todo('ရေတွက်ပုံ', 'Conversion settings', 'တန်ဖိုးနဲ့ အကြိမ် သတ်မှတ်မယ်', g.settingsText, rows(...g.settings)),
    todo('စမ်းကြည့်မယ်', 'Website', 'တကယ် အလုပ်လုပ်လား စမ်းမယ်', g.testText, checks(...g.test), 'Testing'),
    todo('Status စစ်မယ်', 'Goals ထဲက Summary', 'Google ဆီ ရောက်မရောက် စစ်မယ်', g.checkText, rows(...g.check), 'Testing'),
    todo('ကြော်ငြာမှာ သုံးမယ်', 'Campaign', 'Bidding နဲ့ ချိတ်မယ်', "Primary ထားတဲ့ Conversion ကို Google က Bid ပေးတဲ့အခါ အသုံးပြုပါတယ်။ ကြည့်ရုံပဲကြည့်ချင်တဲ့အချက်ကို Secondary ထားပါ။ Page view ကို Primary မထားပါနဲ့။", rows(['အရေးကြီးဆုံး', 'Primary'], ['ကြည့်ရုံ', 'Secondary'], ['Bidding', 'Conversions']), 'Ready'),
  ],
});

const scanStep = todo('Website ချိတ်မယ်', 'Google Ads', 'Domain ထည့်ပြီး Scan နှိပ်မယ်', 'Conversions on a website ကို ရွေးပြီး ကိုယ့် domain ထည့်ပါ။ Scan နှိပ်ရင် Google tag ဒါမှမဟုတ် Google Analytics ရှိပြီးသားလား ရှာပေးပါတယ်။', rows(['ရွေးရမှာ', 'Conversions on a website'], ['Domain', 'ကိုယ့် website'], ['နှိပ်ရမှာ', 'Scan']));
const tagStep = todo('Google tag တပ်မယ်', 'Website', 'ဝက်ဘ်ဆိုက်ရဲ့ စာမျက်နှာတိုင်းမှာ Tag ထည့်မယ်', 'Tag မတွေ့ရင် Set up ကို နှိပ်ပြီး လမ်းညွှန်အတိုင်း တပ်ပါ။ Shopify၊ WordPress လို platform မှာ plugin ရှိတတ်ပါတယ်။ Plugin နဲ့ ကုဒ် ၂ မျိုးလုံး မတပ်ပါနဲ့၊ ၂ ခါ ရေတွက်သွားပါမယ်။', options(0, 'Platform ရဲ့ Google plugin', 'Code ကို <head> ထဲ ထည့်', 'Google Tag Manager'));
const conversion: Campaign = {
  name: 'Conversion tracking', heading: 'တပ်ဆင်ချိတ်ဆက်နည်း အဆင့်ဆင့်', summary: "ဘယ်ကြော်ငြာက အော်ဒါရလဲ သိဖို့", picture: 'pixel', firstChoice: 2,
  question: "အော်ဒါနဲ့ ဖောင်ဖြည့်တာတွေကို ဘယ်နည်းနဲ့ စာရင်းမှတ်မလဲ ရွေးပါ။ Meta Pixel ချိတ်သလို ကြော်ငြာကနေ ဘာရလာလဲ သိဖို့ လုပ်ရတဲ့အဆင့်ပါ။",
  scenarios: [
    conversionScenario({
      want: 'ဖောင်ဖြည့်ပြီးနောက် ပေါ်လာတဲ့စာမျက်နှာနဲ့ တိုင်းတာမယ်', events: 3, prep: ['Website', 'အတည်ပြုစာမျက်နှာ', 'Website ပြင်ခွင့်'], prepText: 'Form ဖြည့်ပြီးရင် /thank-you လို စာမျက်နှာ ပေါ်တဲ့ ဝက်ဘ်ဆိုက် အတွက် အလွယ်ဆုံး နည်းပါ။ Code ထပ်ရေးစရာ မလိုပါဘူး။',
      connect: scanStep, tag: tagStep, category: 1, categoryText: "ဖောင်ဖြည့်သူ ရေတွက်ချင်လို့ Submit lead form ကို ရွေးပါ။ ကိုယ်လိုချင်တာနဲ့ ကိုက်တဲ့အမျိုးအစားကို ရွေးမှ Google က ရလဒ်ကို မှန်မှန်ကန်ကန် သုံးနိုင်ပါမယ်။",
      define: todo('URL သတ်မှတ်မယ်', 'Google Ads', 'ဘယ်စာမျက်နှာ ရောက်ရင် ရေတွက်မလဲ', 'Set up with URL ကို ရွေးပြီး အတည်ပြုစာမျက်နှာ လင့်ခ် ထည့်ပါ။ လူတွေ တိုက်ရိုက် ဝင်လို့ မရတဲ့ စာမျက်နှာ ဖြစ်ရပါမယ်။', rows(['နည်း', 'Set up with URL'], ['URL', '/thank-you'], ['Code ထပ်ရေး', 'မလို'])),
      settings: [['Value', 'မထည့်လည်း ရ'], ['Count', 'One'], ['အကြောင်းရင်း', '1 ယောက်ကို 1 ခါ']], settingsText: 'စာရင်းပေးတာက တစ်ယောက်ကို တစ်ခါပဲ တန်ဖိုးရှိလို့ Count ကို One ထားပါတယ်။',
      test: ['Tag Assistant ဖွင့်', 'Form စမ်းဖြည့်', 'အတည်ပြုစာမျက်နှာ ရောက်'], testText: 'Tag Assistant နဲ့ ဝက်ဘ်ဆိုက်ကို ဖွင့်ပြီး form တစ်ခါ စမ်းဖြည့်ပါ။ Conversion ပေါ်လာရင် အောင်ပါတယ်။',
      check: [['Inactive', 'မမြင်သေး'], ['Recording', 'အလုပ်လုပ်နေ'], ['စောင့်ချိန်', '~1 ရက်']], checkText: 'ကြော်ငြာကနေ ဝင်လာတဲ့ conversion မရှိသေးရင် status က ချက်ချင်း မပြောင်းပါဘူး။ တစ်ရက်လောက် စောင့်ပြီး ပြန်ကြည့်ပါ။',
    }),
    conversionScenario({
      want: 'အော်ဒါတန်ဖိုးပါ မှတ်တမ်းတင်မယ်', events: 4, prep: ['Website', 'Code ပြင်နိုင်သူ', 'Order ID နဲ့ ပမာဏ'], prepText: 'Order တန်ဖိုး တစ်ခုနဲ့တစ်ခု မတူရင် ဒါမှမဟုတ် ခလုတ် နှိပ်တာကို ရေတွက်ချင်ရင် ကုဒ်နဲ့ လုပ်ရပါတယ်။ Shopify လို platform မှာ အက်ပ် က လုပ်ပေးတတ်ပါတယ်။',
      connect: scanStep, tag: tagStep, category: 0, categoryText: 'ဝယ်တာကို ရေတွက်ချင်လို့ Purchase ကို ရွေးပါတယ်။',
      define: todo('Code ထည့်မယ်', 'Website', 'Order ပြီးတဲ့ စာမျက်နှာမှာ ကုဒ် ထည့်မယ်', 'Set up with code ကို ရွေးပြီး ပေးလာတဲ့ event code ကို အော်ဒါ ပြီးတဲ့ စာမျက်နှာမှာ ထည့်ပါ။ Value၊ currency နဲ့ transaction ID ကို အော်ဒါ အတိုင်း ပြောင်းပေးရပါမယ်။', rows(['value', 'Order ပမာဏ'], ['currency', 'USD'], ['transaction_id', 'Order နံပါတ်'])),
      settings: [['Value', 'Order အလိုက် ကွာမယ်'], ['Count', 'Every'], ['နှစ်ခါ မရေတွက်မိအောင်', 'transaction_id']], settingsText: 'Order တိုင်းက ဝင်ငွေ ဖြစ်လို့ Count ကို Every ထားပါတယ်။ Transaction ID ပါရင် စာမျက်နှာ ပြန်ဖွင့်လည်း ၂ ခါ မရေတွက်ပါဘူး။',
      test: ['Tag Assistant ဖွင့်', 'Order စမ်းတင်', 'ပမာဏ မှန်လား ကြည့်'], testText: 'Order တစ်ခု စမ်းတင်ပြီး value နဲ့ transaction ID မှန်မှန် ပါလား ကြည့်ပါ။ စမ်းပြီးရင် အော်ဒါကို ပြန်ဖျက်ပါ။',
      check: [['Conversions', 'Order အရေအတွက်'], ['Conv. value', 'ဝင်ငွေ'], ['တိုက်စစ်', 'ဆိုင် မှတ်တမ်း']], checkText: "Google Ads ထဲက အော်ဒါအရေအတွက်နဲ့ ဆိုင်စာရင်းကို တိုက်ကြည့်ပါ။ Google Ads က ကြော်ငြာကနေရတဲ့ အော်ဒါတွေကိုပဲ ပြတာမို့ ဆိုင်စာရင်းထက် နည်းနေနိုင်ပါတယ်။",
    }),
    conversionScenario({
      want: 'Google Analytics ကနေ ယူမယ်', events: 3, prep: ['GA4 တပ်ပြီးသား website', 'Google Ads Admin ခွင့်', 'GA4 Edit ခွင့်'], prepText: 'GA4 သုံးနေပြီးသားဆိုရင် event ကို ပြန်သုံးလို့ ရပါတယ်။ Google Ads မှာ Admin၊ GA4 မှာ Edit ခွင့် လိုပါတယ်။',
      connect: todo('GA4 ချိတ်မယ်', 'Tools ထဲက Data manager', 'Google Analytics နဲ့ ချိတ်မယ်', 'Tools ထဲက Data manager မှာ Connect product ကို နှိပ်ပြီး Google Analytics (GA4) & Firebase ကို ရွေးပါ။ ကိုယ့် property ကို ရွေးပြီး Link နှိပ်ပါ။', rows(['1', 'Connect product'], ['2', 'GA4 & Firebase'], ['3', 'Property ရွေးပြီး Link နှိပ်'])),
      tag: todo('Key event မှတ်မယ်', 'Google Analytics', 'အရေးကြီးတဲ့ event ကို key event လုပ်မယ်', 'Key event လို့ မှတ်ထားတာကိုပဲ Google Ads ထဲ ယူလို့ ရပါတယ်။ ချိတ်ပြီး ဒါမှမဟုတ် မှတ်ပြီး ၂၄ ကနေ ၄၈ နာရီ စောင့်ရနိုင်ပါတယ်။', rows(['Event', 'purchase'], ['Key event', 'ဖွင့်ထား'], ['စောင့်ချိန်', '24–48 နာရီ'])),
      category: 0, categoryText: 'ယူမယ့် event က purchase မို့ Purchase ကို ရွေးပါတယ်။',
      define: todo('Event ယူမယ်', 'Google Ads', 'GA4 event ကို ရွေးပြီး ယူမယ်', 'Property ရွေးပြီး ယူချင်တဲ့ key event ကို အမှန်ခြစ်ပါ။ Google tag နဲ့ တိုက်ရိုက် ရေတွက်ပြီးသားဆိုရင် ၂ ခုလုံး Primary မထားပါနဲ့။', rows(['Data source', 'Google Analytics'], ['Event', 'purchase'], ['Google tag နဲ့ ထပ်ရင်', 'တစ်ခုပဲ Primary'])),
      settings: [['Value', 'GA4 က အတိုင်း'], ['Count', 'Every'], ['Currency', 'GA4 နဲ့ တူရမယ်']], settingsText: 'Order တိုင်း ရေတွက်ချင်လို့ Count ကို Every ထားပါတယ်။ တန်ဖိုးက GA4 event ထဲက value အတိုင်း လာပါတယ်။',
      test: ['GA4 DebugView ဖွင့်', 'Order စမ်းတင်', 'purchase ပေါ်လား ကြည့်'], testText: 'GA4 ရဲ့ DebugView မှာ အော်ဒါ စမ်းတင်ပြီး purchase event ပေါ်လား ကြည့်ပါ။',
      check: [['GA4 မှာ', 'ပေါ်ပြီး'], ['Google Ads မှာ', 'နောက်ကျနိုင်'], ['ဂဏန်း', 'အတိအကျ မတူ']], checkText: "အော်ဒါတစ်ခုကို ဘယ်ကြော်ငြာကြောင့်ရတယ်လို့ တွက်မလဲဆိုတဲ့ Attribution သတ်မှတ်ပုံက GA4 နဲ့ Google Ads မှာ မတူနိုင်ပါဘူး။ ဒါကြောင့် ဂဏန်းအတိအကျ မတူတာ ဖြစ်နိုင်ပါတယ်။",
    }),
  ],
  fixTitle: 'အခက်အခဲ ကြုံရင်', fixNote: 'ဘာအချက်အလက် စုလဲဆိုတာ ဝက်ဘ်ဆိုက်ရဲ့ privacy policy မှာ ရေးထားပါ။ နိုင်ငံတချို့မှာ ကြည့်သူရဲ့ ခွင့်ပြုချက်ပါ လိုပါတယ်။',
  fixes: [
    { sign: 'Conversion လုံးဝ မပေါ်ဘူး', look: 'Goals ထဲက Summary', fix: 'Tag က စာမျက်နှာတိုင်းမှာ ပါလား Tag Assistant နဲ့ စစ်ပါ။ Ad blocker ပိတ်ပြီး ပြန်စမ်းပါ။' },
    { sign: 'Order ၁ ခုကို ၂ ခါ ရေ', look: 'transaction_id', fix: 'Plugin နဲ့ ကုဒ် ၂ ခုလုံး တပ်ထားလား စစ်ပါ။ Transaction ID ထည့်ပါ။' },
    { sign: 'Conversion များလွန်းနေ', look: 'Primary / Secondary', fix: 'Page view၊ ခလုတ်နှိပ်တာတွေ Primary ဖြစ်နေလား ကြည့်ပြီး Secondary ပြောင်းပါ။' },
  ],
};

/* ------------------------------- Keywords ------------------------------- */

const keywordScenario = (g: {
  want: string; type: 0 | 1 | 2; typeText: string; write: string; shows: [string, string][]; showsText: string; not: [string, string][]; notText: string;
  negativeText: string; negatives: [string, string][]; searches: number; terms: [string, number][]; result: [string, string][]; resultText: string;
}): Scenario => ({
  want: g.want, icon: 'eye', counter: { to: g.searches }, weekly: 0,
  steps: [
    step('စာရင်း လုပ်မယ်', 'မစခင်', 'ဝယ်သူလို တွေးပြီး စာရင်း ရေးမယ်', "အဲကွန်းပြင်တဲ့ဆိုင်အတွက် နမူနာပါ။ အဲကွန်းပြင်ဖို့ လိုတဲ့သူတွေ ဘာရိုက်ရှာမလဲ စဉ်းစားပြီး ရေးပါ။ ကြော်ငြာက အင်္ဂလိပ်လို ရေးရမှာမို့ အင်္ဂလိပ်လို ရှာသူတွေနဲ့ စပါ။", rows(['ဝန်ဆောင်မှု', 'aircon repair'], ['နေရာ', 'aircon service yangon'], ['ပြဿနာ', 'aircon not cooling'])),
    step('လူဘယ်လောက် ရှာလဲ', 'Tools', 'Keyword Planner နဲ့ စစ်မယ်', 'Tools ထဲက Keyword Planner မှာ တစ်လကို လူဘယ်လောက် ရှာလဲ၊ bid ဘယ်လောက်လဲ ကြည့်လို့ ရပါတယ်။ ရှာသူ နည်းပေမဲ့ တိကျတဲ့ စာလုံးမှာ ဝယ်မယ့်သူ ပိုပါတတ်ပါတယ်။', rows(['aircon repair', '1K–10K'], ['aircon service yangon', '100–1K'], ['aircon not cooling', '10–100'])),
    step('Match type', 'Ad group', 'ဘယ်လောက် ကျယ်ကျယ် ပြမလဲ ရွေးမယ်', g.typeText, options(g.type, 'Broad match', 'Phrase match', 'Exact match')),
    step('ရေးနည်း', 'Ad group', 'သင်္ကေတနဲ့ ရေးမယ်', 'သင်္ကေတက အရေးကြီးပါတယ်။ ဘာမှ မထည့်ရင် broad match ဖြစ်သွားပါတယ်။', rows(['Broad', 'aircon repair'], ['Phrase', '"aircon repair"'], ['Exact', '[aircon repair]'])),
    step('ပေါ်မှာ', 'Google စနစ်', `${g.write} ထည့်ရင် ဘယ်မှာ ပေါ်မလဲ`, g.showsText, rows(...g.shows)),
    step('သတိထားရန်', 'Google စနစ်', 'ဘာ အားနည်းချက် ရှိလဲ', g.notText, rows(...g.not)),
    step('Negative', 'Campaign', 'မလိုချင်တဲ့ ရှာဖွေမှုကို ဖယ်မယ်', g.negativeText, rows(...g.negatives)),
    step('ပြနေပြီ', 'Google စနစ်', 'ရှာသူတွေဆီ ပေါ်နေပြီ', "ဘားရှည်လေ ဒီ Match type နဲ့ ပေါ်နိုင်တဲ့ရှာဖွေမှု ပိုများလေပါ။ Keyword တူပေမဲ့ Match type ပြောင်းရင် ဘယ်လိုရှာဖွေမှုမှာ ပေါ်မလဲ ကွာသွားပါတယ်။", { kind: 'people', items: g.terms }, 'Eligible'),
    step('Search terms', "ကိုယ်စစ်ကြည့်ရမယ့်အပိုင်း", 'လူတွေ တကယ် ရိုက်တာကို ကြည့်မယ်', "Keyword က ကိုယ်ထည့်ထားတဲ့စကားလုံးပါ။ Search term က လူတွေ တကယ်ရိုက်ရှာတဲ့စကားပါ။ တစ်ပတ်တစ်ခါ စစ်ပြီး အဆင်ပြေတဲ့ Search term ကို Keyword ထပ်ထည့်ပါ။ မဆိုင်တာကို Negative keyword နဲ့ ဖယ်ပါ။", rows(['ဆိုင်တယ်', 'Keyword ထည့်'], ['မဆိုင်ဘူး', 'Negative ထည့်'], ['ကြည့်ရမယ့် အချိန်', 'တစ်ပတ် 1 ခါ']), 'Eligible'),
    step('ဘယ်တော့ သုံးမလဲ', 'အကျဉ်းချုပ်', 'ဒီ match type ကို ဘယ်တော့ သုံးမလဲ', g.resultText, rows(...g.result), 'Eligible'),
  ],
});

const keywords: Campaign = {
  name: 'Keyword ရွေးနည်း', heading: 'တဆင့်ချင်း', summary: "ဘာရိုက်ရှာရင် ကြော်ငြာပေါ်စေချင်လဲ ရွေးဖို့", picture: 'keyword', firstChoice: 2,
  question: 'Match type ၃ မျိုး ဘယ်လို ကွာလဲ။ တစ်မျိုးချင်း ရွေးပြီး ကွာခြားချက်ကို နှိုင်းယှဉ်ကြည့်ပါ။',
  scenarios: [
    keywordScenario({
      want: 'Broad: အကျယ်ဆုံး', type: 0, write: 'aircon repair', typeText: 'Broad match က အဓိပ္ပာယ် ဆက်စပ်တဲ့ ရှာဖွေမှုအထိ ပေါ်ပါတယ်။ Conversion ကို ဦးတည်တဲ့ Smart Bidding နဲ့ တွဲမှ ကောင်းပါတယ်။',
      shows: [['aircon repair', 'ပေါ်နိုင်'], ['aircon not cooling', 'ပေါ်နိုင်'], ['ac gas refill', 'ပေါ်နိုင်']], showsText: 'စာလုံး တစ်လုံးမှ မတူရင်တောင် ဆက်စပ်ရင် ပေါ်နိုင်ပါတယ်။ ကိုယ် မတွေးမိတဲ့ စာလုံးတွေကို တွေ့ရတတ်ပါတယ်။',
      not: [['buy new aircon', 'ပေါ်သွားနိုင်'], ['fridge repair', 'ပေါ်သွားနိုင်'], ['အန္တရာယ်', 'Budget ကုန်မြန်']], notText: 'မဆိုင်တဲ့ ရှာဖွေမှုမှာပါ ပေါ်လို့ ဘတ်ဂျက် နည်းရင် မြန်မြန် ကုန်နိုင်ပါတယ်။',
      negativeText: "Broad match သုံးရင် မဆိုင်တဲ့ရှာဖွေမှုတွေကို ဖယ်ဖို့ Negative keyword လိုပါတယ်။ ဒီနမူနာမှာ အဲကွန်းပြင်မယ့်သူပဲ လိုချင်လို့ အသစ်ဝယ်ချင်သူနဲ့ အလုပ်ရှာသူတွေရဲ့ စကားလုံးတွေကို ဖယ်ထားတာပါ။", negatives: [['ဖယ်မယ်', '-buy'], ['ဖယ်မယ်', '-jobs'], ['ဖယ်မယ်', '-fridge']],
      searches: 900, terms: [['အတိအကျ ရိုက်သူ', 90], ['ဆက်စပ်တာ ရိုက်သူ', 70], ['မဆိုင်တာ ရိုက်သူ', 34]], result: [['သင့်တော်သူ', 'Conversion ရှိပြီးသူ'], ['Bidding', 'Conversions'], ['Budget', 'များများ']], resultText: 'Conversion tracking ရှိပြီး လူ ချဲ့ချင်တဲ့အခါ သုံးပါ။ အခုမှ စသူဆိုရင် phrase ဒါမှမဟုတ် exact နဲ့ စပါ။',
    }),
    keywordScenario({
      want: 'Phrase: အလယ်အလတ်', type: 1, write: '"aircon repair"', typeText: 'Phrase match က ကိုယ့် keyword ရဲ့ အဓိပ္ပာယ် ပါတဲ့ ရှာဖွေမှုမှာ ပေါ်ပါတယ်။ စသူတွေအတွက် အလယ်အလတ် ရွေးချယ်မှုပါ။',
      shows: [['aircon repair near me', 'ပေါ်နိုင်'], ['cheap aircon repair', 'ပေါ်နိုင်'], ['aircon repair yangon', 'ပေါ်နိုင်']], showsText: 'အရှေ့အနောက်မှာ တခြား စာလုံး ပါလည်း အဓိပ္ပာယ် ပါနေရင် ပေါ်ပါတယ်။',
      not: [['ac gas refill', 'ပေါ်ခဲ'], ['aircon repair course', 'ပေါ်သွားနိုင်'], ['aircon repair jobs', 'ပေါ်သွားနိုင်']], notText: 'သင်တန်း ရှာသူ၊ အလုပ် ရှာသူလို စာလုံး ပါပေမဲ့ ဝယ်မှာ မဟုတ်သူဆီ ပေါ်နိုင်ပါသေးတယ်။',
      negativeText: 'Keyword ပါပေမဲ့ ဝယ်မှာ မဟုတ်တဲ့ ရှာဖွေမှုကို ဖယ်ပါတယ်။', negatives: [['ဖယ်မယ်', '-course'], ['ဖယ်မယ်', '-jobs'], ['ဖယ်မယ်', '-diy']],
      searches: 420, terms: [['အတိအကျ ရိုက်သူ', 90], ['ဆက်စပ်တာ ရိုက်သူ', 42], ['မဆိုင်တာ ရိုက်သူ', 12]], result: [['သင့်တော်သူ', 'အခုမှ စသူ'], ['Bidding', 'Clicks / Conversions'], ['Budget', 'အလယ်အလတ်']], resultText: "အခုမှစရင် ဒီ Match type နဲ့ စမ်းကြည့်နိုင်ပါတယ်။ Search terms ထဲက အဆင်ပြေတဲ့စကားလုံးကို Exact အဖြစ် ထပ်ထည့်ပါ။",
    }),
    keywordScenario({
      want: 'Exact: အတိကျဆုံး', type: 2, write: '[aircon repair]', typeText: 'Exact match က ကိုယ့် keyword နဲ့ အဓိပ္ပာယ် တူတဲ့ ရှာဖွေမှုမှာပဲ ပေါ်ပါတယ်။ အများဆုံး ထိန်းချုပ်နိုင်ပါတယ်။',
      shows: [['aircon repair', 'ပေါ်နိုင်'], ['repair aircon', 'ပေါ်နိုင်'], ['aircon repairs', 'ပေါ်နိုင်']], showsText: 'စာလုံး အစီအစဉ် ကွာတာ၊ အနည်း/အများ ကွာတာလောက်တော့ ပေါ်ပါတယ်။ အတိအကျ စာလုံး တူမှ ဆိုတာ မဟုတ်ပါဘူး။',
      not: [['aircon repair near me', 'ပေါ်ခဲ'], ['aircon not cooling', 'မပေါ်'], ['အန္တရာယ်', 'ရှာသူ နည်းလွန်း']], notText: 'လူနည်းလွန်းရင် ကြော်ငြာ မပေါ်သလောက် ဖြစ်နိုင်ပါတယ်။ Keyword ပိုများများ လိုပါတယ်။',
      negativeText: 'Exact မှာ negative သိပ် မလိုပါဘူး။ တူတဲ့ keyword ၂ မျိုး ထားရင် phrase ထဲမှာ exact ကို negative ထည့်ပြီး ခွဲလို့ ရပါတယ်။', negatives: [['မဖြစ်မနေ', 'မလို'], ['Phrase နဲ့ တွဲရင်', '-[aircon repair]'], ['စစ်ရမယ့် အချိန်', 'တစ်ပတ် 1 ခါ']],
      searches: 160, terms: [['အတိအကျ ရိုက်သူ', 90], ['ဆက်စပ်တာ ရိုက်သူ', 10], ['မဆိုင်တာ ရိုက်သူ', 3]], result: [['သင့်တော်သူ', 'Budget နည်းသူ'], ['Bidding', 'Clicks / Conversions'], ['Budget', 'နည်းနည်းနဲ့ ရ']], resultText: 'Budget နည်းပြီး ဝယ်မယ့်သူကိုပဲ လိုချင်ရင် သုံးပါ။ ရောင်းကောင်းမှန်း သိပြီးသား keyword တွေအတွက် အကောင်းဆုံးပါ။',
    }),
  ],
  fixTitle: 'Keyword ကို ဘယ်လို ပြင်မလဲ', fixNote: 'Search terms ကို အရင် ကြည့်ပြီးမှ ပြင်ပါ။ ခန့်မှန်းပြီး မဖြုတ်ပါနဲ့။',
  fixes: [
    { sign: 'မဆိုင်တဲ့ ရှာဖွေမှုတွေ များတယ်', look: 'Search terms', fix: 'Negative keyword ထည့်ပါ။ Broad ကို phrase ပြောင်းပါ။' },
    { sign: 'Low search volume ပေါ်တယ်', look: 'Keyword status', fix: 'ပိုတိုတဲ့၊ လူပိုရိုက်တဲ့ စာလုံးနဲ့ လဲပါ။' },
    { sign: 'Quality Score နိမ့်တယ်', look: 'Quality Score', fix: 'ခေါင်းစဉ်မှာ keyword ထည့်ပါ။ အကြောင်းအရာ မတူတာတွေကို ad group ခွဲပါ။' },
  ],
};

/* -------------------------------- Bidding ------------------------------- */

const bidScenario = (g: {
  want: string; daily: number; need: [string, string][]; needText: string; strategy: number; strategyText: string; target: [string, string][]; targetText: string; how: [string, string][]; howText: string;
  people: [string, number][]; deliveryText: string; next: [string, string][]; nextText: string; outcome: Outcome;
}): Scenario => {
  const base = flow({
    want: g.want, daily: g.daily, people: g.people, outcome: g.outcome, deliveryTitle: 'လေလံပွဲတိုင်းမှာ bid ပြောင်းမယ်', deliveryText: g.deliveryText,
    goal: step('ရည်ရွယ်ချက်', 'မစခင်', 'ဘာအတွက် ငွေပေးမလဲ ဆုံးဖြတ်မယ်', "မွေးနေ့ကိတ်ရောင်းတဲ့ ဝက်ဘ်ဆိုက်အတွက် နမူနာပါ။ Bid strategy က ဘာရလဒ်ရဖို့ ဘတ်ဂျက်ကို သုံးပေးရမလဲဆိုတာ Google ကို ပြောပေးတာပါ။", options(g.strategy, 'ကလစ်အရေအတွက် ပိုရချင်တယ်', 'အော်ဒါအရေအတွက် ပိုများချင်တယ်', 'ရောင်းရငွေ ပိုများချင်တယ်')),
    type: step('လိုအပ်ချက်', 'Goals', 'မှတ်တမ်း ရှိမရှိ စစ်မယ်', g.needText, rows(...g.need)),
    middle: [
      step('Bid strategy', 'Campaign', 'Bid strategy ရွေးမယ်', g.strategyText, options(g.strategy, 'Maximize clicks', 'Maximize conversions', 'Maximize conversion value')),
      step('Target', 'Campaign', 'ကန့်သတ်ချက် ထည့်မလား ဆုံးဖြတ်မယ်', g.targetText, rows(...g.target)),
      step('ဘယ်လို တွက်လဲ', 'Google စနစ်', 'Google က bid ကို ဘယ်လို ဆုံးဖြတ်လဲ', g.howText, rows(...g.how)),
      step('နောက်တဆင့်', "ကိုယ်လုပ်ရမယ့်အပိုင်း", 'ဘယ်တော့ strategy ပြောင်းမလဲ ကြိုမှတ်မယ်', g.nextText, rows(...g.next)),
    ],
  });
  return base;
};

const bidding: Campaign = {
  name: 'Bidding', heading: 'ရွေးနည်း တဆင့်ချင်း', summary: 'ကြော်ငြာဖိုးကို ဘယ်လို ပေးမလဲ ရွေးချင်ရင်', picture: 'bid', firstChoice: 0,
  question: 'ဘယ်ရလဒ်ကို ပိုတိုးချင်ပါသလဲ။ Conversion မှတ်တမ်း ရှိမရှိပေါ် မူတည်ပါတယ်။',
  scenarios: [
    bidScenario({
      want: 'ကလစ်အရေအတွက် ပိုရချင်တယ်', daily: 10, need: [['Conversion tracking', 'မလို'], ['မှတ်တမ်း', 'မလို'], ['သင့်တော်သူ', 'အခုမှ စသူ']], needText: 'Conversion မှတ်တမ်း မလိုလို့ အကောင့် အသစ်မှာ ချက်ချင်း သုံးလို့ ရပါတယ်။',
      strategy: 0, strategyText: 'Maximize clicks က ဘတ်ဂျက် အတွင်း click အများဆုံး ရအောင် လုပ်ပါတယ်။ ဝယ်မဝယ်ကိုတော့ မကြည့်ပါဘူး။', target: [['Max. CPC bid limit', '$0.40'], ['မထားရင်', 'ဈေးကြီး click ပါနိုင်'], ['နည်းလွန်းရင်', 'မပေါ်တော့']], targetText: 'Click တစ်ခုကို အများဆုံး ဘယ်လောက် ပေးမလဲ ကန့်သတ်ထားပါ။ မထားရင် တချို့ click တွေ အရမ်း ဈေးကြီးသွားနိုင်ပါတယ်။',
      how: [['ကြည့်တာ', 'Click နိုင်ခြေ'], ['မကြည့်တာ', 'ဝယ်နိုင်ခြေ'], ['အများဆုံး', '$0.40']], howText: "ဘတ်ဂျက်အတွင်း နှိပ်သူများများရနိုင်မယ့်နေရာတွေမှာ ပိုပြပေးပါတယ်။ ဒါကြောင့် နှိပ်သူများလာပေမဲ့ ဝယ်သူလိုက်များမယ်လို့ မဆိုနိုင်ပါဘူး။",
      people: [['နှိပ်တတ်သူ', 90], ['ဝယ်တတ်သူ', 40], ['ကြည့်ရုံသူ', 35]], deliveryText: 'Click ရဖို့ ဈေးသက်သာတဲ့ ရှာဖွေမှုတွေမှာ ပိုပေါ်ပါတယ်။', next: [['ပြောင်းချိန်', 'Order ပုံမှန် ရမှ'], ['ပြောင်းရမှာ', 'Maximize conversions'], ['မပြောင်းခင်', 'Tracking စစ်ပါ']], nextText: 'ဒါက အစပိုင်း လေ့လာဖို့ပါ။ Order ပုံမှန် ရလာရင် Maximize conversions ကို ပြောင်းပါ။',
      outcome: { icon: 'click', label: 'Clicks', count: 560, per: 'Avg. CPC', text: (s, e) => `${s} သုံးပြီး click ၅၆၀ ရလို့ တစ်ခုကို ${e} ကျပါတယ်။ Order ဘယ်နှခု ရလဲပါ တွဲကြည့်ပါ။` },
    }),
    bidScenario({
      want: 'အော်ဒါအရေအတွက် ပိုများချင်တယ်', daily: 20, need: [['Conversion tracking', 'လို'], ['မှတ်တမ်း', 'ရှိရင် ပိုကောင်း'], ['သင့်တော်သူ', 'Order တန်ဖိုး တူသူ']], needText: "ဝယ်ယူမှုတွေ မှတ်တမ်းဝင်အောင် Conversion ချိတ်ထားဖို့ လိုပါတယ်။ မှတ်တမ်းမှားနေရင် Google က ကိုယ်မလိုချင်တဲ့အရာကို ရလဒ်လို့ထင်ပြီး အဲဒါများဖို့ ကြော်ငြာပြပေးသွားနိုင်ပါတယ်။",
      strategy: 1, strategyText: 'Maximize conversions က ဘတ်ဂျက် အတွင်း အော်ဒါ အရေအတွက် အများဆုံး ရအောင် လုပ်ပါတယ်။', target: [['စတုန်းက', 'Target မထား'], ['Target CPA', '$7 (2 ပတ် ကြာမှ)'], ['ဘယ်လို ရွေးမလဲ', 'ရနေတဲ့ ဈေးအတိုင်း']], targetText: "အစမှာ Target မထည့်သေးဘဲ အော်ဒါတစ်ခုရဖို့ ပျမ်းမျှဘယ်လောက်ကုန်လဲ ကြည့်ပါ။ ပြီးမှ အဲဒီဈေးနဲ့ နီးတဲ့ Target CPA သတ်မှတ်ပါ။ နိမ့်လွန်းရင် ကြော်ငြာသိပ်မပြနိုင်တော့ပါဘူး။",
      how: [['ကြည့်တာ', 'ဝယ်နိုင်ခြေ'], ['ဝယ်နိုင်ခြေ များရင်', 'Bid မြှင့်'], ['နည်းရင်', 'Bid လျှော့']], howText: 'ရှာတဲ့ စာလုံး၊ နေရာ၊ အချိန်နဲ့ device ကို ကြည့်ပြီး ဝယ်နိုင်ခြေကို တွက်ပါတယ်။',
      people: [['ဝယ်နိုင်ခြေ များသူ', 92], ['ဈေးကြည့်နေသူ', 44], ['လုပ်နည်း ရှာသူ', 8]], deliveryText: 'Click တစ်ခု ဈေးကြီးပေမဲ့ ဝယ်မယ့်သူဆိုရင် bid မြှင့်ပါတယ်။ ဒါကြောင့် CPC တက်လာတာ ပုံမှန်ပါ။', next: [['ပြောင်းချိန်', 'Order တန်ဖိုး ကွာရင်'], ['ပြောင်းရမှာ', 'Conversion value'], ['Target ပြောင်းရင်', 'နည်းနည်းချင်း']], nextText: "အော်ဒါတန်ဖိုးတွေ အများကြီးကွာရင် ရောင်းရငွေတိုးဖို့ ရှာပေးတဲ့ Strategy ကို ပြောင်းစမ်းပါ။ Target ကို တစ်ခါတည်း အများကြီး မပြောင်းပါနဲ့။",
      outcome: perConversion('bag', 40, 'order'),
    }),
    bidScenario({
      want: 'ရောင်းရငွေ ပိုများချင်တယ်', daily: 20, need: [['Conversion tracking', 'လို'], ['Order တန်ဖိုး', 'ပို့ထားရမယ်'], ['သင့်တော်သူ', 'ဈေးကွာ ပစ္စည်း']], needText: "အော်ဒါတစ်ခုချင်းရဲ့ တန်ဖိုးကို Conversion နဲ့အတူ ပို့ပေးရပါမယ်။ တန်ဖိုးမပါရင် ဘယ်ကြော်ငြာက ရောင်းရငွေပိုရလဲ Google က မသိနိုင်ပါဘူး။",
      strategy: 2, strategyText: 'Maximize conversion value က အော်ဒါ အရေအတွက် မဟုတ်ဘဲ ဝင်ငွေ စုစုပေါင်း အများဆုံး ရအောင် လုပ်ပါတယ်။', target: [['စတုန်းက', 'Target မထား'], ['Target ROAS', '350% (2 ပတ် ကြာမှ)'], ['အဓိပ္ပာယ်', '$1 သုံး $3.50 ရ']], targetText: "Target ROAS 350% က ကြော်ငြာဖိုး $1 သုံးတိုင်း $3.50 ဖိုး ရောင်းရချင်တာပါ။ ပစ္စည်းအရင်းနဲ့ တခြားကုန်ကျစရိတ်တွေ တွက်ပြီးမှ Goal ထားပါ။ မြင့်လွန်းရင် ကြော်ငြာသိပ်မပြနိုင်ပါဘူး။",
      how: [['$60 ကိတ် ဝယ်နိုင်သူ', 'Bid မြှင့်'], ['$15 ကိတ် ဝယ်နိုင်သူ', 'Bid လျှော့'], ['ကြည့်တာ', 'တန်ဖိုး × နိုင်ခြေ']], howText: "ဝယ်ဖြစ်နိုင်ခြေနဲ့ ဝယ်မယ့်တန်ဖိုးကို တွဲတွက်ပြီး Bid ပေးပါတယ်။ တန်ဖိုးများများ ဝယ်ဖြစ်နိုင်တဲ့သူဆိုရင် Bid ပိုပေးပါတယ်။",
      people: [['ကိတ်အကြီး မှာမယ့်သူ', 91], ['ကိတ်အသေး မှာမယ့်သူ', 52], ['ကြည့်ရုံသူ', 12]], deliveryText: 'Order အရေအတွက် နည်းသွားနိုင်ပေမဲ့ တစ်ခုချင်း တန်ဖိုး ပိုများပါတယ်။', next: [['Target ပြည့်ရင်', 'Budget တိုး'], ['မပြည့်ရင်', 'Target လျှော့'], ['ပြောင်းပုံ', 'နည်းနည်းချင်း']], nextText: "Target ပြည့်ပြီး အမြတ်ကျန်ရင် ဘတ်ဂျက်တိုးနိုင်ပါတယ်။ ဘတ်ဂျက်အပြည့် မသုံးနိုင်ရင် Target ကို ရဖို့ခက်လွန်းအောင် သတ်မှတ်ထားမိလား စစ်ပါ။",
      outcome: perValue(30, 1060),
    }),
  ],
  fixNote: 'Budget၊ target ပြောင်းတာက learning ပြန်မစပါဘူး။ Strategy ပြောင်းတာ၊ conversion goal ပြောင်းတာက ပြန်စပါတယ်။',
  fixes: [
    { sign: 'ငွေ မသုံးနိုင်ဘူး', look: 'Target CPA / ROAS', fix: "Target ကို လက်ရှိရလဒ်နဲ့ နီးအောင် ပြန်ညှိပါ။ လိုရင် ခဏဖြုတ်ထားပြီး စမ်းကြည့်ပါ။" },
    { sign: 'Order တစ်ခု ဈေးကြီးတယ်', look: 'Cost / conv.', fix: 'Search terms ကို စစ်ပြီး မသက်ဆိုင်တဲ့ ရှာဖွေမှုတွေကို အရင်ဖယ်ပါ။ ပြီးမှ Target CPA ထည့်ပါ။' },
    { sign: 'Limited by budget ပေါ်တယ်', look: 'Campaign status', fix: 'အမြတ် ကျန်နေရင် ဘတ်ဂျက် တိုးပါ။ မကျန်ရင် keyword နဲ့ နေရာကို ကျဉ်းပါ။' },
  ],
};

export const googleTopics = { account, conversion, search, keywords, shopping, video, display, demandgen, pmax, app, bidding };
export type GoogleTopicId = keyof typeof googleTopics;
