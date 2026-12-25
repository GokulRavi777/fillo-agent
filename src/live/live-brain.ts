// The app's side of the live crew. It exists only in a build made with EXPO_PUBLIC_LIVE_URL, for ages 14 and up.
// It sends one crew moment at a time: never the personal model, the history, the first or last puzzle, or a player.
import type { Inputs } from '../core/agents/types';
import { builtInBrain, LIVE_TIMEOUT_MS, type Brain } from '../core/brains';

const MOMENTS: readonly Inputs['crew']['moment'][] = ['question', 'lead-talk', 'lead-after'];

/** Only an encrypted address is allowed, except on the same computer while building. */
export function liveAddress(url: string | undefined): string | null {
  if (!url) return null;
  return /^https:\/\/[\w.-]+(:\d+)?(\/[\w./-]*)?$/.test(url) || /^http:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.2):\d+$/.test(url) ? url.replace(/\/+$/, '') : null;
}

export function liveBrain(address: string, code: string, get: typeof fetch): Brain {
  return {
    kind: 'live',
    async respond(req) {
      const input = req.input as Inputs['crew'];
      // Agents that read more than the current explanation always stay on the phone.
      if (req.agent !== 'crew' || input.level !== 'leaders' || !MOMENTS.includes(input.moment) || !input.studentText) return builtInBrain.respond(req);
      const { level, moment, facts, studentText, prepared, repeat } = input;
      const stop = new AbortController();
      const timer = setTimeout(() => stop.abort(), LIVE_TIMEOUT_MS);
      try {
        const res = await get(`${address}/crew`, {
          method: 'POST', signal: stop.signal, headers: { 'content-type': 'application/json', 'x-fillo-code': code },
          body: JSON.stringify({ level, moment, facts, studentText: studentText.slice(0, 1000), prepared, repeat, retryReason: req.retryReason }),
        });
        const out = res.ok ? ((await res.json()) as { kind?: unknown; text?: unknown }) : null;
        if (out?.kind === 'line' && typeof out.text === 'string') return { speaker: prepared.speaker, text: out.text };
        throw new Error('No usable reply');
      } finally {
        clearTimeout(timer);
      }
    },
  };
}
