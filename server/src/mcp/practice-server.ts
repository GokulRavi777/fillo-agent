// MCP server for students and for the live crew. Nothing here can return an answer.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SignId } from '../../../src/core/agents/types';
import { guard } from '../../../src/core/guard';
import type { Decision, Level } from '../../../src/core/mission';
import { TIERS, type Tier } from '../../../src/core/quick';
import { SEATS, type Seat } from '../../../src/core/simulation';
import { makeJob } from '../../../src/missions/quick-jobs';

/** What a good question could do next, chosen by what is missing from the student's words. */
export const MOVES: Record<SignId | 'none', string> = {
  fact: 'Ask which number, date or test result on the board made them think so.',
  link: 'Ask how one thing they noticed leads to the next.',
  limits: 'Ask about timing, a limit, or who is affected.',
  check: 'Ask how they could test whether their idea is right.',
  none: 'Ask what would have to change for their idea to stop working.',
};

const LEVELS = ['explorers', 'builders', 'leaders'] as const;
const ID = /^(explorers|builders|leaders)-(estimator|investigator|builder|advocate)-([012])-(\d{1,9})$/;
export const jobId = (level: Level, seat: Seat, tier: Tier, seed: number) => `${level}-${seat}-${tier}-${seed}`;
function readId(id: string) {
  const m = ID.exec(id);
  return m && { level: m[1] as Level, seat: m[2] as Seat, tier: Number(m[3]) as Tier, seed: Number(m[4]) };
}
const reply = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }] });
const problem = (text: string) => ({ content: [{ type: 'text' as const, text }], isError: true });

export function practiceServer(random: () => number = Math.random): McpServer {
  const server = new McpServer({ name: 'fillo-practice', version: '1.0.0' });
  server.registerTool('practice_question', {
    title: 'Get a practice job',
    description: 'A two-minute reasoning job about water, with new numbers. It never includes the answer.',
    inputSchema: { level: z.enum(LEVELS), seat: z.enum(SEATS as [Seat, ...Seat[]]), size: z.number().int().min(0).max(2).describe('0 small, 1 medium, 2 large') },
    annotations: { readOnlyHint: true },
  }, async ({ level, seat, size }) => {
    const tier = TIERS[size];
    const seed = Math.floor(random() * 1e9);
    const { title, story, cards, question, input } = makeJob(level, seat, tier, seed);
    return reply({ id: jobId(level, seat, tier, seed), title, story, cards, question, input });
  });
  server.registerTool('check_practice_answer', {
    title: 'Try an answer',
    description: 'Runs the plan and says what happened. If it breaks, it returns one question, never the answer.',
    inputSchema: { id: z.string().max(60), answer: z.object({ value: z.number().optional(), choice: z.string().max(40).optional(), share: z.array(z.number().int()).max(4).optional() }) },
    annotations: { readOnlyHint: true },
  }, async ({ id, answer }) => {
    const at = readId(id);
    if (!at) return problem('There is no job with that id.');
    const job = makeJob(at.level, at.seat, at.tier, at.seed);
    const r = job.judge(answer as Decision);
    if (!r) return problem('That answer is not finished yet.');
    const safe = guard(r.question.text, { keys: [job.key], maxWords: job.maxWords, facts: r.facts, student: [] }).ok;
    return reply({ worked: r.held, whatHappened: r.facts, question: r.held ? null : safe ? r.question.text : 'What could we check next?' });
  });
  server.registerTool('thinking_move', {
    title: 'What to ask next',
    description: 'Suggests one kind of question for a student, from what is missing in their explanation.',
    inputSchema: { missing: z.enum(['fact', 'link', 'limits', 'check', 'none']) },
    annotations: { readOnlyHint: true },
  }, async ({ missing }) => reply({ move: MOVES[missing] }));
  return server;
}
