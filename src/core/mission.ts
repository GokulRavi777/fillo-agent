// What a mission file must provide. Agents and engine only know this shape, so a new
// mission can be added without changing them.
import type { Seat } from './simulation';

export type Level = 'explorers' | 'builders' | 'leaders';
export type CrewName = 'Meera' | 'Arun' | 'Zoya' | 'Dev';
/** 0: evidence only. 0.5: a hint button. 1: hint shown, plus a worked example. */
export type Help = 0 | 0.5 | 1;
export const HELP_LEVELS: readonly Help[] = [0, 0.5, 1];

/** Plain data, checked by the mission's own `check` function. */
export type Decision = Readonly<Record<string, unknown>>;

export interface Card {
  id: string;
  title: string;
  lines: string[];
  /** Optional picture or chart drawn by the interface. */
  visual?: 'supply-graph' | 'tests' | 'families' | 'ponds' | 'jars' | 'buckets' | 'areas';
}

export interface Line {
  speaker: CrewName;
  text: string;
}

/** What the Guard must keep secret for one seat. */
export interface AnswerKey {
  /** Inclusive ranges of values that count as the answer. */
  ranges: readonly (readonly [number, number])[];
  /** Wording that names the right choice. */
  names: readonly RegExp[];
  /** Wording that states the missing step. */
  steps: readonly RegExp[];
}

export interface Evaluation {
  held: boolean;
  /** Key into the seat's questions. Null when the plan held. */
  cause: string | null;
  /** What happened, calculated by code. These go on the board. */
  facts: string[];
  daysAdded: number;
  /** One line on what the student added. */
  contribution: string;
}

export interface SeatDef {
  seat: Seat;
  title: string;
  /** The crew member who normally does this job, and is missing it now. */
  owner: CrewName;
  job: string;
  question: string;
  cards: Card[];
  note?: string;
  difficulty: number;
  hint: string;
  example: string;
  /** What the crew falls back on when this skill is removed. */
  without: Line;
  /** Prepared question for each way the plan can fail. */
  questions: Record<string, Line>;
  key: AnswerKey;
  /** Seats whose answer is visible in this seat's evidence. They are closed once it is seen. */
  reveals: readonly Seat[];
  /** Returns a message if the decision is incomplete, or null if it can run. */
  check(d: Decision): string | null;
  describe(d: Decision): string;
  evaluate(d: Decision): Evaluation;
}

export interface Question {
  text: string;
  /** Explorers answer with a picture. Index 0 is the first picture. */
  choices?: { id: string; label: string; picture: string }[];
}

export interface WarmupItem {
  situation: string;
  options: Record<Seat, string>;
}

export interface Proposal {
  id: string;
  speaker: CrewName;
  title: string;
  text: string;
}
export interface LeadOutcome {
  id: string;
  title: string;
  facts: string[];
  held: boolean;
}
export interface LeadDef {
  story: string[];
  /** Calculated facts, posted on the board before anyone speaks. */
  facts: string[];
  proposals: Proposal[];
  /** Dev has no plan and asks who would feel each choice. */
  asks: Line;
  /** Questions the student can put to each agent. */
  talk: { id: string; to: CrewName; ask: string; reply: string }[];
  hint: string;
  question: string;
  after: Record<string, Line>;
  key: AnswerKey;
  outcomes(): LeadOutcome[];
}

export interface LevelDef {
  mission: string;
  level: Level;
  title: string;
  intro: string[];
  opening: Question;
  closing: Question;
  warmup: WarmupItem[];
  seats: Record<Seat, SeatDef>;
  /** Null when the level has no lead chapter. */
  lead: LeadDef | null;
  /** The lead chapter is offered, and can be skipped. */
  leadOptional: boolean;
  maxWords: number;
  /** Whether the student writes explanations. */
  writes: boolean;
}
