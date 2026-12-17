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
  assert.deepEqual(marketingTracks.map(t => t.id), ['funnel', 'content', 'seo']);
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
