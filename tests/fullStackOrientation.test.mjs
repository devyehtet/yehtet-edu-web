import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import React, { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

const orientationSource = readFileSync(new URL('../src/fullStackOrientation.ts', import.meta.url), 'utf8');
const orientationOutput = ts.transpileModule(orientationSource, { compilerOptions: { module: ts.ModuleKind.ES2022 } }).outputText;
const { fullStackOrientation, getLoomEmbedUrl, isSelfReportedOrientation } = await import(`data:text/javascript;base64,${Buffer.from(orientationOutput).toString('base64')}`);
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const tree = ts.createSourceFile('App.tsx', app, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
function extract(names) {
  return tree.statements.filter((node) => ts.isFunctionDeclaration(node) ? names.includes(node.name?.text) : ts.isVariableStatement(node) && node.declarationList.declarations.some((declaration) => names.includes(declaration.name.getText(tree)))).map((node) => node.getText(tree)).join('\n');
}
const fullStackCourse = { name: 'Full Stack Digital Marketer', lessonCount: 42 };
const scope = {
  exports: {}, URL, React, useEffect, useRef, fullStackCourse, fullStackOrientation,
  getLoomEmbedUrl, isSelfReportedOrientation, lessonCatalog: [],
  sampleLessonVideoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
  cx: (...values) => values.filter(Boolean).join(' '), ui: { btnPrimary: 'primary' },
  PlayCircle: () => null, CheckCircle2: () => null,
};
const names = ['sanitizeLessonVideoUrl', 'normalizeLessonVideoUrl', 'getTrustedHttpsUrl', 'getVimeoVideoId', 'getVimeoPrivateHash', 'isVimeoLessonUrl', 'getEmbeddableLessonUrl', 'getLessonVideoUrl', 'LessonVideoStage', 'getCompletedSet', 'isLessonUnlocked', 'getCompletedLessonCount', 'getCourseProgressPercent', 'getModuleLearningState'];
vm.runInNewContext(ts.transpileModule(extract(names) + `\nexports.api = { ${names.join(', ')} };`, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React } }).outputText, scope);
const api = scope.exports.api;
const lessons = fullStackOrientation.map((lesson, index) => ({ ...lesson, courseTitle: fullStackCourse.name, moduleTitle: 'Getting Started', moduleIndex: 0, globalIndex: index, requiredWatchPercentage: 80, duration: 'Orientation video' }));

