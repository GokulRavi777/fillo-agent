// What the app may send. Anything else is refused, including other levels and any attempt to send a prompt.
import { z } from 'zod';

export const CrewRequest = z.strictObject({
  level: z.literal('leaders'),
  moment: z.enum(['question', 'lead-talk', 'lead-after']),
  facts: z.array(z.string().max(300)).max(12),
  studentText: z.string().max(1000),
  prepared: z.strictObject({ speaker: z.enum(['Meera', 'Arun', 'Zoya', 'Dev']), text: z.string().min(1).max(400) }),
  repeat: z.number().int().min(0).max(20),
  retryReason: z.string().max(200).nullable(),
});
export type CrewRequest = z.infer<typeof CrewRequest>;
export type CrewReply = { kind: 'support' } | { kind: 'line'; speaker: CrewRequest['prepared']['speaker']; text: string; source: 'live' | 'prepared' };
