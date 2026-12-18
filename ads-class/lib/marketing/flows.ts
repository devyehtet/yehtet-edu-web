import type { Body, Campaign, Fix, Step } from '../campaigns';
import type { Lang, Written } from '../lang';
import { pick, say } from '../shan';
import { industries, industryStory, ownStory } from './industries';
import type { OwnBusiness } from './industries';
import { copy as c } from './types';
import type { LocalText, TrackId } from './types';
import { walkthroughs } from './walkthroughs';

/*
 * The walkthroughs drawn with <CampaignFlow />, the same ring and cards as the ad lessons.
 * Titles and explanations come from walkthroughs.ts. This file adds the three short lines on each card.
 * A card is narrow: keep label and value together under about 30 letters.
 */
type Card = Record<Written, Body>;
const both = (my: string, en: string, body: (items: string[]) => Body): Card => ({ my: body(my.split(';')), en: body(en.split(';')) });
/** "label=value;label=value;label=value" */
const R = (my: string, en: string) => both(my, en, items => ({ kind: 'rows', items: items.map(x => x.split('=') as [string, string]) }));
/** Things to tick off. */
const C = (my: string, en: string) => both(my, en, items => ({ kind: 'checks', items }));
/** A choice of three; `picked` counts from 0. */
const O = (picked: number, my: string, en: string) => both(my, en, items => ({ kind: 'options', items, picked }));

interface FlowStep { name: LocalText; level: LocalText; status: Step['status']; picture: Campaign['picture']; term?: LocalText }
const s = (my: string, en: string, level: [string, string], status: Step['status'], picture: Campaign['picture'], term?: [string, string]): FlowStep =>
  ({ name: c(my, en), level: c(...level), status, picture, term: term && c(...term) });
const fix = (my: [string, string, string], en: [string, string, string]): Record<Written, Fix> => {
  const row = ([sign, look, fix]: [string, string, string]): Fix => ({ sign, look, fix });
  return { my: row(my), en: row(en) };
};
interface Flow { name: string; picture: Campaign['picture']; icon: Campaign['scenarios'][number]['icon']; steps: FlowStep[]; cards: Record<string, Card[]>; fixes: Record<Written, Fix>[] }

const CTA: [string, string] = ['CTA ဆိုတာ ဖတ်ပြီးရင် ဘာဆက်လုပ်ရမလဲ ပြောပြတဲ့စာ ဒါမှမဟုတ် ခလုတ်ပါ။', 'A CTA is the line or button that says what to do next.'];

