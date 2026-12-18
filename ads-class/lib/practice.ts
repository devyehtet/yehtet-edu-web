import type { Step } from './campaigns';

/*
 * What a student needs to do a lesson in a real account: where to go, what to
 * have ready, which button opens each part, and how to stop before paying.
 *
 * Drafts: Meta saves one on Close (facebook.com/business/help/924725087904232),
 * Google while you build (support.google.com/google-ads/answer/9510373),
 * TikTok as soon as an objective is chosen (ads.tiktok.com campaign-set-up).
 */
export interface Practice {
  /** Where the work is done. No url means a phone app. */
  tool: { name: string; url?: string };
  /** Lessons to finish first: [topic, example to open, examples of this lesson that can do without it]. */
  needs: [topic: string, example?: number, notFor?: number[]][];
  /** Shown above the steps. */
  safe: string;
  /** Shown on the Publish or Pay step. */
  stop?: string;
  /** How to reach a part of the form, shown on its first step. */
  open?: Record<string, string>;
}

const SETUP_SAFE = "စကားဝှက်၊ အတည်ပြုကုဒ်နဲ့ ကတ်နံပါတ်ကို ဆရာနဲ့ သူငယ်ချင်း အပါအဝင် ဘယ်သူ့ကိုမှ မပေးပါနဲ့။ သက်ဆိုင်ရာဝက်ဘ်ဆိုက်နဲ့ အက်ပ်ထဲမှာ ကိုယ်တိုင်ပဲ ဖြည့်ပါ။";
const READ_SAFE = "ဒီသင်ခန်းစာကို လိုက်လုပ်ဖို့ ကြော်ငြာဖိုးသုံးစရာ မလိုပါဘူး။ ပြထားတဲ့အဆင့်တွေကို ကိုယ့်အကောင့်မှာ လိုက်စမ်းကြည့်ပါ။";
const draftSafe = (button: string) => `လေ့ကျင့်ရုံဆိုရင် ${button} မနှိပ်ပါနဲ့။ ကြော်ငြာစပြရင် ငွေစကုန်ပါမယ်။`;

const ADS_MANAGER = { name: 'Meta Ads Manager', url: 'https://adsmanager.facebook.com' };
const GOOGLE_ADS = { name: 'Google Ads', url: 'https://ads.google.com' };
const TIKTOK_ADS = { name: 'TikTok Ads Manager', url: 'https://ads.tiktok.com' };
const TIKTOK_APP = { name: 'TikTok app' };

const metaCampaign = (...extra: Practice['needs']): Practice => ({
  tool: ADS_MANAGER, needs: [['business'], ...extra], safe: draftSafe('Publish'),
  stop: "လေ့ကျင့်ရုံဆိုရင် Publish မနှိပ်ဘဲ Close ကို နှိပ်ပါ။ ဖြည့်ထားတာတွေကို Draft အဖြစ် သိမ်းထားပေးပါတယ်။ ကြော်ငြာမပြသေးလို့ ငွေမကုန်ပါဘူး။",
  open: { Campaign: 'Ads Manager ကို ဖွင့်ပြီး Create ကို နှိပ်ပါ။ Objective ရွေးပြီးရင် Continue နှိပ်ပါ။', 'Ad set': 'Next ကို နှိပ်ရင် Ad set စာမျက်နှာ ရောက်ပါတယ်။', Ad: 'Next ကို နှိပ်ရင် Ad စာမျက်နှာ ရောက်ပါတယ်။' },
});
const googleCampaign = (...extra: Practice['needs']): Practice => ({
  tool: GOOGLE_ADS, needs: [['account'], ...extra], safe: draftSafe('Publish'),
  stop: "လေ့ကျင့်ရုံဆိုရင် Publish မနှိပ်ဘဲ ထွက်ပါ။ Draft အလိုအလျောက် သိမ်းထားပေးပါတယ်။ Campaigns စာရင်းအပေါ်က Resume နဲ့ ပြန်ဝင်ပြီး ဆက်လုပ်နိုင်ပါတယ်။",
  open: { Campaign: 'Campaigns ကို ဖွင့်ပြီး ကို နှိပ်ပါ။ New campaign ကို ရွေးပါ။ Objective နဲ့ အမျိုးအစား ရွေးပြီးရင် Continue နှိပ်ပါ။' },
});
const tiktokCampaign = (...extra: Practice['needs']): Practice => ({
  tool: TIKTOK_ADS, needs: [['account', 3], ...extra], safe: draftSafe('Publish'),
  stop: "လေ့ကျင့်ရုံဆိုရင် Publish မနှိပ်ဘဲ ထွက်ပါ။ Draft အလိုအလျောက် သိမ်းထားပေးပါတယ်။ Campaign စာရင်းထဲက Edit draft နဲ့ ပြန်ဝင်ပြီး ဆက်လုပ်နိုင်ပါတယ်။",
  open: { Campaign: 'Campaign ကို ဖွင့်ပြီး Create ကို နှိပ်ပါ။ Objective ရွေးပြီးရင် Continue နှိပ်ပါ။', 'Ad group': 'Continue ကို နှိပ်ရင် Ad group အပိုင်း ရောက်ပါတယ်။', Ad: 'Ad group ပြီးရင် Ad အပိုင်းကို ဆက်သွားပါ။' },
});
const promote: Practice = {
  tool: TIKTOK_APP, needs: [['account'], ['video']], safe: draftSafe('Pay'),
  stop: 'လေ့ကျင့်ရုံဆိုရင် စုစုပေါင်းကို ကြည့်ပြီး Pay မနှိပ်ဘဲ ပြန်ထွက်ပါ။ ငွေ မကုန်ပါဘူး။',
};

