import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

function compile(path, dependencies = {}) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const context = { exports: {}, FormData, require: (key) => {
    if (!(key in dependencies)) throw new Error(`Unexpected dependency ${key}`);
    return dependencies[key];
  } };
  vm.runInNewContext(compiled, context);
  return context.exports;
}
const contact = compile('../src/enrollmentContact.ts');
const { fullStackCourse, validateFullStackRegistration, createFullStackRegistrationPayload } = compile('../src/fullStackRegistration.ts', { './enrollmentContact': contact });
const { fullStackCurriculum } = compile('../src/fullStackCurriculum.ts');
const { fullStackOrientation } = compile('../src/fullStackOrientation.ts');
const valid = { mode: 'live', name: 'Test Student', email: 'STUDENT@example.com', country: 'Myanmar', phone: '09900000000', contact: 'Viber', plan: 'full', earlyBird: false, note: '', consent: true, website: '' };

test('poster facts and dedicated route do not inherit an existing course fee or intake', () => {
  assert.equal(fullStackCourse.path, '/register/full-stack-digital-marketer');
  assert.equal(fullStackCourse.startDate, '2026-12-07');
  assert.equal(fullStackCourse.fee, 900000);
  assert.equal(fullStackCourse.installment * 3, fullStackCourse.fee);
  assert.equal(fullStackCourse.earlyBirdFee, fullStackCourse.fee * 0.9);
  assert.equal(fullStackCourse.weeks, 14);
  assert.equal(fullStackCourse.lessonCount, 42);
  assert.equal(fullStackCourse.labs, 40);
  assert.equal(fullStackCourse.coursePath, '/courses/full-stack-digital-marketer');
  assert.equal(fullStackCourse.learningHours, 84);
  assert.equal(fullStackCourse.levels, 5);
  assert.equal(fullStackCourse.capstones, 1);
});

