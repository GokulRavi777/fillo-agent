// The lesson engine. A lesson is learned by working with an AI buddy that makes a mistake:
// learn the idea, find the buddy's mistake, practise, then teach the idea back.
// Plain functions and plain data, so everything can be tested and saved. No scores and no timers.
import { guard, type GuardContext } from './guard';
import type { AnswerKey, CrewName, Level } from './mission';
import { soundsDistressed } from './safety';

export type Subject = 'maths' | 'science' | 'humanities' | 'social';
export const SUBJECTS: readonly Subject[] = ['maths', 'science', 'humanities', 'social'];
export const SUBJECT_NAME: Record<Subject, string> = { maths: 'Maths', science: 'Science', humanities: 'Humanities', social: 'Social Sciences' };
/** Each subject has one AI buddy. */
export const BUDDY: Record<Subject, CrewName> = { maths: 'Arun', science: 'Zoya', humanities: 'Meera', social: 'Dev' };

export interface IdeaCard { title: string; text: string; pic?: string }
/** In a choice, the first option is the right one. The screen shows them in another order. */
export type Quiz =
  | { kind: 'choice'; ask: string; options: string[]; hint: string; why: string; pic?: string }
  | { kind: 'number'; ask: string; answer: number; unit: string; hint: string; why: string; pic?: string };
export interface Lesson {
  id: string;
  subject: Subject;
  level: Level;
  title: string;
  emoji: string;
  /** What the student will be able to do. */
  goal: string;
  cards: IdeaCard[];
  /** The buddy's work. One step is wrong. */
  spot: { ask: string; steps: string[]; wrong: number; look: string; fix: string[]; fixHint: string; fixed: string };
  quiz: Quiz[];
  /** Explorers pick what to say. Older students write, and the buddy asks about an idea that is missing. */
  teach: { ask: string; options: string[]; hint: string } | { ask: string; ideas: { has: RegExp; ask: string }[] };
}

export type Stage = 'learn' | 'spot' | 'fix' | 'practise' | 'teach' | 'done';
export const STAGES: readonly Stage[] = ['learn', 'spot', 'fix', 'practise', 'teach', 'done'];
/** first: right on the first try. later: right after a hint. left: moved on. */
export type Result = 'first' | 'later' | 'left';
export interface LessonState {
  stage: Stage;
  card: number;
  /** Wrong tries at the current step. */
  tries: number;
  /** True when the current step is answered and its explanation is showing. */
  right: boolean;
  said: string | null;
  spotFirst: boolean;
  results: Result[];
  draft: string;
  explanation: string;
  turns: number;
  finished: number;
  /** Days this lesson was opened, as 2026-12-25. */
  days: string[];
}
export type LessonAction =
  | { type: 'next' }
  | { type: 'pick'; option: number }
  | { type: 'number'; value: number }
  | { type: 'leave' }
  | { type: 'draft'; text: string }
  | { type: 'teach'; text: string }
  | { type: 'again' };

export const newLesson = (): LessonState => ({
  stage: 'learn', card: 0, tries: 0, right: false, said: null, spotFirst: false, results: [], draft: '', explanation: '', turns: 0, finished: 0, days: [],
});

export const MAX_WORDS: Record<Level, number> = { explorers: 20, builders: 32, leaders: 40 };
export const SAFE_LINE = 'What could we check next?';
const SECRET_WORDS = (s: string): RegExp => new RegExp(`(?<![a-z0-9])${s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![a-z0-9])`);

/** What the buddy must not say at this step. */
export function lessonGuard(l: Lesson, stage: Stage, q: number): GuardContext {
  const key: { ranges: [number, number][]; names: RegExp[]; steps: RegExp[] } = { ranges: [], names: [], steps: [] };
  const facts: string[] = [];
  if (stage === 'spot' || stage === 'fix') {
    facts.push(l.spot.ask, ...l.spot.steps);
    if (stage === 'fix') key.names.push(SECRET_WORDS(l.spot.fix[0]));
  }
  const quiz = l.quiz[q];
  if (stage === 'practise' && quiz) {
    facts.push(quiz.ask, quiz.pic ?? '');
    if (quiz.kind === 'number') key.ranges.push([quiz.answer, quiz.answer]);
    else { key.names.push(SECRET_WORDS(quiz.options[0])); facts.push(...quiz.options); }
  }
  if (stage === 'teach') {
    facts.push(l.teach.ask, ...l.cards.map((c) => c.text));
    if ('options' in l.teach) key.names.push(SECRET_WORDS(l.teach.options[0]));
  }
  return { keys: [key satisfies AnswerKey], maxWords: MAX_WORDS[l.level], facts, student: [] };
}
/** Every buddy line passes the Guard first. */
const say = (l: Lesson, stage: Stage, q: number, text: string): string => (guard(text, lessonGuard(l, stage, q)).ok ? text : SAFE_LINE);