const FLOWS: Record<TrackId, Flow> = {
  funnel: {
    name: 'Funnel', picture: 'cart', icon: 'person',
    steps: [
      s('ရည်မှန်းချက်', 'Goal', ['မစခင်', 'Before you start'], 'Plan', 'bid'),
      s('ဝယ်မယ့်သူ', 'Buyer', ['မစခင်', 'Before you start'], 'Plan', 'search'),
      s('TOFU', 'TOFU', ['စသိလာချိန်', 'Discover'], 'Create', 'video', ['TOFU ဆိုတာ ကိုယ့်လုပ်ငန်းကို မသိသေးတဲ့သူ စသိလာတဲ့အဆင့်ပါ။', 'TOFU is the stage where people first hear about you.']),
      s('MOFU', 'MOFU', ['ရွေးနေချိန်', 'Compare'], 'Create', 'gallery', ['MOFU ဆိုတာ စိတ်ဝင်စားလို့ နှိုင်းယှဉ်ရွေးနေတဲ့အဆင့်ပါ။', 'MOFU is the stage where interested people compare.']),
      s('BOFU', 'BOFU', ['ဝယ်တော့မယ့်ချိန်', 'Buy'], 'Create', 'cart', ['BOFU ဆိုတာ ဝယ်ဖို့ အဆင်သင့်ဖြစ်နေတဲ့အဆင့်ပါ။', 'BOFU is the stage where people are ready to buy.']),
      s('စာပြန်မယ်', 'Reply', ['Inbox / ဖုန်း', 'Inbox / phone'], 'Check', 'message'),
      s('ဆက်ကူညီမယ်', 'Support', ['ဝယ်ပြီးနောက်', 'After the sale'], 'Check', 'shield'),
      s('ရလဒ်စစ်မယ်', 'Review', ['လစဉ်', 'Every month'], 'Measure', 'versus'),
    ],
    cards: {
      repair: [
        O(1, 'လူသိများဖို့;ရက်ချိန်း ပိုရဖို့;Follower တိုးဖို့', 'More people know us;More bookings;More followers'),
        R('ဘယ်သူ=အိမ်ရှင်;ပြဿနာ=အဲကွန်းမအေး;သိချင်တာ=ဈေးနဲ့ အချိန်', 'Who=Homeowner;Problem=Aircon not cooling;Wants to know=Price and time'),
        R('ပြမယ့်အရာ=ဗီဒီယိုတို;အကြောင်း=ဘာကြောင့် မအေးလဲ;နေရာ=Facebook, TikTok', 'Show=Short video;About=Why it isn’t cooling;Where=Facebook, TikTok'),
        C('ပြင်ခဲ့တဲ့ အလုပ်နမူနာ;ဈေးတွက်ပုံ;လာပေးတဲ့ မြို့နယ်', 'Examples of past work;How the price is set;Townships covered'),
        R('ခလုတ်=ဖုန်းဆက်မယ်;ပြရမယ့်အရာ=ဖုန်းနံပါတ်;ရလဒ်=ရက်ချိန်း', 'Button=Call now;Show=Phone number;Result=Booking'),
        C('မြို့နယ် မေးပြီး;စက်ပြဿနာ မေးပြီး;လာမယ့်ရက် အတည်ပြုပြီး', 'Township asked;Problem asked;Date confirmed'),
        C('သုံးနည်း ပြောပြ;ဆက်သွယ်ရန် ပေး;သတိပေးဖို့ ခွင့်တောင်း', 'Explain aircon care;Share contact details;Ask before reminders'),
        R('အရင်ကြည့်=စုံစမ်းသူ;ပြီးရင်=ရက်ချိန်းရသူ;ကွာနေရင်=စာပြန်ပုံ စစ်', 'First=Enquiries;Then=Bookings;Big gap=Check replies'),
      ],
      course: [
        O(2, 'Message များဖို့;Like များဖို့;စာရင်းပေးသူ ပိုရဖို့', 'More messages;More likes;More enrolments'),
        R('ဘယ်သူ=လက်တွေ့သုံးချင်သူ;အခြေခံ=ရှိ / မရှိ မေး;သိချင်တာ=အချိန်နဲ့ ကြေး', 'Who=Practical learner;Basics=Ask first;Wants to know=Time and fee'),
        R('ပြမယ့်အရာ=နမူနာသင်ခန်းစာ;ကြေး=အခမဲ့;နေရာ=Facebook, YouTube', 'Show=Sample lesson;Price=Free;Where=Facebook, YouTube'),
        C('သင်ရိုး;လိုအပ်တဲ့ အခြေခံ;သင်တန်းသား အလုပ်နမူနာ', 'Syllabus;Basics needed;Student work'),
        R('ခလုတ်=စာရင်းပေးမယ်;ပြရမယ့်အရာ=ကြေးနဲ့ အချိန်;ရလဒ်=စာရင်းပေးသူ', 'Button=Enrol;Show=Fee and schedule;Result=Enrolment'),
        C('ရည်ရွယ်ချက် မေးပြီး;သင်တန်းနဲ့ ကိုက်ပြီး;စာရင်း အတည်ပြုပြီး', 'Goal asked;Course fits;Enrolment confirmed'),
        C('အတန်းဝင်နည်း ပို့;လေ့ကျင့်ခန်း ပေး;မေးလို့ရတဲ့နေရာ ပြ', 'Send joining details;Give exercises;Show where to ask'),
        R('အရင်ကြည့်=စုံစမ်းသူ;ပြီးရင်=စာရင်းပေးသူ;နောက်ဆုံး=တက်ရောက်သူ', 'First=Enquiries;Then=Enrolments;Last=Attendance'),
      ],
      shop: [
        O(0, 'အော်ဒါ ပိုရဖို့;Follower တိုးဖို့;လူသိများဖို့', 'More orders;More followers;More people know us'),
        R('ဘယ်သူ=ရုံးတက်သူ;ပြဿနာ=Size မသေချာ;သိချင်တာ=အသားနဲ့ ဝတ်ပုံ', 'Who=Office worker;Problem=Unsure of size;Wants to know=Fabric and fit'),
        R('ပြမယ့်အရာ=ဗီဒီယိုတို;အကြောင်း=တွဲဝတ်နည်း;နေရာ=Facebook, TikTok', 'Show=Short video;About=How to style it;Where=Facebook, TikTok'),
        C('Size ဇယား;အသား အနီးကပ်ပုံ;တကယ်ဝတ်ပြပုံ', 'Size chart;Fabric close-up;Photos when worn'),
        R('ခလုတ်=မှာယူမယ်;ပြရမယ့်အရာ=ဈေးနဲ့ ပို့ခ;ရလဒ်=အော်ဒါ', 'Button=Order;Show=Price and delivery;Result=Order'),
        C('လက်ကျန် စစ်ပြီး;Size၊ အရောင် မေးပြီး;စုစုပေါင်းငွေ ပြောပြီး', 'Stock checked;Size and colour asked;Total confirmed'),
        C('ပို့ပြီးကြောင်း ပြော;လဲလှယ်နည်း ရှင်းပြ;နောက်ထပ်ပို့ဖို့ ခွင့်တောင်း', 'Say it has shipped;Explain exchanges;Ask before sending offers'),
        R('အရင်ကြည့်=စာမေးသူ;ပြီးရင်=အော်ဒါ;နောက်ဆုံး=ပြန်ဝယ်သူ', 'First=Enquiries;Then=Orders;Last=Repeat buyers'),
      ],
    },
    fixes: [
      fix(['လူသိများပေမဲ့ စာမမေးဘူး', 'TOFU ကနေ MOFU', 'အလုပ်နမူနာ၊ ဈေးတွက်ပုံနဲ့ မေးလေ့ရှိတဲ့အဖြေတွေ ထည့်ပါ။'], ['People see it but nobody asks', 'TOFU to MOFU', 'Add examples, pricing details and answers to common questions.']),
      fix(['စာမေးပေမဲ့ မဝယ်ဘူး', 'MOFU ကနေ BOFU', 'ဈေး၊ ပို့ခ၊ အချိန်ထဲက ဘာကြောင့်လဲ စုမှတ်ပြီး အများဆုံးတစ်ခုကို အရင်ပြင်ပါ။'], ['People ask but do not buy', 'MOFU to BOFU', 'Record the reasons, such as price, delivery or time, and fix the most common one first.']),
      fix(['ဝယ်ပြီး ပြန်မလာဘူး', 'ဝယ်ပြီးနောက် ကူညီမှု', 'သုံးနည်း၊ လဲလှယ်နည်း ရှင်းပြပြီး ခွင့်ပြုထားသူကိုပဲ ဆက်ဆက်သွယ်ပါ။'], ['Buyers do not come back', 'Support after the sale', 'Explain care and exchanges, and follow up only with people who agreed to it.']),
    ],
  },
  content: {
    name: 'Content', picture: 'clapper', icon: 'heart',
    steps: [
      s('ရည်ရွယ်ချက်', 'Purpose', ['မစခင်', 'Before you start'], 'Plan', 'bid'),
      s('မေးခွန်း', 'Question', ['အကြံရှာမယ်', 'Find an idea'], 'Plan', 'message'),
      s('Hook', 'Hook', ['ပို့စ်ရဲ့ အစ', 'Start of the post'], 'Create', 'spark', ['Hook ဆိုတာ ဆက်ဖတ်ချင်စိတ်ဖြစ်အောင် ဆွဲထားတဲ့ ပထမဆုံးစာကြောင်းပါ။', 'A hook is the first line that makes people keep reading.']),
      s('အကြောင်းအရာ', 'Main answer', ['ပို့စ်ရဲ့ အလယ်', 'Middle of the post'], 'Create', 'display'),
      s('သက်သေ', 'Evidence', ['ပုံ / ဗီဒီယို', 'Photo / video'], 'Create', 'gallery'),
      s('CTA', 'CTA', ['ပို့စ်ရဲ့ အဆုံး', 'End of the post'], 'Create', 'promote', CTA),
      s('စစ်ဆေးမယ်', 'Check', ['မတင်ခင်', 'Before posting'], 'Check', 'office'),
      s('ရလဒ်ကြည့်မယ်', 'Review', ['တင်ပြီးနောက်', 'After posting'], 'Measure', 'versus'),
    ],
    cards: {
      video: [
        O(1, 'ဈေးနှုန်း ကြေညာဖို့;ပြဿနာကို ရှင်းပြဖို့;Like များဖို့', 'Announce a price;Explain a problem;Get more likes'),
        R('မေးသူ=အိမ်ရှင်;မေးခွန်း=ဘာအရင်စစ်ရမလဲ;ဘယ်ကရ=ဖုန်းမေးသူများ', 'Who asks=Homeowner;Question=What to check first;Found in=Phone enquiries'),
        O(0, 'Gas လိုနေပြီလို့ ထင်နေလား?;မင်္ဂလာပါ ခင်ဗျာ;ဒီနေ့ ပရိုမိုးရှင်း', 'Think it needs gas?;Hello everyone;Today’s promotion'),
        C('ဖြစ်တတ်တဲ့ လက္ခဏာ;ဘာကြောင့် ဖြစ်နိုင်လဲ;ဆရာခေါ်ရမယ့်အချိန်', 'Common signs;Possible causes;When to call a technician'),
        R('ပြမယ့်သူ=ပြင်ဆရာ;ပြမယ့်အရာ=တကယ့်အလုပ်;လိုအပ်တာ=ခွင့်ပြုချက်', 'Shown by=Technician;Show=Real work;Needed=Permission'),
        R('လုပ်စေချင်တာ=စာပို့မေး;ပို့ရမှာ=စက်အမျိုးအစား;ထပ်ပို့ရမှာ=လက္ခဏာ', 'Action=Send a message;Include=Aircon model;Also include=Symptoms'),
        C('အချက်အလက် မှန်;ဗီဒီယို ကြည်လင်;စာတန်းထိုး ပါ', 'Facts are right;Video is clear;Captions added'),
        R('ကြည့်=ကြည့်ချိန်;ကြည့်=သိမ်းထားသူ;နောက်အကြံ=ထပ်မေးတဲ့မေးခွန်း', 'Look at=Watch time;Look at=Saves;Next idea=New questions'),
      ],
      carousel: [
        O(0, 'Size ရွေးတတ်ဖို့;Like များဖို့;ဈေးလျှော့ ကြေညာဖို့', 'Help choose a size;Get more likes;Announce a sale'),
        R('မေးသူ=အဝတ်ဝယ်သူ;မေးခွန်း=M လား L လား;ဘယ်ကရ=အရင် Chat များ', 'Who asks=Clothes buyer;Question=M or L?;Found in=Past chats'),
        O(1, 'လူတိုင်းနဲ့ ကိုက်တယ်;M က ဒီအထည်နဲ့ ကိုက်မလား?;အသစ်ရောက်ပြီ', 'Fits everyone;Will your M fit this?;New arrivals'),
        R('ကတ် 1=တိုင်းတာနည်း;ကတ် 2=ဇယားဖတ်နည်း;ကတ် 3=ရွေးနည်း', 'Card 1=How to measure;Card 2=Read the chart;Card 3=How to choose'),
        C('အထည်ကို တကယ်တိုင်း;Unit ရေးထား;ပုံနဲ့ ဇယား တူ', 'Garment measured;Units shown;Photo matches chart'),
        R('လုပ်စေချင်တာ=Size မေး;ပို့ရမှာ=တိုင်းတာချက်;နေရာ=နောက်ဆုံးကတ်', 'Action=Ask about size;Include=Measurements;Where=Last card'),
        C('ဖုန်းမှာ ဖတ်ရလွယ်;ကတ်အစဉ် မှန်;လက်ကျန် ရှိ', 'Easy to read on a phone;Cards in order;In stock'),
        R('ကြည့်=သိမ်းထားသူ;ကြည့်=Size မေးသူ;ပြင်ရန်=နားမလည်တဲ့ကတ်', 'Look at=Saves;Look at=Size questions;Fix=Confusing cards'),
      ],
      offer: [
        O(2, 'လူတိုင်း ဝင်လာဖို့;Like များဖို့;ကိုက်သူ စာရင်းပေးဖို့', 'Attract everyone;Get more likes;Get suitable enrolments'),
        R('မေးသူ=သင်တန်းရှာသူ;မေးခွန်း=ဘာလုပ်တတ်မလဲ;ဘယ်ကရ=စုံစမ်းသူများ', 'Who asks=Future student;Question=What will I learn?;Found in=Enquiries'),
        O(0, 'Calendar ဆွဲတတ်ချင်လား?;ဝင်ငွေ သေချာတိုးမယ်;သင်တန်းသစ် ဖွင့်ပြီ', 'Want to plan a calendar?;Income guaranteed;New course open'),
        R('ဘာ=သင်ရိုး;ဘယ်သူ=တက်သင့်သူ;ဘယ်တော့=အချိန်ဇယား', 'What=Syllabus;Who=Suitable learners;When=Schedule'),
        C('နမူနာသင်ခန်းစာ;သင်တန်းသား အလုပ်;သုံးဖို့ ခွင့်ပြုချက်', 'Sample lesson;Student work;Permission to use it'),
        R('လုပ်စေချင်တာ=စာရင်းပေး;လင့်ခ်=တစ်ခုတည်း;ရောက်ရမှာ=ဒီသင်တန်း', 'Action=Enrol;Links=Only one;Goes to=This course'),
        C('ကြေး မှန်;ရက်စွဲ မှန်;လင့်ခ် ဖွင့်လို့ရ', 'Fee is right;Dates are right;Link works'),
        R('အရင်ကြည့်=ဝင်ကြည့်သူ;ပြီးရင်=စာရင်းပေးသူ;ကွာနေရင်=ဖောင် စစ်', 'First=Visitors;Then=Enrolments;Big gap=Check the form'),
      ],
    },
    fixes: [
      fix(['အစမှာတင် ကျော်သွားကြတယ်', 'Hook', 'မိတ်ဆက်စကား ဖြုတ်ပြီး ဝယ်သူမေးတဲ့မေးခွန်းနဲ့ တန်းစပါ။'], ['People leave at the start', 'Hook', 'Remove the introduction and open with the buyer’s question.']),
      fix(['ကြည့်ပေမဲ့ စာမမေးဘူး', 'CTA', 'ဘာပို့မေးရမလဲ တိတိကျကျပြောပြီး လုပ်စေချင်တာ တစ်ခုတည်း ထားပါ။'], ['People watch but do not ask', 'CTA', 'Say exactly what to send, and ask for one action only.']),
      fix(['ဘာတင်ရမလဲ မသိတော့ဘူး', 'Inbox နဲ့ Comment', 'ဝယ်သူတွေ ထပ်မေးတဲ့မေးခွန်းကို စုပြီး တစ်ခုကို ပို့စ်တစ်ပုဒ် ရေးပါ။'], ['No more ideas', 'Inbox and comments', 'Collect repeated questions and write one post for each.']),
    ],
  },
  seo: {
    name: 'SEO', picture: 'search', icon: 'eye',
    steps: [
      s('ရည်ရွယ်ချက်', 'Purpose', ['မစခင်', 'Before you start'], 'Plan', 'bid'),
      s('Search intent', 'Search intent', ['Google', 'Google'], 'Plan', 'search', ['Search intent ဆိုတာ ရှာတဲ့သူ တကယ်လိုချင်နေတဲ့အရာပါ။', 'Search intent is what the searcher really wants.']),
      s('Keyword', 'Keyword', ['စာရင်းလုပ်မယ်', 'Make a list'], 'Plan', 'keyword', ['Keyword ဆိုတာ လူတွေ Google မှာ ရိုက်ရှာတဲ့စကားလုံးပါ။', 'A keyword is what people type into Google.']),
      s('Title နဲ့ H1', 'Title and H1', ['Website', 'Website'], 'Create', 'display', ['H1 ဆိုတာ စာမျက်နှာထဲက ခေါင်းစဉ်ကြီးပါ။', 'The H1 is the main heading on the page.']),
      s('အဓိကအဖြေ', 'Main answer', ['Website', 'Website'], 'Create', 'office'),
      s('လင့်ခ်နဲ့ CTA', 'Links and CTA', ['Website', 'Website'], 'Create', 'promote', CTA),
      s('Index စစ်မယ်', 'Check indexing', ['Search Console', 'Search Console'], 'Check', 'phone', ['Index ဆိုတာ Google က ကိုယ့်စာမျက်နှာကို သူ့စာရင်းထဲ ထည့်ထားတာပါ။', 'Indexed means Google has added your page to its list.']),
      s('ရလဒ်ကြည့်မယ်', 'Review', ['Search Console', 'Search Console'], 'Measure', 'versus'),
    ],
    cards: {
      service: [
        O(0, 'ရက်ချိန်း မေးဖို့;ဗဟုသုတ ပေးဖို့;ဆိုင်ကို လာဖို့', 'Get a booking;Share knowledge;Bring people to the shop'),
        R('ရှာတဲ့စာ=အဲကွန်းဆေးခ;လိုချင်တာ=ဈေးနှုန်း;ထပ်လိုတာ=လာပေးမယ့်ဆိုင်', 'They type=Aircon cleaning;They want=The price;They also want=A shop that visits'),
        R('အဓိက=အဲကွန်းဆေးခ ရန်ကုန်;ဆက်စပ်=အဲကွန်းဆေး ဈေး;စာမျက်နှာ=တစ်ခုတည်း', 'Main=Yangon aircon cleaning;Related=Cleaning price;Page=Only one'),
        C('ဝန်ဆောင်မှုနာမည် ပါ;မြို့နာမည် ပါ;ဖတ်ရုံနဲ့ နားလည်', 'Names the service;Names the city;Clear at a glance'),
        C('ပါဝင်တဲ့ အလုပ်;ဈေးတွက်ပုံ;မြို့နယ်နဲ့ အချိန်', 'What is included;How the price is set;Townships and times'),
        R('ခလုတ်=ဖုန်းဆက်မယ်;လင့်ခ်=ဆက်စပ်ဆောင်းပါး;နေရာ=မြင်သာတဲ့နေရာ', 'Button=Call;Link=Related guide;Where=Easy to see'),
        C('ဖုန်းမှာ ဖွင့်ကြည့်;ခလုတ် နှိပ်စမ်း;URL Inspection စစ်', 'Open it on a phone;Try the button;Run URL Inspection'),
        R('ရှာတဲ့စာ=Query;ဝင်လာသူ=Clicks;လုပ်ငန်းရလဒ်=ရက်ချိန်း', 'What they typed=Query;Visits=Clicks;Business result=Bookings'),
      ],
      guide: [
        O(1, 'ချက်ချင်း ရောင်းဖို့;Size ရွေးတတ်ဖို့;Follower တိုးဖို့', 'Sell right away;Help choose a size;Get followers'),
        R('ရှာတဲ့စာ=Size ရွေးနည်း;လိုချင်တာ=နည်းလမ်း;မလိုချင်သေးတာ=ကြော်ငြာ', 'They type=How to pick a size;They want=The method;Not yet=A sales page'),
        R('အဓိက=ရှပ်အင်္ကျီ Size;ဆက်စပ်=ရင်အကျယ် တိုင်းနည်း;စာမျက်နှာ=ဆောင်းပါး', 'Main=Shirt size;Related=Measure your chest;Page=Guide'),
        C('မေးခွန်းနဲ့ ကိုက်;ဘာသိရမလဲ ပြော;Keyword ထပ်မနေ', 'Matches the question;Says what you learn;No repeated keywords'),
        C('တိုင်းတာပုံ;Size ဇယား;ရွေးနည်း နမူနာ', 'How to measure;Size chart;Worked example'),
        R('ခလုတ်=Size ဇယား;လင့်ခ်=ရှပ်အင်္ကျီများ;မသုံးရန်=ဒီမှာနှိပ်ပါ', 'Button=Size chart;Link=Shirts;Avoid=“Click here”'),
        C('ဖုန်းမှာ ဇယားဖတ်ရ;လင့်ခ် မပျက်;URL Inspection စစ်', 'Chart readable on a phone;Links work;Run URL Inspection'),
        R('ရှာတဲ့စာ=Query;ဝင်လာသူ=Clicks;ထပ်ဖြေရန်=မဖြေရသေးတာ', 'What they typed=Query;Visits=Clicks;Add=Missing answers'),
      ],
      local: [
        O(2, 'Online ရောင်းဖို့;ဗဟုသုတ ပေးဖို့;ဖုန်းဆက် / လာဖို့', 'Sell online;Share knowledge;Get calls and visits'),
        R('ရှာတဲ့စာ=အနီးနားက ဆိုင်;လိုချင်တာ=လိပ်စာ;ထပ်လိုတာ=ဖွင့်ချိန်', 'They type=Shop near me;They want=Address;They also want=Opening hours'),
        R('အဓိက=ဝန်ဆောင်မှု;ထပ်ထည့်=ဒေသနာမည်;ထပ်ထည့်=လုပ်ငန်းအမည်', 'Main=Service;Add=Area name;Add=Business name'),
        C('နာမည်အမှန် ပါ;ဒေသအမှန် ပါ;Profile နဲ့ တူ', 'Real business name;Real area;Same as the profile'),
        C('ဖုန်းနဲ့ လိပ်စာ;ဖွင့်ချိန်;တကယ့်ဆိုင်ပုံ', 'Phone and address;Opening hours;Real shop photos'),
        R('ခလုတ် 1=ဖုန်းခေါ်မယ်;ခလုတ် 2=လမ်းညွှန်;စမ်းရန်=မြေပုံ မှန်လား', 'Button 1=Call;Button 2=Directions;Test=Is the map right?'),
        C('Category မှန်;ဖုန်း၊ ဖွင့်ချိန် မှန်;ဖုန်းမှာ ဖွင့်ကြည့်', 'Category is right;Phone and hours right;Open it on a phone'),
        R('ကြည့်=ဖုန်းဆက်သူ;ကြည့်=လမ်းညွှန်ကြည့်သူ;လိုက်ပြင်=ဖွင့်ချိန်', 'Look at=Calls;Look at=Directions;Keep updated=Hours'),
      ],
    },
    fixes: [
      fix(['Google မှာ လုံးဝ မပေါ်ဘူး', 'URL Inspection', 'Index ဝင်ပြီးပြီလား စစ်ပါ။ တခြားစာမျက်နှာကနေ ဒီစာမျက်နှာကို လင့်ခ် ချိတ်ပါ။'], ['Not on Google at all', 'URL Inspection', 'Check whether the page is indexed, and link to it from your other pages.']),
      fix(['ပေါ်ပေမဲ့ လူမဝင်ဘူး', 'Title နဲ့ CTR', 'ဖတ်လိုက်တာနဲ့ ဘာအကြောင်းလဲ သိအောင် ခေါင်းစဉ်ကို ပြန်ရေးပါ။'], ['It shows but nobody clicks', 'Title and CTR', 'Rewrite the title so the topic is clear at a glance.']),
      fix(['ဝင်ပေမဲ့ မဆက်သွယ်ဘူး', 'အဓိကအဖြေနဲ့ CTA', 'ဈေးတွက်ပုံ၊ မြို့နယ်နဲ့ ဖုန်းခလုတ်ကို အပေါ်ပိုင်းမှာ ထားပါ။'], ['Visits but no enquiries', 'Main answer and CTA', 'Move pricing, area and the call button near the top.']),
    ],
  },
  media: {
    name: 'Media Plan', picture: 'channels', icon: 'check',
    steps: [
      s('ရည်မှန်းချက်', 'Goal', ['မစခင်', 'Before you start'], 'Plan', 'cart'),
      s('Audience', 'Audience', ['ဝယ်မယ့်သူ', 'The buyer'], 'Plan', 'message'),
      s('KPI', 'KPI', ['တိုင်းမယ့်ဂဏန်း', 'What to measure'], 'Plan', 'pixel', ['KPI ဆိုတာ အစီအစဉ် အောင်မြင်လား သိဖို့ ကြည့်မယ့် အဓိကဂဏန်းပါ။', 'A KPI is the main number that shows whether the plan worked.']),
      s('Channel', 'Channels', ['ပြမယ့်နေရာ', 'Where ads run'], 'Plan', 'channels'),
      s('ဘတ်ဂျက်', 'Budget', ['Channel အလိုက်', 'By channel'], 'Plan', 'bid'),
      s('အချိန်ဇယား', 'Timing', ['Flighting', 'Flighting'], 'Plan', 'promote', ['Flighting ဆိုတာ ဘယ်အချိန်မှာ ဘတ်ဂျက် ပိုသုံးမလဲ၊ လျှော့သုံးမလဲ စီစဉ်တာပါ။', 'Flighting is planning when to spend more and when to spend less.']),
      s('Tracking', 'Tracking', ['မစခင်', 'Before launch'], 'Check', 'office', ['UTM ဆိုတာ ဘယ်ကြော်ငြာကနေ ဝင်လာလဲ သိအောင် လင့်ခ်နောက်မှာ ထည့်တဲ့ စာသားပါ။', 'UTM tags are words added to a link so you can tell which ad brought the visit.']),
      s('ရလဒ်ကြည့်မယ်', 'Review', ['အပတ်တိုင်း', 'Every week'], 'Measure', 'versus'),
    ],
    cards: {
      opening: [
        O(0, 'ဆိုင်ကို လာဖို့;Online ရောင်းဖို့;Follower တိုးဖို့', 'Visit the shop;Sell online;Get followers'),
        R('နေရာ=ဆိုင်နား 3 km;အသက်=18–35;စိတ်ဝင်စားမှု=ကော်ဖီ၊ မုန့်', 'Area=3 km around;Age=18–35;Interests=Coffee, snacks'),
        R('အဓိက=ဆိုင်လာသူ;ကြော်ငြာ=Reach;စစ်နည်း=ကူပွန်ပြသူ', 'Main=Shop visits;In the ads=Reach;Check by=Coupons shown'),
        C('Facebook / Instagram;TikTok;Google Maps', 'Facebook / Instagram;TikTok;Google Maps'),
        R('စုစုပေါင်း=$300 / 30 ရက်;Meta=$180 (60%);TikTok=$120 (40%)', 'Total=$300 / 30 days;Meta=$180 (60%);TikTok=$120 (40%)'),
        R('ဖွင့်ပွဲမတိုင်ခင်=ပိုသုံး;ဖွင့်ပွဲပတ်=အများဆုံး;ကျန်တဲ့ရက်=ပုံမှန်', 'Before opening=Spend more;Opening week=Spend most;After=Steady'),
        C('ကူပွန်ကုဒ် ခွဲထား;Maps လမ်းညွှန် စစ်;ဆိုင်မှာ မေးမှတ်', 'Separate coupon codes;Check Maps directions;Ask in the shop'),
        R('Reach=24,000;ကူပွန်သုံးသူ=180;တစ်ယောက်=$1.67', 'Reach=24,000;Coupons used=180;Cost each=$1.67'),
      ],
      course: [
        O(1, 'Follower တိုးဖို့;စာရင်းပေးသူ ရဖို့;ဗီဒီယို ကြည့်ဖို့', 'Get followers;Get sign-ups;Get video views'),
        R('နေရာ=မြန်မာနိုင်ငံ;အသက်=20–40;လိုအပ်ချက်=အလုပ်အတွက် Skill', 'Location=Myanmar;Age=20–40;Need=Skills for work'),
        R('အဓိက=စာရင်းပေးသူ;ပစ်မှတ်=Lead 100;Lead တစ်ခု=$5 အောက်', 'Main=Sign-ups;Target=100 leads;Cost per lead=Under $5'),
        C('Meta Lead form;Google Search;YouTube', 'Meta lead form;Google Search;YouTube'),
        R('Meta=$300 (60%);Google=$150 (30%);စမ်းသပ်=$50 (10%)', 'Meta=$300 (60%);Google=$150 (30%);Test=$50 (10%)'),
        R('ပတ် 1 ကနေ 3=ပုံမှန်;ပတ် 4=ပိတ်ရက် ပြော;တစ်ရက်=$18 ခန့်', 'Weeks 1 to 3=Steady;Week 4=Closing date;Per day=About $18'),
        C('လင့်ခ်တိုင်း UTM;Lead form ချိတ်ပြီး;စမ်းဖြည့်ကြည့်', 'UTM on every link;Lead form connected;Test the form'),
        R('Lead=112;Lead တစ်ခု=$4.46;စာရင်းသွင်းသူ=21', 'Leads=112;Cost per lead=$4.46;Enrolled=21'),
      ],
      sale: [
        O(2, 'Like ရဖို့;Page ကြည့်ဖို့;အော်ဒါ ရဖို့', 'Get likes;Get page visits;Get orders'),
        R('ဝယ်ဖူးသူ=Retargeting;လူအသစ်=Lookalike;အသက်=18–30', 'Past buyers=Retargeting;New people=Lookalike;Age=18–30'),
        R('အဓိက=အော်ဒါ;အော်ဒါ တစ်ခု=$6 အောက်;ROAS=3 ဆ', 'Main=Orders;Cost per order=Under $6;ROAS=3x'),
        C('Meta Sales;TikTok ဗီဒီယို;ဝယ်ဖူးသူကို Message', 'Meta sales;TikTok video;Message past buyers'),
        R('Meta=$360 (60%);TikTok=$180 (30%);Retargeting=$60 (10%)', 'Meta=$360 (60%);TikTok=$180 (30%);Retargeting=$60 (10%)'),
        R('ပတ် 1=ပစ္စည်း မိတ်ဆက်;ပတ် 2=အများဆုံး သုံး;ပတ် 3=နောက်ဆုံးရက် ပြော', 'Week 1=Show the range;Week 2=Spend the most;Week 3=Last order date'),
        C('Pixel Purchase မှတ်;Stock နဲ့ ဈေး မှန်;အော်ဒါ မှတ်တမ်း', 'Pixel records purchases;Stock and prices right;Order log ready'),
        R('အော်ဒါ=118;အော်ဒါ တစ်ခု=$5.08;ROAS=3.9 ဆ', 'Orders=118;Cost per order=$5.08;ROAS=3.9x'),
      ],
    },
    fixes: [
      fix(['ဘတ်ဂျက် စောစောကုန်သွားတယ်', 'Pacing', 'တစ်ရက်ဘတ်ဂျက် ထားပြီး ဘယ်လောက်သုံးပြီးလဲ အပတ်တိုင်း စစ်ပါ။'], ['The budget ran out early', 'Pacing', 'Use a daily budget and check spend against the plan every week.']),
      fix(['လူမြင်ပေမဲ့ မဝယ်ဘူး', 'Funnel အဆင့်', 'မသိသေးတဲ့သူကိုပဲ ရောင်းမနေဘဲ ကြည့်ဖူးသူကို ပြန်ပြတဲ့ Retargeting ထည့်ပါ။'], ['Many see it, few buy', 'Funnel stage', 'Add retargeting for people who already watched, instead of selling to strangers only.']),
      fix(['Channel တစ်ခုက ဈေးကြီးနေတယ်', 'ရလဒ်တစ်ခုရဲ့ ကုန်ကျငွေ', 'ဘတ်ဂျက် 10–20% ကို ရလဒ်ကောင်းတဲ့ Channel ဆီ ရွှေ့ပါ။ တစ်ခါတည်း အကုန်မရွှေ့ပါနဲ့။'], ['One channel costs too much', 'Cost per result', 'Move 10–20% of its budget to the better channel. Do not move it all at once.']),
    ],
  },
};

