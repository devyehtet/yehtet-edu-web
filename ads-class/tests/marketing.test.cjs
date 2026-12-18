const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const cache = new Map();
function load(name) {
  const file = path.resolve(__dirname, '..', name);
  if (cache.has(file)) return cache.get(file).exports;
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const mod = { exports: {} }; cache.set(file, mod);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const req = id => load(path.relative(path.resolve(__dirname, '..'), path.resolve(path.dirname(file), id.endsWith('.json') ? id : `${id}.ts`)));
  new Function('require', 'module', 'exports', js)(req, mod, mod.exports);
  return mod.exports;
}
const { marketingTracks, findMarketingTrack } = load('lib/marketing/index.ts');
const { buildMarketingFunnel, createCalendar, validDate, validBrief, planText, emptySeoBrief, seoBriefText, seoFields, seoChecks } = load('lib/marketing/tools.ts');
const brief = { business: 'Example shop', audience: 'Office workers', offer: 'Office shirts', action: 'Ask for a size in chat' };
const calendar = { ...brief, startDate: '2026-12-29', posts: 3, format: 'mixed' };

test('funnel supports discovery, evaluation, conversion and retention without mutating the brief', () => {
  const before = JSON.stringify(brief), cards = buildMarketingFunnel(brief, 'en');
  assert.deepEqual(cards.map(c => c.id), ['discover', 'consider', 'convert', 'retain']);
  assert.ok(cards[2].lines.some(l => l.value === brief.action));
  assert.match(cards[3].lines.map(l => l.value).join(' '), /permission/);
  assert.equal(JSON.stringify(brief), before);
  assert.equal(buildMarketingFunnel(brief, 'my').length, 4);
});
test('missing or oversized briefs cannot invent a plan', () => {
  assert.equal(validBrief({ ...brief, business: '   ' }), false);
  assert.equal(validBrief({ ...brief, action: 'x'.repeat(301) }), false);
  assert.throws(() => buildMarketingFunnel({ ...brief, audience: '' }, 'en'), /brief/);
});
test('calendar dates cross month/year boundaries and use the requested cadence', () => {
  const before = JSON.stringify(calendar), cards = createCalendar(calendar, 'en');
  assert.deepEqual(cards.map(c => c.title.slice(0, 10)), ['2026-12-29', '2026-12-31', '2027-01-02']);
  assert.deepEqual(cards.map(c => c.id), ['question', 'proof', 'offer']);
  assert.equal(createCalendar({ ...calendar, posts: 5 }, 'my').length, 5);
  const video = createCalendar({ ...calendar, format: 'video' }, 'en');
  assert.ok(video.every(c => c.lines.find(l => l.label === 'Format').value === 'Short video'));
  assert.equal(JSON.stringify(calendar), before);
});
test('invalid dates, leap days and unsupported calendar options are handled', () => {
  assert.equal(validDate('2028-02-29'), true);
  for (const value of ['2026-02-29', '2026-02-30', '2026-13-01', '', '2026-2-1']) assert.equal(validDate(value), false);
  assert.throws(() => createCalendar({ ...calendar, startDate: '2026-02-30' }, 'en'), /date/);
  assert.throws(() => createCalendar({ ...calendar, posts: 4 }, 'en'), /options/);
  assert.throws(() => createCalendar({ ...calendar, startDate: '9999-12-31' }, 'en'), /date/);
});
test('exports retain the current plan and distinguish manual SEO checks from an audit', () => {
  const output = planText('Draft', buildMarketingFunnel(brief, 'en'));
  assert.ok(output.includes(brief.action)); assert.ok(output.includes('retention'));
  const seo = emptySeoBrief(); seo.title = 'A real page title'; seo.outline = 'A question\nAnother question';
  const saved = seoBriefText(seo, ['mobile', 'not-a-real-check'], 'en');
  assert.ok(saved.includes(seo.title)); assert.ok(saved.includes(seo.outline));
  assert.match(saved, /not an automated site audit/);
  assert.equal((saved.match(/\[x\]/g) || []).length, 1);
  assert.equal((saved.match(/\[ \]/g) || []).length, seoChecks.length - 1);
  for (const f of seoFields) assert.ok(saved.includes(f.label.en));
});
test('all tracks are bilingual and internal links target known pages or lesson examples', () => {
  assert.deepEqual(marketingTracks.map(t => t.id), ['funnel', 'content', 'seo', 'media']);
  assert.equal(findMarketingTrack('unknown'), undefined);
  const topics = { meta: load('lib/campaigns.ts').campaigns, google: load('lib/google.ts').googleTopics, tiktok: load('lib/tiktok.ts').tiktokTopics };
  for (const track of marketingTracks) {
    assert.equal(new Set(track.lessons.map(l => l.id)).size, track.lessons.length);
    for (const lesson of track.lessons) for (const lang of ['my', 'en']) for (const item of [track.title, track.summary, track.outcome, lesson.title, lesson.intro, ...lesson.steps, lesson.example, lesson.task]) assert.ok(item[lang].trim());
    for (const link of track.related) {
      const [part, topic, scenario] = link.path.split('#')[0].split('/').filter(Boolean);
      if (part === 'marketing') { assert.ok(findMarketingTrack(topic)); continue; }
      if (['planner', 'workshop'].includes(part)) continue;
      assert.ok(topics[part]?.[topic]?.scenarios[Number(scenario ?? 1) - 1], link.path);
    }
  }
});

