import type { Body } from '../campaigns';
import type { Lang, Written } from '../lang';
import { aroundWords, inShan, pick, say } from '../shan';

/*
 * More businesses for the Funnel walkthrough. Each one only lists its own facts;
 * the eight cards and explanations are put together below, so adding a business is one entry.
 * Keep facts short: they share a narrow card with a label.
 */
type Three = [string, string, string];
interface Facts {
  name: string;
  /** What counts as a result: a booking, an order ... */
  result: string;
  who: string; problem: string; wants: string;
  /** The question the first video answers. `topic` is the short form on the card. */
  hook: string; topic: string;
  proof: Three; button: string; show: string; confirm: Three; care: Three;
  /** Likely reason people ask but do not buy. */
  obstacle: string;
  /** Something to watch out for in this business, added to the step with that number (from 0). */
  tip?: [step: number, text: string];
}
export interface Industry { id: string; my: Facts; en: Facts }

export const industries: Industry[] = [
  {
    id: 'restaurant',
    my: { name: 'စားသောက်ဆိုင်', result: 'စားပွဲကြိုယူသူ', who: 'အနီးနားက လူ', problem: 'ဘယ်မှာစားရမလဲ', wants: 'Menu နဲ့ ဈေး', hook: 'ဒီဆိုင်မှာ ဘာစားသင့်လဲ?', topic: 'နာမည်ကြီးဟင်း', proof: ['Menu နဲ့ ဈေး', 'ဟင်းပွဲ ပုံအစစ်', 'ဆိုင်တွင်း ပုံ'], button: 'စားပွဲယူမယ်', show: 'လိပ်စာ၊ ဖွင့်ချိန်', confirm: ['ရက်နဲ့ အချိန်', 'လူဦးရေ', 'ဖုန်းနံပါတ်'], care: ['ကျေးဇူးတင်စာ ပို့', 'အကြံပြုချက် မေး', 'Menu အသစ် ပြောပြ'], obstacle: 'ဈေး၊ နေရာ ဒါမှမဟုတ် ကားရပ်ဖို့', tip: [2, 'ဆိုင်မှာ တကယ်ရတဲ့ ဟင်းပွဲပုံစံအတိုင်းပဲ ပြပါ။'] },
    en: { name: 'Restaurant', result: 'Table bookings', who: 'People nearby', problem: 'Where to eat', wants: 'Menu and prices', hook: 'What should I eat here?', topic: 'Signature dish', proof: ['Menu and prices', 'Real food photos', 'Inside the shop'], button: 'Book a table', show: 'Address, hours', confirm: ['Date and time', 'Number of guests', 'Phone number'], care: ['Send a thank-you', 'Ask for feedback', 'Share new dishes'], obstacle: 'price, location or parking', tip: [2, 'Show dishes the way they are really served.'] },
  },
  {
    id: 'salon',
    my: { name: 'အလှပြင်ဆိုင်', result: 'ရက်ချိန်း', who: 'ဆံပင်၊ လက်သည်းပြင်သူ', problem: 'ပုံစံ ရွေးရခက်', wants: 'ဈေးနဲ့ ကြာချိန်', hook: 'ကိုယ့်မျက်နှာနဲ့ ဘယ်ဆံပင်ပုံစံ လိုက်မလဲ?', topic: 'ပုံစံ ရွေးနည်း', proof: ['လုပ်ပေးခဲ့တဲ့ ပုံ', 'ဈေးနှုန်းစာရင်း', 'ကြာမယ့်အချိန်'], button: 'ရက်ချိန်းယူမယ်', show: 'အားတဲ့အချိန်', confirm: ['လုပ်မယ့် ဝန်ဆောင်မှု', 'ရက်နဲ့ အချိန်', 'ဓာတ်မတည့်တာ ရှိလား'], care: ['ထိန်းသိမ်းနည်း ပြော', 'အဆင်ပြေလား မေး', 'ပြန်လာချိန် အကြံပေး'], obstacle: 'အားတဲ့အချိန် မကိုက်တာ', tip: [3, 'ဖောက်သည်ပုံ တင်မယ်ဆိုရင် ခွင့်အရင်တောင်းပါ။'] },
    en: { name: 'Beauty salon', result: 'Appointments', who: 'Hair and nail clients', problem: 'Choosing a style', wants: 'Price and duration', hook: 'Which haircut suits my face?', topic: 'Choosing a style', proof: ['Photos of past work', 'Price list', 'How long it takes'], button: 'Book now', show: 'Free time slots', confirm: ['Service wanted', 'Date and time', 'Any allergies'], care: ['Explain aftercare', 'Ask if it went well', 'Suggest a next visit'], obstacle: 'available time slots', tip: [3, 'Ask clients before posting their photos.'] },
  },
  {
    id: 'clinic',
    my: { name: 'ဆေးခန်း', result: 'ရက်ချိန်း', who: 'လူနာနဲ့ မိသားစု', problem: 'ဘယ်ဆရာဝန် ပြရမလဲ', wants: 'ထိုင်ချိန်နဲ့ ပြခ', hook: 'ဆေးခန်းမပြခင် ဘာတွေ ယူလာရမလဲ?', topic: 'မလာခင် ပြင်ဆင်ရန်', proof: ['ဆရာဝန် အချက်အလက်', 'ထိုင်ချိန် ဇယား', 'ပြသခ'], button: 'ရက်ချိန်းယူမယ်', show: 'ဖုန်းနဲ့ ထိုင်ချိန်', confirm: ['ပြချင်တဲ့ ဌာန', 'ရက်နဲ့ အချိန်', 'ဖုန်းနံပါတ်'], care: ['နောက်ရက်ချိန်း ပြော', 'ဆက်သွယ်ရန် ပေး', 'ကိုယ်ရေးအချက် ထိန်းသိမ်း'], obstacle: 'ထိုင်ချိန် ဒါမှမဟုတ် ပြသခ', tip: [2, 'ပျောက်မယ်လို့ အာမမခံပါနဲ့။ ကျန်းမာရေးအချက်ကို ဆရာဝန်နဲ့ အရင်စစ်ပါ။'] },
    en: { name: 'Clinic', result: 'Appointments', who: 'Patients and family', problem: 'Which doctor to see', wants: 'Hours and fees', hook: 'What should I bring to my visit?', topic: 'Before your visit', proof: ['Doctor profiles', 'Opening schedule', 'Consultation fee'], button: 'Book a visit', show: 'Phone and hours', confirm: ['Department', 'Date and time', 'Phone number'], care: ['Give the next date', 'Share contact details', 'Keep records private'], obstacle: 'opening hours or fees', tip: [2, 'Never promise a cure. Have a doctor check health information first.'] },
  },
  {
    id: 'cosmetics',
    my: { name: 'အလှကုန်ဆိုင်', result: 'အော်ဒါ', who: 'အသားအရေ ဂရုစိုက်သူ', problem: 'ကိုက်မကိုက် မသိ', wants: 'ပါဝင်ပစ္စည်း', hook: 'ကိုယ့်အသားအရေနဲ့ ဘာကိုက်မလဲ?', topic: 'အသားအရေ ခွဲနည်း', proof: ['ပါဝင်ပစ္စည်း', 'သုံးနည်း အဆင့်ဆင့်', 'ပစ္စည်းအစစ် သက်သေ'], button: 'မှာယူမယ်', show: 'ဈေးနဲ့ ပို့ခ', confirm: ['ပစ္စည်းနဲ့ အရောင်', 'လိပ်စာ', 'စုစုပေါင်းငွေ'], care: ['သုံးနည်း ပို့ပေး', 'အဆင်ပြေလား မေး', 'ကုန်ခါနီး သတိပေး'], obstacle: 'ပစ္စည်းအစစ် ဟုတ်မဟုတ် မသေချာတာ', tip: [3, '“ရက်ပိုင်းအတွင်း ဖြူမယ်” လို သက်သေမပြနိုင်တဲ့စကား မသုံးပါနဲ့။'] },
    en: { name: 'Cosmetics shop', result: 'Orders', who: 'Skincare buyers', problem: 'Unsure if it suits', wants: 'Ingredients', hook: 'What suits my skin type?', topic: 'Know your skin type', proof: ['Ingredients', 'How to use it', 'Proof it is genuine'], button: 'Order', show: 'Price and delivery', confirm: ['Product and shade', 'Address', 'Total to pay'], care: ['Send how to use it', 'Ask how it is going', 'Remind before it ends'], obstacle: 'doubt that the product is genuine', tip: [3, 'Avoid claims you cannot prove, such as whiter skin in days.'] },
  },
  {
    id: 'phone',
    my: { name: 'ဖုန်းဆိုင်', result: 'အော်ဒါ', who: 'ဖုန်းအသစ် ဝယ်မယ့်သူ', problem: 'Model ရွေးရခက်', wants: 'ဈေးနဲ့ အာမခံ', hook: 'ကိုယ့်ဘတ်ဂျက်နဲ့ ဘယ်ဖုန်း ဝယ်သင့်လဲ?', topic: 'ဘတ်ဂျက်နဲ့ ဖုန်း', proof: ['Model နှိုင်းယှဉ်ချက်', 'ကင်မရာ နမူနာပုံ', 'အာမခံ အသေးစိတ်'], button: 'လက်ကျန် မေးမယ်', show: 'ဈေးနဲ့ အာမခံ', confirm: ['Model နဲ့ အရောင်', 'လက်ကျန်', 'ဈေးနဲ့ ပေးချေပုံ'], care: ['Data ရွှေ့နည်း ပြ', 'အာမခံကတ် ပေး', 'Service နေရာ ပြော'], obstacle: 'ဈေး ဒါမှမဟုတ် အာမခံ မရှင်းတာ', tip: [4, 'ဈေးပြောင်းတတ်လို့ ပို့စ်မှာ နေ့စွဲ ထည့်ပါ။'] },
    en: { name: 'Phone shop', result: 'Orders', who: 'New phone buyers', problem: 'Choosing a model', wants: 'Price and warranty', hook: 'Which phone fits my budget?', topic: 'Phones by budget', proof: ['Model comparison', 'Camera samples', 'Warranty details'], button: 'Check stock', show: 'Price and warranty', confirm: ['Model and colour', 'Stock', 'Price and payment'], care: ['Help move data', 'Give the warranty card', 'Say where to get help'], obstacle: 'price or an unclear warranty', tip: [4, 'Prices change, so put a date on the post.'] },
  },
  {
    id: 'furniture',
    my: { name: 'ပရိဘောဂဆိုင်', result: 'အော်ဒါ', who: 'အိမ်ပြင်ဆင်နေသူ', problem: 'အခန်းနဲ့ ဆံ့မဆံ့', wants: 'အတိုင်းအတာ', hook: 'အခန်းကျဉ်းမှာ ဘယ်ဆိုဖာ ထားသင့်လဲ?', topic: 'အခန်းတိုင်းနည်း', proof: ['အတိုင်းအတာ', 'သစ်သား အမျိုးအစား', 'အိမ်မှာ ထားထားပုံ'], button: 'အတိုင်းအတာ မေးမယ်', show: 'ဈေးနဲ့ ပို့ခ', confirm: ['အတိုင်းအတာ', 'ပို့ရမယ့်လိပ်စာ', 'လှေကား / ဓာတ်လှေကား'], care: ['တပ်ဆင်ပေး', 'ထိန်းသိမ်းနည်း ပြော', 'ပြဿနာရှိလား မေး'], obstacle: 'ပို့ခ ဒါမှမဟုတ် အတိုင်းအတာ မသေချာတာ' },
    en: { name: 'Furniture shop', result: 'Orders', who: 'People furnishing', problem: 'Will it fit?', wants: 'Measurements', hook: 'Which sofa fits a small room?', topic: 'Measure your room', proof: ['Measurements', 'Type of wood', 'Photos in real homes'], button: 'Ask about size', show: 'Price and delivery', confirm: ['Measurements', 'Delivery address', 'Stairs or lift'], care: ['Assemble it', 'Explain care', 'Ask about problems'], obstacle: 'delivery cost or unsure measurements' },
  },
  {
    id: 'property',
    my: { name: 'အိမ်ခြံမြေ', result: 'လာကြည့်မယ့်သူ', who: 'အိမ်ဝယ် / ငှားမယ့်သူ', problem: 'ယုံရမလား မသေချာ', wants: 'နေရာနဲ့ ဈေး', hook: 'အိမ်မဝယ်ခင် ဘာတွေ စစ်ရမလဲ?', topic: 'ဝယ်ခင် စစ်ရန်', proof: ['အခန်း ဗီဒီယိုအစစ်', 'အကျယ်နဲ့ ဈေး', 'စာရွက်စာတမ်း'], button: 'လာကြည့်မယ်', show: 'ကြည့်လို့ရတဲ့ရက်', confirm: ['ဘတ်ဂျက်', 'လိုချင်တဲ့ မြို့နယ်', 'ကြည့်မယ့်ရက်'], care: ['စာရွက်စာတမ်း ကူညီ', 'ပြောင်းရွှေ့ရန် အကြံပေး', 'မိတ်ဆက်ပေးဖို့ မေး'], obstacle: 'ဈေး၊ နေရာ ဒါမှမဟုတ် စာရွက်စာတမ်း', tip: [3, 'ရောင်းပြီးသားအိမ်ကို ကြော်ငြာထဲက ချက်ချင်း ဖြုတ်ပါ။'] },
    en: { name: 'Property agency', result: 'Viewings', who: 'Buyers and renters', problem: 'Can I trust it?', wants: 'Location and price', hook: 'What should I check before buying?', topic: 'Checks before buying', proof: ['Real video tour', 'Size and price', 'Documents'], button: 'Book a viewing', show: 'Viewing days', confirm: ['Budget', 'Preferred area', 'Viewing date'], care: ['Help with paperwork', 'Give moving advice', 'Ask for referrals'], obstacle: 'price, location or documents', tip: [3, 'Take sold homes out of your ads right away.'] },
  },
  {
    id: 'travel',
    my: { name: 'ခရီးသွားလုပ်ငန်း', result: 'Booking', who: 'မိသားစုနဲ့ သူငယ်ချင်း', problem: 'စီစဉ်ရ ခက်', wants: 'ကုန်ကျစရိတ်', hook: '၃ ရက်ခရီးမှာ ဘာတွေ လည်လို့ရလဲ?', topic: 'ခရီးစဉ် နမူနာ', proof: ['နေ့စဉ် ခရီးစဉ်', 'ဈေးထဲ ပါတာ / မပါတာ', 'ဟိုတယ် ပုံအစစ်'], button: 'ခရီးစဉ် မေးမယ်', show: 'ထွက်မယ့်ရက်နဲ့ ဈေး', confirm: ['သွားမယ့်ရက်', 'လူဦးရေ', 'စရံငွေ'], care: ['ယူရမယ့်ပစ္စည်း ပို့', 'ခရီးတွင်း ဆက်သွယ်ရန်', 'အကြံပြုချက် မေး'], obstacle: 'ရက် ဒါမှမဟုတ် ဈေး မကိုက်တာ', tip: [4, 'ဖျက်ရင် ငွေပြန်အမ်းမလားဆိုတာ ကြိုပြောပါ။'] },
    en: { name: 'Travel agency', result: 'Bookings', who: 'Families and friends', problem: 'Hard to plan', wants: 'Total cost', hook: 'What can we see in three days?', topic: 'Sample itinerary', proof: ['Day-by-day plan', 'What the price covers', 'Real hotel photos'], button: 'Ask about a trip', show: 'Dates and price', confirm: ['Travel dates', 'Number of people', 'Deposit'], care: ['Send a packing list', 'Give a trip contact', 'Ask for feedback'], obstacle: 'dates or price', tip: [4, 'Explain the refund rules before people pay.'] },
  },
  {
    id: 'gym',
    my: { name: 'Gym', result: 'Member အသစ်', who: 'အခုမှ စမယ့်သူ', problem: 'ဘယ်လိုစရမှန်း မသိ', wants: 'လစဉ်ကြေး', hook: 'ပထမဆုံးနေ့ Gym မှာ ဘာလုပ်ရမလဲ?', topic: 'ပထမဆုံးနေ့', proof: ['စက်နဲ့ နေရာ ပုံ', 'Trainer အချက်အလက်', 'ကြေးနဲ့ အချိန်'], button: 'အစမ်း လာမယ်', show: 'လစဉ်ကြေး', confirm: ['ရည်မှန်းချက်', 'လာမယ့်အချိန်', 'ကျန်းမာရေး အခြေအနေ'], care: ['ပထမပတ် လမ်းညွှန်', 'တိုးတက်မှု မေး', 'သက်တမ်းကုန်ခါနီး ပြော'], obstacle: 'အချိန် ဒါမှမဟုတ် လစဉ်ကြေး', tip: [2, 'ရက်အတိအကျနဲ့ ပိန်မယ်လို့ အာမမခံပါနဲ့။'] },
    en: { name: 'Gym', result: 'New members', who: 'Beginners', problem: 'Where to start', wants: 'Monthly fee', hook: 'What do I do on my first gym day?', topic: 'Your first day', proof: ['Photos of the gym', 'Trainer profiles', 'Fees and hours'], button: 'Try a session', show: 'Monthly fee', confirm: ['Goal', 'Preferred time', 'Health conditions'], care: ['Guide the first week', 'Ask about progress', 'Remind before expiry'], obstacle: 'time or the monthly fee', tip: [2, 'Do not promise weight loss by a certain date.'] },
  },
  {
    id: 'b2b',
    my: { name: 'B2B ဝန်ဆောင်မှု', result: 'ဈေးနှုန်းတောင်းသူ', who: 'ကုမ္ပဏီ တာဝန်ခံ', problem: 'အချိန်ကုန် / စရိတ်များ', wants: 'ရလဒ်နဲ့ ဈေး', hook: 'ဒီအလုပ်ကို ဘယ်လို အချိန်ချွေတာမလဲ?', topic: 'အချိန်ချွေတာနည်း', proof: ['လုပ်ခဲ့တဲ့ Project', 'လုပ်ငန်းစဉ်', 'ပါဝင်တဲ့ ဝန်ဆောင်မှု'], button: 'ဈေးနှုန်း တောင်းမယ်', show: 'ဆက်သွယ်ရမယ့်သူ', confirm: ['လိုအပ်ချက်', 'ဘတ်ဂျက်နဲ့ အချိန်', 'ဆုံးဖြတ်မယ့်သူ'], care: ['စတင်ပုံ ရှင်းပြ', 'လစဉ် Report ပို့', 'စာချုပ်သစ် ဆွေးနွေး'], obstacle: 'ဘတ်ဂျက် ဒါမှမဟုတ် ဆုံးဖြတ်သူ မပါတာ', tip: [3, 'Client နာမည် မသုံးခင် ခွင့်အရင်တောင်းပါ။'] },
    en: { name: 'B2B service', result: 'Quote requests', who: 'Company managers', problem: 'Time or cost', wants: 'Results and price', hook: 'How can we save time on this job?', topic: 'Ways to save time', proof: ['Past projects', 'How we work', 'What is included'], button: 'Request a quote', show: 'Who to contact', confirm: ['Needs', 'Budget and timing', 'Who decides'], care: ['Explain how we start', 'Send monthly reports', 'Discuss renewal'], obstacle: 'budget, or the decision maker not being involved', tip: [3, 'Ask before using a client’s name.'] },
  },
];

