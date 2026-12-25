// The game: a state machine that decides whose turn it is. State is plain data, so it can be saved
// after every step and resumed. Nothing here depends on a phone, a clock or the network.
import { startedFrom } from './agents/built-in';
import type { AgentOutput, Inputs, Sign } from './agents/types';
import { append, citable, type AgentName, type Board, type BoardEntry, type Rehearsal, type Stage } from './board';
import type { Brain } from './brains';
import { guard, type GuardContext } from './guard';
import type { AnswerKey, CrewName, Decision, Help, Level, LevelDef, Line } from './mission';
import { chooseGap, helpFor, rankSeats, rehearse } from './model/director-choice';
import type { Weights } from './model/network';
import { learn, warmUp, type PersonalModel } from './model/personal';
import { soundsDistressed } from './safety';
import { SEATS, type Seat } from './simulation';

export type Phase = 'seat_offered' | 'working' | 'running' | 'result' | 'done';
export interface Attempt {
  decision: Decision;
  explanation: string;
  held: boolean;
  cause: string | null;
  daysAdded: number;
  contribution: string;
  facts: string[];
}
export interface Chapter {
  seat: Seat;
  help: Help;
  phase: Phase;
  /** Why the Director offered this seat. */
  offer: string;
  /** What the crew does without this skill. */
  without: Line;
  attempts: Attempt[];
  /** The crew's question about the last result. */
  question: Line | null;
  hintOpened: boolean;
}
export interface Lead {
  phase: 'offered' | 'working' | 'result';
  asks: Line;
  talk: { id: string; line: Line }[];
  choice: string | null;
  explanation: string;
  question: Line | null;
  reply: string;
  hintOpened: boolean;
}
export interface Game {
  version: 1;
  mission: string;
  level: Level;
  stage: Stage;
  board: Board;
  opening: string;
  closing: string;
  warmup: { choice: Seat; why: string }[];
  scout: string | null;
  chapters: { chapter1: Chapter | null; chapter2: Chapter | null };
  /** Seats that can no longer be offered, because their answer has been seen. */
  revealed: Seat[];
  lead: Lead | null;
  mirror: { text: string; signs: Sign[] } | null;
  /** The game is stopped because something the student wrote sounded like distress. */
  paused: boolean;
}
export interface Session {
  game: Game;
  model: PersonalModel;
}
export type Action =
  | { type: 'answer_opening'; text: string }
  | { type: 'answer_warmup'; choice: Seat; why: string }
  | { type: 'swap_seat'; seat: Seat }
  | { type: 'take_seat' }
  | { type: 'open_hint' }
  | { type: 'decide'; decision: Decision; explanation: string }
  | { type: 'show_result' }
  | { type: 'revise' }
  | { type: 'finish_chapter' }
  | { type: 'start_lead' }
  | { type: 'skip_lead' }
  | { type: 'talk'; id: string }
  | { type: 'decide_lead'; choice: string; explanation: string }
  | { type: 'finish_lead'; reply: string }
  | { type: 'answer_closing'; text: string }
  | { type: 'resume' };

export interface Deps {
  level: LevelDef;
  net: Weights;
  brain: Brain;
  now: () => number;
}

export class NotAllowed extends Error {}

export function newGame(level: LevelDef): Game {
  return {
    version: 1, mission: level.mission, level: level.level, stage: 'opening', board: [], opening: '', closing: '',
    warmup: [], scout: null, chapters: { chapter1: null, chapter2: null }, revealed: [], lead: null, mirror: null, paused: false,
  };
}

/** After this many tries the student may move on, even if the plan has not held. */
export const TRIES_BEFORE_MOVING_ON = 2;

export const currentChapter = (g: Game): Chapter | null =>
  g.stage === 'chapter1' || g.stage === 'chapter2' ? g.chapters[g.stage] : null;
export const canFinish = (c: Chapter): boolean =>
  c.phase === 'result' && (c.attempts.at(-1)!.held || c.attempts.length >= TRIES_BEFORE_MOVING_ON);

/** Seats the student has finished, in either chapter. */
const finished = (g: Game): Seat[] =>
  [g.chapters.chapter1, g.chapters.chapter2].flatMap((c) => (c?.phase === 'done' ? [c.seat] : []));
export function closedSeats(g: Game): Seat[] {
  return [...new Set([...finished(g), ...g.revealed])];
}
/** Seats the student can swap to now. */
export function swapOptions(g: Game): Seat[] {
  const c = currentChapter(g);
  if (!c || (c.phase !== 'seat_offered' && c.phase !== 'working')) return [];
  const closed = closedSeats(g);
  return SEATS.filter((s) => s !== c.seat && !closed.includes(s));
}
/** Seats whose answers must still be kept secret, on screen and in agent messages. */
export function secretSeats(g: Game): Seat[] {
  if (['lead', 'closing', 'report'].includes(g.stage)) return [];
  const closed = closedSeats(g);
  const now = currentChapter(g)?.seat;
  return SEATS.filter((s) => s === now || !closed.includes(s));
}