test('Strategy videos follow Getting Started and unlock in their published order', () => {
  const catalogScope = {
    exports: {}, fullStackCourse, fullStackOrientation,
    buildLessonCatalogForCourse: () => [],
    defaultCourseTitle: 'Digital Marketing Beginner to Professional', modules: [], defaultLessonVideoUrls: [],
    mediaPlanningBuyingCourseTitle: 'Digital Media Planning & Buying', mediaPlanningBuyingModules: [], mediaPlanningBuyingVideoUrls: [],
    capstoneSupportCourseTitle: 'Campaign Portfolio & Capstone Support', capstoneSupportModules: [],
  };
  vm.runInNewContext(ts.transpileModule(extract(['lessonCatalog']) + '\nexports.lessons = lessonCatalog;', { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, catalogScope);
  const catalog = catalogScope.exports.lessons;
  const strategy = catalog.filter((lesson) => lesson.moduleIndex === 1);
  assert.equal(strategy.length, 5);
  const lesson = strategy[0];
  assert.equal(lesson.id, 'full-stack-level-1-strategy-1');
  assert.equal(lesson.courseTitle, fullStackCourse.name);
  assert.equal(lesson.title, 'LEVEL 1 - STRATEGY');
  assert.equal(lesson.moduleTitle, 'Level 1');
  assert.equal(lesson.moduleName, 'Strategy');
  assert.equal(lesson.lessonIndex, 0);
  assert.equal(lesson.globalIndex, fullStackOrientation.length);
  assert.equal(lesson.videoUrl, 'https://vimeo.com/1258691406?share=copy&fl=sv&fe=ci');
  assert.equal(catalog[catalog.indexOf(lesson) - 1].id, 'full-stack-getting-started-trust-sources');
  const progress = { completedLessonIds: lessons.slice(0, 2).map((item) => item.id), watchProgressByLessonId: {} };
  assert.equal(api.isLessonUnlocked(lesson, progress, catalog), false);
  progress.completedLessonIds.push(lessons[2].id);
  assert.equal(api.isLessonUnlocked(lesson, progress, catalog), true);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'In progress');
  const html = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson, courseProgress: 7, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(html, /https:\/\/player.vimeo.com\/video\/1258691406/);
  assert.match(html, /Watch 80% to complete/);
  assert.match(html, /disabled/);
  assert.doesNotMatch(html, /self-reported|I have watched/);
  progress.completedLessonIds.push(lesson.id);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'In progress');
  assert.equal(api.getCourseProgressPercent(progress, catalog), 9);
  const second = strategy[1];
  assert.equal(second.id, 'full-stack-level-1-the-full-stack-marketer');
  assert.equal(second.courseTitle, fullStackCourse.name);
  assert.equal(second.title, 'Lesson 1- The full stack marketer');
  assert.equal(second.moduleIndex, 1);
  assert.equal(second.lessonIndex, 1);
  assert.equal(second.globalIndex, fullStackOrientation.length + 1);
  assert.equal(second.videoUrl, 'https://vimeo.com/1258691799?share=copy&fl=sv&fe=ci');
  assert.equal(catalog[catalog.indexOf(second) - 1].id, lesson.id);
  assert.equal(api.isLessonUnlocked(second, { ...progress, completedLessonIds: lessons.map((item) => item.id) }, catalog), false);
  assert.equal(api.isLessonUnlocked(second, progress, catalog), true);
  const secondHtml = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson: second, courseProgress: 9, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(secondHtml, /https:\/\/player.vimeo.com\/video\/1258691799/);
  assert.match(secondHtml, /Watch 80% to complete/);
  assert.match(secondHtml, /disabled/);
  assert.doesNotMatch(secondHtml, /self-reported|I have watched/);
  const third = strategy[2];
  assert.equal(third.id, 'full-stack-level-1-go-broad-across-channels-deep-in-one');
  assert.equal(third.title, 'Go Broad Across Channels, Deep in One');
  assert.equal(third.courseTitle, fullStackCourse.name);
  assert.equal(third.moduleIndex, 1);
  assert.equal(third.lessonIndex, 2);
  assert.equal(third.globalIndex, fullStackOrientation.length + 2);
  assert.equal(third.videoUrl, 'https://vimeo.com/1258919972?share=copy&fl=sv&fe=ci');
  assert.equal(catalog[catalog.indexOf(third) - 1].id, second.id);
  assert.equal(api.isLessonUnlocked(third, progress, catalog), false);
  progress.completedLessonIds.push(second.id);
  assert.equal(api.isLessonUnlocked(third, progress, catalog), true);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'In progress');
  assert.equal(api.getCourseProgressPercent(progress, catalog), 11);
  const thirdHtml = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson: third, courseProgress: 11, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(thirdHtml, /https:\/\/player.vimeo.com\/video\/1258919972/);
  assert.match(thirdHtml, /Watch 80% to complete/);
  assert.match(thirdHtml, /disabled/);
  assert.doesNotMatch(thirdHtml, /self-reported|I have watched/);
  const fourth = strategy[3];
  assert.equal(fourth.title, 'Marketing works as a stack of five layers');
  assert.equal(fourth.lessonIndex, 3);
  assert.equal(fourth.globalIndex, fullStackOrientation.length + 3);
  assert.equal(fourth.videoUrl, 'https://vimeo.com/1259114068?share=copy&fl=sv&fe=ci');
  assert.equal(catalog[catalog.indexOf(fourth) - 1].id, third.id);
  assert.equal(api.isLessonUnlocked(fourth, progress, catalog), false);
  progress.completedLessonIds.push(third.id);
  assert.equal(api.isLessonUnlocked(fourth, progress, catalog), true);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'In progress');
  assert.equal(api.getCourseProgressPercent(progress, catalog), 13);
  const fourthHtml = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson: fourth, courseProgress: 13, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(fourthHtml, /https:\/\/player.vimeo.com\/video\/1259114068/);
  assert.match(fourthHtml, /Watch 80% to complete/);
  assert.match(fourthHtml, /disabled/);
  const fifth = strategy[4];
  assert.equal(fifth.title, 'Meet Kopi Kart, our practice brand');
  assert.equal(fifth.lessonIndex, 4);
  assert.equal(fifth.globalIndex, fullStackOrientation.length + 4);
  assert.equal(fifth.videoUrl, 'https://vimeo.com/1259202712');
  assert.equal(catalog[catalog.indexOf(fifth) - 1].id, fourth.id);
  assert.equal(api.isLessonUnlocked(fifth, progress, catalog), false);
  progress.completedLessonIds.push(fourth.id);
  assert.equal(api.isLessonUnlocked(fifth, progress, catalog), true);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'In progress');
  const fifthHtml = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson: fifth, courseProgress: 16, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(fifthHtml, /https:\/\/player.vimeo.com\/video\/1259202712/);
  assert.match(fifthHtml, /Watch 80% to complete/);
  assert.match(fifthHtml, /disabled/);
  progress.completedLessonIds.push(fifth.id);
  assert.equal(api.getModuleLearningState(1, progress, catalog).status, 'Completed');
});

