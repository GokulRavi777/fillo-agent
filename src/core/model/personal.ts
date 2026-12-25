// The personal layer: six numbers that belong to one student and are trained only on their device.
// p(success) = sigmoid( starter(x) + personal · [seat1, seat2, seat3, seat4, help, 1] )
import type { Help } from '../mission';
import { SEATS, type Seat } from '../simulation';
import { sigmoid, starterLogit, type Features, type Weights } from './network';

export interface HistoryRow {
  seat: Seat;
  difficulty: number;
  help: number;
  held: boolean;
}
export type SeatValues = Record<Seat, number>;
export interface PersonalModel {
  /** From the warm-up: a starting value for each seat, at most 0.6. */
  start: SeatValues;
  /** The student's own corrections, from "What my crew has learned about me". */
  corrections: SeatValues;
  history: HistoryRow[];
  /** Four seat adjustments, help response, general level. */
  weights: number[];
}

export const PENALTY = 1.2;
const STEPS = 120;
const WARMUP_STEP = 0.3;
const WARMUP_MAX = 0.6;
const CORRECTION_STEP = 0.4;
const CORRECTION_MAX = 0.8;

const zero = (): SeatValues => ({ estimator: 0, investigator: 0, builder: 0, advocate: 0 });
export const newModel = (): PersonalModel => ({ start: zero(), corrections: zero(), history: [], weights: [0, 0, 0, 0, 0, 0] });

export const features = (seat: Seat, difficulty: number, help: number): Features => [
  ...SEATS.map((s) => (s === seat ? 1 : 0)), difficulty, help,
];
const layer = (x: Features): number[] => [x[0], x[1], x[2], x[3], x[5], 1];
const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((t, v, i) => t + v * b[i], 0);

/** Where training starts from, and is pulled back to when there is little data. */
const prior = (m: PersonalModel): number[] => [...SEATS.map((s) => m.start[s] + m.corrections[s]), 0, 0];

/** Refits the personal layer on the whole history: logistic loss, L2 penalty, full-batch gradient descent. */
export function fit(net: Weights, m: PersonalModel): number[] {
  const p = prior(m);
  const rows = m.history.map((h) => {
    const x = features(h.seat, h.difficulty, h.help);
    return { f: layer(x), base: starterLogit(net, x), y: h.held ? 1 : 0 };
  });
  const w = [...p];
  if (!rows.length) return w;
  const rate = 1 / (PENALTY + 0.5 * rows.length + 0.5);
  const g = new Array<number>(6);
  for (let step = 0; step < STEPS; step++) {
    for (let i = 0; i < 6; i++) g[i] = PENALTY * (w[i] - p[i]);
    for (const r of rows) {
      const err = sigmoid(r.base + dot(w, r.f)) - r.y;
      for (let i = 0; i < 6; i++) g[i] += err * r.f[i];
    }
    for (let i = 0; i < 6; i++) w[i] -= g[i] * rate;
  }
  return w;
}

const refit = (net: Weights, m: PersonalModel): PersonalModel => ({ ...m, weights: fit(net, m) });

export function warmUp(net: Weights, m: PersonalModel, choices: readonly Seat[]): PersonalModel {
  const start = zero();
  for (const c of choices) start[c] = Math.min(WARMUP_MAX, start[c] + WARMUP_STEP);
  return refit(net, { ...m, start });
}

export function learn(net: Weights, m: PersonalModel, row: HistoryRow): PersonalModel {
  return refit(net, { ...m, history: [...m.history, row] });
}

/** "I find this easier than you think" (+1) or "harder" (-1). */
export function correct(net: Weights, m: PersonalModel, seat: Seat, direction: 1 | -1): PersonalModel {
  const value = Math.max(-CORRECTION_MAX, Math.min(CORRECTION_MAX, m.corrections[seat] + direction * CORRECTION_STEP));
  return refit(net, { ...m, corrections: { ...m.corrections, [seat]: value } });
}

export function predict(net: Weights, m: PersonalModel, seat: Seat, difficulty: number, help: Help | number): number {
  const x = features(seat, difficulty, help);
  return sigmoid(starterLogit(net, x) + dot(m.weights, layer(x)));
}

export const ENOUGH_DECISIONS = 10;

/** Plain words for the student page. No percentages, no ranks. */
export function inWords(net: Weights, m: PersonalModel, seat: Seat): string {
  if (m.history.length < ENOUGH_DECISIONS) return 'Still getting to know you.';
  if (!m.history.some((h) => h.seat === seat)) return 'We have not seen you try this one much yet.';
  const p = predict(net, m, seat, 0, 0);
  if (p >= 0.7) return 'You often start well here. We can offer you something harder.';
  if (p >= 0.45) return 'You are finding your way here. A hint is sometimes useful.';
  return 'This one is still new for you. We will offer more help.';
}
