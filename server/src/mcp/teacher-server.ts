// MCP server for teachers and parents. It can show answers, so keep it away from students and from the crew.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { readSigns } from '../../../src/core/agents/mirror';
import { guard } from '../../../src/core/guard';
import { TIERS } from '../../../src/core/quick';
import { AREAS, CREW_PLAN, run, SEATS, type Plan, type Seat } from '../../../src/core/simulation';
import { ninetyDryDays } from '../../../src/missions/ninety-dry-days';
import { makeJob } from '../../../src/missions/quick-jobs';

const reply = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] });
/** Every way to share a total between places. */
const shares = (total: number, places: number): number[][] =>
  places === 1 ? [[total]] : Array.from({ length: total + 1 }, (_, n) => shares(total - n, places - 1).map((rest) => [n, ...rest])).flat();
const LEVEL = z.enum(['explorers', 'builders', 'leaders']);
const SEAT = z.enum(SEATS as [Seat, ...Seat[]]);
const READ = { readOnlyHint: true };

export function teacherServer(random: () => number = Math.random): McpServer {
  const server = new McpServer({ name: 'fillo-teacher', version: '1.0.0' });
  server.registerTool('run_village_plan', {
    title: 'Run the village for 90 days',
    description: 'Tests a "what if" for a class discussion. Anything left out uses the crew\'s working plan. The village is made up.',
    inputSchema: {
      sendOut: z.number().min(0).max(500000).optional().describe('Litres sent out each day'), tank: z.number().min(0).max(5000000).optional().describe('Tank size in litres'),
      source: z.enum(['spring', 'well', 'borewell']).optional(), treatment: z.array(z.enum(['filter', 'chlorine', 'boil'])).optional(),
      taps: z.object({ hill: z.number().int().min(0), middle: z.number().int().min(0), lake: z.number().int().min(0) }).optional().describe('The village has 6 taps'),
    },
    annotations: READ,
  }, async (change) => {
    const given = Object.fromEntries(Object.entries(change).filter(([, v]) => v !== undefined));
    const plan: Plan = { ...CREW_PLAN, ...given };
    const r = run(plan);
    const queues = AREAS.filter((a) => r.log[0].queue.includes(a));
    return reply({ plan, goodDays: r.goodDays, firstDayShort: r.firstDry, waterProblems: r.problems, queuePastClosing: queues, costLakh: r.cost, overBudget: r.overBudget });
  });
  server.registerTool('make_worksheet', {
    title: 'Make a worksheet',
    description: 'Printable practice jobs with new numbers, and a separate answer list for the teacher.',
    inputSchema: { level: LEVEL, seat: SEAT.optional().describe('Leave out to mix all four'), count: z.number().int().min(1).max(20) },
    annotations: READ,
  }, async ({ level, seat, count }) => {
    const jobs = Array.from({ length: count }, (_, i) => {
      const s = seat ?? SEATS[i % SEATS.length];
      const job = makeJob(level, s, TIERS[Math.min(2, Math.floor((i * 3) / count))], Math.floor(random() * 1e9));
      const { input } = job;
      const options = input.kind === 'choice' ? input.options : [];
      const answer = input.kind === 'choice' ? options.find((o) => job.judge({ choice: o.id })?.held)?.label
        : input.kind === 'share' ? shares(input.total, input.places.length).filter((share) => job.judge({ share })?.held).map((share) => input.places.map((p, k) => `${p} ${share[k]}`).join(', ')).join(' or ') : `From ${job.key.ranges[0][0]} to ${job.key.ranges[0][1]} ${input.unit}`;
      return { question: { number: i + 1, title: job.title, story: job.story, cards: job.cards, ask: job.question, options: options.map((o) => o.label), hint: job.hint }, answer: { number: i + 1, answer } };
    });
    return reply({ forStudents: jobs.map((j) => j.question), forTheTeacherOnly: jobs.map((j) => j.answer) });
  });
  server.registerTool('compare_explanations', {
    title: 'Compare two explanations',
    description: 'Finds four simple signs in a first and a last explanation. It matches words, misses things and is not a mark. Do not include names or personal details.',
    inputSchema: { first: z.string().max(2000), last: z.string().max(2000) },
    annotations: READ,
  }, async ({ first, last }) => reply({ signs: readSigns(first, last), note: 'A word check, not a mark. Please do not grade with it.' }));
  server.registerTool('check_crew_line', {
    title: 'Check a new crew line',
    description: 'For writing new missions: tests whether a line gives away an answer, labels a student, or asks too much.',
    inputSchema: { level: LEVEL, line: z.string().max(600) },
    annotations: READ,
  }, async ({ level, line }) => {
    const def = ninetyDryDays[level];
    return reply(guard(line, { keys: SEATS.map((s) => def.seats[s].key), maxWords: def.maxWords, facts: [], student: [] }));
  });
  server.registerPrompt('plan_lesson', {
    title: 'Plan a 40-minute lesson', description: 'A lesson around Ninety Dry Days', argsSchema: { level: LEVEL, focus: z.string().max(200).optional() },
  }, ({ level, focus }) => ({
    messages: [{ role: 'user', content: { type: 'text', text: `Plan a 40-minute lesson for ${level} using the Fillo Agent mission "${ninetyDryDays[level].title}".${focus ? ` Focus on: ${focus}.` : ''} Use run_village_plan to check any claim about the village, and make_worksheet for three practice jobs. Keep answers in a separate part for the teacher. Do not claim that the app is proven to improve learning.` } }],
  }));
  return server;
}
