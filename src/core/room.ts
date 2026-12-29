// Homework Room: one student and one subject agent share a problem that a teacher set.
// The steps are split between them. The agent cannot do its part until the student has done theirs and said why.
// The agent keeps the student's reasons in a notebook and uses them next time. It never gives an answer.
// Plain functions and plain data. Everything stays on the phone. No scores and no timers.
import { countWords, guard, type GuardContext } from './guard';
import { BUDDY, type Subject } from './lesson';
import type { Level } from './mission';
import { soundsDistressed } from './safety';

/** An idea the student's words should show, and the question the agent asks if it is missing. */
export interface Idea { has: RegExp; ask: string }
export interface StudentStep {
  by: 'student';
  /** A short name for the plan. */
  name: string;
  ask: string;
  /** In a choice, the first option is the right one. The screen shows them in another order. */
  answer: { kind: 'number'; value: number; unit: string } | { kind: 'choice'; options: string[] };
  /** Questions, never answers. The second is used from the second try on. */
  hints: [string, string];
  /** The same idea with other numbers or another story. */
  example: string;
  because: Idea;
}
/** The agent's share. It is written with values that code worked out. */
export interface AgentStep { by: 'agent'; name: string; does: string }
export type RoomPart = StudentStep | AgentStep;
export interface Problem {
  id: string;
  subject: Subject;
  level: Exclude<Level, 'explorers'>;
  title: string;
  emoji: string;
  question: string;
  parts: RoomPart[];
  explain: { ask: string; ideas: Idea[] };
}

export const EXPERT: Record<Subject, { job: string; knows: string }> = {
  maths: { job: 'Maths agent', knows: 'algebra, shapes, ratios and money sums' },
  science: { job: 'Science agent', knows: 'forces, heat, living things and fair tests' },
  humanities: { job: 'Humanities agent', knows: 'stories, sources, evidence and arguments' },
  social: { job: 'Social Sciences agent', knows: 'communities, markets, choices and surveys' },
};

export type RoomEvent =
  | { type: 'answer'; part: number; text: string; held: boolean }
  | { type: 'reason'; part: number; text: string }
  | { type: 'agent'; part: number; kind: 'question' | 'example' | 'refused' | 'work'; text: string }
  | { type: 'stuck'; part: number }
  | { type: 'teacher'; part: number; text: string }
  | { type: 'explained'; part: number; text: string };
export type RoomStage = 'meet' | 'work' | 'explain' | 'done';
export interface RoomState {
  stage: RoomStage;
  part: number;
  /** Answers that did not hold at this step. */
  tries: number;
  /** The answer holds, and only the reason is still open. */
  held: boolean;
  /** The agent has already asked about the reason once. */
  asked: boolean;
  /** This step is finished and the student can carry on. */
  right: boolean;
  said: string | null;
  answer: string;
  reason: string;
  /** The student asked for the teacher and has no reply yet. */
  waiting: boolean;
  /** Everything that happened, in order. Only added to. */
  log: RoomEvent[];
}
export type Ask = 'start' | 'example' | 'answer';
export type RoomAction =
  | { type: 'begin' }
  | { type: 'draft'; answer?: string; reason?: string }
  /** For a choice, the answer is the option number. */
  | { type: 'submit' }
  | { type: 'ask'; what: Ask }
  | { type: 'stuck' }
  | { type: 'next' }
  | { type: 'finish' };

export const newRoom = (): RoomState => ({
  stage: 'meet', part: 0, tries: 0, held: false, asked: false, right: false, said: null, answer: '', reason: '', waiting: false, log: [],
});

const MAX_WORDS = 45;
export const ROOM_SAFE_LINE = 'What do we know so far, and what are we trying to find?';
export const REFUSAL = 'If I say it, the work is mine and not ours. What is one thing you already know about this step?';
const exact = (s: string): RegExp => new RegExp(`(?<![a-z0-9])${s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')}(?![a-z0-9])`);

/** What the agent must not say. Every student step that is still open is secret, not only the current one. */
export function roomGuard(p: Problem, s: Pick<RoomState, 'part' | 'held' | 'right'>, student: readonly string[] = []): GuardContext {
  const facts = [p.question, p.explain.ask];
  const ranges: [number, number][] = [];
  const names: RegExp[] = [];
  p.parts.forEach((x, i) => {
    if (x.by === 'agent') { if (i <= s.part) facts.push(x.does); return; }
    facts.push(x.ask, x.example);
    if (x.answer.kind === 'choice') facts.push(...x.answer.options);
    const known = i < s.part || (i === s.part && (s.held || s.right));
    if (known) facts.push(x.answer.kind === 'number' ? String(x.answer.value) : x.answer.options[0]);
    else if (x.answer.kind === 'number') ranges.push([x.answer.value, x.answer.value]);
    else names.push(exact(x.answer.options[0]));
  });
  return { keys: [{ ranges, names, steps: [] }], maxWords: MAX_WORDS, facts, student };
}
const pass = (p: Problem, s: RoomState, text: string, instead = ROOM_SAFE_LINE, student: readonly string[] = []): string =>
  guard(text, roomGuard(p, s, student)).ok ? text : instead;

