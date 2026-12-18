/*
 * What <CampaignExplorer /> shows: the list, its groups and the "where do I
 * start" questions. Edit the questions here. An answer leads to another
 * question's key or to a result.
 */
import { campaigns } from './campaigns';
import type { Campaign, CampaignId } from './campaigns';
import { googleTopics } from './google';
import type { GoogleTopicId } from './google';
import { tiktokTopics } from './tiktok';
import type { TiktokTopicId } from './tiktok';

/** A topic to open, optionally with one of its scenarios already picked. */
export interface Stop<Id extends string = string> { id: Id; scenario?: number }
export interface Result<Id extends string = string> { why: string; path: Stop<Id>[] }
export interface Question<Id extends string = string> { ask: string; answers: [label: string, next: string | Result<Id>][] }

export interface Guide<Id extends string = string> {
  /** Page title: the first part is shown in the accent colour. */
  title: [string, string];
  accent: string;
  /** Something to know before reading anything else. */
  notice?: { title: string; text: string };
  topics: Record<Id, Campaign>;
  stages: { title: string; note: string; ids: Id[] }[];
  /** Starts at the key `start`. */
  questions: Record<string, Question<Id>>;
}

/* --------------------------------- Meta --------------------------------- */

type MetaStop = Stop<CampaignId>;
const SETUP: MetaStop = { id: 'business' };
const PIXEL: MetaStop = { id: 'pixel' };

