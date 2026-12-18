'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Lang } from '@/lib/lang';
import { pick } from '@/lib/shan';

/*
 * Makes the account through /api/register/ (a TRIAL_DAYS trial, signed in at once), then sends a copy without the
 * password to Formspree, which emails the teacher. The Formspree form id is set at build time in
 * NEXT_PUBLIC_FORMSPREE_ID; it is not a secret, and without it only the email copy is skipped.
 */
const FORM_ID = process.env.NEXT_PUBLIC_FORMSPREE_ID ?? '';

const TEXT = {
  my: {
    name: 'နာမည်', email: 'Email', phone: 'ဖုန်းနံပါတ်', password: 'Password', passwordHint: 'အနည်းဆုံး ၈ လုံး။ Login ဝင်တဲ့အခါ ဒီ Password ကို သုံးပါမယ်။',
    city: 'မြို့', track: 'အဓိက လေ့လာချင်တာ', note: 'မေးချင်တာ ဒါမှမဟုတ် ပြောချင်တာ',
    optional: 'မဖြည့်လည်း ရပါတယ်', send: 'စာရင်းသွင်းပြီး ၁၄ ရက် အခမဲ့ စမ်းမယ်', sending: 'အကောင့် ဆောက်နေပါတယ်…',
    tracks: ['အားလုံး', 'Meta Ads', 'Google Ads', 'TikTok Ads', 'Funnel နဲ့ Content', 'SEO', 'Media Plan'],
    errors: {
      exists: 'ဒီ Email နဲ့ စာရင်းသွင်းပြီးသားပါ။ Login ဝင်ပါ။',
      repeat: 'ဒီ Email ဒါမှမဟုတ် ဖုန်းနံပါတ်နဲ့ အခမဲ့ စမ်းသုံးပြီးသားပါ။ အရင်အကောင့်နဲ့ Login ဝင်ပါ။ Password မေ့ရင် ဆရာ့ကို Messenger ကနေ ပြောပါ။', weak: 'Password ကို အနည်းဆုံး ၈ လုံး ထားပါ။',
      invalid: 'နာမည်၊ Email နဲ့ ဖုန်းနံပါတ်ကို မှန်အောင် ဖြည့်ပါ။', setup: 'စာရင်းသွင်းတာ ခဏ ပိတ်ထားပါတယ်။ နောက်မှ ပြန်လာခဲ့ပါ။',
      down: 'ပို့လို့ မရပါဘူး။ အင်တာနက်ကို စစ်ပြီး ထပ်စမ်းကြည့်ပါ။',
    } as Record<string, string>,
    privacy: 'ဖြည့်ထားတာတွေကို အကောင့်ဆောက်ဖို့နဲ့ ဆက်သွယ်ဖို့ပဲ သုံးပါမယ်။',
  },
  en: {
    name: 'Name', email: 'Email', phone: 'Phone number', password: 'Password', passwordHint: 'At least 8 characters. You will log in with this password.',
    city: 'City', track: 'What you most want to learn', note: 'Questions or anything else',
    optional: 'optional', send: 'Register and start the 14-day free trial', sending: 'Making your account…',
    tracks: ['Everything', 'Meta Ads', 'Google Ads', 'TikTok Ads', 'Funnel and content', 'SEO', 'Media plan'],
    errors: {
      exists: 'This email is already registered. Please log in.',
      repeat: 'This email or phone number has already had a free trial. Log in with that account. If you forgot the password, tell the teacher on Messenger.', weak: 'Use a password of at least 8 characters.',
      invalid: 'Check your name, email and phone number.', setup: 'Registration is closed for now. Please come back later.',
      down: 'It could not be sent. Check your internet and try again.',
    } as Record<string, string>,
    privacy: 'Your details are only used for your account and to contact you.',
  },
};

export function RegisterForm({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  const [state, setState] = useState<'idle' | 'sending'>('idle');
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState('sending');
    setError('');
    let next = '';
    try {
      const res = await fetch('/api/register/', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...Object.fromEntries(data), lang }),
      });
      const out = await res.json().catch(() => ({})) as { ok?: boolean; error?: string; next?: string };
      if (!out.ok) { setError(out.error ?? 'down'); setState('idle'); return; }
      next = out.next ?? '/';
    } catch {
      setError('down'); setState('idle'); return;
    }
    /* The email copy for the teacher: never the password. If it fails the account is still made. */
    if (FORM_ID) {
      data.delete('password');
      data.set('_subject', `ads-class Register: ${String(data.get('name') ?? '').slice(0, 60)}`);
      data.set('language', lang);
      await Promise.race([
        fetch(`https://formspree.io/f/${FORM_ID}`, { method: 'POST', body: data, headers: { Accept: 'application/json' } }).catch(() => null),
        new Promise((r) => setTimeout(r, 4000)),
      ]);
    }
    window.location.assign(next);
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      <label>{t.name}<input name="name" required maxLength={100} autoComplete="name" /></label>
      <label>{t.email}<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
      <label>{t.phone}<input name="phone" type="tel" required maxLength={40} autoComplete="tel" inputMode="tel" /></label>
      <label>{t.password}<input name="password" type="password" required minLength={8} maxLength={200} autoComplete="new-password" /><small>{t.passwordHint}</small></label>
      <label>{t.city} <small>({t.optional})</small><input name="city" maxLength={80} autoComplete="address-level2" /></label>
      <label>{t.track}<select name="track" defaultValue={t.tracks[0]}>{t.tracks.map(x => <option key={x}>{x}</option>)}</select></label>
      <label>{t.note} <small>({t.optional})</small><textarea name="message" rows={3} maxLength={1000} /></label>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" className="auth-trap" aria-hidden="true" />
      {error && <p className="mk-error" role="alert">{t.errors[error] ?? t.errors.down}</p>}
      <button type="submit" className="start" disabled={state === 'sending'}>{state === 'sending' ? t.sending : t.send}</button>
      <p className="auth-small">{t.privacy}</p>
    </form>
  );
}