/**
 * One marketing track as content for <CampaignFlow />. Funnel also offers more businesses,
 * and as its last choice the learner's own.
 */
export function marketingFlow(track: TrackId, lang: Lang, own?: OwnBusiness): Campaign {
  const flow = FLOWS[track], data = walkthroughs[track];
  const step = (i: number, body: Body, text: string): Step => {
    const st = flow.steps[i];
    return { name: pick(st.name, lang), level: pick(st.level, lang), status: st.status, picture: st.picture, title: pick(data.steps[i].title, lang), body, text: [(st.term && pick(st.term, lang)), text].filter(Boolean).join(' ') };
  };
  const more = track !== 'funnel' ? [] : [...industries.map(x => industryStory(x, lang)), ...(own ? [ownStory(own, lang)] : [])];
  const question = track !== 'funnel' ? pick(data.intro, lang) : say(lang, 'ကိုယ့်လုပ်ငန်းနဲ့ တူတာကို ရွေးပါ။ စာရင်းထဲမပါရင် “ကိုယ့်လုပ်ငန်း ထည့်မယ်” ကို နှိပ်ပါ။', 'Choose the business closest to yours. If it is not listed, press “My own business”.');
  return {
    name: flow.name, summary: pick(data.intro, lang), question, picture: flow.picture, firstChoice: 0,
    fixes: flow.fixes.map(f => pick(f, lang)),
    fixNote: say(lang, 'တစ်ခါပြင်ရင် တစ်ချက်ပဲ ပြောင်းစမ်းပါ။ ဒါမှ ဘာကြောင့် ပိုကောင်းလာလဲ သိနိုင်မှာပါ။', 'Change one thing at a time so you can tell what helped.'),
    scenarios: [
      ...data.scenarios.map(x => ({
        want: pick(x.name, lang), icon: flow.icon, weekly: 0,
        steps: flow.steps.map((_, i) => step(i, pick(flow.cards[x.id][i], lang), i === 0 ? `${pick(x.goal, lang)} ${pick(x.notes[i], lang)}` : pick(x.notes[i], lang))),
      })),
      ...more.map(x => ({ want: x.want, icon: flow.icon, weekly: 0, steps: x.bodies.map((body, i) => step(i, body, x.texts[i])) })),
    ],
  };
}