const meta: Guide<CampaignId> = {
  title: ['Meta Ads campaign', '၆ မျိုးနဲ့ သိသင့်တာ ၇ ခု'],
  accent: '#244f28',
  topics: campaigns,
  stages: [
    { title: "အရင်ပြင်ဆင်ထားဖို့", note: "ပထမဆုံး ကြော်ငြာမဖန်တီးခင် လုပ်ထားဖို့", ids: ['business', 'pixel'] },
    { title: "လုပ်ငန်းကို လူသိလာအောင် လုပ်မယ်", note: "ကိုယ့်လုပ်ငန်းကို မသိသေးတဲ့သူတွေကို မိတ်ဆက်ဖို့", ids: ['awareness'] },
    { title: "စိတ်ဝင်စားပြီး လာမေးစေချင်တယ်", note: "ဝင်ကြည့်သူနဲ့ စာလာမေးသူ ပိုရဖို့", ids: ['traffic', 'engagement'] },
    { title: "ဝယ်မယ့်သူ ရှာမယ်", note: "ဖောင်ဖြည့်သူ၊ အက်ပ်ထည့်သွင်းသူနဲ့ အော်ဒါရဖို့", ids: ['leads', 'app', 'sales'] },
    { title: "ရလဒ်ပိုကောင်းအောင် ပြင်မယ်", note: "ဘယ်နေရာကို ပြောင်းစမ်းမလဲ သိဖို့", ids: ['retargeting', 'catalog', 'abtest', 'bidding'] },
    { title: 'ကြော်ငြာ ငြင်းပယ်မခံရအောင်', note: "ကြော်ငြာမဖန်တီးခင် မူဝါဒနဲ့ ကိုက်လား စစ်ဖို့", ids: ['special'] },
  ],
  questions: {
    start: {
      ask: "Meta Ads နဲ့ ကြော်ငြာဖန်တီးဖူးလား",
      answers: [['အခုမှ စလေ့လာမှာပါ', 'want'], ["ဖန်တီးနေပြီ၊ ရလဒ်ပိုကောင်းချင်တယ်", 'problem']],
    },
    want: {
      ask: "အခု အဓိက ဘာလိုချင်တာလဲ",
      answers: [
        ["အော်ဒါ ပိုရချင်တယ်", 'shop'],
        ["Like / Comment နဲ့ စာလာမေးသူ လိုချင်တယ်", { why: 'စာလာမေးသူ ရဖို့ Engagement campaign က အလွယ်ဆုံး စနိုင်ပါတယ်။ Website မလိုပါဘူး။', path: [SETUP, { id: 'engagement', scenario: 2 }] }],
        ["စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် လိုချင်တယ်", { why: 'နာမည်နဲ့ ဖုန်းနံပါတ် စုဖို့ Leads campaign က ကိုက်ပါတယ်။ Facebook form သုံးရင် ဝက်ဘ်ဆိုက် မလိုပါဘူး။', path: [SETUP, { id: 'leads' }] }],
        ["ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", { why: "ဝက်ဘ်ဆိုက်ကို လူဝင်ကြည့်ဖို့ Traffic ကို သုံးနိုင်ပါတယ်။ Pixel ချိတ်ထားရင် ဝင်ကြည့်ပြီး ဘာဆက်လုပ်လဲဆိုတာပါ မှတ်တမ်းကြည့်လို့ရပါတယ်။", path: [SETUP, PIXEL, { id: 'traffic' }] }],
        ["လုပ်ငန်းကို လူပိုသိစေချင်တယ်", { why: "ကိုယ့်လုပ်ငန်းကို လူသိပြီး မှတ်မိစေချင်ရင် Awareness ကို သုံးနိုင်ပါတယ်။", path: [SETUP, { id: 'awareness' }] }],
        ["အက်ပ်ကို လူပိုဒေါင်းလုဒ်လုပ်စေချင်တယ်", { why: 'အက်ပ်ကို ဒေါင်းလုဒ်လုပ်စေချင်ရင် App promotion campaign ကို သုံးပါ။', path: [SETUP, { id: 'app' }] }],
      ],
    },
    shop: {
      ask: "အခု ဘယ်ကနေ အော်ဒါယူနေတာလဲ",
      answers: [
        ['ကိုယ်ပိုင်ဝက်ဘ်ဆိုက်', { why: 'Website မှာ ရောင်းရင် Pixel ကို အရင်တပ်ပါ။ ဒါမှ Sales campaign က တကယ် ဝယ်မယ့်သူကို ရှာပေးနိုင်ပါတယ်။', path: [SETUP, PIXEL, { id: 'sales' }] }],
        ['Messenger၊ Page chat', { why: 'Order မှတ်တမ်း မရှိသေးရင် စာလာမေးသူ ရှာတဲ့ Engagement နဲ့ အရင်စပါ။ Order ပုံမှန်ရလာမှ Sales ကို ပြောင်းပါ။', path: [SETUP, { id: 'engagement', scenario: 2 }, { id: 'sales', scenario: 2 }] }],
        ["အပြင်မှာ ဆိုင်ဖွင့်ထားတယ်", { why: 'ဆိုင်အနီးက လူတွေကို Awareness နဲ့ အရင်သိစေပြီး၊ နေရာနဲ့ ဈေးနှုန်း လာမေးဖို့ Engagement ကို တွဲသုံးပါ။', path: [SETUP, { id: 'awareness' }, { id: 'engagement', scenario: 2 }] }],
      ],
    },
    problem: {
      ask: "အခု ဘာအခက်အခဲ ဖြစ်နေတာလဲ",
      answers: [
        ['ကြည့်ပြီး မဝယ်ကြဘူး', { why: "စိတ်ဝင်စားပြီး မဝယ်သေးတဲ့သူတွေကို ပြန်ပြဖို့ Retargeting ကို သုံးနိုင်ပါတယ်။", path: [{ id: 'retargeting' }] }],
        ['ကြော်ငြာဖိုး ကြီးနေတယ်', { why: 'ဘယ်ကြော်ငြာ ပိုသက်သာလဲ A/B test နဲ့ အရင်ရှာပါ။ ပြီးမှ bid strategy နဲ့ ဈေးကို ထိန်းပါ။', path: [{ id: 'abtest' }, { id: 'bidding', scenario: 1 }] }],
        ["ဘယ်ကြော်ငြာ ပိုကောင်းလဲ မသိဘူး", { why: 'ခန့်မှန်းမယ့်အစား A/B test နဲ့ တစ်ချက်ချင်း စမ်းပါ။', path: [{ id: 'abtest' }] }],
        ["ရောင်းတဲ့ပစ္စည်း အမျိုးအစားများတယ်", { why: "Catalog သုံးရင် ပစ္စည်းတစ်ခုချင်း ကြော်ငြာဖန်တီးစရာမလိုဘဲ လူတစ်ယောက်စီနဲ့ ကိုက်တာကို ရွေးပြပေးပါတယ်။ Pixel ချိတ်ထားဖို့ လိုပါတယ်။", path: [PIXEL, { id: 'catalog' }] }],
        ["ဘယ်ကြော်ငြာက အော်ဒါရလဲ မသိဘူး", { why: "ဝက်ဘ်ဆိုက်မှာ ရတဲ့အော်ဒါက ကြော်ငြာရလဒ်ထဲ မပေါ်ရင် Pixel မှတ်တမ်းဝင်လား အရင်စစ်ပါ။", path: [PIXEL, { id: 'sales' }] }],
        ['ကြော်ငြာ ငြင်းပယ်ခံရတယ်', { why: 'အိမ်ရာ၊ အလုပ်အကိုင်၊ ငွေကြေးဝန်ဆောင်မှု ဒါမှမဟုတ် နိုင်ငံရေးဆိုင်ရာ ကြော်ငြာဆိုရင် သက်ဆိုင်ရာ အထူးမူဝါဒကို အရင်စစ်ပါ။ အခြားကြော်ငြာဖြစ်ရင် Ads Manager မှာ ဖော်ပြထားတဲ့ ငြင်းပယ်ရတဲ့အကြောင်းရင်းကို ဖတ်ပါ။', path: [{ id: 'special' }] }],
      ],
    },
  },
};
export const metaGuide: Guide = meta;