/** What a learner types in for their own business. */
export interface OwnBusiness { name: string; outcome: keyof typeof OUTCOMES; question: string }
/** Ready answers for a business that is not listed, by what it wants customers to do. */
const OUTCOMES = {
  order: {
    my: { result: 'အော်ဒါ', wants: 'ဈေးနဲ့ ပို့ခ', proof: ['ပစ္စည်း ပုံအစစ်', 'ဈေးနဲ့ အရွယ်', 'ဝယ်သူ အကြံပြုချက်'], button: 'မှာယူမယ်', show: 'ဈေးနဲ့ ပို့ခ', confirm: ['ပစ္စည်းနဲ့ အရေအတွက်', 'လိပ်စာ', 'စုစုပေါင်းငွေ'], care: ['သုံးနည်း ပြော', 'အဆင်ပြေလား မေး', 'လဲလှယ်နည်း ရှင်းပြ'], obstacle: 'ဈေး ဒါမှမဟုတ် ပို့ခ' },
    en: { result: 'Orders', wants: 'Price and delivery', proof: ['Real product photos', 'Price and size', 'Customer feedback'], button: 'Order', show: 'Price and delivery', confirm: ['Item and quantity', 'Address', 'Total to pay'], care: ['Explain how to use it', 'Ask if all is well', 'Explain exchanges'], obstacle: 'price or delivery cost' },
  },
  booking: {
    my: { result: 'ရက်ချိန်း', wants: 'ဈေးနဲ့ အချိန်', proof: ['လုပ်ခဲ့တဲ့ အလုပ်နမူနာ', 'ဈေးတွက်ပုံ', 'ကြာမယ့်အချိန်'], button: 'ရက်ချိန်းယူမယ်', show: 'အားတဲ့အချိန်', confirm: ['လိုချင်တဲ့ ဝန်ဆောင်မှု', 'ရက်နဲ့ အချိန်', 'ဖုန်းနံပါတ်'], care: ['ပြီးနောက် အကြံပေး', 'အဆင်ပြေလား မေး', 'နောက်ရက်ချိန်း အကြံပေး'], obstacle: 'ဈေး ဒါမှမဟုတ် အချိန် မကိုက်တာ' },
    en: { result: 'Appointments', wants: 'Price and time', proof: ['Examples of past work', 'How the price is set', 'How long it takes'], button: 'Book now', show: 'Free time slots', confirm: ['Service wanted', 'Date and time', 'Phone number'], care: ['Give advice afterwards', 'Ask if all is well', 'Suggest a next visit'], obstacle: 'price or available times' },
  },
  signup: {
    my: { result: 'စာရင်းပေးသူ', wants: 'ကြေးနဲ့ အချိန်', proof: ['ပါဝင်တဲ့ အကြောင်းအရာ', 'ကြေးနဲ့ အချိန်ဇယား', 'အရင်ပါဝင်သူ အတွေ့အကြုံ'], button: 'စာရင်းပေးမယ်', show: 'ကြေးနဲ့ အချိန်', confirm: ['ရည်ရွယ်ချက်', 'တက်နိုင်တဲ့အချိန်', 'ဖုန်းနံပါတ်'], care: ['ဝင်ရောက်နည်း ပို့', 'ပထမပတ် ကူညီ', 'အကြံပြုချက် မေး'], obstacle: 'ကြေး ဒါမှမဟုတ် အချိန်' },
    en: { result: 'Sign-ups', wants: 'Fee and schedule', proof: ['What is included', 'Fee and schedule', 'Past members’ stories'], button: 'Sign up', show: 'Fee and schedule', confirm: ['Goal', 'Available time', 'Phone number'], care: ['Send joining details', 'Help in the first week', 'Ask for feedback'], obstacle: 'the fee or the schedule' },
  },
  visit: {
    my: { result: 'ဆိုင်လာသူ', wants: 'လိပ်စာ၊ ဖွင့်ချိန်', proof: ['ဆိုင် ပုံအစစ်', 'ဘာတွေ ရလဲ', 'ဈေးနှုန်း'], button: 'လမ်းညွှန် ကြည့်မယ်', show: 'လိပ်စာ၊ ဖွင့်ချိန်', confirm: ['လာမယ့်ရက်', 'လိုချင်တဲ့ပစ္စည်း', 'လက်ကျန် ရှိမရှိ'], care: ['ကျေးဇူးတင်ကြောင်း ပြော', 'အကြံပြုချက် မေး', 'ပစ္စည်းသစ် ပြောပြ'], obstacle: 'နေရာ ဒါမှမဟုတ် ဖွင့်ချိန်' },
    en: { result: 'Shop visits', wants: 'Address and hours', proof: ['Real shop photos', 'What you can buy', 'Prices'], button: 'Get directions', show: 'Address, hours', confirm: ['Day of the visit', 'Item wanted', 'In stock or not'], care: ['Say thank you', 'Ask for feedback', 'Share new arrivals'], obstacle: 'location or opening hours' },
  },
} satisfies Record<string, Record<Written, Pick<Facts, 'result' | 'wants' | 'proof' | 'button' | 'show' | 'confirm' | 'care' | 'obstacle'>>>;

