import { describe, expect, test } from 'vitest';
import type { Level } from '../mission';
import { SEATS, type Seat } from '../simulation';
import { chooseGap, closest, rankSeats, rehearse } from './director-choice';
import { correct, inWords, learn, newModel, predict, warmUp } from './personal';
import { STARTERS } from './starters';

const LEVELS: Level[] = ['explorers', 'builders', 'leaders'];
const net = STARTERS.leaders;

test('each starter model has 129 numbers', () => {
  for (const l of LEVELS) expect(STARTERS[l].w.flat().length + STARTERS[l].v.length).toBe(129);
});

describe('personal layer', () => {
  test('warm-up adds 0.3 for each choice and stops at 0.6', () => {
    const m = warmUp(net, newModel(), ['builder', 'builder', 'builder', 'advocate']);
    expect(m.start).toEqual({ estimator: 0, investigator: 0, builder: 0.6, advocate: 0.3 });
    expect(m.weights[2]).toBeCloseTo(0.6);
  });
  test('success raises and failure lowers the estimate for that seat most', () => {
    const base = newModel();
    const up = [1, 2, 3].reduce((m) => learn(net, m, { seat: 'builder', difficulty: 0.5, help: 0, held: true }), base);
    const down = [1, 2, 3].reduce((m) => learn(net, m, { seat: 'builder', difficulty: 0.5, help: 0, held: false }), base);
    const p = (m: typeof base, s: Seat) => predict(net, m, s, 0, 0);
    expect(p(up, 'builder')).toBeGreaterThan(p(base, 'builder'));
    expect(p(down, 'builder')).toBeLessThan(p(base, 'builder'));
    expect(p(up, 'builder') - p(base, 'builder')).toBeGreaterThan(p(up, 'estimator') - p(base, 'estimator'));
  });
  test('the student can correct it, within limits', () => {
    let m = newModel();
    for (let i = 0; i < 5; i++) m = correct(net, m, 'advocate', 1);
    expect(m.corrections.advocate).toBeCloseTo(0.8);
    expect(predict(net, m, 'advocate', 0, 0)).toBeGreaterThan(predict(net, newModel(), 'advocate', 0, 0));
  });
  test('says it is still learning below 10 decisions, and never shows a number', () => {
    let m = newModel();
    for (let i = 0; i < 12; i++) {
      for (const s of SEATS) {
        const words = inWords(net, m, s);
        expect(words).not.toMatch(/\d|%/);
        if (i < 10) expect(words).toBe('Still getting to know you.');
      }
      m = learn(net, m, { seat: SEATS[i % 4], difficulty: 0, help: 0, held: i % 3 > 0 });
    }
  });
  test('training on 200 decisions is quick', () => {
    let m = newModel();
    for (let i = 0; i < 199; i++) m.history.push({ seat: SEATS[i % 4], difficulty: 0, help: 0, held: i % 2 === 0 });
    const t = performance.now();
    m = learn(net, m, { seat: 'builder', difficulty: 0, help: 0, held: true });
    expect(performance.now() - t).toBeLessThan(100);
  });
});

describe('Director', () => {
  const d = { estimator: 0.4, investigator: 0.2, builder: 0.7, advocate: 0 };
  test('rehearses 12 gaps and picks the closest to 70%', () => {
    const r = rehearse(net, newModel(), d);
    expect(r).toHaveLength(12);
    const best = Math.min(...r.map((c) => Math.abs(c.p - 0.7)));
    expect(Math.abs(closest(r).p - 0.7)).toBe(best);
  });
  test('chapter 1 uses the top two seats, chapter 2 the lowest two that are open', () => {
    const m = warmUp(net, newModel(), ['builder', 'builder', 'advocate', 'advocate']);
    const ranked = rankSeats(net, m);
    const r = rehearse(net, m, d);
    expect(['builder', 'advocate']).toContain(chooseGap('chapter1', r, ranked, []).seat);
    expect(['estimator', 'investigator']).toContain(chooseGap('chapter2', r, ranked, ['builder']).seat);
    expect(chooseGap('chapter2', r, ranked, ['builder', 'estimator']).seat).not.toBe('estimator');
  });
});
