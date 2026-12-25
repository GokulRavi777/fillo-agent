import test from 'node:test'; import assert from 'node:assert/strict';
import { run, runTen, contribution, waterProblems, CREW_PLAN as C, LEAD, V, supply } from './simulation.mjs';
const near = (a, b, e = 1) => assert.ok(Math.abs(a - b) <= e, `${a} is not close to ${b}`);
test('need and average supply', () => { near((480 * 55 + 80 * 30) / 0.8, 36000); near([...Array(90)].reduce((s, _, i) => s + supply(i + 1), 0) / 90, 38875); });
test('crew plan works and costs 16 lakh', () => { const r = run(C); assert.equal(r.goodDays, 90); assert.equal(r.cost, 16); });
test('estimator mistakes', () => { near(run({ ...C, sendOut: 28800 }).log[0].short, 5760); near(run({ ...C, sendOut: 34560 }).log[0].short, 1152); });
test('builder mistakes', () => { for (const [tank, day] of [[0, 58], [36000, 74], [145000, null], [200000, null]]) assert.equal(run({ ...C, tank }).firstDry, day); assert.equal(run({ ...C, tank: 200000 }).overBudget, false); assert.equal(run({ ...C, tank: 210000 }).overBudget, true); });
test('investigator', () => { assert.deepEqual(waterProblems('spring', ['filter', 'chlorine']), []); assert.deepEqual(waterProblems('well', ['filter', 'chlorine']), ['nitrate']); assert.deepEqual(waterProblems('borewell', ['boil']), ['fluoride']); });
test('advocate', () => { const d = run({ ...C, taps: { hill: 2, middle: 2, lake: 2 } }).log[0]; assert.deepEqual(d.queue, ['middle']); near(d.hours.middle, 12.4, 0.05); });
test('student contribution', () => { assert.equal(contribution('builder', { tank: 150000 }).daysAdded, 33); assert.equal(contribution('builder', { tank: 0 }).daysAdded, 0); });
test('lead chapter', () => {
  assert.equal(run(C, LEAD).firstDry, 75); assert.equal(run(C, { ...LEAD, extraTank: 50000 }).firstDry, 81);
  const fix = run(C, { ...LEAD, leak: 0.05 }); assert.equal(fix.firstDry, null); near(fix.lowest, 74013); assert.equal(fix.goodDays, V.days);
  assert.equal(run(C, { ...LEAD, litresPerPerson: 45 }).firstDry, null);
});
test('ten dry days', () => { for (const [jar, day] of [[0, 6], [3, 8], [6, 10], [10, null]]) assert.equal(runTen(jar).firstDry, day); });