/* -------------------------------- Google -------------------------------- */

const ACCOUNT: Stop<GoogleTopicId> = { id: 'account' };
const CONVERSION: Stop<GoogleTopicId> = { id: 'conversion' };
const KEYWORDS: Stop<GoogleTopicId> = { id: 'keywords', scenario: 1 }; // phrase match, the one to start with
const ORDERS: Stop<GoogleTopicId> = { id: 'conversion', scenario: 1 };

const google: Guide<GoogleTopicId> = {
  title: ['Google Ads campaign', '၇ မျိုးနဲ့ သိသင့်တာ ၄ ခု'],
  accent: '#244f28',
  notice: {
    title: "Google Ads မှာ မြန်မာစာကို မပံ့ပိုးသေးပါဘူး",
    text: "Google Ads ရဲ့ ဘာသာစကားစာရင်းမှာ မြန်မာစာ မပါသေးပါဘူး (၂၀၂၆ ဒီဇင်ဘာ)။ မြန်မာလိုဆို ပယ်ခံရနိုင်လို့ ကြော်ငြာနဲ့ ဝက်ဘ်ဆိုက် ၂ ခုလုံး အင်္ဂလိပ်လို ပြင်ထားပါ။ မြန်မာလိုပဲ ရောင်းချင်ရင် Meta Ads ကို စဉ်းစားပါ။",
  },
  topics: googleTopics,
  stages: [
    { title: "အရင်ပြင်ဆင်ထားဖို့", note: "ပထမဆုံး ကြော်ငြာမဖန်တီးခင် လုပ်ထားဖို့", ids: ['account', 'conversion'] },
    { title: "ရှာနေတဲ့သူတွေကို ကြော်ငြာပြမယ်", note: "Google မှာ ကိုယ့်ပစ္စည်းနဲ့ ဝန်ဆောင်မှုကို ရှာနေသူတွေကို ပြဖို့", ids: ['search', 'keywords', 'shopping'] },
    { title: "လုပ်ငန်းကို လူပိုသိလာအောင် လုပ်မယ်", note: "ဗီဒီယိုနဲ့ ဝက်ဘ်ဆိုက်ကြည့်နေသူတွေကို မိတ်ဆက်ဖို့", ids: ['video', 'display', 'demandgen'] },
    { title: "နေရာစုံမှာ ကြော်ငြာပြမယ်", note: "ဘယ်နေရာမှာ ပြမလဲ Google က ရွေးပေးဖို့", ids: ['pmax', 'app'] },
    { title: "ရလဒ်ပိုကောင်းအောင် ပြင်မယ်", note: "ဘယ်နေရာကို ပြောင်းစမ်းမလဲ သိဖို့", ids: ['bidding'] },
  ],
  questions: {
    start: {
      ask: "Google Ads နဲ့ ကြော်ငြာဖန်တီးဖူးလား",
      answers: [['အခုမှ စလေ့လာမှာပါ', 'want'], ["ဖန်တီးနေပြီ၊ ရလဒ်ပိုကောင်းချင်တယ်", 'problem']],
    },
    want: {
      ask: "အခု အဓိက ဘာလိုချင်တာလဲ",
      answers: [
        ["အော်ဒါ ပိုရချင်တယ်", 'shop'],
        ["ဖုန်းဆက်မေးတဲ့သူ ပိုများချင်တယ်", { why: "ကိုယ့်ဝန်ဆောင်မှုကို ရှာပြီး ဖုန်းဆက်မေးမယ့်သူတွေ ရဖို့ Search ကို သုံးနိုင်ပါတယ်။ ဖုန်းဆက်တာ မှတ်တမ်းဝင်ဖို့ Conversion tracking အရင်ချိတ်ပါ။", path: [ACCOUNT, CONVERSION, KEYWORDS, { id: 'search' }] }],
        ["ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", { why: 'ကိုယ့်အကြောင်းအရာကို ရှာနေသူဆီ Search နဲ့ ပြပါ။ Keyword ကောင်းမှ မဆိုင်တဲ့ click မပါမှာပါ။', path: [ACCOUNT, KEYWORDS, { id: 'search', scenario: 2 }] }],
        ['လုပ်ငန်းအမည်ကို လူပိုသိစေချင်တယ်', { why: 'လူများများ မြင်ပြီး မှတ်မိဖို့ YouTube ပေါ်က Video campaign က ကိုက်ပါတယ်။ ဗီဒီယို တစ်ခု အရင်လိုပါတယ်။', path: [ACCOUNT, { id: 'video' }] }],
        ["အက်ပ်ကို လူပိုဒေါင်းလုဒ်လုပ်စေချင်တယ်", { why: 'အက်ပ်ကို ဒေါင်းလုဒ်လုပ်စေချင်ရင် App campaign ကို သုံးပါ။ App က Play Store ဒါမှမဟုတ် App Store မှာ ရှိပြီးသား ဖြစ်ရပါမယ်။', path: [ACCOUNT, { id: 'app' }] }],
      ],
    },
    shop: {
      ask: "ဘာမျိုးရောင်းတာလဲ",
      answers: [
        ["လူတွေ ရှာပြီးမှ ဝယ်လေ့ရှိတဲ့ပစ္စည်း", { why: "ဝယ်ဖို့ ရှာနေပြီးသားသူတွေကို ပြချင်ရင် Search နဲ့ စနိုင်ပါတယ်။ အော်ဒါတွေ ရေတွက်နိုင်ဖို့ Conversion tracking အရင်ချိတ်ပါ။", path: [ACCOUNT, ORDERS, KEYWORDS, { id: 'search', scenario: 1 }] }],
        ["ပုံနဲ့ ဗီဒီယိုမြင်မှ စိတ်ဝင်စားမယ့်ပစ္စည်း", { why: 'အသစ်အဆန်း၊ အလှအပဆိုရင် လူတွေ မရှာတတ်သေးပါဘူး။ ပုံနဲ့ ဗီဒီယို ပြတဲ့ Demand Gen က ကိုက်ပါတယ်။', path: [ACCOUNT, ORDERS, { id: 'demandgen' }] }],
        ['ပစ္စည်း အမျိုးအစား များတယ်', { why: 'ပုံနဲ့ ဈေးနှုန်း တန်းပြတဲ့ Shopping က ကိုက်ပါတယ်။ မြန်မာက Merchant Center စာရင်းမှာ မပါသေးလို့ ရောင်းမယ့် နိုင်ငံကို အရင်စစ်ပါ။', path: [ACCOUNT, ORDERS, { id: 'shopping' }] }],
        ["အပြင်မှာ ဆိုင်ဖွင့်ထားတယ်", { why: 'ဆိုင်အနီးက လူတွေကို Maps နဲ့ Search မှာ ပြဖို့ Performance Max က ကိုက်ပါတယ်။ Google Business Profile ဖွင့်ထားဖို့ လိုပါတယ်။', path: [ACCOUNT, { id: 'pmax', scenario: 2 }] }],
        ['ဝက်ဘ်ဆိုက်မရှိသေးဘူး', { why: 'Google ကြော်ငြာ အများစုက ဝက်ဘ်ဆိုက် လိုပါတယ်။ Facebook Page ပဲ ရှိရင် Meta ရဲ့ Engagement campaign နဲ့ စတာက ပိုလွယ်ပါတယ်။ Account ကိုတော့ ကြိုဖွင့်ထားလို့ ရပါတယ်။', path: [ACCOUNT] }],
      ],
    },
    problem: {
      ask: "အခု ဘာအခက်အခဲ ဖြစ်နေတာလဲ",
      answers: [
        ['Click များပြီး မဝယ်ကြဘူး', { why: "Conversion တွေ မှန်မှန်မှတ်တမ်းဝင်လား အရင်စစ်ပါ။ ပြီးရင် ဝယ်မယ့်သူတွေ ရှာလေ့ရှိတဲ့ Keyword တွေကို ရွေးချန်ထားပါ။", path: [ORDERS, { id: 'keywords', scenario: 2 }] }],
        ["တစ်ချက်နှိပ်ဖို့ ကြော်ငြာဖိုးများနေတယ်", { why: 'မဆိုင်တဲ့ ရှာဖွေမှုတွေကို အရင်ဖယ်ပါ။ ပြီးမှ bid ကို ထိန်းပါ။', path: [{ id: 'keywords', scenario: 1 }, { id: 'bidding' }] }],
        ['ကြော်ငြာ မပေါ်ဘူး', { why: 'မြန်မာလို ကြော်ငြာ၊ ဝက်ဘ်ဆိုက် ဖြစ်နေရင် ပယ်ခံရနိုင်ပါတယ်။ ငွေပေးချေမှုနဲ့ အတည်ပြုချက်ကိုပါ စစ်ပြီးမှ keyword ကျဉ်းလွန်းသလား ကြည့်ပါ။', path: [ACCOUNT, KEYWORDS] }],
        ["ကိုယ့်ပစ္စည်းနဲ့ မဆိုင်တဲ့သူတွေ ဝင်လာတယ်", { why: 'Search terms မှာ လူတွေ တကယ် ဘာရိုက်လဲ ကြည့်ပြီး negative keyword ထည့်ပါ။', path: [{ id: 'keywords', scenario: 1 }] }],
        ["ဘယ်ကြော်ငြာက အော်ဒါရလဲ မသိဘူး", { why: 'Website က အော်ဒါတွေ Google Ads မှာ မပေါ်ရင် conversion tracking ကို အရင်စစ်ပါ။', path: [ORDERS] }],
        ["အဆင်ပြေနေပြီ၊ ဘတ်ဂျက်တိုးပြီး ဆက်ချဲ့ချင်တယ်", { why: "အော်ဒါပုံမှန်ရလာရင် ရောင်းရငွေတိုးဖို့ ရှာပေးတဲ့ Bidding ကို ပြောင်းစမ်းနိုင်ပါတယ်။ ပြီးမှ Performance Max နဲ့ နေရာပိုစုံအောင် ချဲ့ကြည့်ပါ။", path: [{ id: 'bidding', scenario: 2 }, { id: 'pmax' }] }],
      ],
    },
  },
};
export const googleGuide: Guide = google;