export const outcomeNames: Record<Written, [keyof typeof OUTCOMES, string][]> = {
  my: [['order', 'ပစ္စည်း မှာယူဖို့'], ['booking', 'ရက်ချိန်း ယူဖို့'], ['signup', 'စာရင်းပေးဖို့'], ['visit', 'ဆိုင်ကို လာဖို့']],
  en: [['order', 'Order a product'], ['booking', 'Book an appointment'], ['signup', 'Sign up'], ['visit', 'Visit the shop']],
};

/** Cuts typed text to fit a card, never through the middle of a Burmese letter. */
function short(text: string, max = 15) {
  const letters = Array.from(new Intl.Segmenter('my', { granularity: 'grapheme' }).segment(text), x => x.segment);
  return letters.length > max ? `${letters.slice(0, max).join('').trim()}…` : text;
}

const HOOK = { my: (name: string) => `${name} ကို မရွေးခင် ဘာတွေ သိထားသင့်လဲ?`, en: (name: string) => `${name}: what should I know before choosing?` };
function ownFacts(own: OwnBusiness, lang: Lang): Facts {
  const name = own.name.trim() || say(lang, 'ကိုယ့်လုပ်ငန်း', 'Your business'), asked = own.question.trim();
  return {
    ...pick<Partial<Facts>>(OUTCOMES[own.outcome], lang) as Omit<Facts, 'name' | 'who' | 'problem' | 'hook' | 'topic'>, name,
    who: say(lang, 'ကိုယ့်ဝယ်သူ', 'Your customers'),
    problem: asked ? short(asked) : say(lang, 'သူတို့ ရှာနေတာ', 'What they look for'),
    hook: asked || pick(HOOK, lang)(name),
    topic: asked ? short(asked) : say(lang, 'မေးလေ့ရှိတာ', 'A common question'),
  };
}

