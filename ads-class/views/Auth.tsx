import Link from 'next/link';
import { RegisterForm } from '@/components/RegisterForm';
import { base } from '@/lib/lang';
import type { Lang } from '@/lib/lang';
import { pick } from '@/lib/shan';
import { safeNext } from '@/lib/session';
import '@/app/welcome.css';

const TEXT = {
  my: {
    registerTitle: 'စာရင်းသွင်းမယ်', registerIntro: 'ဖြည့်ပြီး ပို့လိုက်ရင် ဆရာဆီ Email ရောက်ပါမယ်။ အကောင့်ဆောက်ပြီးရင် Login အချက်အလက်ကို Email နဲ့ ပို့ပေးပါမယ်။',
    haveAccount: 'အကောင့် ရှိပြီးသားလား', login: 'Login ဝင်မယ်',
    loginTitle: 'Login ဝင်မယ်', loginIntro: 'ဆရာ ပို့ပေးထားတဲ့ Email နဲ့ Password ကို ဖြည့်ပါ။',
    email: 'Email', password: 'Password', send: 'ဝင်မယ်', noAccount: 'အကောင့် မရှိသေးဘူးလား', register: 'စာရင်းသွင်းမယ်',
    forgot: 'Password မေ့သွားရင် ဆရာကို ဆက်သွယ်ပါ။',
    errors: {
      wrong: 'Email ဒါမှမဟုတ် Password မှားနေပါတယ်။', empty: 'Email နဲ့ Password နှစ်ခုလုံး ဖြည့်ပါ။',
      busy: 'ခဏ စောင့်ပြီးမှ ထပ်ဝင်ကြည့်ပါ။', down: 'အခု ဝင်လို့ မရသေးပါဘူး။ ခဏနေမှ ထပ်စမ်းကြည့်ပါ။', setup: 'Login စနစ်ကို ပြင်ဆင်နေဆဲပါ။ ခဏနေမှ ပြန်လာခဲ့ပါ။',
    } as Record<string, string>,
  },
  en: {
    registerTitle: 'Register', registerIntro: 'Send this form and the teacher gets an email. Once your account is made, your login details are emailed to you.',
    haveAccount: 'Already have an account?', login: 'Log in',
    loginTitle: 'Log in', loginIntro: 'Use the email and password the teacher sent you.',
    email: 'Email', password: 'Password', send: 'Log in', noAccount: 'No account yet?', register: 'Register',
    forgot: 'If you forget your password, contact the teacher.',
    errors: {
      wrong: 'The email or password is wrong.', empty: 'Enter both your email and password.',
      busy: 'Please wait a moment, then try again.', down: 'Logging in is not working right now. Try again soon.', setup: 'Login is still being set up. Please come back soon.',
    } as Record<string, string>,
  },
};

export function Register({ lang }: { lang: Lang }) {
  const t = pick(TEXT, lang);
  return (
    <div className="auth">
      <h1>{t.registerTitle}</h1>
      <p>{t.registerIntro}</p>
      <RegisterForm lang={lang} />
      <p className="auth-switch">{t.haveAccount} <Link href={`${base(lang)}/login/`}>{t.login}</Link></p>
    </div>
  );
}

export function Login({ lang, error, next }: { lang: Lang; error?: string; next?: string }) {
  const t = pick(TEXT, lang);
  const message = error ? t.errors[error] ?? t.errors.down : null;
  return (
    <div className="auth">
      <h1>{t.loginTitle}</h1>
      <p>{t.loginIntro}</p>
      <form className="auth-form" method="post" action="/api/login/">
        <input type="hidden" name="lang" value={lang} />
        <input type="hidden" name="next" value={safeNext(next, `${base(lang)}/`)} />
        {message && <p className="mk-error" role="alert">{message}</p>}
        <label>{t.email}<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
        <label>{t.password}<input name="password" type="password" required maxLength={200} autoComplete="current-password" /></label>
        <button type="submit" className="start">{t.send}</button>
        <p className="auth-small">{t.forgot}</p>
      </form>
      <p className="auth-switch">{t.noAccount} <Link href={`${base(lang)}/register/`}>{t.register}</Link></p>
    </div>
  );
}
