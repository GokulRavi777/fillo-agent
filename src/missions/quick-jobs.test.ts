import { describe, expect, test } from 'vitest';
import { guard } from '../core/guard';
import type { Decision, Level } from '../core/mission';
import { newModel } from '../core/model/personal';
import { STARTERS } from '../core/model/starters';
import { answerQuick, isQuickState, nextQuick, TIERS, type QuickJob, type Tier } from '../core/quick';
import { SEATS, type Seat } from '../core/simulation';
import { makeJob } from './quick-jobs';

const LEVELS: Level[] = ['explorers', 'builders', 'leaders'];
const SEEDS = Array.from({ length: 150 }, (_, i) => i * 7919 + 13);

/** Every way to share a total between places. */
function shares(total: number, places: number): number[][] {
  if (places === 1) return [[total]];
  return Array.from({ length: total + 1 }, (_, n) => shares(total - n, places - 1).map((rest) => [n, ...rest])).flat();
}
function answers(job: QuickJob): Decision[] {
  const { input } = job;
  if (input.kind === 'choice') return input.options.map((o) => ({ choice: o.id }));
  if (input.kind === 'share') return shares(input.total, input.places.length).map((share) => ({ share }));
  const [lo, hi] = job.key.ranges[0];
  return [lo, hi, lo - 1, hi + 1, Math.round(lo / 2), hi * 3].filter((n) => n >= 0).map((value) => ({ value }));
}

describe.each(LEVELS)('quick jobs for %s', (level) => {
  test.each(SEATS)('%s: always solvable, never trivial, and no question leaks', (seat) => {
    for (const tier of TIERS)
      for (const seed of SEEDS) {
        const job = makeJob(level, seat, tier, seed);
        const at = `${level} ${seat} ${tier} ${seed}`;
        const results = answers(job).map((a) => job.judge(a)).filter((r) => r !== null);
        expect(results.some((r) => r.held), at).toBe(true);
        expect(results.some((r) => !r.held), at).toBe(true);
        if (job.input.kind !== 'number') expect(results.filter((r) => r.held), at).toHaveLength(1);
        if (job.input.kind === 'choice') expect(new Set(job.input.options.map((o) => o.label)).size, at).toBe(job.input.options.length);
        for (const r of results) {
          expect(r.facts.length, at).toBeGreaterThan(0);
          if (!r.held) expect(guard(r.question.text, { keys: [job.key], maxWords: job.maxWords, facts: [], student: [] }), at).toEqual({ ok: true });
        }
        // Everything shown is a whole number of litres, people or buckets.
        for (const c of job.cards) if (seat !== 'investigator') expect(c.lines.join(), at).not.toMatch(/\d\.\d|NaN|undefined/);
      }
  });
});

test('grammar is right for one of something, and hints say something new', () => {
  for (const level of LEVELS) for (const seat of SEATS) for (const tier of TIERS) for (const seed of SEEDS) {
    const job = makeJob(level, seat, tier, seed);
    expect([job.story, job.question, ...job.cards.flatMap((c) => c.lines)].join(' ')).not.toMatch(/\b1 (?:buckets|families|people|taps|animals|litres)\b/);
    expect(job.question).not.toContain(job.hint);
  }
});
test('how water looks never gives away which source is good', () => {
  const looks = { cloudy: 0, clear: 0, high: 0, low: 0 };
  for (const seed of SEEDS) {
    const pond = makeJob('explorers', 'investigator', 1, seed).cards[0].lines.find((l) => l.includes('Good after'))!;
    looks[pond.includes('cloudy') ? 'cloudy' : 'clear']++;
    const job = makeJob('leaders', 'investigator', 1, seed);
    const good = job.cards.find((c) => job.judge({ choice: c.id })?.held)!;
    looks[Number(/Turbidity: (\d+)/.exec(good.lines[0])![1]) > 5 ? 'high' : 'low']++;
  }
  for (const n of Object.values(looks)) expect(n).toBeGreaterThan(SEEDS.length * 0.3);
});
test('the same seed always gives the same job', () => {
  for (const level of LEVELS) for (const seat of SEATS) expect(JSON.stringify(makeJob(level, seat, 2, 99))).toBe(JSON.stringify(makeJob(level, seat, 2, 99)));
});
test('the same seat never comes more than twice in a row, and all four are used', () => {
  let m = newModel();
  let recent: Seat[] = [];
  const seen: Seat[] = [];
  for (let i = 0; i < 60; i++) {
    const q = nextQuick(STARTERS.leaders, m, 'leaders', recent, i);
    expect(isQuickState(JSON.parse(JSON.stringify(q)))).toBe(true);
    seen.push(q.seat);
    recent = q.recent;
    m = { ...m, weights: m.weights.map((w, k) => w + (k === i % 4 ? 0.1 : 0)) };
  }
  expect(new Set(seen).size).toBe(4);
  for (let i = 2; i < seen.length; i++) expect(seen[i] === seen[i - 1] && seen[i] === seen[i - 2]).toBe(false);
});
test('a wrong answer brings one question, the model learns, and a held job is closed', () => {
  const net = STARTERS.leaders;
  let q = { ...nextQuick(net, newModel(), 'leaders', [], 5), seat: 'builder' as Seat, tier: 1 as Tier, help: 0 as const };
  const job = makeJob('leaders', 'builder', 1, 5);
  const one = answerQuick(net, newModel(), 'leaders', q, { value: 0 }, makeJob)!;
  expect(one.state.last).toMatchObject({ held: false });
  expect(one.state.last!.question!.text).toMatch(/\?$/);
  const two = answerQuick(net, one.model, 'leaders', one.state, { value: job.key.ranges[0][0] }, makeJob)!;
  expect(two.state.last).toMatchObject({ held: true, question: null });
  expect(two.model.history.map((h) => [h.help, h.held])).toEqual([[0, false], [0.5, true]]);
  expect(answerQuick(net, two.model, 'leaders', two.state, { value: 1 }, makeJob)).toBeNull();
  expect(answerQuick(net, newModel(), 'leaders', q, {}, makeJob)).toBeNull();
});
test('damaged saved jobs are refused', () => {
  const q = nextQuick(STARTERS.leaders, newModel(), 'leaders', [], 1);
  for (const bad of [null, 1, {}, { ...q, seat: 'king' }, { ...q, tier: 9 }, { ...q, recent: ['x'] }, { ...q, seed: 'a' }]) expect(isQuickState(bad)).toBe(false);
});