test('owner-supplied orientation videos have stable IDs and preserve their intended order', () => {
  assert.deepEqual(fullStackOrientation.map((lesson) => lesson.title), ['Full Stack Digital Marketer Intro', 'How to Learn in Class', 'Trust sources in this order']);
  assert.equal(fullStackOrientation[0].videoUrl, 'https://www.loom.com/share/1499f06283254536a17a15b2c434bb0f');
  assert.equal(fullStackOrientation[1].videoUrl, 'https://www.loom.com/share/8ba883406535481ab2a99135162800f8');
  assert.equal(fullStackOrientation[2].id, 'full-stack-getting-started-trust-sources');
  assert.equal(fullStackOrientation[2].videoUrl, 'https://vimeo.com/1258586221?share=copy&fl=sv&fe=ci');
  assert.equal(new Set(fullStackOrientation.map((lesson) => lesson.id)).size, 3);
});

test('Loom URL parsing allows only HTTPS Loom share/embed IDs and strips unrelated parameters', () => {
  for (const lesson of lessons.filter(isSelfReportedOrientation)) {
    const embedded = getLoomEmbedUrl(lesson.videoUrl);
    assert.equal(embedded, lesson.videoUrl.replace('/share/', '/embed/'));
    assert.equal(api.getEmbeddableLessonUrl(lesson.videoUrl + '?sid=tracking'), embedded);
    assert.equal(api.sanitizeLessonVideoUrl(lesson.videoUrl), lesson.videoUrl);
  }
  for (const url of ['http://www.loom.com/share/1499f06283254536a17a15b2c434bb0f', 'https://loom.com.evil.test/share/1499f06283254536a17a15b2c434bb0f', 'https://evil.loom.com/share/1499f06283254536a17a15b2c434bb0f', 'javascript:alert(1)', 'https://www.loom.com/share/invalid', 'https://user@www.loom.com/share/1499f06283254536a17a15b2c434bb0f', 'https://www.loom.com/embed/1499f06283254536a17a15b2c434bb0f/extra']) {
    assert.equal(getLoomEmbedUrl(url), null, url);
  }
});

test('self-reported completion is limited to the two matching Full Stack orientation records', () => {
  assert.equal(isSelfReportedOrientation(lessons[0]), true);
  assert.equal(isSelfReportedOrientation(lessons[1]), true);
  assert.equal(isSelfReportedOrientation(lessons[2]), false);
  assert.equal(isSelfReportedOrientation({ ...lessons[2], videoUrl: 'https://vimeo.com/111111111' }), false);
  for (const override of [{ id: 'old-lesson' }, { courseTitle: 'Existing course' }, { videoUrl: lessons[1].videoUrl }, { videoUrl: 'https://vimeo.com/1245528625' }]) {
    assert.equal(isSelfReportedOrientation({ ...lessons[0], ...override }), false);
  }
});