const goals: Record<Written, [string, string]> = { my: ['Like များဖို့', 'Follower တိုးဖို့'], en: ['More likes', 'More followers'] };

function story(f: Facts, lang: Written): { want: string; bodies: Body[]; texts: string[] } {
  const my = lang === 'my', [a, b] = goals[lang];
  const rows = (...items: [string, string][]): Body => ({ kind: 'rows', items });
  const low = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const bodies: Body[] = [
    { kind: 'options', items: [a, my ? `${f.result} ပိုရဖို့` : `More: ${low(f.result)}`, b], picked: 1 },
    my ? rows(['ဘယ်သူ', f.who], ['ပြဿနာ', f.problem], ['သိချင်တာ', f.wants]) : rows(['Who', f.who], ['Problem', f.problem], ['Wants to know', f.wants]),
    my ? rows(['ပြမယ့်အရာ', 'ဗီဒီယိုတို'], ['အကြောင်း', f.topic], ['နေရာ', 'Facebook, TikTok']) : rows(['Show', 'Short video'], ['About', f.topic], ['Where', 'Facebook, TikTok']),
    { kind: 'checks', items: f.proof },
    my ? rows(['ခလုတ်', f.button], ['ပြရမယ့်အရာ', f.show], ['ရလဒ်', f.result]) : rows(['Button', f.button], ['Show', f.show], ['Result', f.result]),
    { kind: 'checks', items: f.confirm },
    { kind: 'checks', items: f.care },
    my ? rows(['အရင်ကြည့်', 'စာမေးသူ'], ['ပြီးရင်', f.result], ['ကွာနေရင်', 'အကြောင်းရင်း ရှာ']) : rows(['First', 'Enquiries'], ['Then', f.result], ['Big gap', 'Find the reason']),
  ];
  const texts = my ? [
    `${f.name} အတွက် Like များတာထက် ${f.result} ပိုရတာကို အဓိကထားမယ်။ တစ်လကို ဘယ်လောက်ရချင်လဲ အရင်သတ်မှတ်ပါ။`,
    `ဝယ်သူက ${f.wants} ကို အရင်သိချင်တတ်ပါတယ်။ ဝယ်သူတွေ မေးခဲ့တဲ့မေးခွန်းကို သူတို့စကားအတိုင်း စုရေးထားပါ။`,
    `“${f.hook}” ဆိုတာကို ဖြေပေးတဲ့ ဗီဒီယိုတို လုပ်ပါ။ ချက်ချင်းမရောင်းသေးဘဲ အသုံးဝင်တာကို အရင်ပြပါ။`,
    `မဆုံးဖြတ်ခင် သိချင်တဲ့ ${f.proof[0]}၊ ${f.proof[1]} နဲ့ ${f.proof[2]} ကို ပြပါ။ တကယ့်အချက်အလက်ကိုပဲ သုံးပါ။`,
    `“${f.button}” ခလုတ်ကို ထင်ရှားအောင် ထားပါ။ ဘေးမှာ ${f.show} ကိုပါ ပြထားရင် ထပ်မေးစရာ မလိုတော့ပါဘူး။`,
    `${f.confirm[0]}၊ ${f.confirm[1]} နဲ့ ${f.confirm[2]} ကို မေးပြီး အတည်ပြုပါ။ စာမေးရုံပဲရှိသေးတဲ့သူကို ${f.result} ထဲ မတွက်ပါနဲ့။`,
    'ရောင်းပြီးတာနဲ့ မရပ်ပါနဲ့။ ဆက်ကူညီပေးရင် ပြန်လာဖို့ ပိုများပါတယ်။ ကြော်ငြာစာ ဆက်ပို့ချင်ရင် ခွင့်အရင်တောင်းပါ။',
    `စာမေးသူနဲ့ ${f.result} အရေအတွက်ကို လစဉ် ယှဉ်ကြည့်ပါ။ အများကြီးကွာနေရင် ${f.obstacle} ကြောင့်လား အရင်စစ်ပါ။`,
  ] : [
    `${f.name}: aim for ${low(f.result)} rather than likes. Decide how many you want each month.`,
    `Buyers often ask about this first: ${low(f.wants)}. Collect their questions in their own words.`,
    `Make a short video that answers “${f.hook}” Be useful first and sell later.`,
    `Show what people check before deciding: ${low(f.proof[0])}, ${low(f.proof[1])} and ${low(f.proof[2])}. Use real information only.`,
    `Make the “${f.button}” button easy to see. Next to it, show: ${low(f.show)}.`,
    `Ask about and confirm: ${low(f.confirm[0])}, ${low(f.confirm[1])} and ${low(f.confirm[2])}. An enquiry alone is not a result yet.`,
    'Do not stop at the sale. Helpful support brings people back. Ask before sending offers.',
    `Compare enquiries with ${low(f.result)} every month. If the gap is large, first check ${f.obstacle}.`,
  ];
  if (f.tip) texts[f.tip[0]] += ` ${f.tip[1]}`;
  return { want: f.name, bodies, texts };
}

/** In Shan the facts and the sentences around them are looked up apart, so a new business needs only its facts. */
function shanStory({ tip, ...facts }: Facts) {
  const s = aroundWords(facts, words => story(words, 'my'));
  if (tip) s.texts[tip[0]] += ` ${tip[1]}`;
  return s;
}
export const industryStory = (industry: Industry, lang: Lang) => lang === 'shn' ? shanStory(inShan(industry.my)) : story(industry[lang], lang);
export const ownStory = (own: OwnBusiness, lang: Lang) => ({ ...(lang === 'shn' ? shanStory(ownFacts(own, lang)) : story(ownFacts(own, lang), lang)), want: say(lang, '+ ကိုယ့်လုပ်ငန်း ထည့်မယ်', '+ My own business') });
