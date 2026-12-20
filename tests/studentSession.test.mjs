import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';
import { createClient } from '@supabase/supabase-js';

const source = readFileSync(new URL('../src/studentSession.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { createStudentSession, studentAuthOptions, studentSessionKeys } = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);
const url = 'https://session-test.supabase.co';
const idleMs = 2 * 60 * 60 * 1000;
const keys = studentSessionKeys(url);
const plain = (value) => JSON.parse(JSON.stringify(value));

function memoryStorage() {
  const data = new Map();
  return { data, getItem: (key) => data.get(key) ?? null, setItem: (key, value) => data.set(key, value), removeItem: (key) => data.delete(key) };
}

function setup() {
  const storage = memoryStorage();
  let time = 100000;
  let cached = false;
  let error = null;
  let user = { id: 'student-1', app_metadata: { lms_status: 'Active' } };
  let pendingUser = null;
  let signOutThrows = false;
  const calls = [];
  const auth = {
    getSession: async () => ({ data: { session: cached ? { user: { id: 'forged-admin', app_metadata: { role: 'admin' } } } : null }, error: null }),
    getUser: async () => { calls.push('getUser'); return pendingUser ? pendingUser : { data: { user }, error }; },
    signInWithPassword: async (credentials) => { calls.push(['signIn', credentials]); cached = !error; return { data: { user }, error }; },
    signOut: async (options) => { calls.push(['signOut', options]); cached = false; if (signOutThrows) throw new Error('offline'); return { error: null }; },
  };
  const session = createStudentSession({ auth, projectUrl: url, storage, idleMs, now: () => time, mapUser: (value) => value.app_metadata?.lms_status === 'Active' ? { id: value.id, role: 'student' } : null });
  return { session, storage, calls, setTime: (value) => { time = value; }, setCached: (value) => { cached = value; }, setError: (value) => { error = value; }, setUser: (value) => { user = value; }, setPendingUser: (value) => { pendingUser = value; }, breakSignOut: () => { signOutThrows = true; } };
}

test('SDK options persist only a project-scoped Auth session and enable token refresh', () => {
  assert.deepEqual(plain(studentAuthOptions(url)), { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: keys.session });
  assert.notEqual(keys.session, studentSessionKeys('https://another.supabase.co').session);
});

test('sign-in validates the server user; reload restores without storing or resending a password', async () => {
  const s = setup();
  assert.deepEqual(await s.session.signIn('learner@example.org', 'test-only-password'), { id: 'student-1', role: 'student' });
  assert.equal(s.calls.filter((entry) => Array.isArray(entry) && entry[0] === 'signIn').length, 1);
  assert.deepEqual(await s.session.restore(), { id: 'student-1', role: 'student' });
  assert.equal(s.calls.filter((entry) => Array.isArray(entry) && entry[0] === 'signIn').length, 1);
  assert.ok(!JSON.stringify([...s.storage.data]).includes('test-only-password'));
  assert.ok(!JSON.stringify([...s.storage.data]).includes('admin'));
  assert.equal(s.calls.filter((entry) => entry === 'getUser').length, 2);
});

test('a cached role or account ID never authorizes the user without server validation', async () => {
  const s = setup();
  s.setCached(true);
  s.storage.setItem(keys.activity, '100000');
  s.setError({ status: 401 });
  assert.equal(await s.session.restore(), null);
  assert.equal(s.storage.getItem(keys.activity), null);
});

test('inactive or unenrolled server users are signed out, never restored from local roster data', async () => {
  const s = setup();
  s.setUser({ id: 'student-1', app_metadata: { lms_status: 'Pending' } });
  assert.equal(await s.session.signIn('learner@example.org', 'test-only-password'), null);
  assert.equal(s.storage.getItem(keys.activity), null);
});

test('a rejected password does not create a persistent session', async () => {
  const s = setup();
  s.setError({ status: 400 });
  assert.equal(await s.session.signIn('learner@example.org', 'incorrect'), null);
  assert.equal(s.storage.getItem(keys.activity), null);
});

test('refresh does not reset the two-hour idle limit and late mouse activity cannot revive it', async () => {
  const s = setup();
  await s.session.signIn('learner@example.org', 'test-only-password');
  s.setTime(100000 + idleMs - 1);
  assert.ok(await s.session.restore());
  assert.equal(s.storage.getItem(keys.activity), '100000');
  s.setTime(100000 + idleMs);
  s.session.touch();
  assert.equal(s.session.isExpired(), true);
  assert.equal(await s.session.restore(), null);
});

test('missing or future activity timestamps fail closed and normal activity is throttled', async () => {
  const s = setup();
  await s.session.signIn('learner@example.org', 'test-only-password');
  s.setTime(110000); s.session.touch();
  assert.equal(s.storage.getItem(keys.activity), '100000');
  s.setTime(140000); s.session.touch();
  assert.equal(s.storage.getItem(keys.activity), '140000');
  s.storage.setItem(keys.activity, '999999999');
  assert.equal(await s.session.restore(), null);
  s.setCached(true); s.storage.removeItem(keys.activity);
  assert.equal(await s.session.restore(), null);
});

test('network errors do not grant access or erase a retryable session', async () => {
  const s = setup();
  await s.session.signIn('learner@example.org', 'test-only-password');
  s.setError({ status: 503 });
  await assert.rejects(s.session.restore(), /temporarily unavailable/);
  assert.equal(s.storage.getItem(keys.activity), '100000');
});

test('logout clears this browser even offline and cannot sign out another device', async () => {
  const s = setup();
  await s.session.signIn('learner@example.org', 'test-only-password');
  s.storage.setItem(keys.session, 'cached-token');
  s.breakSignOut();
  await s.session.signOut();
  assert.equal(s.storage.getItem(keys.session), null);
  assert.equal(s.storage.getItem(keys.activity), null);
  assert.ok(s.calls.filter((entry) => Array.isArray(entry) && entry[0] === 'signOut').every((entry) => entry[1].scope === 'local'));
});

test('a delayed restore cannot resurrect a logged-out account', async () => {
  const s = setup();
  await s.session.signIn('learner@example.org', 'test-only-password');
  let finish;
  s.setPendingUser(new Promise((resolve) => { finish = resolve; }));
  const pending = s.session.restore();
  await new Promise((resolve) => setImmediate(resolve));
  await s.session.signOut();
  finish({ data: { user: { id: 'student-1', app_metadata: { lms_status: 'Active' } } }, error: null });
  assert.equal(await pending, null);
});

test('the actual Supabase SDK restores in a new client, refreshes expired tokens, and clears logout', async () => {
  const storage = memoryStorage();
  const user = { id: '11111111-1111-4111-8111-111111111111', email: 'learner@example.org', aud: 'authenticated', role: 'authenticated', app_metadata: { lms_status: 'Active' }, user_metadata: {}, created_at: new Date().toISOString() };
  const calls = [];
  const fakeFetch = async (input, init = {}) => {
    const endpoint = new URL(String(input));
    calls.push(endpoint.pathname + endpoint.search);
    const headers = { 'Content-Type': 'application/json' };
    if (endpoint.pathname.endsWith('/token')) return new Response(JSON.stringify({ access_token: 'test-access-token', refresh_token: 'test-refresh-token', expires_in: 3600, token_type: 'bearer', user }), { status: 200, headers });
    if (endpoint.pathname.endsWith('/user')) return new Response(JSON.stringify(user), { status: 200, headers });
    if (endpoint.pathname.endsWith('/logout')) return new Response(null, { status: 204 });
    throw new Error('Unexpected test endpoint');
  };
  const clients = [];
  const make = () => {
    const client = createClient(url, 'sb_publishable_test_key', { auth: { ...studentAuthOptions(url), storage, autoRefreshToken: false }, global: { fetch: fakeFetch } });
    clients.push(client);
    return createStudentSession({ auth: client.auth, projectUrl: url, storage, idleMs, mapUser: (value) => ({ id: value.id }) });
  };
  try {
    const first = make();
    assert.equal((await first.signIn(user.email, 'test-only-password')).id, user.id);
    const stored = JSON.parse(storage.getItem(keys.session));
    assert.ok(stored.access_token && stored.refresh_token);
    assert.ok(!storage.getItem(keys.session).includes('test-only-password'));
    stored.expires_at = Math.floor(Date.now() / 1000) - 5;
    storage.setItem(keys.session, JSON.stringify(stored));
    const reloaded = make();
    assert.equal((await reloaded.restore()).id, user.id);
    assert.ok(calls.some((call) => call.includes('grant_type=refresh_token')));
    await reloaded.signOut();
    assert.equal(storage.getItem(keys.session), null);
    assert.equal(await make().restore(), null);
    assert.ok(calls.some((call) => call.endsWith('/logout?scope=local')));
  } finally { for (const client of clients) await client.auth.stopAutoRefresh(); }
});

const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const appTree = ts.createSourceFile('App.tsx', appSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const mapper = appTree.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === 'mapAuthenticatedStudent').getText(appTree);
function mapStudent(user) {
  const context = { exports: {}, courseDetailsByTitle: { 'Course A': {}, 'Course B': {} }, seededStudentAccounts: [{ id: 'STU-SEED-020', email: 'learner@example.org', joined: 'Original date' }], normalizeStoredStudent: (value) => value, readAuthenticatedPayment: (value) => value };
  vm.runInNewContext(ts.transpileModule(mapper + '\nexports.map = mapAuthenticatedStudent;', { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return context.exports.map(user);
}

test('authenticated mapping preserves legacy progress identity and both courses without a password', () => {
  const user = { id: 'auth-id', email: 'learner@example.org', created_at: '2026-01-01', app_metadata: { lms_status: 'Active', lms_legacy_id: 'STU-SEED-020', lms_courses: ['Course A', 'Course B'], lms_payment: { paidAmount: 620000 } }, user_metadata: { name: 'Learner' } };
  const student = mapStudent(user);
  assert.equal(student.id, 'STU-SEED-020');
  assert.equal(student.joined, 'Original date');
  assert.deepEqual(plain(student.courses), ['Course A', 'Course B']);
  assert.equal(student.tuitionPayment.paidAmount, 620000);
  assert.equal(student.password, undefined);
  assert.equal(mapStudent({ ...user, email: 'different@example.org' }).id, 'auth-id');
  assert.equal(mapStudent({ ...user, app_metadata: {}, user_metadata: { lms_status: 'Active', lms_courses: ['Course A'], role: 'admin' } }), null);
  assert.equal(mapStudent({ ...user, app_metadata: { lms_status: 'Active', lms_courses: ['Unassigned course'] } }), null);
});

test('the app waits before rewriting a private URL, keeps admin sessions ephemeral, and denies configured local fallback', () => {
  const pathWrite = appSource.indexOf('const desired = buildCurrentPath');
  const routeEffect = appSource.slice(appSource.lastIndexOf('  useEffect(() => {', pathWrite), pathWrite + 39);
  const sessionGuard = routeEffect.indexOf('if (isRestoringSession || sessionRestoreError) return;');
  assert.ok(sessionGuard >= 0, 'Routing must wait for session verification.');
  assert.ok(sessionGuard < routeEffect.indexOf('const desired = buildCurrentPath'), 'URL changes must follow the session guard.');
  if (routeEffect.includes('setActive(')) assert.ok(sessionGuard < routeEffect.indexOf('setActive('), 'Legacy course redirects must also wait for session verification.');
  assert.match(appSource, /initialRoute = useRef\(readUrlRoute\(\)\)/);
  assert.match(appSource, /event === 'SIGNED_OUT'.*authenticatedRole.current === 'student'/);
  assert.match(appSource, /else student = students.find/);
  assert.match(appSource, /student.authProvider === 'supabase'\) return student/);
  assert.doesNotMatch(source, /localStorage.setItem.*(?:password|role|isLoggedIn)/);
});
