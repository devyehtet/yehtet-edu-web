import { MONTH_DAYS, SOON_DAYS, daysLeft, endingSoon, expired } from '@/lib/access';
import type { Account } from '@/lib/access';
import '@/app/welcome.css';

/*
 * The teacher's page: every account, how long each may open the lessons, and the buttons that change that.
 * Search and the filter tabs are plain links and a GET form, so the page needs no script.
 * Shown only to the emails in ADMIN_EMAILS (see app/(my)/admin/page.tsx); the buttons post to /api/admin/account/.
 */
const date = (ms: number) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Bangkok' }).format(ms);

export type Show = 'all' | 'soon' | 'trial' | 'paid' | 'over' | 'lifetime';
const SHOWS: [Show, string, (a: Account) => boolean][] = [
  ['all', 'အားလုံး', () => true],
  ['soon', `${SOON_DAYS} ရက်အတွင်း ကုန်မယ်`, (a) => endingSoon(a)],
  ['trial', 'Trial', (a) => a.plan === 'trial' && !expired(a.until)],
  ['paid', 'ငွေပေးပြီး', (a) => a.plan === 'paid' && !expired(a.until)],
  ['over', 'ကုန်သွားပြီ', (a) => expired(a.until)],
  ['lifetime', 'Lifetime', (a) => a.until === null],
];
export const isShow = (v: unknown): v is Show => SHOWS.some(([k]) => k === v);

const DID: Record<string, string> = {
  month: `${MONTH_DAYS} ရက် တိုးပြီးပါပြီ`,
  takeMonth: `${MONTH_DAYS} ရက် ပြန်နုတ်ပြီးပါပြီ`,
  lifetime: 'Lifetime ပေးပြီးပါပြီ။ ဘယ်တော့မှ မကုန်တော့ပါဘူး',
  endLifetime: 'Lifetime ဖြုတ်ပြီးပါပြီ။ နောက်တစ်ခါ ဝင်ရင် ငွေပေးချေဖို့ ပြပါမယ်',
};

function status(a: Account) {
  if (a.until === null) return <span className="ad-tag ad-life">Lifetime</span>;
  if (expired(a.until)) return <span className="ad-tag ad-over">{a.plan === 'paid' ? 'လ ပြည့်ပြီ' : 'Trial ပြည့်ပြီ'}</span>;
  const soon = endingSoon(a) ? ' ad-soon' : '';
  return <span className={(a.plan === 'paid' ? 'ad-tag ad-paid' : 'ad-tag ad-trial') + soon}>{a.plan === 'paid' ? 'ငွေပေးပြီး' : 'Trial'} · {daysLeft(a.until)} ရက်</span>;
}

const Act = ({ id, action, children, quiet }: { id: string; action: string; children: string; quiet?: boolean }) => (
  <form method="post" action="/api/admin/account/">
    <input type="hidden" name="id" value={id} />
    <button type="submit" name="action" value={action} className={quiet ? 'ad-quiet' : undefined}>{children}</button>
  </form>
);

