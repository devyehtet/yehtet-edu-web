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
const a = load('lib/access.ts');
const DAY = 86_400_000;

test('a new account gets a 14-day trial, and an account with no end date never runs out', () => {
  const now = Date.UTC(2026, 11, 18);
  assert.equal(a.trialEnd(now) - now, 14 * DAY);
  assert.equal(a.expired(null, now), false);
  assert.equal(a.expired(now - 1, now), true);
  assert.equal(a.expired(now + 1, now), false);
  const staff = a.toAccount({ id: 'u', email: 't@x.y', app_metadata: { provider: 'email' } });
  assert.equal(staff.plan, 'staff');
  assert.equal(staff.until, null);
  const trial = a.toAccount({ id: 'u', app_metadata: { plan: 'trial', paid_until: '2027-01-01T00:00:00Z' }, user_metadata: { name: 'N', phone: 9 } });
  assert.equal(trial.plan, 'trial');
  assert.equal(trial.until, Date.UTC(2027, 0, 1));
  assert.equal(trial.name, 'N');
  assert.equal(trial.phone, '');
});

test('a paid month adds 30 days, from the old end date when paying early', () => {
  const now = Date.UTC(2026, 11, 18);
  assert.equal(a.addMonth(now - 5 * DAY, now), now + 30 * DAY);
  assert.equal(a.addMonth(now + 5 * DAY, now), now + 35 * DAY);
  assert.equal(a.addMonth(null, now), now + 30 * DAY);
  assert.equal(a.daysLeft(now + 13.2 * DAY, now), 14);
  assert.equal(a.daysLeft(now - DAY, now), 0);
});

test('only the emails in ADMIN_EMAILS count as the teacher', () => {
  process.env.ADMIN_EMAILS = ' Teacher@Example.test ,other@x.y';
  assert.equal(a.isAdmin('teacher@example.test'), true);
  assert.equal(a.isAdmin('learner@example.test'), false);
  assert.equal(a.isAdmin(undefined), false);
  delete process.env.ADMIN_EMAILS;
  assert.equal(a.isAdmin('teacher@example.test'), false);
});
