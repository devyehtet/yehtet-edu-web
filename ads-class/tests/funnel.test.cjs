const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

// Compile the data modules in memory; no Next server, network or browser is needed.
const cache = new Map();
function load(name) {
  const file = path.resolve(__dirname, '..', name);
  if (cache.has(file)) return cache.get(file).exports;
  if (file.endsWith('.json')) return JSON.parse(fs.readFileSync(file, 'utf8'));
  const module = { exports: {} }; cache.set(file, module);
  const js = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const req = (id) => load(path.relative(path.resolve(__dirname, '..'), path.resolve(path.dirname(file), id.endsWith('.json') ? id : `${id}.ts`)));
  new Function('require', 'module', 'exports', js)(req, module, module.exports);
  return module.exports;
}
const { GOALS, suggestGoals, createFunnelPlan } = load('lib/funnel.ts');
const defaults = { brief: 'More sales', goal: 'sales', platform: 'meta', destination: 'chat', tracking: false, warmAudience: false, focused: true, myanmar: true };
const plan = (values) => createFunnelPlan({ ...defaults, ...values });

test('Burmese and English examples suggest their intended result', () => {
  for (const g of GOALS) for (const lang of ['my', 'en']) assert.ok(suggestGoals(g.example[lang]).includes(g.id), `${g.id}: ${lang}`);
});
test('Shan examples suggest their intended result', () => {
  const shan = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../lib/shan.json'), 'utf8'));
  for (const g of GOALS) assert.deepEqual(suggestGoals(shan[g.example.my]), [g.id], g.id);
});
test('ambiguous and unknown briefs require a primary goal, not a made-up answer', () => {
  assert.deepEqual(suggestGoals('လူသိများပြီး အရောင်းလည်း ပိုရချင်တယ်'), ['sales', 'awareness']);
  assert.deepEqual(suggestGoals('Please help our business improve.'), []);
  assert.deepEqual(suggestGoals('A showcase of our work.'), []);
});
test('website sales keeps the sales objective and adds a tracking prerequisite', () => {
  const p = plan({ destination: 'website' });
  assert.equal(p.primary.objective, 'Sales');
  assert.match(p.primary.settings, /Purchase/);
  assert.ok(p.preparation.some((s) => /pixel\/tag/i.test(s.en)));
  assert.ok(!plan({ destination: 'website', tracking: true }).preparation.some((s) => /pixel\/tag/i.test(s.en)));
});
test('chat sales starts conversations and explains the distinction from orders', () => {
  const p = plan({ destination: 'chat' });
  assert.equal(p.primary.objective, 'Engagement');
  assert.ok(p.notes.some((s) => /separately from conversations/.test(s.en)));
});
test('action-specific goals keep destination and objective consistent', () => {
  assert.equal(plan({ goal: 'traffic', destination: 'chat' }).input.destination, 'website');
  assert.equal(plan({ goal: 'app', destination: 'chat' }).input.destination, 'app');
  assert.equal(plan({ goal: 'messages', destination: 'website' }).input.destination, 'chat');
});
test('small budgets get one paid stage; full funnel is optional', () => {
  for (const goal of GOALS.map((g) => g.id)) {
    const p = plan({ goal, warmAudience: true });
    assert.equal(p.stages.filter((s) => s.paid).length, 1, goal);
    assert.equal(p.stages.filter((s) => s.primary).length, 1, goal);
  }
  assert.equal(plan({ focused: false }).stages.filter((s) => s.paid).length, 3);
});
test('retargeting without an audience does not suggest launching BOFU', () => {
  const p = plan({ goal: 'retarget' });
  assert.match(p.start.en, /preparing an eligible audience/);
  assert.equal(p.stages[2].paid, false);
  assert.equal(plan({ goal: 'retarget', warmAudience: true }).stages[2].paid, true);
});
test('Myanmar TikTok plans use Promote and block unavailable app/retarget plans', () => {
  assert.match(plan({ platform: 'tiktok' }).primary.objective, /^Promote/);
  for (const goal of ['app', 'retarget']) {
    const p = plan({ platform: 'tiktok', goal });
    assert.equal(p.blocked, true);
    assert.equal(p.stages.filter((s) => s.paid).length, 0);
  }
  assert.equal(plan({ platform: 'tiktok', myanmar: false, destination: 'chat' }).primary.objective, 'Lead generation');
  assert.equal(plan({ platform: 'tiktok', myanmar: false, destination: 'website' }).primary.objective, 'Sales');
});
test('all generated lesson links reference existing scenarios; input is not mutated', () => {
  const topics = { meta: load('lib/campaigns.ts').campaigns, google: load('lib/google.ts').googleTopics, tiktok: load('lib/tiktok.ts').tiktokTopics };
  for (const platform of ['meta', 'google', 'tiktok']) for (const destination of ['chat', 'website', 'store', 'app']) for (const goal of GOALS.map((g) => g.id)) for (const myanmar of [true, false]) {
    const input = { ...defaults, brief: '  Client brief  ', platform, destination, goal, myanmar };
    const original = JSON.stringify(input), p = createFunnelPlan(input);
    assert.equal(JSON.stringify(input), original);
    assert.equal(p.input.brief, 'Client brief');
    for (const r of [p.primary, ...p.stages.map((s) => s.recommendation)]) {
      const l = r.lesson, topic = topics[l.platform][l.topic];
      assert.ok(topic, `${platform}/${goal}: ${JSON.stringify(l)}`);
      assert.ok(topic.scenarios[(l.example ?? 1) - 1], JSON.stringify(l));
    }
  }
});