test('catalog uses the sourced curriculum without changing existing defaults or publishing sample videos', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const tree = ts.createSourceFile('App.tsx', app, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const names = ['fullStackModules', 'courseCards', 'publicCourseSlugsByTitle', 'getCourseModulesByTitle', 'getCourseEnrollmentFee'];
  const extracted = tree.statements.filter((node) => ts.isFunctionDeclaration(node) ? names.includes(node.name?.text) : ts.isVariableStatement(node) && node.declarationList.declarations.some((declaration) => names.includes(declaration.name.getText(tree)))).map((node) => node.getText(tree)).join('\n');
  const context = { fullStackCourse, defaultCourseTitle: 'Existing course', mediaPlanningBuyingCourseTitle: 'Media course', capstoneSupportCourseTitle: 'Portfolio course', digitalMarketingLessons: ['Existing lesson'], mediaPlanningBuyingLessonCount: 73, mediaPlanningBuyingModuleLabel: 'Intro + 11 modules', defaultCourseTuitionFee: 620000, mediaPlanningBuyingTuitionFee: 620000, modules: [], mediaPlanningBuyingModules: [], capstoneSupportModules: [], exports: {} };
  context.fullStackCurriculum = fullStackCurriculum;
  context.fullStackOrientation = fullStackOrientation;
  vm.runInNewContext(ts.transpileModule(extracted + '\nexports.result = { fullStackModules, courseCards, publicCourseSlugsByTitle, fee: getCourseEnrollmentFee(fullStackCourse.name), modules: getCourseModulesByTitle(fullStackCourse.name) };', { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText, context);
  const result = context.exports.result;
  assert.equal(result.courseCards[0].title, 'Existing course');
  assert.equal(result.courseCards.filter((course) => course.title === fullStackCourse.name).length, 1);
  assert.equal(result.publicCourseSlugsByTitle[fullStackCourse.name], fullStackCourse.id);
  assert.equal(result.fee, 900000);
  assert.deepEqual(Array.from(result.modules, (module) => module.title), ['Getting Started', 'Level 1', 'Level 2', 'Level 3', 'Level 4', 'Level 5']);
  assert.deepEqual(Array.from(result.modules, (module) => module.lessons.length), [2, 6, 12, 6, 12, 6]);
  assert.equal(result.modules.slice(1).reduce((count, module) => count + module.lessons.length, 0), 42);
  const catalog = tree.statements.find((node) => ts.isVariableStatement(node) && node.declarationList.declarations.some((declaration) => declaration.name.getText(tree) === 'lessonCatalog')).getText(tree);
  assert.match(catalog, /fullStackOrientation\.map/);
  assert.doesNotMatch(catalog, /buildLessonCatalogForCourse\(fullStack/);
  assert.match(app, /slug === fullStackCourse.id\) return \{ page: 'Full Stack Registration'/);
  assert.match(app, /nextCourseTitle === fullStackCourse.name\) \{ go\('Full Stack Registration'\); return; \}/);
  assert.match(app, /active === 'Lesson Player' && !fullStackLessonsPending/);
  assert.ok(readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').includes('/courses/full-stack-digital-marketer'));
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const structuredData = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const courseList = structuredData['@graph'].find((item) => item['@type'] === 'ItemList');
  const entry = courseList.itemListElement.find((item) => item.item.name === fullStackCourse.name);
  assert.equal(entry.url, 'https://www.yehtetedu.com/courses/full-stack-digital-marketer');
});

test('validates student identity and contact consent before submitting', () => {
  assert.equal(Object.keys(validateFullStackRegistration(valid)).length, 0);
  for (const [key, value] of [['name', '0'], ['email', 'student@'], ['phone', '0'], ['phone', 'not-a-phone'], ['country', 'Unknown'], ['consent', false], ['mode', 'other'], ['plan', 'other'], ['contact', 'other'], ['note', 'x'.repeat(1001)], ['website', 'spam.example']]) {
    assert.ok(validateFullStackRegistration({ ...valid, [key]: value })[key], key);
    assert.throws(() => createFullStackRegistrationPayload({ ...valid, [key]: value }));
  }
});

test('live and video registrations share the advertised fee with distinct learning modes', () => {
  for (const [mode, title] of [['live', 'Live Session'], ['video', 'Video Class']]) {
    const data = createFullStackRegistrationPayload({ ...valid, mode });
    assert.equal(data.get('learning_mode'), title);
    assert.equal(data.get('course'), 'Full Stack Digital Marketer');
    assert.equal(data.get('standard_course_fee'), '900000 MMK');
    assert.equal(data.get('email'), 'student@example.com');
    assert.equal(data.get('phone'), '+95 9900000000');
    assert.match(data.get('_subject'), new RegExp(title));
  }
});

test('installments and early-bird requests never assert that payment or eligibility was confirmed', () => {
  const data = createFullStackRegistrationPayload({ ...valid, plan: 'installments', earlyBird: true });
  assert.equal(data.get('payment_plan'), '3 x 300,000 MMK');
  assert.match(data.get('early_bird_request'), /subject to admin confirmation/);
  assert.match(data.get('early_bird_offer'), /810000.*not an automatic discount/);
  assert.equal(data.get('standard_course_fee'), '900000 MMK');
  assert.equal(data.get('payment_status'), 'Not verified - registration only');
  assert.equal(data.has('payment_slip'), false);
  assert.equal(data.has('password'), false);
});

test('shared phone formatting preserves existing enrollment behavior across supported countries', () => {
  for (const [country, phone, formatted] of [['Myanmar', '09 9000 0000', '+95 990000000'], ['Thailand', '081 234 5678', '+66 812345678'], ['UAE', '050 123 4567', '+971 501234567'], ['Singapore', '8123 4567', '+65 81234567'], ['Other', '+44 7700 900000', '+447700900000']]) {
    assert.equal(contact.isValidEnrollmentPhone(phone, country), true);
    assert.equal(contact.formatEnrollmentPhone(phone, country), formatted);
  }
  assert.equal(contact.isValidEnrollmentName('Test Student'), true);
  assert.equal(contact.isValidEnrollmentName('12'), false);
});

test('registration route stays public and uses text-only transport independently of the paused private rollout', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /'Full Stack Registration': 'register\/full-stack-digital-marketer'/);
  assert.match(app, /FullStackRegistrationPage endpoint=\{registrationFormEndpoint\}/);
  const page = readFileSync(new URL('../src/FullStackRegistrationPage.tsx', import.meta.url), 'utf8');
  assert.match(page, /submitEnrollmentRequest\(endpoint, createFullStackRegistrationPayload\(values\), crypto.randomUUID\(\), 'formspree'\)/);
  assert.ok(!page.includes('localStorage'));
  assert.ok(!page.includes('type="file"'));
});