const speak = (p: Problem, s: RoomState, kind: 'question' | 'example' | 'refused' | 'work', text: string): RoomState => {
  const said = pass(p, s, text);
  return { ...s, said, log: [...s.log, { type: 'agent', part: s.part, kind, text: said }] };
};
/** Opens a part. If it is the agent's, the agent does it straight away: the student has just unlocked it. */
const openPart = (p: Problem, s: RoomState, part: number): RoomState => {
  const clean: RoomState = { ...s, part, tries: 0, held: false, asked: false, right: false, said: null, answer: '', reason: '', waiting: false };
  if (part >= p.parts.length) return { ...clean, stage: 'explain' };
  const x = p.parts[part];
  return x.by === 'agent' ? { ...speak(p, clean, 'work', x.does), right: true } : clean;
};

/** Reads an answer box. Null if it is not a number yet. */
export function readNumber(text: string): number | null {
  const t = text.replace(/[,\s]/g, '');
  return /^-?\d{1,9}(\.\d+)?$/.test(t) ? Number(t) : null;
}
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
/** A reason needs at least three words. */
export const enoughWords = (text: string): boolean => countWords(text) >= 3;

/** One step. Returns 'support' if the writing suggests distress: nothing written is kept. Null if the action does not fit. */
export function roomStep(p: Problem, s: RoomState, a: RoomAction): RoomState | 'support' | null {
  if (a.type === 'draft')
    return s.stage === 'done' || s.stage === 'meet' ? null : { ...s, answer: (a.answer ?? s.answer).slice(0, 40), reason: (a.reason ?? s.reason).slice(0, 1000) };
  if (s.stage === 'meet') return a.type === 'begin' ? openPart(p, { ...s, stage: 'work' }, 0) : null;

  if (s.stage === 'explain') {
    if (a.type === 'finish') return s.right || s.asked ? { ...s, stage: 'done', said: null, reason: '' } : null;
    if (a.type !== 'submit' || s.right || !enoughWords(s.reason)) return null;
    if (soundsDistressed(s.reason)) return 'support';
    const after: RoomState = { ...s, asked: true, log: [...s.log, { type: 'explained', part: s.part, text: s.reason }] };
    const missing = p.explain.ideas.find((i) => !i.has.test(s.reason.toLowerCase()));
    return missing ? speak(p, after, 'question', missing.ask) : { ...after, right: true, said: null };
  }
  if (s.stage !== 'work') return null;

  const x = p.parts[s.part];
  if (a.type === 'next') return s.right ? openPart(p, s, s.part + 1) : null;
  if (x.by === 'agent' || s.right) return null;
  if (a.type === 'ask') {
    if (a.what === 'answer') return speak(p, s, 'refused', REFUSAL);
    return a.what === 'example' ? speak(p, s, 'example', x.example) : speak(p, s, 'question', x.hints[0]);
  }
  if (a.type === 'stuck') return s.tries >= 2 && !s.waiting ? { ...s, waiting: true, log: [...s.log, { type: 'stuck', part: s.part }] } : null;
  if (a.type !== 'submit' || !enoughWords(s.reason)) return null;
  const num = x.answer.kind === 'number' ? readNumber(s.answer) : null;
  const pick = x.answer.kind === 'choice' && /^\d$/.test(s.answer) ? Number(s.answer) : null;
  if (num === null && (pick === null || x.answer.kind !== 'choice' || pick >= x.answer.options.length)) return null;
  if (soundsDistressed(s.reason)) return 'support';

  const held = x.answer.kind === 'number' ? near(num!, x.answer.value) : pick === 0;
  const text = x.answer.kind === 'number' ? s.answer.trim() : x.answer.options[pick!];
  const after: RoomState = { ...s, held, log: [...s.log, { type: 'answer', part: s.part, text, held }, { type: 'reason', part: s.part, text: s.reason }] };
  if (!held) return speak(p, { ...after, tries: s.tries + 1 }, 'question', x.hints[Math.min(s.tries, 1)]);
  // The answer alone is not enough: the agent asks for the idea behind it. It asks once, because a word check can miss a good reason.
  if (!x.because.has.test(s.reason.toLowerCase()) && !s.asked) return speak(p, { ...after, asked: true }, 'question', x.because.ask);
  // The student has done their part, so the agent does its own part straight away.
  if (p.parts[s.part + 1]?.by === 'agent') return openPart(p, after, s.part + 1);
  return { ...after, right: true, waiting: false, said: null };
}
/** The student's answer and reason that opened the agent's part. */
export function openedBy(s: RoomState): { answer: string; reason: string } | null {
  const last = (type: 'answer' | 'reason') => s.log.filter((e) => e.type === type && e.part === s.part - 1).at(-1);
  const a = last('answer'), r = last('reason');
  return a?.type === 'answer' && r?.type === 'reason' ? { answer: a.text, reason: r.text } : null;
}

