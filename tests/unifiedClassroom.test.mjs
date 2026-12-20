import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const tree = ts.createSourceFile('App.tsx', app, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function getFunction(name) {
  let found;
  function visit(node) {
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) found = node.getText(tree);
    if (ts.isVariableDeclaration(node) && node.name.getText(tree) === name) found = `const ${node.getText(tree)};`;
    ts.forEachChild(node, visit);
  }
  visit(tree);
  assert.ok(found, name);
  return found;
}
function load(names, scope) {
  const context = { ...scope, exports: {} };
  vm.runInNewContext(ts.transpileModule(names.map(getFunction).join('\n') + `\nexports.api = { ${names.join(', ')} };`, { compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, context);
  return context.exports.api;
}
const fullStack = 'Full Stack Digital Marketer';
const existing = 'Digital Marketing';
const student = { id: 'verified-student', status: 'Active', course: existing, courses: [existing, fullStack] };
const access = load(['getStudentCourses', 'canStudentOpenCourse', 'getNextPage'], { fullStackCourse: { name: fullStack }, protectedPages: ['Student Dashboard', 'Lesson Player'], adminOnlyPages: ['Admin Panel', 'Reports'] });

test('one authenticated session replaces every return-to-login route, without removing guest or admin guards', () => {
  assert.equal(access.getNextPage('Login', true, 'student'), 'Student Dashboard');
  assert.equal(access.getNextPage('Login', true, 'admin'), 'Admin Panel');
  assert.equal(access.getNextPage('Lesson Player', false, null), 'Login');
  assert.equal(access.getNextPage('Admin Panel', true, 'student'), 'Student Dashboard');
  assert.equal(access.canStudentOpenCourse(student, fullStack), true);
  assert.equal(access.canStudentOpenCourse({ ...student, courses: [existing] }, fullStack), false);
  assert.equal(access.canStudentOpenCourse({ ...student, status: 'Pending' }, fullStack), false);
  assert.equal(access.canStudentOpenCourse(null, fullStack), false);
});

function classroom({ signedIn = true, assigned = true } = {}) {
  const calls = [];
  let progress = { currentLessonId: 'old-video', completedLessonIds: ['old-video'], watchProgressByLessonId: { 'old-video': 100 } };
  const context = {
    ...access, isLoggedIn: signedIn, role: signedIn ? 'student' : null,
    currentStudent: assigned ? student : { ...student, courses: [existing] },
    courseDetailsByTitle: { [fullStack]: {}, [existing]: {} },
    lessons: [{ id: 'new-intro', courseTitle: fullStack }, { id: 'new-how-to', courseTitle: fullStack }],
    getCourseLessons: (title, lessons) => lessons.filter((lesson) => lesson.courseTitle === title),
    getCurrentLesson: (value, lessons) => lessons.find((lesson) => lesson.id === value.currentLessonId) || lessons[0],
    pendingLearningCourse: { current: null },
    setSelectedCourseTitle: (value) => calls.push(['course', value]),
    setActive: (value) => calls.push(['page', value]),
    setIsEnrollmentOpen: (value) => calls.push(['enrollment', value]),
    setLearningProgress: (callback) => { progress = callback(progress); },
    viewCourse: (value) => calls.push(['overview', value]),
  };
  return { api: load(['openClass'], context), calls, context, progress: () => progress };
}

test('an enrolled student opens Full Stack directly without another sign-in and keeps old course progress', () => {
  const state = classroom();
  state.api.openClass(fullStack);
  assert.deepEqual(state.calls, [['course', fullStack], ['enrollment', false], ['page', 'Student Dashboard']]);
  assert.equal(state.progress().currentLessonId, 'new-intro');
  assert.deepEqual(state.progress().completedLessonIds, ['old-video']);
  assert.equal(state.progress().watchProgressByLessonId['old-video'], 100);
  assert.deepEqual(student.courses, [existing, fullStack]);
});

test('course discovery never enrolls an unassigned account, and guest entry remembers the requested class', () => {
  const unassigned = classroom({ assigned: false });
  unassigned.api.openClass(fullStack);
  assert.deepEqual(unassigned.calls, [['overview', fullStack]]);
  assert.equal(unassigned.progress().currentLessonId, 'old-video');
  const guest = classroom({ signedIn: false });
  guest.api.openClass(fullStack);
  assert.equal(guest.context.pendingLearningCourse.current, fullStack);
  assert.deepEqual(guest.calls, [['course', fullStack], ['page', 'Login']]);
  guest.api.openClass('Unknown course');
  assert.equal(guest.calls.length, 2);
  assert.match(app, /applyAuthenticatedStudent\(student, 'Student Dashboard', pendingLearningCourse.current\)/);
});

const shelfSource = readFileSync(new URL('../src/StudentCourseShelf.tsx', import.meta.url), 'utf8');
const shelfContext = { exports: {}, require: (name) => name === 'react' ? React : { ArrowRight: () => null, PlayCircle: () => null } };
vm.runInNewContext(ts.transpileModule(shelfSource, { compilerOptions: { jsx: ts.JsxEmit.React, esModuleInterop: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText, shelfContext);

test('the student dashboard shows only enrolled classes, never another cohort or an enrollment action', () => {
  const html = renderToStaticMarkup(React.createElement(shelfContext.exports.default, {
    courses: [existing, fullStack].map((title, index) => ({ title, imageUrl: `/course-${index}.png`, imageAlt: title, lessons: '42 lessons', modules: '5 levels', enrolled: index === 0 })),
    selectedCourse: existing, onOpen() {}, onView() {},
  }));
  assert.match(html, /Your classroom/);
  assert.doesNotMatch(html, /Full Stack Digital Marketer/);
  assert.equal((html.match(/<article/g) || []).length, 1);
  assert.match(html, /Open class/);
  assert.doesNotMatch(html, /Available course|View course|Sign in|Login|password|<iframe/);
});

test('each cohort sees its own assigned course and multi-course students keep both classes', () => {
  const media = 'Digital Media Planning & Buying';
  const cards = [existing, media, fullStack].map((title) => ({ title }));
  const { getClassroomCourses } = load(['getClassroomCourses'], { courseCards: cards });
  for (const title of [existing, media, fullStack]) {
    assert.deepEqual(Array.from(getClassroomCourses([title]), (course) => course.title), [title]);
  }
  assert.deepEqual(Array.from(getClassroomCourses([existing, media]), (course) => course.title), [existing, media]);
  assert.equal(getClassroomCourses([]).length, 0);
  assert.match(getFunction('CoursesPage'), /isLoggedIn \? getClassroomCourses\(enrolledCourses\) : courseCards/);
});

test('the common sign-in lands in the verified assigned class even when a different public course was selected', () => {
  const media = 'Digital Media Planning & Buying';
  for (const title of [existing, media, fullStack]) {
    const calls = [];
    const account = { ...student, email: 'learner@example.org', course: title, courses: [title] };
    const scope = {
      ...access,
      sessionContext: { current: { lessons: [], studentProgressById: {}, selectedCourseTitle: fullStack } },
      courseDetailsByTitle: { [existing]: {}, [media]: {}, [fullStack]: {} },
      getPrimaryStudentCourse: (user) => user.course,
      setStudents: (callback) => callback([]), isJsonEqual: () => false,
      authenticatedStudentId: { current: null }, authenticatedRole: { current: null },
      getStudentProgress: () => ({ currentLessonId: 'saved', completedLessonIds: ['saved'], watchProgressByLessonId: {} }),
      setLearningProgress: (value) => calls.push(['progress', value.currentLessonId]),
      setSelectedCourseTitle: (value) => calls.push(['course', value]),
      setCurrentStudentId: (value) => calls.push(['student', value]),
      setRole: (value) => calls.push(['role', value]),
      setIsLoggedIn: (value) => calls.push(['signedIn', value]),
      setActive: (value) => calls.push(['page', value]),
    };
    load(['applyAuthenticatedStudent'], scope).applyAuthenticatedStudent(account, 'Student Dashboard', fullStack);
    assert.ok(calls.some(([name, value]) => name === 'course' && value === title));
    assert.ok(calls.some(([name, value]) => name === 'page' && value === 'Student Dashboard'));
    assert.ok(calls.some(([name, value]) => name === 'progress' && value === 'saved'));
    assert.deepEqual(account.courses, [title]);
  }
});

test('other course overviews keep the shared module UI while Full Stack never renders the public overview', () => {
  const source = getFunction('CourseDetailPage');
  assert.match(source, /courseDetail.modules.map/);
  assert.match(source, /<ModuleAccordion/);
  assert.match(source, /hasAccess \? 'Open class' : 'Enroll this course'/);
  assert.match(source, /!isLoggedIn &&/);
  assert.doesNotMatch(source, /FullStackCourseCurriculum|<figure|full-stack-cover-image|Student login/);
  assert.match(app, /<StudentCourseShelf courses=/);
  assert.match(app, /courseTitle=\{learningCourseTitle\}/);
  assert.match(app, /active === 'Course Detail' && selectedCourseTitle !== fullStackCourse.name && <CourseDetailPage/);
});

test('the old Full Stack overview URL opens the common login or assigned dashboard, never a separate enrollment overview', () => {
  for (const [slug, expected] of [['full-stack-digital-marketer', 'Student Dashboard'], ['digital-marketing', 'Course Detail']]) {
    const { readUrlRoute } = load(['readUrlRoute'], {
      window: {}, fullStackCourse: { id: 'full-stack-digital-marketer', name: fullStack },
      getPathSegments: () => ['courses', slug],
      getCourseTitleFromRouteSlug: (value) => value === 'full-stack-digital-marketer' ? fullStack : existing,
    });
    assert.equal(readUrlRoute().page, expected);
    assert.equal(readUrlRoute().enrollmentOpen, false);
  }
  assert.equal(access.getNextPage('Course Detail', false, null, fullStack), 'Login');
  assert.equal(access.getNextPage('Course Detail', true, 'student', fullStack), 'Student Dashboard');
  assert.equal(access.getNextPage('Course Detail', false, null, existing), 'Course Detail');
});

test('card and legacy overview entries use the same classroom route and never change course membership', () => {
  for (const [signedIn, assigned, expectedPage, expectedCourse] of [
    [false, false, 'Login', fullStack],
    [true, true, 'Student Dashboard', fullStack],
    [true, false, 'Student Dashboard', existing],
  ]) {
    const calls = [];
    const account = { ...student, courses: assigned ? [fullStack] : [existing] };
    const context = {
      ...access, fullStackCourse: { name: fullStack }, isLoggedIn: signedIn,
      role: signedIn ? 'student' : null, currentStudent: signedIn ? account : null,
      pendingLearningCourse: { current: null }, getPrimaryStudentCourse: () => existing,
      setSelectedCourseTitle: (value) => calls.push(['course', value]),
      setIsEnrollmentOpen: (value) => calls.push(['enrollment', value]),
      setActive: (value) => calls.push(['page', value]),
    };
    load(['viewCourse'], context).viewCourse(fullStack);
    assert.deepEqual(calls, [['course', expectedCourse], ['enrollment', false], ['page', expectedPage]]);
    assert.deepEqual(account.courses, assigned ? [fullStack] : [existing]);
    if (!signedIn) assert.equal(context.pendingLearningCourse.current, fullStack);
  }
  const card = getFunction('CourseCard');
  assert.match(card, /course.title === fullStackCourse.name \? onViewDetail\(course.title\)/);
  assert.match(card, /course.title !== fullStackCourse.name && <button/);
});