test('walkthrough scenarios provide a complete, bilingual explanation for every selectable step', () => {
  const { walkthroughs } = load('lib/marketing/walkthroughs.ts');
  for (const track of marketingTracks) {
    const flow = walkthroughs[track.id];
    assert.equal(flow.steps.length, 8);
    assert.equal(flow.scenarios.length, 3);
    assert.equal(new Set(flow.scenarios.map(s => s.id)).size, 3);
    for (const s of flow.scenarios) {
      assert.equal(s.cards.length, flow.steps.length, `${track.id}/${s.id} cards`);
      assert.equal(s.notes.length, flow.steps.length, `${track.id}/${s.id} explanations`);
      for (const value of [flow.intro, s.name, s.goal, ...s.cards, ...s.notes, ...flow.steps.flatMap(s => [s.title, s.label])]) {
        for (const lang of ['my', 'en']) assert.ok(value[lang]?.trim());
      }
    }
  }
});

test('every walkthrough has a complete eight-step ring in both languages', () => {
  const { marketingFlow } = load('lib/marketing/flows.ts');
  for (const track of marketingTracks) for (const lang of ['my', 'en']) {
    const flow = marketingFlow(track.id, lang);
    assert.equal(flow.scenarios.length, track.id === 'funnel' ? 13 : 3);
    assert.ok(flow.fixes.length >= 3);
    for (const s of flow.scenarios) {
      assert.equal(s.steps.length, 8);
      for (const step of s.steps) {
        assert.equal(step.body.items.length, 3, `${track.id}/${s.want}/${step.name}`);
        const words = [step.name, step.level, step.title, step.text, ...step.body.items.flat()];
        assert.ok(words.every(w => w?.trim()), `${track.id}/${s.want}/${step.name}`);
        if (lang === 'en') assert.doesNotMatch(words.join(' '), /[\u1000-\u109f]/);
      }
    }
  }
});

test('a learner can see the funnel for their own business, filled in or not', () => {
  const { marketingFlow } = load('lib/marketing/flows.ts');
  const { outcomeNames } = load('lib/marketing/industries.ts');
  for (const lang of ['my', 'en']) for (const [outcome] of outcomeNames[lang]) {
    for (const own of [{ name: '', question: '', outcome }, { name: 'ပန်းဆိုင်', question: 'ဒီနေ့ပဲ ပို့ပေးလို့ရလား၊ ပို့ခ ဘယ်လောက်လဲ?', outcome }]) {
      const s = marketingFlow('funnel', lang, own).scenarios.at(-1);
      assert.equal(s.steps.length, 8);
      assert.ok(s.steps.every(x => x.text.trim() && x.body.items.length === 3 && !/undefined/.test(JSON.stringify(x))));
      if (own.name) assert.match(s.steps[0].text, /ပန်းဆိုင်/);
      if (own.question) assert.ok(s.steps[2].text.includes(own.question));
    }
  }
});

