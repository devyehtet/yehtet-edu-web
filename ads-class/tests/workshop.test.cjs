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
const { calculateResults, worksheetText, emptyWorksheet, worksheetFields, workshopLessons } = load('lib/workshop.ts');
const example = { spend: 80, enquiries: 40, buyers: 8, revenue: 240 };

test('the worked example separates enquiry cost, buyer cost, close rate and ROAS', () => {
  assert.deepEqual(calculateResults(example), { ok: true, costPerEnquiry: 2, costPerBuyer: 10, closeRate: 20, roas: 3 });
});
test('zero denominators are unavailable, not fabricated zero costs', () => {
  assert.deepEqual(calculateResults({ spend: 0, enquiries: 0, buyers: 0, revenue: 0 }), { ok: true, costPerEnquiry: null, costPerBuyer: null, closeRate: null, roas: null });
  assert.deepEqual(calculateResults({ spend: 80, enquiries: 40, buyers: 0, revenue: 0 }), { ok: true, costPerEnquiry: 2, costPerBuyer: null, closeRate: 0, roas: 0 });
  assert.equal(calculateResults({ ...example, spend: 0 }).roas, null);
});
test('invalid values and mismatched cohorts cannot produce a misleading result', () => {
  for (const value of [-1, Infinity, NaN]) assert.equal(calculateResults({ ...example, spend: value }).ok, false);
  assert.equal(calculateResults({ ...example, enquiries: 4.5 }).error, 'counts');
  assert.equal(calculateResults({ ...example, buyers: 41 }).error, 'cohort');
  assert.equal(calculateResults({ ...example, buyers: 0 }).error, 'revenue');
  assert.equal(calculateResults({ ...example, spend: 1e-300, revenue: 1e300 }).error, 'invalid');
});
test('the exported worksheet contains current entries, all sections and no invented answers', () => {
  const values = emptyWorksheet(); values.business = '  A real business brief  '; values.report = 'Need stock confirmation';
  const saved = worksheetText(values, 'en');
  assert.match(saved, /A real business brief/); assert.match(saved, /Need stock confirmation/); assert.match(saved, /\(not filled\)/);
  for (const field of worksheetFields) assert.ok(saved.includes(field.label.en));
  assert.equal(values.business, '  A real business brief  ');
  assert.ok(worksheetText(values, 'my').includes('မဖြည့်ရသေး'));
});
test('workshop links lead to valid bilingual pages and existing campaign examples', () => {
  const topics = { meta: load('lib/campaigns.ts').campaigns, google: load('lib/google.ts').googleTopics, tiktok: load('lib/tiktok.ts').tiktokTopics };
  const ids = workshopLessons.map(l => l.id); assert.equal(new Set(ids).size, ids.length);
  for (const lesson of workshopLessons) {
    for (const lang of ['my', 'en']) for (const item of [lesson.title, lesson.intro, lesson.example, lesson.task, ...lesson.steps]) assert.ok(item[lang].trim());
    for (const link of lesson.related) {
      const [platform, topic, scenario] = link.path.split('/').filter(Boolean);
      if (['planner', 'practice'].includes(platform)) continue;
      assert.ok(topics[platform]?.[topic], link.path);
      assert.ok(topics[platform][topic].scenarios[Number(scenario ?? 1) - 1], link.path);
    }
  }
});