export function Admin({ accounts, self, show, q, done, did, reset, resetFor, error }: {
  accounts: Account[] | 'down'; self: (email: string) => boolean; show: Show; q: string;
  done?: string; did?: string; reset?: string; resetFor?: string; error?: string;
}) {
  const all = accounts === 'down' ? [] : accounts;
  const needle = q.trim().toLowerCase();
  const test = SHOWS.find(([k]) => k === show)![2];
  const list = all.filter((a) => test(a) && (!needle || [a.email, a.name, a.phone, a.city].some((v) => v.toLowerCase().includes(needle))));
  const link = (s: Show) => `/admin/?${new URLSearchParams({ ...(s === 'all' ? {} : { show: s }), ...(q ? { q } : {}) })}`.replace(/\?$/, '');
  return (
    <div className="admin">
      <h1>ကျောင်းသားများ</h1>
      <p>ငွေလွှဲတာ ရောက်ရင် အဲဒီကျောင်းသားရဲ့ &quot;၁ လ တိုးမယ်&quot; ကို နှိပ်ပါ။ {MONTH_DAYS} ရက် တိုးသွားပြီး သင်ခန်းစာတွေ ချက်ချင်း ပြန်ပွင့်ပါမယ်။ သက်တမ်း မကုန်ခင် ပေးရင် ကျန်တဲ့ရက်ပေါ် ဆက်ပေါင်းပေးပါတယ်။ ငွေမပေးရဘဲ အမြဲ ဝင်ခွင့်ပေးချင်ရင် &quot;Lifetime ပေးမယ်&quot; ကို နှိပ်ပါ။</p>

      {done && did && DID[did] && <p className="ad-ok" role="status">{done}: {DID[did]}။</p>}
      {reset && (
        <div className="ad-ok ad-reset" role="status">
          <p><b>{resetFor}</b> အတွက် Password အသစ်ထားဖို့ link ပါ။ ဒီ link ကို Copy ကူးပြီး Messenger ကနေ ပို့ပေးပါ။ ၂၄ နာရီအတွင်း တစ်ခါပဲ သုံးလို့ ရပါတယ်။</p>
          <input readOnly value={reset} aria-label="Password reset link" />
        </div>
      )}
      {error === 'self' && <p className="mk-error" role="alert">ဆရာ့ အကောင့်ကို ပြောင်းလို့ မရပါဘူး။ အမြဲ Lifetime ပါ။</p>}
      {((error && error !== 'self') || accounts === 'down') && <p className="mk-error" role="alert">Supabase ကို ချိတ်လို့ မရပါဘူး။ ခဏနေမှ ပြန်စမ်းပါ။</p>}

      <nav className="ad-tabs" aria-label="စစ်ထုတ်မယ်">
        {SHOWS.map(([k, label, f]) => (
          <a key={k} href={link(k)} aria-current={k === show ? 'page' : undefined} className={k === 'soon' && all.some(f) ? 'ad-tab-soon' : undefined}>
            {label} <b>{all.filter(f).length}</b>
          </a>
        ))}
      </nav>
      <form className="ad-search" method="get" action="/admin/" role="search">
        {show !== 'all' && <input type="hidden" name="show" value={show} />}
        <input type="search" name="q" defaultValue={q} placeholder="Email၊ နာမည်၊ ဖုန်း ဒါမှမဟုတ် မြို့နဲ့ ရှာမယ်" aria-label="ရှာမယ်" />
        <button type="submit">ရှာမယ်</button>
        {q && <a href={link(show).replace(/[?&]q=[^&]*/, '')}>ရှင်းမယ်</a>}
      </form>

      {list.length === 0 ? <p className="ad-none">ဒီစာရင်းထဲမှာ ဘယ်သူမှ မရှိပါဘူး။</p> : (
        <div className="ad-wrap">
          <table className="ad-table">
            <thead><tr><th>ကျောင်းသား</th><th>ဆက်သွယ်ရန်</th><th>စာရင်းသွင်းတဲ့နေ့</th><th>အခြေအနေ</th><th>ကုန်မယ့်နေ့</th><th></th></tr></thead>
            <tbody>
              {list.map((a) => (
                <tr key={a.id}>
                  <td><b>{a.name || '-'}</b>{a.track && <small>{a.track}</small>}{a.message && <small title={a.message}>{a.message.slice(0, 80)}</small>}</td>
                  <td>{a.email}{a.phone && <small>{a.phone}</small>}{a.city && <small>{a.city}</small>}</td>
                  <td>{a.createdAt ? date(a.createdAt) : '-'}</td>
                  <td>{status(a)}</td>
                  <td>{a.until === null ? '-' : date(a.until)}</td>
                  <td className="ad-acts">
                    {self(a.email) ? <span className="ad-tag ad-life">ဆရာ</span> : <>
                      {a.until !== null && <Act id={a.id} action="month">၁ လ တိုးမယ်</Act>}
                      {a.until !== null && <Act id={a.id} action="lifetime" quiet>Lifetime ပေးမယ်</Act>}
                      <details>
                        <summary>နောက်ထပ်</summary>
                        {a.until !== null && a.plan === 'paid' && <Act id={a.id} action="takeMonth" quiet>မှားနှိပ်မိလို့ ၁ လ ပြန်နုတ်မယ်</Act>}
                        {a.until === null && <Act id={a.id} action="endLifetime" quiet>Lifetime ဖြုတ်မယ်</Act>}
                        <Act id={a.id} action="reset" quiet>Password အသစ်ထားဖို့ link လုပ်မယ်</Act>
                      </details>
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
