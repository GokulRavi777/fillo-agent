// Quick jobs: two-minute tasks with fresh numbers, so the personal model has more to learn from.
// A job is rebuilt from its seed, so only a few plain values need saving.
import type { Rehearsal } from './board';
import { guard } from './guard';
import { HELP_LEVELS, type AnswerKey, type Card, type Decision, type Help, type Level, type Line } from './mission';
import { closest } from './model/director-choice';
import type { Weights } from './model/network';
import { learn, predict, type PersonalModel } from './model/personal';
import { SEATS, type Seat } from './simulation';

export type Tier = 0 | 1 | 2;
export const TIERS: readonly Tier[] = [0, 1, 2];
/** Starting guesses, on the same scale as the mission. */
export const TIER_DIFFICULTY: Record<Level, readonly [number, number, number]> = {
  explorers: [-0.6, -0.1, 0.4], builders: [-0.5, 0.1, 0.7], leaders: [-0.3, 0.4, 1.1],
};

export interface QuickJob {
  seat: Seat;
  title: string;
  story: string;
  cards: Card[];
  question: string;
  input:
    | { kind: 'number'; label: string; unit: string }
    | { kind: 'choice'; options: { id: string; label: string }[] }
    | { kind: 'share'; total: number; thing: string; places: string[] };
  hint: string;
  example: string;
  key: AnswerKey;
  maxWords: number;
  /** Null when the answer is not finished yet. */
  judge(answer: Decision): { held: boolean; facts: string[]; question: Line } | null;
}
export type MakeJob = (level: Level, seat: Seat, tier: Tier, seed: number) => QuickJob;

export interface QuickState {
  seat: Seat;
  tier: Tier;
  help: Help;
  seed: number;
  attempts: number;
  last: { answer: Decision; held: boolean; facts: string[]; question: Line | null } | null;
  /** Seats of the latest jobs, oldest first. */
  recent: Seat[];
}

/** The Director's choice: closest to a 70% chance, and never the same seat more than twice in a row. */
export function nextQuick(net: Weights, m: PersonalModel, level: Level, recent: readonly Seat[], seed: number): QuickState {
  const [a, b] = recent.slice(-2);
  const tired = a !== undefined && a === b ? a : null;
  const all: (Rehearsal & { tier: Tier })[] = SEATS.filter((s) => s !== tired).flatMap((seat) =>
    TIERS.flatMap((tier) => HELP_LEVELS.map((help) => {
      const difficulty = TIER_DIFFICULTY[level][tier];
      return { seat, help, tier, difficulty, p: predict(net, m, seat, difficulty, help) };
    })));
  // Seats seen least in recent jobs come first, so practice is spread out.
  const count = (s: Seat) => recent.slice(-6).filter((x) => x === s).length;
  const least = Math.min(...all.map((c) => count(c.seat)));
  const pick = closest(all.filter((c) => count(c.seat) === least)) as (typeof all)[number];
  return { seat: pick.seat, tier: pick.tier, help: pick.help, seed, attempts: 0, last: null, recent: [...recent, pick.seat].slice(-6) };
}

const SAFE: Line = { speaker: 'Dev', text: 'What could we check next?' };

export function answerQuick(
  net: Weights, m: PersonalModel, level: Level, s: QuickState, answer: Decision, make: MakeJob,
): { state: QuickState; model: PersonalModel } | null {
  if (s.last?.held) return null;
  const job = make(level, s.seat, s.tier, s.seed);
  const r = job.judge(answer);
  if (!r) return null;
  const difficulty = TIER_DIFFICULTY[level][s.tier];
  const model = learn(net, m, { seat: s.seat, difficulty, help: Math.min(1, s.help + 0.5 * s.attempts), held: r.held });
  const passes = guard(r.question.text, { keys: [job.key], maxWords: job.maxWords, facts: r.facts, student: [] }).ok;
  const question = r.held ? null : passes ? r.question : SAFE;
  return { model, state: { ...s, attempts: s.attempts + 1, last: { answer, held: r.held, facts: r.facts, question } } };
}

/** Saved data is checked before use. A damaged job is simply replaced by a new one. */
export function isQuickState(v: unknown): v is QuickState {
  if (typeof v !== 'object' || v === null) return false;
  const q = v as Partial<QuickState>;
  return SEATS.includes(q.seat as Seat) && TIERS.includes(q.tier as Tier) && HELP_LEVELS.includes(q.help as Help) &&
    Number.isInteger(q.seed) && Number.isInteger(q.attempts) && Array.isArray(q.recent) && q.recent.every((s) => SEATS.includes(s)) && 'last' in q;
}