/* -------------------------------- TikTok -------------------------------- */

type TiktokStop = Stop<TiktokTopicId>;
const SHOP_ACCOUNT: TiktokStop = { id: 'account', scenario: 0 };
const CREATOR: TiktokStop = { id: 'account', scenario: 1 };
const ADS_MANAGER: TiktokStop = { id: 'account', scenario: 2 };
const VIDEO: TiktokStop = { id: 'video' };
const TT_PIXEL: TiktokStop = { id: 'pixel' };

const tiktok: Guide<TiktokTopicId> = {
  title: ['TikTok Ads', 'Promote နဲ့ campaign ၇ မျိုး'],
  accent: '#244f28',
  notice: {
    title: 'မြန်မာမှာ Promote ကိုပဲ သုံးလို့ ရပါသေးတယ်',
    text: 'TikTok မူဝါဒမှာ မြန်မာကို "Promote ကိုပဲ ခွင့်ပြုတဲ့ နိုင်ငံ" အဖြစ် ဖော်ပြထားပါတယ် (၂၀၂၆ ဒီဇင်ဘာ စစ်ထားတာ)။ Promote က TikTok app ထဲက ကြော်ငြာ ခလုတ်ပါ။ Ads Manager campaign ၇ မျိုးက ထိုင်းလို ရတဲ့ နိုင်ငံမှာ လုပ်ငန်း ရှိသူအတွက်ပါ။ နောက်ပိုင်း ပြောင်းနိုင်လို့ ကိုယ့်အကောင့်မှာပါ စစ်ကြည့်ပါ။',
  },
  topics: tiktokTopics,
  stages: [
    { title: "အရင်ပြင်ဆင်ထားဖို့", note: "ကြော်ငြာဖိုးမသုံးခင် လုပ်ထားဖို့", ids: ['account', 'video'] },
    { title: 'Promote', note: 'မြန်မာမှာ သုံးလို့ရတဲ့ နည်း', ids: ['promote-views', 'promote-leads', 'promote-sales'] },
    { title: "လုပ်ငန်းကို လူသိလာအောင် လုပ်မယ်", note: 'Ads Manager ရတဲ့ နိုင်ငံ', ids: ['reach', 'videoviews'] },
    { title: "စိတ်ဝင်စားပြီး လာမေးစေချင်တယ်", note: 'Ads Manager ရတဲ့ နိုင်ငံ', ids: ['traffic', 'community'] },
    { title: "ဝယ်မယ့်သူ ရှာမယ်", note: 'Ads Manager ရတဲ့ နိုင်ငံ', ids: ['leads', 'app', 'sales'] },
    { title: "ရလဒ်ပိုကောင်းအောင် ပြင်မယ်", note: 'Ads Manager နဲ့ တွဲသုံးတာ', ids: ['spark', 'pixel'] },
  ],
  questions: {
    start: {
      ask: "ဘယ်နိုင်ငံကလူတွေကို ရောင်းချင်တာလဲ",
      answers: [['မြန်မာ', 'myanmar'], ['ထိုင်းအပါအဝင် အခြားနိုင်ငံများ', 'abroad'], ["ဖန်တီးနေပြီ၊ အခက်အခဲဖြစ်နေတယ်", 'problem']],
    },
    myanmar: {
      ask: "အခု အဓိက ဘာလိုချင်တာလဲ",
      answers: [
        ["Chat မှာ လာမေးပြီး အော်ဒါမှာစေချင်တယ်", { why: 'မြန်မာမှာ chat နဲ့ ရောင်းတာ များလို့ Promote ရဲ့ Get leads က အကိုက်ဆုံးပါ။ Business Account လိုပါတယ်။', path: [SHOP_ACCOUNT, VIDEO, { id: 'promote-leads', scenario: 0 }] }],
        ['ဖုန်းဆက်စေချင်တယ်', { why: "ကြော်ငြာမြင်ပြီး တန်းဖုန်းဆက်မေးလို့ရအောင် ပြင်ထားပါ။ ဒီ Goal သုံးဖို့ Business Account လိုပါတယ်။", path: [SHOP_ACCOUNT, { id: 'promote-leads', scenario: 1 }] }],
        ["လုပ်ငန်းကို လူပိုသိစေချင်တယ်", { why: 'အကောင်းဆုံး ဗီဒီယို ၁ ပုဒ်ကို Promote လုပ်ပြီး ကြည့်သူ တိုးပါ။', path: [SHOP_ACCOUNT, VIDEO, { id: 'promote-views', scenario: 0 }] }],
        ['Follower တိုးချင်တယ်', { why: 'ပရိသတ်ကြိုက်တဲ့ ဗီဒီယိုပုံစံကို အရင်ရှာပြီးမှ follower တိုးဖို့ ရည်ရွယ်တဲ့ Promote ကို သုံးပါ။', path: [CREATOR, { id: 'video', scenario: 1 }, { id: 'promote-views', scenario: 1 }] }],
        ["ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", { why: 'Pixel မလိုဘဲ စလို့ရတဲ့ More website visits ကို သုံးပါ။', path: [SHOP_ACCOUNT, { id: 'promote-sales', scenario: 0 }] }],
        ['LIVE ကြည့်သူ လိုချင်တယ်', { why: 'LIVE ကို Promote လုပ်ဖို့ follower ၁,၀၀၀ လိုပါတယ်။ မပြည့်သေးရင် follower ကို အရင် တိုးပါ။', path: [{ id: 'promote-views', scenario: 1 }, { id: 'promote-sales', scenario: 2 }] }],
      ],
    },
    abroad: {
      ask: "အဲဒီနိုင်ငံမှာ တရားဝင်မှတ်ပုံတင်ထားတဲ့ လုပ်ငန်းရှိလား",
      answers: [['ရှိတယ်', 'objective'], ['မရှိသေးဘူး', { why: "Ads Manager အကောင့်ဖွင့်မယ့်နိုင်ငံအတွက် ဘာတွေလိုလဲ အရင်ကြည့်ပါ။ အကောင့်ငှားတာ၊ ဝယ်တာ မလုပ်ပါနဲ့။ လောလောဆယ် Promote နဲ့ စမ်းနိုင်ပါတယ်။", path: [ADS_MANAGER, { id: 'promote-views', scenario: 0 }] }]],
    },
    objective: {
      ask: "အခု အဓိက ဘာလိုချင်တာလဲ",
      answers: [
        ["ဝက်ဘ်ဆိုက်မှာ ဝယ်သူရချင်တယ်", { why: 'ဝယ်သူကို ရေတွက်နိုင်ဖို့ Pixel ကို အရင် တပ်ပြီးမှ Sales campaign စပါ။', path: [ADS_MANAGER, TT_PIXEL, { id: 'sales', scenario: 0 }] }],
        ["စိတ်ဝင်စားသူတွေရဲ့ နာမည်နဲ့ ဖုန်းနံပါတ် လိုချင်တယ်", { why: 'TikTok form သုံးရင် ဝက်ဘ်ဆိုက် မလိုလို့ အလွယ်ဆုံးပါ။', path: [ADS_MANAGER, { id: 'leads', scenario: 0 }] }],
        ["ဝက်ဘ်ဆိုက်ကို လူပိုဝင်ကြည့်စေချင်တယ်", { why: 'Pixel တပ်ထားရင် စာမျက်နှာ ပွင့်တဲ့အထိ ရောက်သူကို ရှာခိုင်းလို့ ရပါတယ်။', path: [ADS_MANAGER, TT_PIXEL, { id: 'traffic', scenario: 0 }] }],
        ['လုပ်ငန်းအမည်ကို လူပိုသိစေချင်တယ်', { why: 'လူအများဆုံး မြင်စေချင်ရင် Reach၊ ဗီဒီယို ကြည့်စေချင်ရင် Video views ကို သုံးပါ။', path: [ADS_MANAGER, { id: 'reach' }, { id: 'videoviews' }] }],
        ['Follower တိုးချင်တယ်', { why: 'တင်ပြီးသား ပို့စ်ကို Spark Ads အဖြစ် သုံးရင် ကြော်ငြာကနေ follow လုပ်လို့ ရပါတယ်။', path: [ADS_MANAGER, { id: 'spark', scenario: 0 }, { id: 'community', scenario: 0 }] }],
        ["အက်ပ်ကို လူပိုဒေါင်းလုဒ်လုပ်စေချင်တယ်", { why: 'အက်ပ်ကို ဒေါင်းလုဒ်လုပ်စေချင်ရင် App promotion ကို သုံးပါ။', path: [ADS_MANAGER, { id: 'app', scenario: 0 }] }],
      ],
    },
    problem: {
      ask: "အခု ဘာအခက်အခဲ ဖြစ်နေတာလဲ",
      answers: [
        ['Promote ခလုတ် မှိန်နေတယ်', { why: 'ခလုတ်ကို နှိပ်ရင် အကြောင်းရင်း ပြပါတယ်။ များသောအားဖြင့် သီချင်း ဒါမှမဟုတ် Privacy ကြောင့်ပါ။', path: [SHOP_ACCOUNT, VIDEO] }],
        ["ကြည့်သူများပေမဲ့ မဝယ်ကြဘူး", { why: "ဗီဒီယိုကြည့်သူ ရှာတဲ့ Goal ကို ရွေးထားတာ ဖြစ်နိုင်ပါတယ်။ စာလာမေးသူ ရှာတဲ့ Goal နဲ့ ပြောင်းစမ်းကြည့်ပါ။", path: [{ id: 'promote-leads', scenario: 0 }, { id: 'video', scenario: 0 }] }],
        ['ချက်ချင်း ကျော်သွားကြတယ်', { why: 'Budget မတိုးခင် ပထမ ၃ စက္ကန့်ကို ပြန်ရိုက်ပါ။', path: [{ id: 'video', scenario: 1 }] }],
        ["ဘယ်ကြော်ငြာက အော်ဒါရလဲ မသိဘူး", { why: "Ads Manager သုံးလို့ရရင် Pixel ချိတ်ပြီး အော်ဒါတွေ မှတ်တမ်းတင်ပါ။ မရသေးရင် ဝယ်သူကို “TikTok ကနေ သိလာတာလား” လို့ မေးပြီး စာရင်းမှတ်ထားနိုင်ပါတယ်။", path: [TT_PIXEL] }],
        ["အဆင်ပြေနေပြီ၊ ဘတ်ဂျက်တိုးပြီး ဆက်ချဲ့ချင်တယ်", { why: 'Ads Manager ရတဲ့ နိုင်ငံမှာဆို ကောင်းတဲ့ ပို့စ်ကို Spark Ads လုပ်ပြီး Sales မှာ Smart+ စမ်းပါ။ မြန်မာမှာဆို ကောင်းတဲ့ ဗီဒီယို ပုံစံကို ထပ်ရိုက်ပြီး Promote ဆက်လုပ်ပါ။', path: [{ id: 'spark' }, { id: 'sales', scenario: 1 }, VIDEO] }],
      ],
    },
  },
};
export const tiktokGuide: Guide = tiktok;
