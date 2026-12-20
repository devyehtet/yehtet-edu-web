import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const tree = ts.createSourceFile('App.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const names = ['isSupabaseConfigured', 'canWriteToSupabase', 'fetchSupabaseAppState', 'saveSupabaseAppState', 'saveLessonCommentToSupabase', 'deleteLessonCommentFromSupabase', 'saveStudentProgressToSupabase'];
const extracted = tree.statements.filter((node) => ts.isFunctionDeclaration(node) && names.includes(node.name?.text)).map((node) => node.getText(tree)).join('\n');

function setup(readOnly, configured = true) {
  const calls = [];
  const context = {
    exports: {},
    supabaseConfig: { url: configured ? 'https://example.supabase.co' : '', publishableKey: configured ? 'public-test-key' : '' },
    supabaseRestBaseUrl: 'https://example.supabase.co/rest/v1',
    getEnvSetting: () => readOnly,
    getSupabaseHeaders: (extra) => extra,
    serializeSupabaseLessonComment: (value) => value,
    serializeSupabaseLearningProgress: (studentId, progress) => ({ studentId, progress }),
    fetch: async (url, options) => {
      calls.push({ url, options });
      return { ok: true, json: async () => [{ data: { marker: 'cloud-data' } }] };
    },
  };
  vm.runInNewContext(ts.transpileModule(extracted + '\nexports.api = { ' + names.join(',') + ' };', { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
  return { api: context.exports.api, calls };
}

async function exerciseWrites(api) {
  await api.saveSupabaseAppState('lessons', []);
  await api.saveLessonCommentToSupabase({ id: 'test-comment' });
  await api.deleteLessonCommentFromSupabase('test-comment');
  await api.saveStudentProgressToSupabase('test-student', {});
}

test('read-only local configuration blocks every shared-state mutation before making a request', async () => {
  for (const flag of ['true', 'TRUE']) {
    const { api, calls } = setup(flag);
    await exerciseWrites(api);
    assert.equal(calls.length, 0);
  }
});

test('read-only configuration still loads existing cloud lessons', async () => {
  const { api, calls } = setup('true');
  const result = await api.fetchSupabaseAppState('lessons', (value) => value);
  assert.equal(result.marker, 'cloud-data');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].options.method, undefined);
});

test('existing deployments retain their write behavior when read-only is not enabled', async () => {
  for (const flag of ['', 'false']) {
    const { api, calls } = setup(flag);
    await exerciseWrites(api);
    assert.deepEqual(calls.map(({ options }) => options.method), ['POST', 'POST', 'DELETE', 'POST']);
  }
  const { api, calls } = setup('', false);
  await exerciseWrites(api);
  assert.equal(calls.length, 0);
});

test('read-only mode does not intercept the existing student authentication flow', () => {
  const login = tree.statements.find((node) => ts.isFunctionDeclaration(node) && node.name?.text === 'signInSupabaseStudent').getText(tree);
  assert.match(login, /if \(!isSupabaseConfigured\(\)\) return null/);
  assert.match(login, /studentSession!\.signIn\(email, password\)/);
  assert.doesNotMatch(login, /canWriteToSupabase|VITE_SUPABASE_READ_ONLY/);
});