class Turn {
  board: Board;
  game: Game;
  constructor(game: Game, readonly deps: Deps) {
    this.game = game;
    this.board = game.board;
  }
  log(entry: BoardEntry, stage: Stage = this.game.stage): void {
    this.board = append(this.board, stage, this.deps.now(), entry);
    this.game = { ...this.game, board: this.board };
  }
  set(change: Partial<Game>): void {
    this.game = { ...this.game, ...change };
  }
  setChapter(c: Chapter): void {
    const at = this.game.stage as 'chapter1' | 'chapter2';
    this.set({ chapters: { ...this.game.chapters, [at]: c } });
  }

  /** One agent turn: draft, Guard, one retry, then the prepared line. */
  async say<A extends AgentName>(
    agent: A, input: Inputs[A], prepared: AgentOutput,
    opts: { seat?: Seat | null; read: string[]; keys?: readonly AnswerKey[]; extraFacts?: readonly string[] },
  ): Promise<AgentOutput> {
    const seat = opts.seat ?? null;
    const { facts, student } = citable(this.board);
    const ctx: GuardContext = {
      keys: opts.keys ?? secretSeats(this.game).map((s) => this.deps.level.seats[s].key),
      maxWords: this.deps.level.maxWords,
      facts: [...facts, ...(opts.extraFacts ?? [])],
      student,
    };
    let reason: string | null = null;
    for (const attempt of [1, 2]) {
      const out = await this.deps.brain.respond({ agent, input, retryReason: reason });
      this.log({ type: 'agent_draft', agent, seat, text: out.text, attempt, read: opts.read });
      const verdict = guard(out.text, ctx);
      if (verdict.ok) {
        this.log({ type: 'guard_verdict', agent, seat, verdict: 'pass', reason: null });
        this.log({ type: 'agent_message', agent, speaker: out.speaker, text: out.text });
        return out;
      }
      reason = verdict.reason;
      this.log({ type: 'guard_verdict', agent, seat, verdict: attempt === 1 ? 'retry' : 'replaced', reason });
    }
    this.log({ type: 'agent_message', agent, speaker: prepared.speaker, text: prepared.text });
    return prepared;
  }
  crewSays(moment: Inputs['crew']['moment'], line: Line, more: Partial<Inputs['crew']> = {}, opts: { seat?: Seat | null; read: string[]; keys?: readonly AnswerKey[]; extraFacts?: readonly string[] } = { read: [] }): Promise<Line> {
    const input: Inputs['crew'] = { level: this.game.level, moment, facts: [], studentText: '', prepared: line, repeat: 0, nudge: null, ...more };
    return this.say('crew', input, line, opts).then((o) => ({ speaker: o.speaker as CrewName, text: o.text }));
  }
}

const difficulties = (level: LevelDef) =>
  Object.fromEntries(SEATS.map((s) => [s, level.seats[s].difficulty])) as Record<Seat, number>;

async function offerSeat(t: Turn, model: PersonalModel, picked?: Seat): Promise<void> {
  const { level, net } = t.deps;
  const stage = t.game.stage as 'chapter1' | 'chapter2';
  const rehearsal: Rehearsal[] = rehearse(net, model, difficulties(level));
  const gap = picked
    ? helpFor(rehearsal, picked)
    : chooseGap(stage, rehearsal, rankSeats(net, model), closedSeats(t.game));
  const def = level.seats[gap.seat];
  t.log({ type: 'seat_opened', seat: gap.seat, help: gap.help, rehearsal });
  let offer = `You chose the ${def.title} seat.`;
  if (!picked) {
    const prepared = { speaker: null, text: `The ${def.title} seat is empty. Will you take it?` };
    offer = (await t.say('director', {
      level: level.level, chapter: stage, seat: gap.seat, seatTitle: def.title, owner: def.owner,
      startedFrom: startedFrom(t.game.warmup.map((w) => w.choice)),
    }, prepared, { seat: gap.seat, read: ['warm-up answers', 'personal model', 'past chapters'] })).text;
  }
  const chapter: Chapter = { seat: gap.seat, help: gap.help, phase: 'seat_offered', offer, without: def.without, attempts: [], question: null, hintOpened: false };
  t.setChapter(chapter);
  const without = await t.crewSays('opening', def.without, {}, { seat: gap.seat, read: ['the plan without this seat'] });
  t.setChapter({ ...chapter, without });
}

