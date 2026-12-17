'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import { LEARNING_TARGET } from '@/lib/learning';
import { useLang } from './useLang';
import { pick } from '@/lib/shan';

const TEXT = {
  my: {
    title: "တစ်ရက်ကို ကြော်ငြာဖိုး ဘယ်လောက်သုံးသင့်လဲ",
    text: `ဘယ်သူတွေကို ပြရင် ရလဒ်ကောင်းမလဲဆိုတာ Meta က စမ်းကြည့်ပါတယ်။ ဒီတွက်ချက်မှုမှာ တစ်ပတ်ကို ရလဒ် ${LEARNING_TARGET} ခုရဖို့ ထားထားပါတယ်။ တစ်ခုရဖို့ ကုန်ကျစရိတ်နဲ့ တစ်ရက်စာဘတ်ဂျက်ကို ဆွဲပြောင်းပြီး ဘယ်လောက်ရနိုင်လဲ ကြည့်ပါ။`,
    cost: 'ရလဒ်တစ်ခုရဖို့ ကုန်ကျစရိတ်', daily: 'တစ်နေ့တာ ဘတ်ဂျက်', week: 'တစ်ပတ်အတွင်း ရနိုင်မယ့် ခန့်မှန်းရလဒ်',
    enough: "ဒီခန့်မှန်းချက်အရ လိုတဲ့အရေအတွက် ပြည့်နိုင်ပါတယ်။",
    short: (need: number) => `ဒီခန့်မှန်းချက်အရ ရလဒ်အရေအတွက် ပြည့်မီဖို့ တစ်နေ့ $${need} ခန့် လိုနိုင်ပါတယ်။`,
    note: "ကိုယ်ထည့်ထားတဲ့ဈေးနဲ့ တွက်ထားတာမို့ လက်တွေ့မှာ ကွာနိုင်ပါတယ်။ တစ်ခုရဖို့ ဘယ်လောက်ကုန်လဲ မသိသေးရင် ငွေနည်းနည်းနဲ့ စမ်းပြီး ရလဒ်ကို အရင်ကြည့်ပါ။",
  },
  en: {
    title: 'How much should I spend a day?',
    text: `Meta needs about ${LEARNING_TARGET} results a week to learn who to show your ad to. Move the sliders.`,
    cost: 'Cost of one result', daily: 'Daily budget', week: 'Results you could get in a week',
    enough: 'That is enough. The learning phase can finish.',
    short: (need: number) => `Not enough yet. You need about $${need} a day.`,
    note: 'This is an estimate. If you do not know your cost yet, test with a small amount first and look at the results.',
  },
};

/** Two sliders and fifty dots: does this budget reach the results Meta needs in a week? */
export function Budget({ more }: { more: ReactNode }) {
  const t = pick(TEXT, useLang());
  const [cost, setCost] = useState(1);
  const [daily, setDaily] = useState(5);
  /* The tiny extra keeps 0.1 steps from losing a whole result to rounding. */
  const results = Math.floor((daily * 7) / cost + 1e-9);
  const enough = results >= LEARNING_TARGET;
  const need = Math.ceil((LEARNING_TARGET * cost) / 7 - 1e-9);
  return (
    <section className="budget" aria-labelledby="budget">
      <div>
        <h2 id="budget">{t.title}</h2>
        <p>{t.text}</p>
        <label>{t.cost}<output>${cost.toFixed(2)}</output>
          <input type="range" min={0.1} max={10} step={0.1} value={cost} onChange={(e) => setCost(Number(e.target.value))} aria-valuetext={`$${cost.toFixed(2)}`} />
        </label>
        <label>{t.daily}<output>${daily}</output>
          <input type="range" min={1} max={80} value={daily} onChange={(e) => setDaily(Number(e.target.value))} aria-valuetext={`$${daily}`} />
        </label>
      </div>
      <div className="budget-out">
        <p>{t.week}</p>
        <strong>{results.toLocaleString('en-US')}<small>/ {LEARNING_TARGET}</small></strong>
        <div className="seats" aria-hidden="true">{Array.from({ length: LEARNING_TARGET }, (_, i) => <i key={i} data-on={i < results || undefined} />)}</div>
        <p className="verdict" data-enough={enough || undefined} role="status">{enough ? t.enough : t.short(need)}</p>
        <p className="budget-note">{t.note} {more}</p>
      </div>
    </section>
  );
}
