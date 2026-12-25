// The Guard: ordinary rules that every agent message must pass before the student sees it.
import type { AnswerKey } from './mission';
import { findNumbers, normalise } from './numbers';

export interface GuardContext {
  /** Answers still secret: every seat the student could still sit in, and the lead chapter. */
  keys: readonly AnswerKey[];
  maxWords: number;
  /** Calculated facts on the board. */
  facts: readonly string[];
  /** Everything the student has chosen or written. */
  student: readonly string[];
}
export type Verdict = { ok: true } | { ok: false; reason: string };

const fail = (reason: string): Verdict => ({ ok: false, reason });

/** Wording that judges or labels a student. */
const LABELS = [
  /\byou(?:'re| are) (?:a|an|the|not a) (?:[\w-]+ ){0,3}(?:person|type|kid|child|learner|student|thinker|genius)\b/,
  /\byou(?:'re| are) (?:so |very |really )?(?:bad|good|weak|slow|smart|clever|stupid) (?:at|with)?\b/,
  /\b(?:your score|out of (?:10|ten|100)|full marks|grade [a-f]\b)/,
  /\b(?:wrong|incorrect) answer\b/,
];

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}

export function guard(message: string, ctx: GuardContext): Verdict {
  const text = normalise(message).replace(/\s+/g, ' ').trim();
  if (!text) return fail('The message is empty.');

  const said = findNumbers(message);
  const student = new Set(ctx.student.flatMap((s) => findNumbers(s).map((n) => n.value)));
  for (const key of ctx.keys)
    for (const n of said)
      if (!student.has(n.value) && key.ranges.some(([lo, hi]) => n.value >= lo && n.value <= hi))
        return fail('It contains the answer.');

  for (const key of ctx.keys) {
    if (key.names.some((r) => r.test(text))) return fail('It names the right choice.');
    if (key.steps.some((r) => r.test(text))) return fail('It states the missing step.');
  }
  if (LABELS.some((r) => r.test(text))) return fail('It labels or marks the student.');

  if ((text.match(/\?+/g) ?? []).length > 1) return fail('It asks more than one question.');
  if (countWords(text) > ctx.maxWords) return fail(`It is longer than ${ctx.maxWords} words.`);

  const board = new Set(ctx.facts.flatMap((s) => findNumbers(s).map((n) => n.value)));
  // "One queue" and "two times" are ordinary words, not figures.
  const stray = said.find((n) => !(n.words && n.value <= 10) && !board.has(n.value) && !student.has(n.value));
  if (stray) return fail('It uses a number that is not on the board.');
  return { ok: true };
}