async function decide(t: Turn, model: PersonalModel, c: Chapter, decision: Decision, explanation: string): Promise<PersonalModel> {
  const { level, net } = t.deps;
  const def = level.seats[c.seat];
  const problem = def.check(decision);
  if (problem) throw new NotAllowed(problem);
  t.log({ type: 'student_decision', seat: c.seat, decision, summary: def.describe(decision), explanation });

  const e = def.evaluate(decision);
  t.log({ type: 'sim_result', seat: c.seat, held: e.held, cause: e.cause, facts: e.facts, daysAdded: e.daysAdded });

  // Later attempts count as having one more level of help each time.
  const help = Math.min(1, c.help + 0.5 * c.attempts.length);
  const next = learn(net, model, { seat: c.seat, difficulty: def.difficulty, help, held: e.held });
  t.log({ type: 'model_updated', decisions: next.history.length });

  let question: Line | null = null;
  if (e.cause) {
    const repeat = c.attempts.filter((a) => a.cause === e.cause).length;
    question = await t.crewSays('question', def.questions[e.cause], { facts: e.facts, studentText: explanation, repeat, nudge: def.hint },
      { seat: c.seat, read: ['the result', "the student's explanation"] });
  }
  const { held, cause, daysAdded, contribution, facts } = e;
  t.setChapter({ ...c, phase: 'running', question, attempts: [...c.attempts, { decision, explanation, held, cause, daysAdded, contribution, facts }] });
  return next;
}

async function afterChapters(t: Turn): Promise<void> {
  const { level } = t.deps;
  const both = [t.game.chapters.chapter1!, t.game.chapters.chapter2!].every((c) => c.attempts.at(-1)!.held);
  if (!level.lead || (level.leadOptional && !both)) return t.set({ stage: 'closing' });
  t.set({ stage: 'lead' });
  // The averages go on the board before Zoya speaks.
  t.log({ type: 'sim_result', seat: 'lead', held: false, cause: null, facts: [...level.lead.story, ...level.lead.facts], daysAdded: 0 });
  const asks = await t.crewSays('lead-ask', level.lead.asks, {}, { read: ['the three proposals'], keys: [level.lead.key] });
  for (const p of level.lead.proposals)
    await t.crewSays('lead-talk', { speaker: p.speaker, text: p.text }, {}, { read: ['the board'], keys: [level.lead.key] });
  t.set({ lead: { phase: 'offered', asks, talk: [], choice: null, explanation: '', question: null, reply: '', hintOpened: false } });
}

/** Text a student typed in this action, checked for signs of distress before anything reads it. */
function typed(a: Action): string {
  if ('text' in a) return a.text;
  if ('why' in a) return a.why;
  if ('explanation' in a) return a.explanation;
  return 'reply' in a ? a.reply : '';
}

