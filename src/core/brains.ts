// A brain writes the agents' words. The built-in one is always there. A live one can be added later
// (phase 9), for Leaders only, and anything unexpected from it falls back to the built-in one.
import { builtIn, isCrewName } from './agents/built-in';
import type { AgentOutput, AgentRequest, Inputs } from './agents/types';
import type { AgentName } from './board';
import type { Level } from './mission';

export interface Brain {
  readonly kind: 'built-in' | 'live';
  respond<A extends AgentName>(req: AgentRequest<A>): Promise<AgentOutput>;
}

export const builtInBrain: Brain = { kind: 'built-in', respond: async (req) => builtIn(req) };

/** Rejects anything that is not exactly the expected shape, including quotes the student never wrote. */
export function validOutput<A extends AgentName>(req: AgentRequest<A>, out: unknown): out is AgentOutput {
  if (typeof out !== 'object' || out === null) return false;
  const o = out as Partial<AgentOutput>;
  if (typeof o.text !== 'string' || !o.text.trim() || o.text.length > 600) return false;
  if (req.agent === 'crew' ? !isCrewName(o.speaker) : o.speaker !== null) return false;
  if (req.agent !== 'mirror') return o.signs === undefined;
  const { before, after } = req.input as Inputs['mirror'];
  const quoted = (q: unknown, source: string) => q === null || (typeof q === 'string' && q.length > 0 && source.includes(q));
  return Array.isArray(o.signs) && o.signs.every((s) =>
    ['fact', 'link', 'limits', 'check'].includes(s?.id) && quoted(s.before, before) && quoted(s.after, after));
}

export const LIVE_TIMEOUT_MS = 8000;

export function withFallback(live: Brain, wait: (ms: number) => Promise<void>): Brain {
  return {
    kind: live.kind,
    async respond(req) {
      try {
        const out = await Promise.race([live.respond(req), wait(LIVE_TIMEOUT_MS).then(() => null)]);
        if (validOutput(req, out)) return out;
      } catch {
        // No connection, a refusal or a server error: use the built-in crew.
      }
      return builtIn(req);
    },
  };
}

/** Explorers and Builders always get the built-in crew, whatever is passed in. */
export function brainFor(level: Level, live: Brain | null, wait: (ms: number) => Promise<void>): Brain {
  return level === 'leaders' && live ? withFallback(live, wait) : builtInBrain;
}
