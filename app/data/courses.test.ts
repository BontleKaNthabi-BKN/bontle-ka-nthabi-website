import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  shortCourses,
  fullCourses,
  getShortCourseBySlug,
  getFullCourseBySlug,
  isValidModuleSelection,
  composeCourseSelection
} from './courses.ts';

test('shortCourses has 6 entries and makeup price is 4000', () => {
  assert.equal(shortCourses.length, 6);
  const makeup = shortCourses.find((c) => c.slug === 'makeup');
  assert.ok(makeup);
  assert.equal(makeup.price, 4000);
});

test("fullCourses full-course has moduleMode 'all' and moduleCount 6", () => {
  const full = fullCourses.find((c) => c.slug === 'full-course');
  assert.ok(full);
  assert.equal(full.moduleMode, 'all');
  assert.equal(full.moduleCount, 6);
});

test('getShortCourseBySlug resolves and returns undefined for unknown', () => {
  assert.equal(getShortCourseBySlug('nail-technology')?.name, 'Nail Technology');
  assert.equal(getShortCourseBySlug('nope'), undefined);
});

test('getFullCourseBySlug resolves the 6-month course', () => {
  assert.equal(getFullCourseBySlug('6-month')?.moduleCount, 4);
  assert.equal(getFullCourseBySlug('nope'), undefined);
});

test('isValidModuleSelection enforces exact count in choose mode', () => {
  const sixMonth = getFullCourseBySlug('6-month')!;
  assert.equal(isValidModuleSelection(sixMonth, ['makeup', 'facial', 'waxing', 'massage']), true);
  assert.equal(isValidModuleSelection(sixMonth, ['makeup', 'facial', 'waxing']), false);
});

test('isValidModuleSelection requires all six in all mode', () => {
  const full = getFullCourseBySlug('full-course')!;
  const all = shortCourses.map((c) => c.slug);
  assert.equal(isValidModuleSelection(full, all), true);
  assert.equal(isValidModuleSelection(full, all.slice(0, 5)), false);
});

test('composeCourseSelection formats a short course', () => {
  const makeup = getShortCourseBySlug('makeup')!;
  assert.equal(composeCourseSelection({ kind: 'short', course: makeup }), 'Short Course: Makeup');
});

test('composeCourseSelection formats a full course with chosen modules', () => {
  const sixMonth = getFullCourseBySlug('6-month')!;
  const modules = ['makeup', 'nail-technology', 'facial', 'waxing'].map((s) => getShortCourseBySlug(s)!);
  assert.equal(
    composeCourseSelection({ kind: 'full', course: sixMonth, modules }),
    '6-Month Course (6 months, 4 modules): Makeup, Nail Technology, Facial, Waxing'
  );
});

test('2027 short-course prices and registration fee match the academy brief', () => {
  assert.deepEqual(
    Object.fromEntries(shortCourses.map((c) => [c.slug, c.price])),
    {
      makeup: 4000,
      'nail-technology': 5000,
      eyelashes: 2500,
      waxing: 2500,
      facial: 2500,
      massage: 2500
    }
  );
  assert.ok(shortCourses.every((c) => c.registrationFee === 500));
});

test('2027 full-programme prices, durations and modules match the academy brief', () => {
  const threeMonth = getFullCourseBySlug('3-month')!;
  const sixMonth = getFullCourseBySlug('6-month')!;
  const full = getFullCourseBySlug('full-course')!;

  assert.deepEqual(
    [threeMonth.price, threeMonth.durationMonths, threeMonth.moduleCount],
    [12000, 3, 3]
  );
  assert.deepEqual(
    [sixMonth.price, sixMonth.durationMonths, sixMonth.moduleCount],
    [15000, 6, 4]
  );
  assert.deepEqual(
    [full.price, full.durationMonths, full.moduleCount],
    [24000, 11, 6]
  );
});

test('full course includes starter kit, uniform and free registration', () => {
  const full = getFullCourseBySlug('full-course')!;
  assert.equal(full.registrationFee, 0);
  for (const item of ['Starter kit', 'Uniform', 'Free registration']) {
    assert.ok(full.includes.includes(item));
  }
});