test('the media plan works out every channel number from the budget and five estimates', () => {
  const { buildMediaPlan, mediaProblem, sampleMedia, weekWeights, blankChannel } = load('lib/marketing/mediaPlan.ts');
  const s = sampleMedia('en');
  const plan = buildMediaPlan(s);
  const meta = plan.channels[0];
  assert.equal(meta.impressions, 12_000_000);
  assert.equal(meta.reach, 6_000_000);
  assert.equal(meta.clicks, 180_000);
  assert.equal(Math.round(meta.engagements), 348_000);
  assert.equal(meta.conversions, 9_000);
  assert.equal(Math.round(meta.cpc * 10000) / 10000, 0.0333);
  assert.equal(Math.round(meta.cpa * 100) / 100, 0.67);
  assert.equal(meta.mmk, 23_400_000);
  assert.equal(plan.total.budget, 22_000);
  assert.equal(Math.round(plan.channels.reduce((a, c) => a + c.share, 0)), 100);
  assert.equal(plan.total.cpa, plan.total.budget / plan.total.conversions);
  assert.equal(plan.total.ctr, plan.total.clicks / plan.total.impressions * 100);
  assert.equal(Math.round(plan.weeks.reduce((a, w) => a + w.budget, 0) * 100) / 100, 22_000);
  assert.deepEqual(weekWeights(10, 'steady'), [7, 3]);
  assert.deepEqual(weekWeights(14, 'start'), [14, 7]);
  assert.deepEqual(weekWeights(5, 'end'), [5]);
  const none = buildMediaPlan({ ...s, channels: [{ ...s.channels[0], ctr: 0 }] });
  assert.equal(none.channels[0].cpc, null);
  assert.equal(none.channels[0].cpa, null);
  const one = (ch) => ({ ...s, channels: [{ ...s.channels[0], ...ch }] });
  assert.equal(mediaProblem({ ...s, business: ' ' }), 'business');
  assert.equal(mediaProblem({ ...s, days: 0 }), 'days');
  assert.equal(mediaProblem({ ...s, rate: -1 }), 'rate');
  assert.equal(mediaProblem({ ...s, channels: [blankChannel()] }), 'channels');
  assert.equal(mediaProblem(one({ budget: NaN })), 'budget');
  assert.equal(mediaProblem(one({ cpm: 0 })), 'cpm');
  assert.equal(mediaProblem(one({ freq: 0.5 })), 'freq');
  assert.equal(mediaProblem(one({ cvr: 101 })), 'rates');
  assert.equal(mediaProblem({ ...s, channels: [...s.channels, blankChannel()] }), null);
  assert.throws(() => buildMediaPlan({ ...s, days: 0 }), /media/);
});

test('the media plan adds revenue, ROAS, profit and the funnel stage split', () => {
  const { buildMediaPlan, mediaProblem, sampleMedia } = load('lib/marketing/mediaPlan.ts');
  const s = sampleMedia('en');
  const plan = buildMediaPlan(s);
  const meta = plan.channels[0];
  assert.equal(meta.revenue, 180_000);
  assert.equal(meta.roas, 30);
  assert.equal(meta.profit, 180_000 * 0.4 - 6000);
  assert.equal(plan.breakEven, 8);
  assert.equal(plan.total.revenue, plan.total.conversions * 20);
  assert.deepEqual(plan.stages.map(st => st.stage), ['Awareness', 'Consideration', 'Conversion']);
  assert.deepEqual(plan.stages.map(st => st.budget), [14_500, 4_500, 3_000]);
  assert.equal(Math.round(plan.stages.reduce((a, st) => a + st.share, 0)), 100);
  const plain = buildMediaPlan({ ...s, aov: 0, margin: 0 });
  assert.equal(plain.total.revenue, null);
  assert.equal(plain.channels[0].roas, null);
  assert.equal(plain.breakEven, null);
  assert.equal(buildMediaPlan({ ...s, margin: 0 }).channels[0].profit, null);
  const losing = buildMediaPlan({ ...s, aov: 2, margin: 10 });
  assert.ok(losing.channels.every(ch => ch.profit < 0));
  const { money } = load('lib/marketing/mediaPlan.ts');
  assert.equal(money(-1234.5), '-$1,234.50');
  assert.equal(money(null), '-');
  assert.equal(mediaProblem({ ...s, aov: -1 }), 'aov');
  assert.equal(mediaProblem({ ...s, margin: 120 }), 'margin');
});

