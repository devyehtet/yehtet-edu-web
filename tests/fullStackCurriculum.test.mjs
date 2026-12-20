import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const source = readFileSync(new URL('../src/fullStackCurriculum.ts', import.meta.url), 'utf8');
const output = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 } }).outputText;
const { fullStackCurriculum, fullStackOutcomes, fullStackSkills, fullStackCapstone } = await import(`data:text/javascript;base64,${Buffer.from(output).toString('base64')}`);
const lessons = fullStackCurriculum.flatMap((level) => level.lessons);

test('all 42 source lessons appear exactly once in their five original levels', () => {
  assert.deepEqual(fullStackCurriculum.map((level) => level.name), ['Strategy', 'Content & Organic', 'Data & Measurement', 'Paid & Lifecycle', 'AI & Career']);
  assert.deepEqual(fullStackCurriculum.map((level) => level.lessons.length), [6, 12, 6, 12, 6]);
  assert.deepEqual(lessons.map((lesson) => lesson.number), Array.from({ length: 42 }, (_, index) => index + 1));
  assert.equal(new Set(lessons.map((lesson) => lesson.title)).size, 42);
  assert.equal(lessons[0].title, 'The full stack marketer');
  assert.equal(lessons[17].title, 'Local SEO');
  assert.equal(lessons[23].title, 'Midterm pitch video');
  assert.equal(lessons[41].title, 'Capstone pitch video');
});

test('week numbers preserve the source three-lessons-per-week sequence', () => {
  for (const lesson of lessons) assert.equal(lesson.week, Math.ceil(lesson.number / 3));
  assert.deepEqual(fullStackCurriculum.map((level) => [level.weekStart, level.weekEnd]), [[1, 2], [3, 6], [7, 8], [9, 12], [13, 14]]);
  for (const level of fullStackCurriculum) assert.ok(level.lessons.every((lesson) => lesson.week >= level.weekStart && lesson.week <= level.weekEnd));
});

test('the capstone stays lesson 42 instead of becoming an invented extra lesson or level', () => {
  assert.equal(fullStackCapstone.lessonNumber, 42);
  assert.equal(fullStackCapstone.deliverables.length, 5);
  assert.equal(fullStackOutcomes.length, 4);
  assert.ok(fullStackSkills.includes('Email & CRM'));
  assert.ok(fullStackSkills.includes('AI & automation'));
});

test('public curriculum contains no private deck URL, fake video URL, prices or enrollment grants', () => {
  assert.doesNotMatch(source, /docs\.google\.com|vimeo\.com|flower\.mp4|lms_courses|900000|620000/);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /import FullStackCourseCurriculum/);
  assert.match(app, /courseDetail.modules.map/);
  assert.match(app, /<ModuleAccordion key=\{module.title\}/);
});

test('registration links back to the course and keeps its existing transport and payment confirmation boundary', () => {
  const page = readFileSync(new URL('../src/FullStackRegistrationPage.tsx', import.meta.url), 'utf8');
  assert.match(page, /href=\{fullStackCourse.coursePath\}/);
  assert.match(page, /String\(fullStackCourse.labs\)/);
  assert.match(page, /'formspree'\)/);
  assert.match(page, /Registration is not a payment confirmation or a confirmed seat/);
});