test('student stage renders an embedded Loom player and explicit self-report action, not an MP4 or fake watch percentage', () => {
  for (const lesson of lessons.filter(isSelfReportedOrientation)) {
    const html = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson, courseProgress: 0, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
    assert.match(html, /<iframe/);
    assert.ok(html.includes(getLoomEmbedUrl(lesson.videoUrl)));
    assert.doesNotMatch(html, /<video|flower\.mp4|Current watch progress/);
    assert.match(html, /Completion is self-reported/);
    assert.match(html, /I have watched this video/);
    assert.doesNotMatch(html, /disabled/);
  }
});

test('existing Vimeo player still requires its configured watch percentage', () => {
  const lesson = { ...lessons[0], id: 'existing', courseTitle: 'Existing course', videoUrl: 'https://vimeo.com/1245528625' };
  const html = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson, courseProgress: 0, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(html, /https:\/\/player.vimeo.com\/video\/1245528625/);
  assert.match(html, /Watch 80% to complete/);
  assert.match(html, /disabled/);
  assert.doesNotMatch(html, /self-reported|I have watched/);
});

test('Trust sources uses the Vimeo player and measured watch progress', () => {
  const lesson = lessons[2];
  const html = renderToStaticMarkup(React.createElement(api.LessonVideoStage, { lesson, courseProgress: 0, watchedPercent: 0, isCompleted: false, onProgressChange() {}, onComplete() {} }));
  assert.match(html, /https:\/\/player.vimeo.com\/video\/1258586221/);
  assert.match(html, /Watch 80% to complete/);
  assert.match(html, /disabled/);
  assert.doesNotMatch(html, /self-reported|I have watched/);
});

test('orientation completes in order without completing the 42 unpublished core lessons', () => {
  const progress = { completedLessonIds: [], watchProgressByLessonId: {} };
  assert.equal(api.isLessonUnlocked(lessons[0], progress, lessons), true);
  assert.equal(api.isLessonUnlocked(lessons[1], progress, lessons), false);
  progress.completedLessonIds.push(lessons[0].id);
  assert.equal(api.isLessonUnlocked(lessons[1], progress, lessons), true);
  assert.equal(api.isLessonUnlocked(lessons[2], progress, lessons), false);
  progress.completedLessonIds.push(lessons[1].id);
  assert.equal(api.isLessonUnlocked(lessons[2], progress, lessons), true);
  assert.equal(api.getModuleLearningState(0, progress, lessons).status, 'In progress');
  progress.completedLessonIds.push(lessons[2].id);
  assert.equal(api.getCourseProgressPercent(progress, lessons), 7);
  assert.equal(api.getModuleLearningState(0, progress, lessons).status, 'Completed');
  assert.equal(api.getModuleLearningState(1, progress, lessons).status, 'Locked');
  assert.equal(api.getCourseProgressPercent(progress, lessons.map((lesson) => ({ ...lesson, courseTitle: 'Existing course' }))), 100);
  assert.match(app, /!isSelfReportedOrientation\(activeLesson\) \? \{ \[activeLesson.id\]: 100 \} : \{\}/);
});

test('public course only lists orientation titles; enrolled player and admin preview support Loom', () => {
  const component = extract(['CourseDetailPage']);
  assert.match(component, /courseDetail.modules.map/);
  assert.doesNotMatch(component, /<iframe|<video|lesson.videoUrl/);
  const catalog = extract(['lessonCatalog']);
  assert.match(catalog, /fullStackOrientation\.map/);
  assert.doesNotMatch(catalog, /buildLessonCatalogForCourse\(fullStack/);
  assert.match(app, /isVimeoLessonUrl\(selectedVideoUrl\) \|\| Boolean\(getLoomEmbedUrl\(selectedVideoUrl\)\)/);
});