test('the saved Excel file keeps working formulas, dropdowns and the typed words as text', () => {
  const { mediaSheet, sampleMedia, columns } = load('lib/marketing/mediaPlan.ts');
  const { xlsxParts, zip, col } = load('lib/xlsx.ts');
  const s = sampleMedia('en');
  const input = { ...s, business: '=HYPERLINK("x")', channels: [{ ...s.channels[0], name: '=cmd|x', notes: '<b>&' }, s.channels[1]] };
  const sheet = mediaSheet(input, 'en');
  const at = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref); const c = [...m[1]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1; return sheet.rows[m[2] - 1][c]; };
  assert.equal(col(0), 'A'); assert.equal(col(25), 'Z'); assert.equal(col(27), 'AB');
  assert.deepEqual(sheet.rows[10].map(c => c.v), columns('en'));
  assert.equal(columns('en').length, 28);
  assert.equal(at('A12').v, '=cmd|x');
  assert.equal(at('A12').f, undefined);
  assert.equal(at('H12').f, 'IF(Q12>0,ROUND(U12/Q12*1000,0),0)');
  assert.equal(at('L12').v, 0.015);
  assert.equal(at('U12').v, 6000);
  assert.equal(at('V12').f, 'IF($U$14>0,U12/$U$14,0)');
  assert.equal(at('X12').f, 'IF($B$5>0,O12*$B$5,"-")');
  assert.equal(at('Z12').f, 'IF(AND($B$5>0,$B$6>0),X12*$B$6-U12,"-")');
  assert.equal(at('AB12').v, 'Track');
  assert.equal(at('U14').f, 'SUM(U12:U13)');
  assert.equal(at('B6').v, 0.4);
  assert.equal(at('B7').f, 'IF(AND(B5>0,B6>0),ROUND(B5*B6,2),"-")');
  assert.equal(at('A18').v, 'Awareness');
  assert.equal(at('B18').f, 'SUMIF($C$12:$C$13,A18,$U$12:$U$13)');
  // Every formula that starts from a row of its own points at that row.
  sheet.rows.forEach((row, r) => row.forEach((c, n) => {
    if (!c?.f || /^SUM\(|^IF\(\$B\$4|SUMIF|^IF\(AND\(B5/.test(c.f)) return;
    const own = [...c.f.matchAll(/(?<![$A-Z])([A-Z]{1,2})(\d+)/g)].map(m => Number(m[2]));
    if (r + 1 !== 14) assert.ok(own.every(x => x === r + 1), `${col(n)}${r + 1} ${c.f}`);
  }));
  assert.deepEqual(sheet.lists.map(l => l.range), ['C12:C13', 'AB12:AB13']);
  const parts = xlsxParts([sheet]);
  const xml = parts['xl/worksheets/sheet1.xml'];
  assert.ok(xml.includes('<t xml:space="preserve">=HYPERLINK(&quot;x&quot;)') || xml.includes('=HYPERLINK(&quot;x&quot;)'));
  assert.ok(xml.includes('&lt;b&gt;&amp;'));
  assert.ok(xml.includes('<f>IF(Q12&gt;0,ROUND(U12/Q12*1000,0),0)</f>'));
  assert.ok(xml.includes('<formula1>"Plan,Test,Track,Optimize,Scale,Watch,Pause"</formula1>'));
  assert.ok(xml.includes('state="frozen"'));
  assert.ok(parts['xl/workbook.xml'].includes('fullCalcOnLoad="1"'));
  const file = zip(parts);
  assert.equal(new DataView(file.buffer).getUint32(0, true), 0x04034b50);
  assert.equal(new DataView(file.buffer).getUint32(file.length - 22, true), 0x06054b50);
  const my = mediaSheet(sampleMedia('my'), 'my');
  assert.ok(my.rows.some(r => r.some(c => c?.v === 'စုစုပေါင်း')));
});

test('placement buttons pick the right list and keep typed text', () => {
  const p = load('lib/marketing/placements.ts');
  assert.equal(p.placementGroup('Meta Remarketing'), 'Meta');
  assert.equal(p.placementGroup('YouTube'), 'YouTube');
  assert.equal(p.placementGroup('Google Search'), 'Google');
  assert.equal(p.placementGroup('Programmatic display'), 'Programmatic');
  assert.equal(p.placementGroup('TikTok'), 'TikTok');
  assert.equal(p.placementGroup('Radio'), null);
  const meta = p.placementGroups.Meta;
  let v = p.togglePlacement('', meta, 'IG Reels');
  v = p.togglePlacement(v, meta, 'FB Feed');
  assert.equal(v, 'IG Reels, FB Feed');
  assert.equal(p.togglePlacement(v, meta, 'IG Reels'), 'FB Feed');
  assert.deepEqual(p.splitPlacements('FB Feed, my page ', meta), { chosen: ['FB Feed'], other: 'my page ' });
  assert.equal(p.joinPlacements(['FB Feed'], 'Viber '), 'FB Feed, Viber ');
  const { sampleMedia } = load('lib/marketing/mediaPlan.ts');
  for (const ch of sampleMedia('en').channels) {
    const g = p.placementGroup(ch.name);
    assert.ok(g, ch.name);
    assert.equal(p.splitPlacements(ch.placement, p.placementGroups[g]).other, '', `${ch.name} ${ch.placement}`);
  }
});
