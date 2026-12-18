import { MONTH_DAYS, daysLeft, expired } from '@/lib/access';
import type { Account } from '@/lib/access';
import '@/app/welcome.css';

/*
 * The teacher's page: every account, how long each may open the lessons, and a button that adds one paid month
 * after a transfer arrives. Shown only to the emails in ADMIN_EMAILS (see app/(my)/admin/page.tsx).
 */
const date = (ms: number) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Bangkok' }).format(ms);

function status(a: Account) {
  if (a.until === null) return <span className="ad-tag ad-staff">ဆရာ / အမြဲ</span>;
  if (expired(a.until)) return <span className="ad-tag ad-over">{a.plan === 'paid' ? 'လ ပြည့်ပြီ' : 'Trial ပြည့်ပြီ'}</span>;
  return <span className={a.plan === 'paid' ? 'ad-tag ad-paid' : 'ad-tag ad-trial'}>{a.plan === 'paid' ? 'ငွေပေးပြီး' : 'Trial'} · {daysLeft(a.until)} ရက်</span>;
}

export function Admin({ accounts, done, error }: { accounts: Account[] | 'down'; done?: string; error?: boolean }) {
  const list = accounts === 'down' ? [] : accounts;
  const count = (f: (a: Account) => boolean) => list.filter(f).length;
  return (
    <div className="admin">
      <h1>ကျောင်းသားများ</h1>
      <p>ငွေလွှဲတာ ရောက်ရင် အဲဒီကျောင်းသားရဲ့ &quot;၁ လ တိုးမယ်&quot; ကို နှိပ်ပါ။ {MONTH_DAYS} ရက် တိုးသွားပြီး သင်ခန်းစာတွေ ချက်ချင်း ပြန်ပွင့်ပါမယ်။ သက်တမ်း မကုန်ခင် ပေးရင် ကျန်တဲ့ရက်ပေါ် ဆက်ပေါင်းပေးပါတယ်။</p>
      {done && <p className="ad-ok" role="status">{done} ကို {MONTH_DAYS} ရက် တိုးပြီးပါပြီ။</p>}
      {(error || accounts === 'down') && <p className="mk-error" role="alert">Supabase ကို ချိတ်လို့ မရပါဘူး။ ခဏနေမှ ပြန်စမ်းပါ။</p>}
      <ul className="ad-sum">
        <li><b>{list.length}</b>စုစုပေါင်း</li>
        <li><b>{count((a) => a.plan === 'trial' && !expired(a.until))}</b>Trial</li>
        <li><b>{count((a) => a.plan === 'paid' && !expired(a.until))}</b>ငွေပေးပြီး</li>
        <li><b>{count((a) => expired(a.until))}</b>ပြည့်သွားပြီ</li>
      </ul>
      <div className="ad-wrap">
        <table className="ad-table">
          <thead><tr><th>ကျောင်းသား</th><th>ဆက်သွယ်ရန်</th><th>စာရင်းသွင်းတဲ့နေ့</th><th>အခြေအနေ</th><th>ပြည့်မယ့်နေ့</th><th></th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td><b>{a.name || '-'}</b>{a.track && <small>{a.track}</small>}{a.message && <small title={a.message}>{a.message.slice(0, 80)}</small>}</td>
                <td>{a.email}{a.phone && <small>{a.phone}</small>}{a.city && <small>{a.city}</small>}</td>
                <td>{a.createdAt ? date(a.createdAt) : '-'}</td>
                <td>{status(a)}</td>
                <td>{a.until === null ? '-' : date(a.until)}</td>
                <td>
                  <form method="post" action="/api/admin/extend/">
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit">၁ လ တိုးမယ်</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
