import type { Lang, Written } from './lang';
import { pick, say, unmarked } from './shan';

type Bilingual = Record<Written, string>;
const text = (my: string, en: string): Bilingual => ({ my, en });
export interface WorkshopLesson {
  id: string;
  title: Bilingual;
  intro: Bilingual;
  steps: Bilingual[];
  example: Bilingual;
  task: Bilingual;
  related: { path: string; label: string }[];
}

export const workshopLessons: WorkshopLesson[] = [
  {
    id: 'brief', title: text('Client ဆီက ဘာတွေ အရင်မေးထားမလဲ', 'Turn a client conversation into a brief'),
    intro: text('“အရောင်းတက်ချင်တယ်” လို့ပြောတာနဲ့ Campaign တန်းမဖန်တီးသေးပါနဲ့။ ဘာရောင်းမလဲ၊ ဘယ်သူဝယ်မလဲ၊ ဘယ်လောက်ရချင်လဲဆိုတာ အရင်ညှိပါ။', 'Before building a campaign, agree what is sold, who buys and what result matters.'),
    steps: [
      text('အဓိကရောင်းမယ့် ပစ္စည်း ဒါမှမဟုတ် ဝန်ဆောင်မှုတစ်ခုကို ရွေးပါ။ ဈေးနှုန်း၊ ပို့ပေးနိုင်တဲ့နေရာနဲ့ လက်ကျန်ကို မေးပါ။', 'Choose one main product or service. Confirm price, service area and stock.'),
      text('ဝယ်နေကျသူတွေက ဘယ်လိုလူတွေလဲ၊ ဘာကြောင့်ဝယ်လဲ၊ မဝယ်ခင် ဘာတွေမေးကြလဲ မေးပါ။ အသက်နဲ့ ကျားမတင် မေးပြီး မရပ်ပါနဲ့။', 'Ask who currently buys, why they buy and what they ask first. Go beyond age and gender.'),
      text('အော်ဒါ၊ စုံစမ်းသူ ဒါမှမဟုတ် လူသိလာတာထဲက အခု ဦးစားပေးရလဒ်တစ်ခုကို သတ်မှတ်ပါ။ စမ်းမယ့်ကာလနဲ့ သုံးနိုင်တဲ့စုစုပေါင်းဘတ်ဂျက်ကိုပါ ညှိပါ။', 'Agree one priority result, a test period and a total budget.'),
      text('စာဘယ်သူပြန်မလဲ၊ အော်ဒါဘယ်သူအတည်ပြုမလဲ၊ ဘာတွေကို Client က အတည်ပြုပေးရမလဲဆိုတာ ရေးထားပါ။', 'Name the reply, order and approval responsibilities.'),
    ],
    example: text('နမူနာ — အဝတ်အထည်ဆိုင်က ရန်ကုန်မှာ အင်္ကျီတစ်မျိုးကို အဓိကရောင်းမယ်။ Chat ကနေ အော်ဒါယူမယ်။ Client က ပုံ၊ ဈေးနှုန်းနဲ့ လက်ကျန်ပေးမယ်။ ဆိုင်ဝန်ထမ်းက စာပြန်ပြီး အတည်ပြုအော်ဒါကို နေ့တိုင်းစာရင်းမှတ်မယ်။', 'Example: a clothing shop sells one shirt in Yangon through chat. The client supplies images, prices and stock; shop staff reply and record confirmed orders daily.'),
    task: text('ကိုယ်သိတဲ့လုပ်ငန်းတစ်ခုကို ရွေးပြီး “ဘာရောင်းမယ် / ဘယ်သူဝယ်မယ် / ဘာလိုချင်တယ် / ဘယ်ကအော်ဒါယူမယ် / ဘတ်ဂျက် / ဘယ်သူတာဝန်ယူမယ်” ဆိုပြီး ချရေးပါ။', 'Write a brief for one business: offer, buyer, result, order channel, budget and responsibilities.'),
    related: [{ path: '/planner/', label: 'Objective & Funnel Planner' }],
  },
  {
    id: 'offer', title: text('ဝယ်ချင်စရာ Offer ဘယ်လိုရေးမလဲ', 'Make the offer clear'),
    intro: text('Offer ဆိုတာ လျှော့ဈေးတစ်ခုပဲ မဟုတ်ပါဘူး။ ဘာရမလဲ၊ ဘယ်လောက်ပေးရမလဲ၊ ဘာကြောင့် ယုံလို့ရလဲ၊ ဘယ်လိုမှာရမလဲဆိုတာပါ ပါရပါတယ်။', 'An offer explains what buyers get, the total price, why to trust it and how to order.'),
    steps: [
      text('ပစ္စည်းနာမည်နဲ့ ကောင်းကျိုးကို တွဲပြောပါ။ “အရည်အသွေးကောင်း” လို့ပဲ မရေးဘဲ လက်တွေ့ ဘာအသုံးဝင်လဲ ရေးပါ။', 'Name the product and a concrete benefit instead of a vague quality claim.'),
      text('ဈေးနှုန်း၊ ပို့ခ၊ ရနိုင်တဲ့ Size / အမျိုးအစားနဲ့ ပို့ချိန်ကို ရှင်းပြပါ။ ဝယ်သူက ထပ်မေးမှသိရမယ့် ကုန်ကျစရိတ် မထားပါနဲ့။', 'State price, delivery cost, options and delivery time. Make extra costs visible.'),
      text('တကယ်ရှိတဲ့ Review၊ သုံးပြထားတဲ့ဗီဒီယို၊ လဲလှယ်ခွင့်တွေကို ထည့်ပြပါ။ Review သုံးဖို့ ခွင့်တောင်းပြီးမှ သုံးပါ။', 'Use real demonstrations, permitted reviews and clear return terms.'),
      text('ဘယ်နေ့အထိလဲ၊ ဘယ်နှခုကျန်လဲဆိုတာ တကယ်မှန်မှ ရေးပါ။ အဆုံးမှာ ဘယ်လိုမှာရမလဲ တစ်ခုကို ရှင်းရှင်းပြောပါ။', 'Use genuine deadlines and stock claims, then give one clear ordering step.'),
    ],
    example: text('နမူနာ — ရုံးတက်ဝတ်ဖို့ မီးပူတိုက်ရသက်သာတဲ့ အင်္ကျီ။ ၃၅,၀၀၀ ကျပ်၊ ရန်ကုန်ပို့ခ ၃,၀၀၀ ကျပ်။ Size ရွေးဖို့ အတိုင်းအတာဇယား ပါပါတယ်။ ကိုယ်နဲ့ကိုက်တဲ့ Size ရွေးပေးဖို့ Chat မှာ လာမေးပါ။ (ဈေးနဲ့ အချက်အလက်တွေက လေ့ကျင့်ရန် နမူနာပါ။)', 'Practice offer: an easy-care office shirt, MMK 35,000 plus MMK 3,000 Yangon delivery, with a size chart. Message for size help. These details are illustrative.'),
    task: text('ကိုယ့်ပစ္စည်းအတွက် အကျိုးကျေးဇူး၊ စုစုပေါင်းကျမယ့်ငွေ၊ ယုံကြည်စရာအချက်နဲ့ မှာယူနည်းကို စာလေးကြောင်းနဲ့ ရေးပါ။', 'Write four lines: benefit, total cost, proof and ordering step.'),
    related: [{ path: '/meta/sales/', label: 'Meta Sales' }],
  },
  {
    id: 'creative', title: text('ပုံ၊ စာသားနဲ့ ဗီဒီယိုကို ဘယ်လိုစီစဉ်မလဲ', 'Write a creative brief'),
    intro: text('Designer နဲ့ ဗီဒီယိုရိုက်မယ့်သူကို “လှလှလေးလုပ်ပေး” လို့ပဲ မပြောပါနဲ့။ ဘယ်သူကြည့်မှာလဲ၊ ဘာသိသွားစေချင်လဲ၊ ဘာဆက်လုပ်စေချင်လဲ ရေးပေးပါ။', 'Tell the designer who will see it, the main message and the next action.'),
    steps: [
      text('အစမှာ ရပ်ကြည့်ချင်စရာတစ်ခု ပြပါ။ ပစ္စည်းကို လက်တွေ့သုံးပြတာ၊ ဝယ်သူမေးလေ့ရှိတာကို ဖြေတာမျိုးနဲ့ စနိုင်ပါတယ်။', 'Open with a demonstration or a question buyers actually ask.'),
      text('ကြော်ငြာတစ်ခုမှာ အဓိကပြောချင်တာ တစ်ခုကိုပဲ ရှင်းပြပါ။ ဝယ်သူနားလည်တဲ့ စကားလုံးတွေ သုံးပါ။', 'Keep one main message and use language your buyers understand.'),
      text('ပြောထားတာကို သက်သေပြတဲ့ပုံ ဒါမှမဟုတ် လုပ်ပြထားတဲ့မြင်ကွင်း ထည့်ပါ။ အဆုံးမှာ ဈေးနှုန်းနဲ့ လုပ်စေချင်တာကို ပြောပါ။', 'Show evidence, then the price and one next step.'),
      text('ဘာကိုပြောင်းစမ်းမလဲ ရေးပါ။ ဥပမာ အစမြင်ကွင်းကိုပဲ ပြောင်းပြီး Offer၊ Audience နဲ့ ကျန်တာတွေ တူတူထားပါ။ တိတိကျကျ ယှဉ်ချင်ရင် Platform ရဲ့ A/B test ကို သုံးပါ။', 'Choose one variable, such as the opening shot, and hold the others constant. Use the platform’s A/B test for a controlled comparison.'),
    ],
    example: text('နမူနာ — အစမှာ အင်္ကျီကို လက်နဲ့ချေပြီး ပြန်ဖြန့်ပြမယ်။ အလယ်မှာ အသားနဲ့ ချုပ်ရိုးကို အနီးကပ်ပြမယ်။ အဆုံးမှာ ဈေး၊ Size နဲ့ “Size ရွေးဖို့ Chat မှာ လာမေးပါ” လို့ ထည့်မယ်။', 'Example: open by crumpling and unfolding the shirt, show fabric and stitching, then show price, sizes and an invitation to ask for size help.'),
    task: text('ဗီဒီယိုတစ်ပုဒ်အတွက် “အစမြင်ကွင်း / အဓိကပြောမယ့်အချက် / သက်သေ / နောက်လုပ်စေချင်တာ” လေးပိုင်း ရေးပါ။', 'Draft the opening, message, evidence and call to action for one video.'),
    related: [{ path: '/tiktok/video/', label: 'TikTok Video' }, { path: '/meta/abtest/', label: 'Meta A/B Test' }],
  },
  {
    id: 'replies', title: text('စာလာမေးသူကို ဘယ်လိုပြန်ဖြေမလဲ', 'Turn enquiries into a useful conversation'),
    intro: text('ကြော်ငြာက စာလာမေးသူ ရှာပေးနိုင်ပေမဲ့ အော်ဒါအတည်ပြုတဲ့အထိ စာပြန်ပေးဖို့က ဆိုင်ဘက်က တာဝန်ယူရပါမယ်။', 'The shop needs a reply process after the ad brings an enquiry.'),
    steps: [
      text('မေးထားတာကို အရင်ဖြေပါ။ ဈေးမေးရင် ဈေးနဲ့ ပို့ခကို ပြောပြီး လိုအပ်တဲ့ Size၊ အရောင် ဒါမှမဟုတ် နေရာကို ဆက်မေးပါ။', 'Answer the question first, then ask only what is needed, such as size, colour or delivery area.'),
      text('ဝယ်ဖို့ အတင်းဖိအားမပေးဘဲ ကိုက်မကိုက် ဆုံးဖြတ်နိုင်ဖို့ အချက်အလက်ပေးပါ။ မရှိတဲ့ပစ္စည်းကို ရှိတယ်လို့ မပြောပါနဲ့။', 'Help the buyer decide with accurate information and stock availability.'),
      text('အော်ဒါအတည်ပြုတဲ့အခါ ပစ္စည်း၊ အရေအတွက်၊ စုစုပေါင်းငွေနဲ့ ပို့ချိန်ကို ပြန်အတည်ပြုပါ။ လိုအပ်မှ ပို့ဆောင်ရေးအချက်အလက် ယူပါ။', 'Confirm item, quantity, total price and delivery time before collecting necessary delivery details.'),
      text('မေးရုံ၊ ဝယ်ဖို့စဉ်းစားနေ၊ အော်ဒါအတည်ပြုပြီး၊ ပယ်ဖျက်ပြီးဆိုပြီး ခွဲမှတ်ပါ။ ပြန်ဆက်သွယ်ခွင့်ရှိမှသာ သင့်တော်တဲ့အချိန်မှာ ပြန်မေးပါ။', 'Record enquiry, considering, confirmed and cancelled statuses. Follow up only with permission.'),
    ],
    example: text('စာပြန်နမူနာ — ဒီအင်္ကျီက ၃၅,၀၀၀ ကျပ်ပါ။ ရန်ကုန်ပို့ခ ၃,၀၀၀ ကျပ်ပါ။ ဘယ် Size လိုချင်တာလဲ။ မသေချာရင် အတိုင်းအတာဇယား ပို့ပေးပါမယ်။', 'Reply example: “The shirt is MMK 35,000 and Yangon delivery is MMK 3,000. Which size would you like? I can send the size chart.”'),
    task: text('ဈေးမေးသူ၊ Size မသေချာသူနဲ့ အော်ဒါအတည်ပြုမယ့်သူအတွက် စာပြန်နမူနာတစ်ခုစီ ရေးထားပါ။', 'Prepare replies for a price enquiry, a size question and order confirmation.'),
    related: [{ path: '/meta/engagement/3/', label: 'Meta Messages' }, { path: '/tiktok/promote-leads/', label: 'TikTok Promote Leads' }],
  },
  {
    id: 'launch', title: text('Publish မနှိပ်ခင် ဘာပြန်စစ်မလဲ', 'Check the complete customer path'),
    intro: text('Ads Manager ထဲမှာ မှန်နေရုံနဲ့ မလုံလောက်ပါဘူး။ ဝယ်သူတစ်ယောက်လို ဖုန်းနဲ့ အစအဆုံး စမ်းကြည့်ပါ။', 'Test the complete journey on a phone, beyond the campaign settings.'),
    steps: [
      text('Objective၊ ပြမယ့်ဒေသ၊ ဘတ်ဂျက်၊ စမယ့်ရက်နဲ့ ရပ်မယ့်အစီအစဉ်ကို Client အတည်ပြုထားတဲ့အတိုင်း ပြန်စစ်ပါ။', 'Check objective, area, budget and schedule against the agreed brief.'),
      text('ပုံ၊ ဗီဒီယိုနဲ့ စာသားမှာ ဈေး၊ ပို့ခနဲ့ လက်ကျန် မှန်လား စစ်ပါ။ သုံးခွင့်ရှိတဲ့ ပုံ၊ အသံနဲ့ Review တွေပဲ သုံးပါ။', 'Check prices, stock and permissions for images, audio and reviews.'),
      text('ကြော်ငြာကနေ လင့်ခ်နှိပ်၊ ဖောင်ဖြည့်၊ Chat ပို့၊ အော်ဒါမှာတာအထိ စမ်းပါ။ ခလုတ်နဲ့ ဖုန်းနံပါတ် မှန်လား စစ်ပါ။', 'Test the link, form, chat, phone and checkout as applicable.'),
      text('စမ်းထားတဲ့ Lead / Purchase event မှတ်တမ်းဝင်လား၊ နှစ်ခါရေတွက်နေလား စစ်ပါ။ စမ်းအော်ဒါကို တကယ့်အရောင်းစာရင်းထဲ မရောပါနဲ့။ စာပြန်မယ့်သူလည်း အဆင်သင့်ရှိရပါမယ်။', 'Check test events and duplicates. Keep test orders separate and have reply staff ready.'),
    ],
    example: text('နမူနာ — လင့်ခ်က ပစ္စည်းတစ်မျိုးအကြောင်း ပြောထားပေမဲ့ ပင်မစာမျက်နှာကို ရောက်နေတယ်။ ငွေမသုံးခင် အဲဒီပစ္စည်းစာမျက်နှာနဲ့ ပြန်ချိတ်ပြီး ဖုန်းနဲ့ ထပ်စမ်းပါ။', 'Example: an ad for one product lands on the home page. Link to the product page and retest before spending.'),
    task: text('မိတ်ဆွေတစ်ယောက်ကို ကြော်ငြာမြင်တဲ့သူလို စမ်းခိုင်းပါ။ သူ ဘယ်နေရာမှာ မရှင်းလဲ၊ ဆက်မလုပ်နိုင်လဲ မှတ်ပြီး ပြင်ပါ။ လေ့ကျင့်ရုံဆို Publish / Pay မနှိပ်ပါနဲ့။', 'Have someone try the journey and note friction. Do not press Publish/Pay when only practising.'),
    related: [{ path: '/practice/', label: 'Practice' }, { path: '/meta/pixel/', label: 'Meta Pixel' }, { path: '/google/conversion/', label: 'Google Conversion Tracking' }],
  },
  {
    id: 'results', title: text('ဂဏန်းတွေထဲက ဘာကို အဓိကကြည့်မလဲ', 'Read results against the business goal'),
    intro: text('Like များတာ၊ နှိပ်သူများတာနဲ့ ရောင်းအားကောင်းတယ်လို့ မဆုံးဖြတ်ပါနဲ့။ အော်ဒါလိုချင်ရင် အတည်ပြုအော်ဒါနဲ့ အဲဒီအော်ဒါရဖို့ ကုန်တဲ့ငွေကို ကြည့်ပါ။', 'Judge the result you agreed to buy, including confirmed orders and their ad cost.'),
    steps: [
      text('ကာလတူ၊ ငွေကြေးတူ၊ ရောင်းချလမ်းကြောင်းတူတဲ့ ဂဏန်းတွေကိုပဲ ယှဉ်ပါ။ ရောင်းရငွေမှာ ပယ်ဖျက်နဲ့ ပြန်အမ်းထားတဲ့အော်ဒါတွေကို ဖယ်ပါ။', 'Use the same period, currency and channel. Remove cancellations and refunds from sales figures.'),
      text('စာလာမေးသူ တစ်ယောက်ရဖို့ကုန်တဲ့ငွေနဲ့ အော်ဒါတစ်ခုရဖို့ကုန်တဲ့ငွေကို ခွဲကြည့်ပါ။ စာလာမေးသူတွေထဲက တကယ်ဝယ်သူ ဘယ်လောက်ရှိလဲပါ စာရင်းမှတ်ပါ။', 'Separate cost per enquiry, cost per order and the proportion of enquirers who bought.'),
      text('ROAS က ကြော်ငြာဖိုးနဲ့ ယှဉ်ရင် ဘယ်လောက်ဖိုးရောင်းရလဲဆိုတာပါ။ အမြတ်မဟုတ်ပါဘူး။ ပစ္စည်းအရင်း၊ ပို့ခထောက်ပံ့ငွေနဲ့ တခြားကုန်ကျစရိတ်တွေကို သီးခြားတွက်ပါ။', 'ROAS compares attributed revenue with ad spend; it is not profit. Account for product and other costs separately.'),
      text('Platform မှာ ပြတဲ့အော်ဒါနဲ့ ဆိုင်စာရင်း မတူနိုင်လို့ ဘယ်ကြော်ငြာကရတယ်လို့ သတ်မှတ်ပုံနဲ့ မှတ်တမ်းနောက်ကျတာတွေကို စစ်ပါ။ Platform အမျိုးမျိုးက ရလဒ်တွေကို မစစ်ဘဲ ပေါင်းမတွက်ပါနဲ့။', 'Check attribution and reporting delays when platform and shop records differ. Do not add overlapping platform claims.'),
    ],
    example: text('နမူနာ — ကြော်ငြာဖိုး ၈၀၊ စာလာမေးသူ ၄၀၊ အဲဒီလူတွေထဲက အော်ဒါအတည်ပြုသူ ၈ ယောက်၊ သူတို့ဆီက ရောင်းရငွေ ၂၄၀။ စာမေးသူတစ်ယောက်ကို ၂၊ အော်ဒါတစ်ခုကို ၁၀၊ ဝယ်ဖြစ်သူ ၂၀%၊ ROAS ၃ ဆပါ။ ဒါပေမဲ့ အမြတ်ကျန်မကျန်ကိုတော့ အရင်းနဲ့ ကျန်ကုန်ကျစရိတ်တွေပါ နုတ်ပြီးမှ သိနိုင်ပါတယ်။', 'Example: spend 80, 40 enquirers, 8 of them buy, revenue 240. Cost per enquiry is 2, cost per order 10, close rate 20%, ROAS 3×. Profit still depends on other costs.'),
    task: text('အောက်က တွက်စက်မှာ နမူနာဂဏန်းတွေကို တွက်ကြည့်ပြီး ကိုယ့်ဆိုင်စာရင်းနဲ့ ဘာတွေယှဉ်ရမလဲ ရေးပါ။', 'Try the calculator and list the shop records needed to verify the numbers.'),
    related: [{ path: '/meta/bidding/', label: 'Meta Bidding' }, { path: '/google/conversion/', label: 'Google Conversion Tracking' }],
  },
  {
    id: 'report', title: text('ဘာပြင်မလဲ ဆုံးဖြတ်ပြီး Client ကို ပြန်ရှင်းမယ်', 'Choose the next test and report it'),
    intro: text('Screenshot တွေပဲ ပို့မယ့်အစား ဘာလုပ်ခဲ့လဲ၊ ဘာရလဲ၊ ဘာဆက်လုပ်မလဲဆိုတာ တိုတိုနဲ့ ရှင်းပြပါ။', 'Explain what ran, what happened and what comes next, alongside the figures.'),
    steps: [
      text('Report မှာ ကာလ၊ ရည်ရွယ်ချက်၊ သုံးငွေနဲ့ အဓိကရလဒ်ကို အရင်ရေးပါ။ ဆိုင်စာရင်းက ဂဏန်းလား၊ Platform က ဂဏန်းလား ထည့်ပြောပါ။', 'Start with dates, goal, spend, result and whether figures come from the shop or platform.'),
      text('ဘယ်နေရာမှာ အဆင်မပြေလဲ ခွဲကြည့်ပါ။ မရပ်ကြည့်ရင် ပုံနဲ့ ဗီဒီယိုအစ၊ ဝင်ကြည့်ပြီး ထွက်ရင် စာမျက်နှာ၊ စာမေးပြီး မဝယ်ရင် Offer နဲ့ စာပြန်ပုံကို စစ်ပါ။ ဒါတွေက စစ်ရမယ့်အချက်တွေဖြစ်ပြီး အကြောင်းရင်းကို ဂဏန်းတစ်ခုတည်းနဲ့ မသတ်မှတ်ပါနဲ့။', 'Inspect the relevant stage: creative, landing page or offer/replies. Treat these as checks, not diagnoses from one number.'),
      text('တစ်ကြိမ်မှာ စမ်းမယ့်အချက်တစ်ခုနဲ့ ဘယ်ရလဒ်ကိုကြည့်မလဲ သတ်မှတ်ပါ။ ဂဏန်းနည်းသေးရင် ဘယ်ဟာအနိုင်ရတယ်လို့ မပြောသေးပါနဲ့။', 'Specify one test and its decision metric. Avoid calling a winner from too little data.'),
      text('Client ဆီက လိုတဲ့ပုံ၊ ဈေးနှုန်း၊ လက်ကျန်အချက်အလက်နဲ့ ဘတ်ဂျက်ပြောင်းမယ့်ကိစ္စတွေကို အတည်ပြုချက်တောင်းပါ။ နောက်တစ်ခါ ဘယ်တော့ပြန်သုံးသပ်မလဲ ရေးပါ။', 'Request needed assets and approval for budget changes, and set the next review date.'),
    ],
    example: text('Report နမူနာ — ဒီကာလမှာ ၈၀ သုံးပြီး ဆိုင်စာရင်းအရ စာလာမေးသူ ၄၀ ထဲက ၈ ယောက် ဝယ်ပါတယ်။ တစ်ယောက်ရဖို့ ၁၀ ကုန်ပါတယ်။ ဈေးမေးပြီး မဝယ်ရတဲ့အကြောင်းရင်းကို ဆိုင်ဝန်ထမ်းနဲ့ စစ်ပြီး ပို့ခပါပြထားတဲ့ကြော်ငြာတစ်မျိုး စမ်းချင်ပါတယ်။ လက်ရှိပို့ခနဲ့ လက်ကျန်ကို အတည်ပြုပေးပါ။', 'Example report: spend 80; shop records show 8 buyers from 40 enquirers, costing 10 each. Check why enquiries did not close and propose testing delivery-inclusive information after confirming current costs and stock.'),
    task: text('“ဘာလုပ်ခဲ့လဲ / ဘာရလဲ / ဘာမသေချာသေးလဲ / ဘာပြောင်းစမ်းမလဲ / Client ဆီက ဘာလိုလဲ” ဆိုပြီး Report တစ်ခု ရေးပါ။', 'Draft a report covering work, results, uncertainty, next test and client needs.'),
    related: [{ path: '/meta/abtest/', label: 'Meta A/B Test' }],
  },
];

