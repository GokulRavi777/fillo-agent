// The shared board: an append-only, ordered log of every decision, result and message.
import type { CrewName, Decision, Help } from './mission';
import type { Seat } from './simulation';

export type AgentName = 'scout' | 'director' | 'crew' | 'mirror';
export type Stage = 'opening' | 'warmup' | 'chapter1' | 'chapter2' | 'lead' | 'closing' | 'report';

export interface Rehearsal {
  seat: Seat;
  help: Help;
  difficulty: number;
  p: number;
}

export type BoardEntry =
  | { type: 'student_decision'; seat: Seat | 'lead' | 'opening' | 'closing' | 'warmup'; decision: Decision; summary: string; explanation: string }
  | { type: 'sim_result'; seat: Seat | 'lead'; held: boolean; cause: string | null; facts: string[]; daysAdded: number }
  | { type: 'agent_draft'; agent: AgentName; seat: Seat | null; text: string; attempt: number; read: string[] }
  | { type: 'guard_verdict'; agent: AgentName; seat: Seat | null; verdict: 'pass' | 'retry' | 'replaced'; reason: string | null }
  | { type: 'agent_message'; agent: AgentName; speaker: CrewName | null; text: string }
  | { type: 'seat_opened'; seat: Seat; help: Help; rehearsal: Rehearsal[] }
  | { type: 'seat_swapped'; from: Seat; to: Seat }
  | { type: 'model_updated'; decisions: number };

export type BoardEvent = { id: number; time: number; chapter: Stage } & BoardEntry;
export type Board = readonly BoardEvent[];

export function append(board: Board, chapter: Stage, time: number, entry: BoardEntry): Board {
  return [...board, Object.freeze({ id: board.length + 1, time, chapter, ...entry })];
}

/** Text whose numbers an agent may use: calculated facts and what the student wrote or chose. */
export function citable(board: Board): { facts: string[]; student: string[] } {
  const facts: string[] = [];
  const student: string[] = [];
  for (const e of board) {
    if (e.type === 'sim_result') facts.push(...e.facts);
    if (e.type === 'student_decision') student.push(e.summary, e.explanation);
  }
  return { facts, student };
}
