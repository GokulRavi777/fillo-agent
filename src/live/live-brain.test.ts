import { expect, test, vi } from 'vitest';
import type { AgentRequest, Inputs } from '../core/agents/types';
import { brainFor } from '../core/brains';
import type { Level } from '../core/mission';
import { liveAddress, liveBrain } from './live-brain';

const input: Inputs['crew'] = { level: 'leaders', moment: 'question', facts: ['The water ran out on day 58.'], studentText: 'The average is enough.', prepared: { speaker: 'Arun', text: 'What changed?' }, repeat: 0, nudge: 'A private hint' };
const crew = (change: Partial<Inputs['crew']> = {}): AgentRequest<'crew'> => ({ agent: 'crew', input: { ...input, ...change }, retryReason: null });
const answers = (body: unknown, ok = true) => vi.fn(async () => ({ ok, json: async () => body }) as Response);
const never = () => new Promise<void>(() => {});

test('one crew moment is sent, with nothing else about the student', async () => {
  const get = answers({ kind: 'line', speaker: 'Zoya', text: 'What does day 58 tell you?' });
  expect(await liveBrain('https://x.org', 'neem-tree-42', get).respond(crew())).toEqual({ speaker: 'Arun', text: 'What does day 58 tell you?' });
  const [url, init] = get.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('https://x.org/crew');
  expect(Object.keys(JSON.parse(init.body as string)).sort()).toEqual(['facts', 'level', 'moment', 'prepared', 'repeat', 'retryReason', 'studentText']);
});
test('younger levels, and agents that read more, never use the internet', async () => {
  const get = answers({ kind: 'line', text: 'x' });
  const live = liveBrain('https://x.org', 'neem-tree-42', get);
  for (const level of ['explorers', 'builders'] as Level[]) {
    await brainFor(level, live, never).respond(crew({ level }));
    await live.respond(crew({ level })); // even if someone skips brainFor
  }
  await live.respond({ agent: 'mirror', input: { level: 'leaders', before: 'a', after: 'b', pictures: false }, retryReason: null });
  await live.respond({ agent: 'scout', input: { level: 'leaders', answers: [] }, retryReason: null });
  await live.respond(crew({ moment: 'opening' }));
  await live.respond(crew({ studentText: '' }));
  expect(get).not.toHaveBeenCalled();
});
test('any problem brings back the built-in crew', async () => {
  const bad = [answers({}, false), answers({ kind: 'support' }), answers({ kind: 'line' }), vi.fn(async () => { throw new Error('offline'); })];
  for (const get of bad) expect((await brainFor('leaders', liveBrain('https://x.org', 'neem-tree-42', get as unknown as typeof fetch), never).respond(crew())).text).toBe('What changed?');
});
test('only an encrypted address is accepted', () => {
  expect(liveAddress('https://fillo.example.org/')).toBe('https://fillo.example.org');
  expect(liveAddress('http://10.0.2.2:8787')).toBe('http://10.0.2.2:8787');
  for (const bad of [undefined, '', 'http://fillo.example.org', 'https://a.org?x=1', 'ftp://a.org']) expect(liveAddress(bad)).toBeNull();
});
