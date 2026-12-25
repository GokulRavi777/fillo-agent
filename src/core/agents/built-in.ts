// The built-in crew: written rules and prepared questions. Works offline, costs nothing.
import type { AgentName } from '../board';
import type { CrewName } from '../mission';
import type { Seat } from '../simulation';
import { mirrorText, readSigns } from './mirror';
import type { AgentOutput, AgentRequest, Inputs } from './types';

const FROM: Record<Seat, string> = {
  estimator: 'the numbers',
  investigator: 'the clues',
  builder: 'how things connect',
  advocate: 'the people',
};

/** Which seats the student started from, most often first. Ties keep the order they were chosen. */
export function startedFrom(choices: readonly Seat[]): Seat[] {
  const count = new Map<Seat, number>();
  for (const c of choices) count.set(c, (count.get(c) ?? 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)!);
}

function scout({ answers, level }: Inputs['scout']): AgentOutput {
  const [first, second] = startedFrom(answers.map((a) => a.choice));
  const times = answers.filter((a) => a.choice === first).length;
  const text =
    level === 'explorers'
      ? `You looked at ${FROM[first]} first. Let us find you a job!`
      : times === 1
        ? 'You started from a different place each time. That gives us a lot to work with.'
        : `You often started from ${FROM[first]}${second ? `, and sometimes from ${FROM[second]}` : ''}. That is a starting point, and it can change.`;
  return { speaker: null, text };
}

function director({ level, chapter, seat, seatTitle, owner, startedFrom: from }: Inputs['director']): AgentOutput {
  if (level === 'explorers')
    return { speaker: null, text: chapter === 'chapter1' ? `${owner} is away. Can you be our ${seatTitle}?` : `Now ${owner} is away. Can you be our ${seatTitle}?` };
  const text =
    chapter === 'chapter2'
      ? `This time the ${seatTitle} seat is empty. We have not seen you do this job yet, so there is more help here if you want it.`
      : from.includes(seat)
        ? `We are leaving the ${seatTitle} seat empty for you. In the warm-up you looked at ${FROM[seat]}, and that is where this job starts.`
        : `We are leaving the ${seatTitle} seat empty for you. We think it will be hard, but possible.`;
  return { speaker: null, text };
}

function crew({ prepared, moment, repeat, nudge }: Inputs['crew']): AgentOutput {
  // The same question twice rarely helps, so the second time the crew offers the seat's own hint.
  if (moment === 'question' && nudge && repeat % 2 === 1) return { speaker: prepared.speaker, text: nudge };
  return { speaker: prepared.speaker, text: prepared.text };
}

function mirror({ before, after, pictures }: Inputs['mirror']): AgentOutput {
  if (pictures)
    return { speaker: null, text: before === after ? 'You picked the same kind of answer both times. Tell a grown-up why!' : 'Your second answer is different. Tell a grown-up why!', signs: [] };
  const signs = readSigns(before, after);
  return { speaker: null, text: mirrorText(signs), signs };
}

export function builtIn<A extends AgentName>(req: AgentRequest<A>): AgentOutput {
  switch (req.agent) {
    case 'scout': return scout(req.input as Inputs['scout']);
    case 'director': return director(req.input as Inputs['director']);
    case 'mirror': return mirror(req.input as Inputs['mirror']);
    default: return crew(req.input as Inputs['crew']);
  }
}

const NAMES: readonly CrewName[] = ['Meera', 'Arun', 'Zoya', 'Dev'];
export const isCrewName = (v: unknown): v is CrewName => NAMES.includes(v as CrewName);