export const practice: Record<string, Record<string, Practice>> = {
  meta: {
    business: { tool: { name: 'Meta Business Suite', url: 'https://business.facebook.com' }, needs: [], safe: SETUP_SAFE },
    pixel: { tool: { name: 'Events Manager', url: 'https://business.facebook.com/events_manager2' }, needs: [['business']], safe: SETUP_SAFE },
    awareness: metaCampaign(), traffic: metaCampaign(['pixel', 1, [2, 3]]), engagement: metaCampaign(), leads: metaCampaign(['pixel', 1, [1, 2]]), app: metaCampaign(),
    sales: metaCampaign(['pixel', 1, [3]]), retargeting: metaCampaign(['pixel', 1, [2]]), catalog: metaCampaign(['pixel']), bidding: metaCampaign(['sales']), special: metaCampaign(),
    abtest: { ...metaCampaign(['engagement']), open: undefined },
  },
  google: {
    account: { tool: GOOGLE_ADS, needs: [], safe: SETUP_SAFE },
    conversion: { tool: GOOGLE_ADS, needs: [['account']], safe: SETUP_SAFE },
    keywords: { tool: GOOGLE_ADS, needs: [['account']], safe: READ_SAFE },
    search: googleCampaign(['conversion', 1, [3]]), shopping: googleCampaign(['conversion', 1, [1]]), video: googleCampaign(), display: googleCampaign(['conversion', 1, [3]]),
    demandgen: googleCampaign(['conversion', 1, [2]]), pmax: googleCampaign(['conversion']), app: googleCampaign(),
    bidding: { ...googleCampaign(['conversion', 1, [1]], ['search']), open: undefined },
  },
  tiktok: {
    account: { tool: TIKTOK_APP, needs: [], safe: SETUP_SAFE },
    video: { tool: TIKTOK_APP, needs: [], safe: READ_SAFE },
    'promote-views': promote, 'promote-leads': promote, 'promote-sales': promote,
    reach: tiktokCampaign(), videoviews: tiktokCampaign(), traffic: tiktokCampaign(['pixel', 1, [2]]), community: tiktokCampaign(), leads: tiktokCampaign(), app: tiktokCampaign(), sales: tiktokCampaign(['pixel']),
    spark: { ...tiktokCampaign(), open: undefined },
    pixel: { tool: TIKTOK_ADS, needs: [['account', 3]], safe: SETUP_SAFE },
  },
};

/** The step where money starts. Later steps only happen once the ad is running. -1 when there is none. */
export const payStep = (steps: Step[]) => steps.findIndex((s) => /Publish|Pay နှိပ်|press Pay| Pay$/.test(s.title));

/** The `open` hint belongs to the first step on each level. */
export const openHint = (p: Practice, steps: Step[], i: number) =>
  steps.findIndex((s) => s.level === steps[i].level) === i ? p.open?.[steps[i].level] : undefined;