export const worksheetFields = [
  { id: 'business', label: text('ဘာရောင်းမလဲ၊ ဘယ်သူဝယ်မလဲ', 'Offer and buyer'), sample: text('ရန်ကုန်က ရုံးတက်သူတွေအတွက် မီးပူတိုက်ရသက်သာတဲ့ အင်္ကျီ။', 'Easy-care shirts for office workers in Yangon.') },
  { id: 'goal', label: text('ဘယ်ကာလအတွင်း ဘာရလဒ်လိုချင်လဲ', 'Goal and review period'), sample: text('စမ်းမယ့်ကာလနဲ့ အော်ဒါပစ်မှတ်ကို Client နဲ့ ညှိပြီး ဖြည့်မယ်။', 'Agree the test period and confirmed-order target with the client.') },
  { id: 'offer', label: text('ဈေး၊ ပို့ခ၊ လက်ကျန်နဲ့ ယုံကြည်စရာအချက်', 'Price, delivery, stock and proof'), sample: text('နမူနာဈေး ၃၅,၀၀၀ ကျပ်၊ ရန်ကုန်ပို့ခ ၃,၀၀၀ ကျပ်။ Size ဇယားနဲ့ သုံးပြထားတဲ့ဗီဒီယို ပါမယ်။ လက်ရှိဈေးနဲ့ လက်ကျန်ကို ဆိုင်က အတည်ပြုရမယ်။', 'Illustrative price MMK 35,000, delivery MMK 3,000, size chart and demo. Shop confirms actual price and stock.') },
  { id: 'plan', label: text('Objective၊ Funnel နဲ့ ဘတ်ဂျက်', 'Objective, funnel and budget'), sample: text('Chat မှာ စာလာမေးသူ ရှာမယ်။ Planner မှာ Platform နဲ့ အခြေအနေရွေးပြီး Objective ကို အတည်ပြုမယ်။ ဘတ်ဂျက်ကို Client နဲ့ ညှိမယ်။', 'Use the planner to confirm the platform objective for chat enquiries and agree the budget.') },
  { id: 'creative', label: text('ကြော်ငြာအစ၊ အဓိကစာသားနဲ့ နောက်လုပ်စေချင်တာ', 'Opening, message and next action'), sample: text('အင်္ကျီအသားကို လက်တွေ့ပြမယ်။ ဈေးနဲ့ ပို့ခကို ထည့်ပြောမယ်။ Size ရွေးဖို့ Chat မှာ လာမေးပါလို့ ပြောမယ်။', 'Show the fabric, state price and delivery, invite people to ask for size help in chat.') },
  { id: 'owner', label: text('စာပြန်သူ၊ အော်ဒါစာရင်းနဲ့ မစခင်စစ်ရမယ့်အချက်', 'Reply owner, records and pre-launch checks'), sample: text('ဆိုင်ဝန်ထမ်းက စာပြန်မယ်။ Chat လင့်ခ်ကို စမ်းမယ်။ စာလာမေးသူ၊ အတည်ပြုအော်ဒါနဲ့ ပယ်ဖျက်အော်ဒါ ခွဲမှတ်မယ်။', 'Shop staff reply, test the chat link and record enquiries, confirmed and cancelled orders separately.') },
  { id: 'test', label: text('ပထမဆုံး ဘာကို ပြောင်းစမ်းမလဲ', 'First test'), sample: text('ဗီဒီယိုအစမြင်ကွင်းကိုပဲ ပြောင်းပြီး ကျန်တာ တူတူထားမယ်။ စာလာမေးသူနဲ့ အတည်ပြုအော်ဒါကို ကြည့်မယ်။', 'Test only the opening shot; compare enquiries and confirmed orders.') },
  { id: 'report', label: text('ရလဒ်၊ မသေချာသေးတာနဲ့ နောက်လုပ်မယ့်အချက်', 'Results, uncertainty and next action'), sample: text('စမ်းပြီးမှ ဆိုင်စာရင်းနဲ့ Platform ရလဒ်ကို တိုက်စစ်ပြီး ဖြည့်မယ်။ ဘတ်ဂျက်ပြောင်းမယ်ဆို Client ဆီက အတည်ပြုချက် အရင်ယူမယ်။', 'Fill after testing and reconciling records. Get client approval before budget changes.') },
] as const;
export type WorksheetId = typeof worksheetFields[number]['id'];
export type Worksheet = Record<WorksheetId, string>;
export const emptyWorksheet = (): Worksheet => Object.fromEntries(worksheetFields.map(f => [f.id, ''])) as Worksheet;
export function worksheetText(values: Worksheet, lang: Lang): string {
  return unmarked([say(lang, 'Client အလုပ်စာရွက် — ဆွေးနွေးရန် မူကြမ်း', 'Client worksheet — discussion draft'), ...worksheetFields.map(f => `${pick(f.label, lang)}\n${values[f.id].trim() || (say(lang, '(မဖြည့်ရသေး)', '(not filled)'))}`)].join('\n\n'));
}

