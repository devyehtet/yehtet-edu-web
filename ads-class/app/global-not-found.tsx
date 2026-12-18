import type { Metadata } from 'next';
import { fonts } from '@/lib/fonts';
import { SITE } from '@/lib/site';
import './globals.css';

export const metadata: Metadata = { title: `404 | ${SITE.my.name}` };

/** One page for wrong addresses in either language. */
export default function NotFound() {
  return (
    <html lang="my" className={fonts}>
      <body>
        <header className="top"><a href="/" className="brand">{SITE.my.name}</a></header>
        <main>
          <div className="missing">
            <h1>ဒီစာမျက်နှာကို ရှာမတွေ့ပါ</h1>
            <p>လင့်ခ်မှားနေတာ ဒါမှမဟုတ် စာမျက်နှာလိပ်စာ ပြောင်းသွားတာ ဖြစ်နိုင်ပါတယ်။ <a href="/">ပင်မစာမျက်နှာကို ပြန်သွားမယ်</a></p>
            <p lang="en">This page does not exist. The link may be wrong. <a href="/en/">Go to the English home page</a></p>
          </div>
        </main>
      </body>
    </html>
  );
}
