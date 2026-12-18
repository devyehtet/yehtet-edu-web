'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick } from '@/lib/shan';

/*
 * Sends the form to Formspree, which emails it to the teacher. The form id is set at build time in
 * NEXT_PUBLIC_FORMSPREE_ID; it is not a secret. Nothing is stored on this site.
 */
const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID ?? '';

const TEXT = {
  my: {
    name: 'နာမည်', email: 'Email', phone: 'ဖုန်းနံပါတ်', city: 'မြို့', track: 'အဓိက လေ့လာချင်တာ', note: 'မေးချင်တာ ဒါမှမဟုတ် ပြောချင်တာ',
    optional: 'မဖြည့်လည်း ရပါတယ်', send: 'စာရင်းသွင်းမယ်', sending: 'ပို့နေပါတယ်…',
    tracks: ['အားလုံး', 'Meta Ads', 'Google Ads', 'TikTok Ads', 'Funnel နဲ့ Content', 'SEO', 'Media Plan'],
    done: 'စာရင်းသွင်းတာ ရပါပြီ။', doneText: 'ဆရာက စစ်ပြီး အကောင့် ဆောက်ပေးပါမယ်။ Login ဝင်ဖို့ Email နဲ့ Password ကို ဖြည့်ထားတဲ့ Email ကို ပို့ပေးပါမယ်။',
    back: 'ပင်မစာမျက်နှာကို ပြန်သွားမယ်',
    fail: 'ပို့လို့ မရပါဘူး။ အင်တာနက်ကို စစ်ပြီး ထပ်စမ်းကြည့်ပါ။', closed: 'စာရင်းသွင်းတာ ခဏ ပိတ်ထားပါတယ်။ နောက်မှ ပြန်လာခဲ့ပါ။',
    privacy: 'ဖြည့်ထားတာတွေကို အကောင့်ဆောက်ဖို့နဲ့ ဆက်သွယ်ဖို့ပဲ သုံးပါမယ်။',
  },
  en: {
    name: 'Name', email: 'Email', phone: 'Phone number', city: 'City', track: 'What you most want to learn', note: 'Questions or anything else',
    optional: 'optional', send: 'Register', sending: 'Sending…',
    tracks: ['Everything', 'Meta Ads', 'Google Ads', 'TikTok Ads', 'Funnel and content', 'SEO', 'Media plan'],
    done: 'Thank you, you are registered.', doneText: 'The teacher will check it, make your account and email your login details to the address you gave.',
    back: 'Back to the welcome page',
    fail: 'It could not be sent. Check your internet and try again.', closed: 'Registration is closed for now. Please come back later.',
    privacy: 'Your details are only used to make your account and to contact you.',
  },
};

export function RegisterForm({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'failed'>('idle');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set('_subject', `ads-class Register: ${String(data.get('name') ?? '').slice(0, 60)}`);
    data.set('language', lang);
    setState('sending');
    try {
      const res = await fetch(`https://formspree.io/f/${FORM_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      setState(res.ok ? 'done' : 'failed');
    } catch {
      setState('failed');
    }
  }

  if (state === 'done') return <div className="auth-done" role="status"><h2>{t.done}</h2><p>{t.doneText}</p><Link href={`${base(lang)}/welcome/`}>{t.back}</Link></div>;
  if (!FORM_ID) return <p className="mk-error">{t.closed}</p>;

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>{t.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>{t.email}<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label>{t.phone}<input name="phone" type="tel" required maxLength={40} autoComplete="tel" inputMode="tel" /></label>
      <label>{t.city} <small>({t.optional})</small><input name="city" maxLength={80} autoComplete="address-level2" /></label>
      <label>{t.track}<select name="track" defaultValue={t.tracks[0]}>{t.tracks.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>{t.note} <small>({t.optional})</small><textarea name="message" rows={3} maxLength={1000} /></label>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="auth-trap" aria-hidden="true" />
      {state === 'failed' && <p className="mk-error" role="alert">{t.fail}</p>}
      <button type="submit" className="start" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
      <p className="auth-small">{t.privacy}</p>
    </form>
  );
}