export async function step(session: Session, action: Action, deps: Deps): Promise<Session> {
  const { game } = session;
  if (game.level !== deps.level.level) throw new NotAllowed('Wrong level for this game.');
  if (action.type === 'resume') return { ...session, game: { ...game, paused: false } };
  if (game.paused) throw new NotAllowed('The game is paused.');
  // The words are not stored or passed on.
  if (soundsDistressed(typed(action))) return { ...session, game: { ...game, paused: true } };

  const t = new Turn(game, deps);
  let model = session.model;
  const need = (ok: boolean, why = 'That step is not open now.') => { if (!ok) throw new NotAllowed(why); };
  const c = currentChapter(game);

  switch (action.type) {
    case 'answer_opening': {
      need(game.stage === 'opening');
      need(action.text.trim() !== '', 'Write or pick an answer first.');
      t.log({ type: 'student_decision', seat: 'opening', decision: {}, summary: '', explanation: action.text });
      t.set({ opening: action.text, stage: 'warmup' });
      break;
    }
    case 'answer_warmup': {
      need(game.stage === 'warmup');
      const warmup = [...game.warmup, { choice: action.choice, why: action.why }];
      const item = deps.level.warmup[game.warmup.length];
      t.log({ type: 'student_decision', seat: 'warmup', decision: { choice: action.choice }, summary: item.options[action.choice], explanation: action.why });
      t.set({ warmup });
      if (warmup.length < deps.level.warmup.length) break;
      model = warmUp(deps.net, model, warmup.map((w) => w.choice));
      const said = await t.say('scout', { level: game.level, answers: warmup },
        { speaker: null, text: 'Thank you. Now we know where you like to start.' }, { read: ['four warm-up answers'] });
      t.set({ scout: said.text, stage: 'chapter1' });
      await offerSeat(t, model);
      break;
    }
    case 'swap_seat': {
      need(swapOptions(game).includes(action.seat), 'That seat is not open now.');
      t.log({ type: 'seat_swapped', from: c!.seat, to: action.seat });
      await offerSeat(t, model, action.seat);
      break;
    }
    case 'take_seat': {
      need(c?.phase === 'seat_offered');
      const reveals = deps.level.seats[c!.seat].reveals.filter((s) => s !== c!.seat);
      t.set({ revealed: [...new Set([...game.revealed, ...reveals])] });
      t.setChapter({ ...c!, phase: 'working', hintOpened: c!.help === 1 });
      break;
    }
    case 'open_hint': {
      if (game.stage === 'lead') {
        need(game.lead?.phase === 'working');
        t.set({ lead: { ...game.lead!, hintOpened: true } });
      } else {
        need(c?.phase === 'working' && c.help > 0);
        t.setChapter({ ...c!, hintOpened: true });
      }
      break;
    }
    case 'decide': {
      need(c?.phase === 'working');
      need(!deps.level.writes || action.explanation.trim() !== '', 'Tell the crew why. One sentence is enough.');
      model = await decide(t, model, c!, action.decision, action.explanation);
      break;
    }
    case 'show_result': {
      need(c?.phase === 'running');
      t.setChapter({ ...c!, phase: 'result' });
      break;
    }
    case 'revise': {
      need(c?.phase === 'result' && !c.attempts.at(-1)!.held);
      t.setChapter({ ...c!, phase: 'working' });
      break;
    }
    case 'finish_chapter': {
      need(!!c && canFinish(c));
      t.setChapter({ ...c!, phase: 'done' });
      if (game.stage === 'chapter1') {
        t.set({ stage: 'chapter2' });
        await offerSeat(t, model);
      } else await afterChapters(t);
      break;
    }
    case 'start_lead': {
      need(game.stage === 'lead' && game.lead?.phase === 'offered');
      t.set({ lead: { ...game.lead!, phase: 'working' } });
      break;
    }
    case 'skip_lead': {
      need(game.stage === 'lead' && game.lead?.phase === 'offered' && deps.level.leadOptional);
      t.set({ stage: 'closing', lead: null });
      break;
    }
    case 'talk': {
      need(game.stage === 'lead' && game.lead?.phase === 'working');
      const item = deps.level.lead!.talk.find((x) => x.id === action.id);
      need(!!item && !game.lead!.talk.some((x) => x.id === action.id));
      const line = await t.crewSays('lead-talk', { speaker: item!.to, text: item!.reply }, { studentText: item!.ask }, { read: ['the board', "the student's question"], keys: [deps.level.lead!.key] });
      t.set({ lead: { ...game.lead!, talk: [...game.lead!.talk, { id: action.id, line }] } });
      break;
    }
    case 'decide_lead': {
      need(game.stage === 'lead' && game.lead?.phase === 'working');
      const def = deps.level.lead!;
      const outcomes = def.outcomes();
      const mine = outcomes.find((o) => o.id === action.choice);
      need(!!mine, 'Choose a plan first.');
      need(action.explanation.trim() !== '', 'Tell the crew why. One sentence is enough.');
      t.log({ type: 'student_decision', seat: 'lead', decision: { choice: action.choice }, summary: mine!.title, explanation: action.explanation });
      for (const o of outcomes)
        t.log({ type: 'sim_result', seat: 'lead', held: o.held, cause: null, facts: [`${o.title}:`, ...o.facts], daysAdded: 0 });
      const question = await t.crewSays('lead-after', def.after[action.choice], { facts: mine!.facts, studentText: action.explanation }, { read: ['all three results', "the student's explanation"], keys: [] });
      t.set({ lead: { ...game.lead!, phase: 'result', choice: action.choice, explanation: action.explanation, question } });
      break;
    }
    case 'finish_lead': {
      need(game.stage === 'lead' && game.lead?.phase === 'result');
      if (action.reply.trim()) t.log({ type: 'student_decision', seat: 'lead', decision: {}, summary: 'Reply to the crew', explanation: action.reply });
      t.set({ lead: { ...game.lead!, reply: action.reply }, stage: 'closing' });
      break;
    }
    case 'answer_closing': {
      need(game.stage === 'closing');
      need(action.text.trim() !== '', 'Write or pick an answer first.');
      t.log({ type: 'student_decision', seat: 'closing', decision: {}, summary: '', explanation: action.text });
      const said = await t.say('mirror', { level: game.level, before: game.opening, after: action.text, pictures: !deps.level.writes },
        { speaker: null, text: 'Here are your two answers, side by side. What would you add now?', signs: [] }, { read: ['the first and last answers'] });
      t.set({ closing: action.text, mirror: { text: said.text, signs: said.signs ?? [] }, stage: 'report' });
      break;
    }
  }
  return { game: t.game, model };
}
