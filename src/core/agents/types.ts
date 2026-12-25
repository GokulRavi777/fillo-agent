// What each agent is told, and what it may return. Each input holds only what that agent needs:
// the Crew never see the personal model or the missing seat's evidence, and the Director never sees answers.
import type { AgentName } from '../board';
import type { CrewName, Level, Line } from '../mission';
import type { Seat } from '../simulation';

export interface Inputs {
  scout: { level: Level; answers: { choice: Seat; why: string }[] };
  director: { level: Level; chapter: 'chapter1' | 'chapter2'; seat: Seat; seatTitle: string; owner: CrewName; startedFrom: Seat[] };
  crew: {
    level: Level;
    moment: 'opening' | 'question' | 'lead-ask' | 'lead-talk' | 'lead-after';
    /** Calculated results from the board. */
    facts: string[];
    /** What the student said, in their own words. */
    studentText: string;
    /** Prepared line for this moment. */
    prepared: Line;
    /** How many times this same thing has gone wrong. */
    repeat: number;
    /** Something else to ask when the prepared question did not help. */
    nudge: string | null;
  };
  mirror: { level: Level; before: string; after: string; pictures: boolean };
}

export type SignId = 'fact' | 'link' | 'limits' | 'check';
export interface Sign {
  id: SignId;
  before: string | null;
  after: string | null;
}
export interface AgentOutput {
  text: string;
  speaker: CrewName | null;
  /** Mirror only: the student's own words for each sign, or null. */
  signs?: Sign[];
}
export interface AgentRequest<A extends AgentName = AgentName> {
  agent: A;
  input: Inputs[A];
  /** Set when the Guard rejected the first draft. */
  retryReason: string | null;
}
