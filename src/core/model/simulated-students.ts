// Made-up students for pretraining and tests. They follow rules that suit the method, so good results
// here show that the training works. They do not show that real students will benefit.
import type { Level } from '../mission';
import { SEATS, type Seat } from '../simulation';
import { sigmoid } from './network';

export function randomFrom(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const normalFrom = (r: () => number) => () =>
  Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

/** Assumptions, not measurements. Younger students start a little lower and gain more from help. */
export const POPULATION: Record<Level, { mean: number; help: number }> = {
  explorers: { mean: -0.3, help: 1.1 },
  builders: { mean: -0.15, help: 0.95 },
  leaders: { mean: 0, help: 0.8 },
};

export interface SimStudent {
  chance(seat: Seat, difficulty: number, help: number): number;
  practise(seat: Seat): void;
}

export function simStudent(level: Level, random: () => number): SimStudent {
  const n = normalFrom(random);
  const { mean, help } = POPULATION[level];
  const general = mean + 0.5 * n();
  const skill = Object.fromEntries(SEATS.map((s) => [s, general + 0.9 * n()])) as Record<Seat, number>;
  const helpEffect = help + 0.5 * n();
  const learning = 0.06 * random();
  return {
    chance: (seat, difficulty, h) => sigmoid(skill[seat] - difficulty + helpEffect * h),
    practise: (seat) => { skill[seat] += learning; },
  };
}
