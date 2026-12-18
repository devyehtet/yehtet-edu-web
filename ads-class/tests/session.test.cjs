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
const s = load('lib/session.ts');
const SECRET = 'x'.repeat(40);

test('a signed cookie is read back, and a changed or old one is refused', async () => {
  const exp = Date.now() + 60_000;
  const token = await s.signSession({ sub: 'u1', email: 'a@b.c', exp }, SECRET);
  assert.deepEqual(await s.readSession(token, SECRET), { sub: 'u1', email: 'a@b.c', exp });
  assert.equal(await s.readSession(token, 'y'.repeat(40)), null);
  const [body, sig] = token.split('.');
  const forged = Buffer.from(JSON.stringify({ sub: 'u2', email: 'a@b.c', exp })).toString('base64url');
  assert.equal(await s.readSession(`${forged}.${sig}`, SECRET), null);
  assert.equal(await s.readSession(`${body}.${sig}x`, SECRET), null);
  assert.equal(await s.readSession(`${body}.${sig}.z`, SECRET), null);
  assert.equal(await s.readSession(token, SECRET, exp + 1), null);
  assert.equal(await s.readSession(token, null), null);
  assert.equal(await s.readSession(undefined, SECRET), null);
  await assert.rejects(s.signSession({ sub: 'u', email: '', exp }, null));
});

test('only pages on this site are allowed after login', () => {
  assert.equal(s.safeNext('/meta/sales/', '/'), '/meta/sales/');
  assert.equal(s.safeNext('/en/marketing/media/?v=1', '/'), '/en/marketing/media/?v=1');
  for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', 'evil', '', null, '/a\r\nSet-Cookie: x']) assert.equal(s.safeNext(bad, '/'), '/');
});

test('only the welcome, register and login pages are open', () => {
  for (const p of ['/welcome/', '/login/', '/register', '/en/login/', '/shn/welcome/']) assert.ok(s.isPublicPath(p), p);
  for (const p of ['/', '/en/', '/course/', '/meta/sales/', '/welcome/x/', '/en/welcomex/', '/api/login']) assert.ok(!s.isPublicPath(p), p);
});

test('pay and admin pages stay open after the trial; they are not public', () => {
  for (const p of ['/pay/', '/en/pay/', '/shn/pay', '/admin/']) assert.equal(s.isAccountPath(p), true, p);
  for (const p of ['/pay/x', '/course/', '/']) assert.equal(s.isAccountPath(p), false, p);
  assert.equal(s.isPublicPath('/pay/'), false);
});

test('a reset link works for a day, and is never a session', async () => {
  const now = Date.now();
  const token = await s.signReset('u1', 3, SECRET, now);
  assert.deepEqual(await s.readReset(token, SECRET, now), { kind: 'reset', sub: 'u1', v: 3, exp: now + s.RESET_MS });
  assert.equal(await s.readReset(token, SECRET, now + s.RESET_MS + 1), null);
  assert.equal(await s.readReset(token, 'y'.repeat(40), now), null);
  assert.equal(await s.readSession(token, SECRET, now), null);
  const session = await s.signSession({ sub: 'u1', email: 'a@b.c', exp: now + 60_000 }, SECRET);
  assert.equal(await s.readReset(session, SECRET, now), null);
  assert.equal(s.isPublicPath('/reset/'), true);
  assert.equal(s.isPublicPath('/en/reset/'), true);
});