/** The teacher's reply. It is written by a person, so the Guard does not check it. */
export const teacherReply = (s: RoomState, text: string): RoomState =>
  text.trim() ? { ...s, waiting: false, log: [...s.log, { type: 'teacher', part: s.part, text: text.trim().slice(0, 300) }] } : s;
export const lastReply = (s: RoomState): string | null => {
  const e = s.log.filter((x) => x.type === 'teacher').at(-1);
  return e?.type === 'teacher' && e.part === s.part ? e.text : null;
};

export interface Learned { name: string; words: string }
/** The agent's notebook: the student's last reason at each step whose answer held. */
export function notebook(p: Problem, s: RoomState): Learned[] {
  return p.parts.flatMap((x, i) => {
    if (x.by === 'agent' || !(i < s.part || (i === s.part && s.right))) return [];
    const r = s.log.filter((e) => e.type === 'reason' && e.part === i).at(-1);
    return r?.type === 'reason' ? [{ name: x.name, words: r.text }] : [];
  });
}

export interface Before { problem: Problem; state: RoomState }
const short = (t: string): string => { const w = t.trim().split(/\s+/); return w.length > 14 ? `${w.slice(0, 14).join(' ')}…` : w.join(' '); };
/** How the agent greets the student. After a first room together it uses what it learned. */
export function greeting(p: Problem, before: readonly Before[]): string {
  const start = newRoom();
  const first = `I know a lot about ${p.subject === 'social' ? 'social sciences' : p.subject}. I do not know how you think. I need your reasons before I can do my part.`;
  const last = before.filter((b) => b.problem.subject === p.subject && b.state.stage === 'done').at(-1);
  const words = last && notebook(last.problem, last.state).at(-1)?.words;
  if (!last || !words) return pass(p, start, first);
  const liked = last.state.log.some((e) => e.type === 'agent' && e.kind === 'example') ? ' You used an example then, so ask me for one if it helps.' : '';
  return pass(p, start, `Last time you taught me: “${short(words)}” I kept that in my notebook.${liked}`, first, [words]);
}

/** Plain counts for the teacher. They describe the work and are not marks. */
export function shares(p: Problem, s: RoomState): string[] {
  const times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
  const count = (f: (e: RoomEvent) => boolean) => s.log.filter(f).length;
  const mine = p.parts.filter((x, i) => x.by === 'student' && (i < s.part || (i === s.part && s.right))).length;
  const theirs = count((e) => e.type === 'agent' && e.kind === 'work');
  const changed = count((e) => e.type === 'answer' && !e.held);
  const example = count((e) => e.type === 'agent' && e.kind === 'example');
  const refused = count((e) => e.type === 'agent' && e.kind === 'refused');
  return [
    `Student: ${mine} of ${p.parts.filter((x) => x.by === 'student').length} steps, each with a reason.`,
    `${BUDDY[p.subject]}: ${theirs} of ${p.parts.filter((x) => x.by === 'agent').length} steps, each unlocked by the student.`,
    ...(changed ? [`Shared an answer that did not hold yet: ${times(changed)}.`] : []),
    ...(example ? [`Asked for an example: ${times(example)}.`] : []),
    ...(refused ? [`Asked for the answer: ${times(refused)}. ${BUDDY[p.subject]} did not give it.`] : []),
  ];
}

/** Saved data is checked before use. */
export function isRoomState(v: unknown): v is RoomState {
  if (typeof v !== 'object' || v === null) return false;
  const s = v as Partial<RoomState>;
  const count = (n: unknown) => Number.isInteger(n) && (n as number) >= 0;
  const flags = [s.held, s.asked, s.right, s.waiting].every((b) => typeof b === 'boolean');
  return ['meet', 'work', 'explain', 'done'].includes(s.stage as string) && count(s.part) && count(s.tries) && flags &&
    (s.said === null || typeof s.said === 'string') && typeof s.answer === 'string' && typeof s.reason === 'string' &&
    Array.isArray(s.log) && s.log.every((e) => typeof e === 'object' && e !== null && count(e.part) &&
      ['answer', 'reason', 'agent', 'stuck', 'teacher', 'explained'].includes(e.type) && (e.type === 'stuck' || typeof e.text === 'string'));
}
/** Also checks the state against the problem, in case an update changed the problem. */
export const roomFits = (p: Problem, s: RoomState): boolean => (s.stage === 'work' ? s.part < p.parts.length : s.part <= p.parts.length);
