'use client';

import { useMemo, useState } from 'react';
import type { Lang } from '@/lib/lang';
import { pick, say } from '@/lib/shan';
import type { TrackId } from '@/lib/marketing/types';
import { marketingFlow } from '@/lib/marketing/flows';
import { outcomeNames } from '@/lib/marketing/industries';
import type { OwnBusiness } from '@/lib/marketing/industries';
import { CampaignFlow } from '../CampaignFlow';
import './walkthrough.css';

/** A worked example on the same ring of steps as the ad lessons. In Funnel, learners can enter their own business. */
export function MarketingWalkthrough({ track, lang }: { track: TrackId; lang: Lang }) {
  const funnel = track === 'funnel';
  const [own, setOwn] = useState<OwnBusiness>({ name: '', outcome: 'order', question: '' });
  const [picked, setPicked] = useState(0);
  const flow = useMemo(() => marketingFlow(track, lang, funnel ? own : undefined), [track, lang, funnel, own]);
  const change = (part: Partial<OwnBusiness>) => setOwn({ ...own, ...part });
  return <div className={funnel ? 'mw mw-many' : 'mw'} id="walkthrough">
    <CampaignFlow campaign={flow} lang={lang} headingLevel="h2" stepSeconds={7} onScenario={setPicked}
      picker={funnel && picked === flow.scenarios.length - 1 && <div className="mw-own">
        <label>{say(lang, 'ဘာလုပ်ငန်းလဲ', 'Your business')}<input value={own.name} maxLength={40} placeholder={say(lang, 'ဥပမာ — ပန်းဆိုင်', 'For example, flower shop')} onChange={e => change({ name: e.target.value })} /></label>
        <label>{say(lang, 'ဝယ်သူကို ဘာလုပ်စေချင်လဲ', 'What should customers do?')}<select value={own.outcome} onChange={e => change({ outcome: e.target.value as OwnBusiness['outcome'] })}>{pick(outcomeNames, lang).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>
        <label>{say(lang, 'ဝယ်သူ အများဆုံးမေးတာ', 'What do they ask most?')}<input value={own.question} maxLength={80} placeholder={say(lang, 'ဥပမာ — ဒီနေ့ပဲ ပို့လို့ရလား?', 'For example, can you deliver today?')} onChange={e => change({ question: e.target.value })} /></label>
        <p>{say(lang, 'ရေးလိုက်တာနဲ့ အောက်က အဆင့်တွေ ပြောင်းသွားပါမယ်။ ရေးထားတာကို ဘယ်ကိုမှ မပို့ပါဘူး။', 'The steps below change as you type. Nothing you type is sent anywhere.')}</p>
      </div>}>
      <p className="mw-end">{say(lang, 'နားလည်ပြီဆိုရင် ကိုယ့်လုပ်ငန်းအတွက် စမ်းကြည့်ပါ။', 'Ready? Try it for your own business.')} <a href="#tool">{say(lang, 'Template ဖြည့်မယ်', 'Fill in the template')} ↓</a></p>
    </CampaignFlow>
  </div>;
}
