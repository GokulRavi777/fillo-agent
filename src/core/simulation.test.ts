import { describe, expect, test } from 'vitest';
// @ts-expect-error the reference is plain JavaScript with no type declarations
import * as reference from '../../reference/simulation.mjs';
import {
  CREW_PLAN as C, CREW_WITHOUT, LEAD, VILLAGE, contribution, run, runTen, supply, waterProblems,
  type Change, type Plan, type Source, type Treatment,
} from './simulation';

const near = (a: number, b: number, e = 1) => expect(Math.abs(a - b)).toBeLessThanOrEqual(e);

describe('the 9 reference tests', () => {
  test('need and average supply', () => {
    near((480 * 55 + 80 * 30) / 0.8, 36000);
    near(Array.from({ length: 90 }, (_, i) => supply(i + 1)).reduce((a, b) => a + b, 0) / 90, 38875);
  });
  test('crew plan works and costs 16 lakh', () => {
    const r = run(C);
    expect(r.goodDays).toBe(90);
    expect(r.cost).toBe(16);
  });
  test('estimator mistakes', () => {
    near(run({ ...C, sendOut: 28800 }).log[0].short, 5760);
    near(run({ ...C, sendOut: 34560 }).log[0].short, 1152);
  });
  test('builder mistakes', () => {
    for (const [tank, day] of [[0, 58], [36000, 74], [145000, null], [200000, null]] as const)
      expect(run({ ...C, tank }).firstDry).toBe(day);
    expect(run({ ...C, tank: 200000 }).overBudget).toBe(false);
    expect(run({ ...C, tank: 210000 }).overBudget).toBe(true);
  });
  test('investigator', () => {
    expect(waterProblems('spring', ['filter', 'chlorine'])).toEqual([]);
    expect(waterProblems('well', ['filter', 'chlorine'])).toEqual(['nitrate']);
    expect(waterProblems('borewell', ['boil'])).toEqual(['fluoride']);
  });
  test('advocate', () => {
    const day1 = run({ ...C, taps: { hill: 2, middle: 2, lake: 2 } }).log[0];
    expect(day1.queue).toEqual(['middle']);
    near(day1.hours.middle, 12.4, 0.05);
  });
  test('student contribution', () => {
    expect(contribution('builder', { tank: 150000 }).daysAdded).toBe(33);
    expect(contribution('builder', { tank: 0 }).daysAdded).toBe(0);
  });
  test('lead chapter', () => {
    expect(run(C, LEAD).firstDry).toBe(75);
    expect(run(C, { ...LEAD, extraTank: 50000 }).firstDry).toBe(81);
    const fix = run(C, { ...LEAD, leak: 0.05 });
    expect(fix.firstDry).toBeNull();
    near(fix.lowest, 74013);
    expect(fix.goodDays).toBe(VILLAGE.days);
    expect(run(C, { ...LEAD, litresPerPerson: 45 }).firstDry).toBeNull();
  });
  test('ten dry days', () => {
    for (const [jar, day] of [[0, 6], [3, 8], [6, 10], [10, null]] as const)
      expect(runTen(jar).firstDry).toBe(day);
  });
});

test('the port gives exactly the same results as the reference', () => {
  const sources: Source[] = ['spring', 'well', 'borewell'];
  const treatments: Treatment[][] = [[], ['filter'], ['chlorine'], ['boil'], ['filter', 'chlorine']];
  const plans: Plan[] = [
    C,
    ...Object.values(CREW_WITHOUT).map((m) => ({ ...C, ...m })),
    ...[0, 36000, 100000, 145000, 210000].map((tank) => ({ ...C, tank })),
    ...[0, 28800, 34560, 50000].map((sendOut) => ({ ...C, sendOut })),
    ...sources.flatMap((source) => treatments.map((treatment) => ({ ...C, source, treatment }))),
    { ...C, taps: { hill: 0, middle: 4, lake: 2 } },
  ];
  const changes: Change[] = [
    {}, LEAD, { ...LEAD, extraTank: 50000 }, { ...LEAD, leak: 0.05 }, { ...LEAD, leak: 0 },
    { ...LEAD, litresPerPerson: 45 },
  ];
  for (const plan of plans)
    for (const change of changes) expect(run(plan, change)).toEqual(reference.run(plan, change));
  for (let jar = 0; jar <= 12; jar++) expect(runTen(jar)).toEqual(reference.runTen(jar));
});
