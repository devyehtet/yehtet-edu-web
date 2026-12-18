import Link from 'next/link';
import { PRICE_THB, TRIAL_DAYS, MONTH_DAYS, daysLeft, expired } from '@/lib/access';
import { base, digits } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { PAYMENT } from '@/lib/payment';
import { pick } from '@/lib/shan';
import type { Session } from '@/lib/session';
import '@/app/welcome.css';

/** Where a learner lands when the trial or paid month has run out, and can also open early to pay ahead. */
const TEXT = {
  my: {
    title: 'ဆက်လေ့လာဖို့ ငွေပေးချေပါ',
    trialOver: '၁၄ ရက် အခမဲ့ စမ်းသုံးချိန် ပြည့်သွားပါပြီ။',
    paidOver: 'ငွေပေးထားတဲ့ လ ပြည့်သွားပါပြီ။',
    trialLeft: 'အခမဲ့ စမ်းသုံးချိန် ကျန်ရက်',
    paidLeft: 'ငွေပေးထားတဲ့ လ ကျန်ရက်',
    ended: 'ပြည့်တဲ့နေ့', days: 'ရက်',
    price: 'တစ်လ', per: '၃၀ ရက်စာ သင်ခန်းစာ အားလုံး',
    stepsTitle: 'ငွေပေးချေနည်း',
    steps: [
      'အောက်က ဘဏ်အကောင့်ကို ၃၉၉ ဘတ် လွှဲပါ။',
      'လွှဲပြီးတဲ့ ပြေစာ (Slip) နဲ့ စာရင်းသွင်းထားတဲ့ Email ကို Messenger ကနေ ပို့ပေးပါ။',
      'ဆရာက စစ်ပြီး ၂၄ နာရီအတွင်း ၃၀ ရက် တိုးပေးပါမယ်။ ပြီးရင် သင်ခန်းစာတွေ ပြန်ပွင့်ပါမယ်။',
    ],
    promptpay: 'PromptPay', bank: 'ဘဏ်', account: 'အကောင့်နံပါတ်', name: 'အမည်', contact: 'ပြေစာ ပို့ရန်',
    soon: 'ငွေလွှဲရမယ့် အချက်အလက်ကို မကြာခင် ထည့်ပေးပါမယ်။ အခုလောလောဆယ် ဆရာကို တိုက်ရိုက် ဆက်သွယ်ပါ။',
    check: 'ငွေလွှဲပြီးပြီ၊ ပြန်စစ်မယ်', checkNote: 'ဆရာ တိုးပေးပြီးရင် ဒီခလုတ်ကို နှိပ်တာနဲ့ သင်ခန်းစာတွေ ပြန်ပွင့်ပါမယ်။',
    back: 'သင်ခန်းစာတွေဆီ ပြန်သွားမယ်',
  },
  en: {
    title: 'Pay to keep learning',
    trialOver: `Your ${TRIAL_DAYS}-day free trial has ended.`,
    paidOver: 'Your paid month has ended.',
    trialLeft: 'Free trial days left',
    paidLeft: 'Paid days left',
    ended: 'Ended on', days: 'days',
    price: 'a month', per: `${MONTH_DAYS} days of every lesson`,
    stepsTitle: 'How to pay',
    steps: [
      `Transfer ${PRICE_THB} baht to the bank account below.`,
      'Send the transfer slip and the email you registered with on Messenger.',
      `The teacher checks it and adds ${MONTH_DAYS} days within 24 hours. Your lessons then open again.`,
    ],
    promptpay: 'PromptPay', bank: 'Bank', account: 'Account number', name: 'Name', contact: 'Send the slip to',
    soon: 'The payment details will be added here soon. For now, please contact the teacher directly.',
    check: 'I have paid, check again', checkNote: 'Once the teacher has added your month, this button opens your lessons again.',
    back: 'Back to the lessons',
  },
};

const date = (ms: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'my-MM', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Bangkok' }).format(ms);

export function Pay({ lang, session }: { lang: Lang; session: Session }) {
  const t = pick(TEXT, lang);
  const b = base(lang);
  const until = session.until ?? null;
  const over = expired(until);
  const trial = session.plan !== 'paid';
  const details = ([['bank', PAYMENT.bank], ['account', PAYMENT.account], ['name', PAYMENT.name], ['promptpay', PAYMENT.promptpay], ['contact', PAYMENT.contact]] as const).filter(([, v]) => v);
  const link = (v: string) => /^https:\/\/m\.me\//.test(v) ? <a className="pay-msg" href={v} target="_blank" rel="noopener">Messenger ({v.replace(/^https:\/\/m\.me\//, '')})</a> : /^https?:\/\//.test(v) ? <a href={v} target="_blank" rel="noopener">{v.replace(/^https?:\/\//, '')}</a> : /@/.test(v) ? <a href={`mailto:${v}`}>{v}</a> : v;
  return (
    <div className="auth pay">
      <h1>{t.title}</h1>
      {until !== null && (over
        ? <p className="mk-error">{trial ? t.trialOver : t.paidOver} {t.ended} {date(until, lang)}</p>
        : <p className="pay-left">{trial ? t.trialLeft : t.paidLeft}: <b>{digits(daysLeft(until), lang)} {t.days}</b> ({date(until, lang)})</p>)}
      <div className="pay-price"><b>{PRICE_THB} THB</b><span>{t.price}</span><small>{t.per}</small></div>
      <h2>{t.stepsTitle}</h2>
      <ol className="pay-steps">{t.steps.map((x, i) => <li key={i}>{x}</li>)}</ol>
      {details.length ? <dl className="pay-details">{details.map(([k, v]) => <div key={k}><dt>{t[k]}</dt><dd>{link(v)}</dd></div>)}</dl> : <p className="auth-small">{t.soon}</p>}
      {PAYMENT.qr && <img className="pay-qr" src={PAYMENT.qr} alt="PromptPay QR" width={220} height={220} />}
      <a className="start pay-check" href={`${b}/`}>{over ? t.check : t.back}</a>
      {over && <p className="auth-small">{t.checkNote}</p>}
    </div>
  );
}
