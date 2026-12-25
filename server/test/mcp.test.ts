import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { expect, test } from 'vitest';
import type { Decision, Level } from '../../src/core/mission';
import type { Tier } from '../../src/core/quick';
import { SEATS, type Seat } from '../../src/core/simulation';
import { makeJob } from '../../src/missions/quick-jobs';
import { practiceServer } from '../src/mcp/practice-server';
import { teacherServer } from '../src/mcp/teacher-server';

async function connect(server: McpServer) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '1' });
  await server.connect(a);
  await client.connect(b);
  const call = async (name: string, args: Record<string, unknown>) => {
    const r = await client.callTool({ name, arguments: args });
    const text = (r.content as { text: string }[])[0].text;
    return { error: r.isError === true, text, data: r.isError ? null : JSON.parse(text) };
  };
  return { client, call };
}
/** A wrong answer that is complete enough to be judged. */
function wrong(id: string): Decision {
  const [level, seat, tier, seed] = id.split('-');
  const job = makeJob(level as Level, seat as Seat, Number(tier) as Tier, Number(seed));
  if (job.input.kind === 'choice') return { choice: job.input.options.find((o) => !job.judge({ choice: o.id })!.held)!.id };
  if (job.input.kind === 'share') return { share: job.input.places.map((_, i) => (i ? 0 : (job.input as { total: number }).total)) };
  return { value: 1 };
}

test('the practice server never returns an answer', async () => {
  let n = 0;
  const { client, call } = await connect(practiceServer(() => (n = (n * 16807 + 11) % 2147483647) / 2147483647));
  expect((await client.listTools()).tools.map((t) => t.name).sort()).toEqual(['check_practice_answer', 'practice_question', 'thinking_move']);
  for (const level of ['explorers', 'builders', 'leaders']) for (const seat of SEATS) for (const size of [0, 1, 2]) {
    const q = await call('practice_question', { level, seat, size });
    expect(Object.keys(q.data).sort()).toEqual(['cards', 'id', 'input', 'question', 'story', 'title']);
    const a = await call('check_practice_answer', { id: q.data.id, answer: wrong(q.data.id) });
    expect(a.data).toMatchObject({ worked: false });
    expect(a.data.question).toMatch(/\?$/);
    expect(Object.keys(a.data).sort()).toEqual(['question', 'whatHappened', 'worked']);
  }
});
test('bad ids and unfinished answers get a plain message', async () => {
  const { call } = await connect(practiceServer());
  expect((await call('check_practice_answer', { id: 'leaders-king-9-1', answer: {} })).error).toBe(true);
  expect((await call('check_practice_answer', { id: 'leaders-builder-1-5', answer: {} })).text).toContain('not finished');
});
test('the teacher server agrees with the simulation', async () => {
  const { call } = await connect(teacherServer());
  expect((await call('run_village_plan', { tank: 0 })).data).toMatchObject({ goodDays: 57, firstDayShort: 58 });
  expect((await call('run_village_plan', { tank: 150000 })).data).toMatchObject({ goodDays: 90, firstDayShort: null });
  expect((await call('check_crew_line', { level: 'leaders', line: 'Try 150,000 litres.' })).data).toMatchObject({ ok: false });
  expect((await call('check_crew_line', { level: 'leaders', line: 'What changes over the season?' })).data).toEqual({ ok: true });
});
test('worksheets keep the answers apart and always have one', async () => {
  const { client, call } = await connect(teacherServer());
  for (const level of ['explorers', 'builders', 'leaders']) {
    const { data } = await call('make_worksheet', { level, count: 12 });
    expect(data.forStudents).toHaveLength(12);
    for (const a of data.forTheTeacherOnly) expect(a.answer, `${level} ${a.number}`).toMatch(/\w/);
    expect(JSON.stringify(data.forStudents)).not.toContain('"answer"');
  }
  const p = await client.getPrompt({ name: 'plan_lesson', arguments: { level: 'builders' } });
  expect(JSON.stringify(p.messages)).toContain('Ninety Dry Days');
});
