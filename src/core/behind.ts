// "Behind the crew": the board in plain words. Anything that could give away a later answer stays
// hidden until the student has finished with that seat.
import type { BoardEvent } from './board';
import { secretSeats, type Game } from './engine';
import type { LevelDef } from './mission';

export interface PanelLine {
  id: number;
  who: string;
  text: string;
  tone: 'agent' | 'code' | 'student';
}
const AGENT = { scout: 'Scout', director: 'Director', crew: 'Crew', mirror: 'Mirror' } as const;

function line(e: BoardEvent, g: Game, level: LevelDef): Omit<PanelLine, 'id'> {
  const secret = secretSeats(g);
  const title = (s: string) => (s in level.seats ? level.seats[s as keyof typeof level.seats].title : s);
  switch (e.type) {
    case 'student_decision':
      return { who: 'You', tone: 'student', text: [e.summary, e.explanation && `“${e.explanation}”`].filter(Boolean).join('. ') };
    case 'sim_result': return { who: 'Village simulation', tone: 'code', text: e.facts.join(' ') };
    case 'agent_draft':
      return { who: AGENT[e.agent], tone: 'agent', text: `Read: ${e.read.join(', ')}. Wrote draft ${e.attempt}.` };
    case 'guard_verdict': {
      if (e.verdict === 'pass') return { who: 'Guard', tone: 'code', text: 'Checked the draft. It can be shown.' };
      const next = e.verdict === 'retry' ? 'Asked for another draft.' : 'Used a prepared question instead.';
      // A blocked draft may hold any answer, so it stays hidden while any seat is still open.
      if (secret.length) return { who: 'Guard', tone: 'code', text: `Blocked a draft. ${next} You can read it after both jobs.` };
      const draft = [...g.board].reverse().find((d) => d.id < e.id && d.type === 'agent_draft');
      return { who: 'Guard', tone: 'code', text: `Blocked a draft. ${e.reason} ${next}${draft?.type === 'agent_draft' ? ` The draft was: “${draft.text}”` : ''}` };
    }
    case 'agent_message': return { who: e.speaker ?? AGENT[e.agent], tone: 'agent', text: e.text };
    case 'seat_opened': {
      const help = { 0: 'no extra help', 0.5: 'a hint button', 1: 'a hint and an example' }[e.help];
      return { who: 'Director', tone: 'agent', text: `Tried ${e.rehearsal.length} possible gaps with your personal model. Opened the ${title(e.seat)} seat, with ${help}.` };
    }
    case 'seat_swapped': return { who: 'You', tone: 'student', text: `Swapped from ${title(e.from)} to ${title(e.to)}.` };
    case 'model_updated': return { who: 'Personal model', tone: 'code', text: `Learned from your decision, on this phone. It has seen ${e.decisions} so far.` };
  }
}

export const behindTheCrew = (g: Game, level: LevelDef): PanelLine[] =>
  g.board.map((e) => ({ id: e.id, ...line(e, g, level) }));