export const missingIdea = (l: Lesson, text: string): string | null =>
  'ideas' in l.teach ? (l.teach.ideas.find((i) => !i.has.test(text.toLowerCase()))?.ask ?? null) : null;

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const to = (s: LessonState, stage: Stage): LessonState => ({ ...s, stage, tries: 0, right: false, said: null });

/** One step. Returns 'support' if the writing suggests distress: nothing written is kept. Null if the action does not fit. */
export function lessonStep(l: Lesson, before: LessonState, a: LessonAction, today: string): LessonState | 'support' | null {
  const s: LessonState = before.days.includes(today) ? before : { ...before, days: [...before.days, today].slice(-60) };
  if (a.type === 'again') return s.stage === 'done' ? { ...to(s, 'practise'), results: [], turns: 0 } : null;
  const wrong = (text: string): LessonState => ({ ...s, tries: s.tries + 1, said: say(l, s.stage, s.results.length, text) });
  switch (s.stage) {
    case 'learn':
      if (a.type !== 'next') return null;
      return s.card + 1 < l.cards.length ? { ...s, card: s.card + 1 } : to(s, 'spot');
    case 'spot':
      if (a.type !== 'pick') return null;
      return a.option === l.spot.wrong ? { ...to(s, 'fix'), spotFirst: s.tries === 0 } : wrong(l.spot.look);
    case 'fix':
      if (a.type === 'next' && s.right) return to(s, 'practise');
      if (a.type !== 'pick' || s.right) return null;
      return a.option === 0 ? { ...s, right: true, said: null } : wrong(l.spot.fixHint);
    case 'practise': {
      const quiz = l.quiz[s.results.length];
      const on = (r: Result): LessonState => {
        const results = [...s.results, r];
        return { ...to(s, results.length < l.quiz.length ? 'practise' : 'teach'), results };
      };
      if (a.type === 'next' && s.right) return on(s.tries ? 'later' : 'first');
      if (a.type === 'leave' && s.tries >= 2 && !s.right) return on('left');
      if (s.right) return null;
      if (quiz.kind === 'choice' && a.type === 'pick') return a.option === 0 ? { ...s, right: true, said: null } : wrong(quiz.hint);
      if (quiz.kind === 'number' && a.type === 'number') return near(a.value, quiz.answer) ? { ...s, right: true, said: null } : wrong(quiz.hint);
      return null;
    }
    case 'teach': {
      const end = (): LessonState => ({ ...to(s, 'done'), draft: '', finished: s.finished + 1 });
      if (a.type === 'next' && s.right) return end();
      if ('options' in l.teach) return a.type === 'pick' && !s.right ? (a.option === 0 ? { ...s, right: true, said: null } : wrong(l.teach.hint)) : null;
      if (a.type === 'leave' && s.turns >= 1) return end();
      if (a.type === 'draft') return { ...s, draft: a.text.slice(0, 1000) };
      if (a.type !== 'teach' || !a.text.trim()) return null;
      if (soundsDistressed(a.text)) return 'support';
      const text = a.text.slice(0, 1000);
      const ask = missingIdea(l, text);
      return { ...s, draft: text, explanation: text, turns: s.turns + 1, right: ask === null, said: ask === null ? null : say(l, 'teach', 0, ask) };
    }
    default: return null;
  }
}

/** The order options are shown in. It is fixed for each question, so it does not jump about. */
export function shownOrder(id: string, count: number): number[] {
  let h = 2166136261;
  const next = () => { h = Math.imul(h ^ (h >>> 13), 16777619) >>> 0; h ^= h >>> 16; return h >>> 0; };
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) { const j = next() % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}

/** Saved data is checked before use. */
export function isLessonState(v: unknown): v is LessonState {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Partial<LessonState>;
  const count = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
  return STAGES.includes(s.stage as Stage) && count(s.card, 20) && count(s.tries, 1e6) && typeof s.right === 'boolean' && (s.said === null || typeof s.said === 'string') &&
    typeof s.spotFirst === 'boolean' && Array.isArray(s.results) && s.results.every((r) => ['first', 'later', 'left'].includes(r)) &&
    typeof s.draft === 'string' && typeof s.explanation === 'string' && count(s.turns, 1e6) && count(s.finished, 1e6) &&
    Array.isArray(s.days) && s.days.every((d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d));
}
/** Also checks the state against the lesson, in case an update changed the lesson. */
export const fits = (l: Lesson, s: LessonState): boolean =>
  s.card < l.cards.length && s.results.length <= l.quiz.length && (s.stage !== 'practise' || s.results.length < l.quiz.length);
