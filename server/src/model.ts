// The only place that talks to an AI provider. The key is read from the server's own settings.
import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

const Line = z.object({ text: z.string() });
/** Writes one line, or returns null when there is nothing usable. */
export type Writer = (system: string, user: string) => Promise<string | null>;

export function claudeWriter(client = new Anthropic({ timeout: 6500, maxRetries: 0 }), model = process.env.FILLO_MODEL ?? 'claude-opus-5-6'): Writer {
  return async (system, user) => {
    const r = await client.beta.messages.parse({
      model, max_tokens: 2000, system,
      messages: [{ role: 'user', content: user }],
      output_config: { effort: 'low', format: betaZodOutputFormat(Line) },
      // If a safety check declines by mistake, another Claude model answers in the same call.
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
    });
    return r.stop_reason === 'end_turn' ? (r.parsed_output?.text ?? null) : null;
  };
}