export interface ResultInput { spend: number; enquiries: number; buyers: number; revenue: number }
export type ResultMetrics = { ok: false; error: 'invalid' | 'counts' | 'cohort' | 'revenue' } | { ok: true; costPerEnquiry: number | null; costPerBuyer: number | null; closeRate: number | null; roas: number | null };
export function calculateResults(i: ResultInput): ResultMetrics {
  if (Object.values(i).some(n => !Number.isFinite(n) || n < 0)) return { ok: false, error: 'invalid' };
  if (!Number.isSafeInteger(i.enquiries) || !Number.isSafeInteger(i.buyers)) return { ok: false, error: 'counts' };
  if (i.buyers > i.enquiries) return { ok: false, error: 'cohort' };
  if (i.buyers === 0 && i.revenue > 0) return { ok: false, error: 'revenue' };
  const ratio = (a: number, b: number) => b > 0 ? a / b : null;
  const metrics = { costPerEnquiry: ratio(i.spend, i.enquiries), costPerBuyer: ratio(i.spend, i.buyers), closeRate: i.enquiries > 0 ? i.buyers / i.enquiries * 100 : null, roas: ratio(i.revenue, i.spend) };
  if (Object.values(metrics).some(n => n !== null && !Number.isFinite(n))) return { ok: false, error: 'invalid' };
  return { ok: true, ...metrics };
}

export const workshopSources = [
  { label: 'Meta · A/B testing', url: 'https://business.facebook.com/business/measurement/ab-testing' },
  { label: 'Google · Conversion metrics', url: 'https://support.google.com/google-ads/answer/6270625' },
];
