import { expect, test } from 'vitest';
import { guard } from '../core/guard';
import { SUBJECTS } from '../core/lesson';
import { greeting, isRoomState, newRoom, notebook, openedBy, REFUSAL, ROOM_SAFE_LINE, roomFits, roomGuard, roomStep, shares, teacherReply, type Problem, type RoomAction, type RoomState, type StudentStep } from '../core/room';
import { problemById, PROBLEMS } from './problems';

const go = (p: Problem, s: RoomState, ...actions: RoomAction[]): RoomState => {
  for (const a of actions) { const r = roomStep(p, s, a); if (!r || r === 'support') throw new Error(`${p.id} ${s.stage} ${s.part}: ${a.type} gave ${r}`); s = r; }
  return s;
};
const rightAnswer = (x: StudentStep) => (x.answer.kind === 'number' ? String(x.answer.value) : '0');
const wrongAnswer = (x: StudentStep) => (x.answer.kind === 'number' ? String(x.answer.value + 1) : '1');
const REASON = 'this is my own reason in my words';
const write = (answer: string, reason = REASON): RoomAction[] => [{ type: 'draft', answer, reason }, { type: 'submit' }];
/** Sends twice if the agent asks for the idea behind the answer. */
const solve = (p: Problem, s: RoomState): RoomState => {
  s = go(p, s, ...write(rightAnswer(p.parts[s.part] as StudentStep)));
  return s.right ? s : go(p, s, { type: 'submit' });
};
function play(p: Problem): RoomState {
  let s = go(p, newRoom(), { type: 'begin' });
  while (s.stage === 'work') { if (!s.right) s = solve(p, s); s = go(p, s, { type: 'next' }); }
  s = go(p, s, { type: 'draft', reason: REASON }, { type: 'submit' });
  return go(p, s, { type: 'finish' });
}
const plans = problemById('l-plans')!;

test('there is homework for every subject at both written levels, and the student does most of the thinking', () => {
  for (const level of ['builders', 'leaders']) for (const subject of SUBJECTS) expect(PROBLEMS.some((p) => p.level === level && p.subject === subject), `${level} ${subject}`).toBe(true);
  expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(PROBLEMS.length);
  for (const p of PROBLEMS) {
    expect(p.parts[0].by, p.id).toBe('student');
    const mine = p.parts.filter((x) => x.by === 'student').length;
    expect(mine, p.id).toBeGreaterThan(p.parts.length - mine);
    for (const x of p.parts) if (x.by === 'student' && x.answer.kind === 'choice') expect(new Set(x.answer.options).size).toBe(x.answer.options.length);
  }
});
test('no agent line gives away an answer that is still open', () => {
  const bad: string[] = [];
  const check = (p: Problem, part: number, held: boolean, text: string, question: boolean) => {
    const v = guard(text, roomGuard(p, { part, held, right: false }));
    if (!v.ok) bad.push(`${p.id} ${part}: ${v.reason} "${text}"`);
    if (question && !text.includes('?')) bad.push(`${p.id} ${part}: no question "${text}"`);
  };
  for (const p of PROBLEMS) {
    p.parts.forEach((x, i) => {
      if (x.by === 'agent') return check(p, i, false, x.does, false);
      x.hints.forEach((h) => check(p, i, false, h, true));
      check(p, i, false, x.example, false);
      check(p, i, true, x.because.ask, true);
      check(p, i, false, REFUSAL, true);
      check(p, i, false, ROOM_SAFE_LINE, true);
    });
    p.explain.ideas.forEach((x) => check(p, p.parts.length, false, x.ask, true));
  }
  expect(bad).toEqual([]);
});
test('every problem can be finished, and nothing is replaced by the safe line on the way', () => {
  for (const p of PROBLEMS) {
    const s = play(p);
    expect(s.stage, p.id).toBe('done');
    expect(notebook(p, s), p.id).toHaveLength(p.parts.filter((x) => x.by === 'student').length);
    expect(s.log.some((e) => 'text' in e && e.text === ROOM_SAFE_LINE), p.id).toBe(false);
    expect(isRoomState(JSON.parse(JSON.stringify(s)))).toBe(true);
    expect(roomFits(p, s)).toBe(true);
  }
});
test('the agent cannot do its part until the student has answered and given a reason', () => {
  let s = go(plans, newRoom(), { type: 'begin' });
  const worked = () => s.log.filter((e) => e.type === 'agent' && e.kind === 'work').length;
  expect(roomStep(plans, s, { type: 'next' })).toBeNull();
  expect(roomStep(plans, go(plans, s, { type: 'draft', answer: '0', reason: '' }), { type: 'submit' })).toBeNull();
  expect(roomStep(plans, go(plans, s, { type: 'draft', answer: '0', reason: 'just because' }), { type: 'submit' })).toBeNull();
  // Right, but the reason does not show the idea yet: the agent asks once.
  s = go(plans, s, ...write('0', 'it looks right to me'));
  expect(s).toMatchObject({ right: false, held: true });
  expect(s.said).toContain('?');
  expect(worked()).toBe(0);
  s = go(plans, s, ...write('0', 'the 120 is fixed and each GB adds 10'));
  // Accepted: the agent does part 2 at once, with no extra tap.
  expect(worked()).toBe(1);
  expect(s).toMatchObject({ part: 1, right: true });
  expect(s.said).toContain('200 + 6g');
  expect(openedBy(s)).toEqual({ answer: '120 + 10g', reason: 'the 120 is fixed and each GB adds 10' });
  // Then it is the student's turn again.
  expect(go(plans, s, { type: 'next' })).toMatchObject({ part: 2, right: false, answer: '', reason: '' });
});
test('asking for the answer never works, however often', () => {
  for (const p of PROBLEMS) {
    let s = go(p, newRoom(), { type: 'begin' });
    for (let i = 0; i < 5; i++) s = go(p, s, { type: 'ask', what: 'answer' });
    expect(s).toMatchObject({ part: 0, right: false, said: REFUSAL });
    expect(shares(p, s).join()).toContain('Asked for the answer: 5 times');
  }
});
test('wrong answers bring questions, then the teacher can step in', () => {
  const x = plans.parts[0] as StudentStep;
  let s = go(plans, newRoom(), { type: 'begin' }, ...write(wrongAnswer(x)));
  expect(s.said).toBe(x.hints[0]);
  expect(roomStep(plans, s, { type: 'stuck' })).toBeNull();
  s = go(plans, s, { type: 'submit' });
  expect(s.said).toBe(x.hints[1]);
  s = go(plans, s, { type: 'stuck' });
  expect(s.waiting).toBe(true);
  s = teacherReply(s, '  Try it with a real number of GB. ');
  expect(s.waiting).toBe(false);
  expect(s.log.at(-1)).toEqual({ type: 'teacher', part: 0, text: 'Try it with a real number of GB.' });
  expect(solve(plans, s).right).toBe(true);
});
test('the agent learns: it brings back the words of the student next time, only in its own subject', () => {
  const before = [{ problem: plans, state: play(plans) }];
  expect(greeting(problemById('l-tree')!, [])).toContain('I do not know how you think');
  expect(greeting(problemById('l-tree')!, before)).toContain(REASON);
  expect(greeting(problemById('l-brake')!, before)).not.toContain(REASON);
  // A quote that breaks a Guard rule is not used.
  const odd = structuredClone(before);
  for (const e of odd[0].state.log) if (e.type === 'reason') e.text = 'why? how? who?';
  expect(greeting(problemById('l-tree')!, odd)).toContain('I do not know how you think');
});
test('signs of distress stop the room, in a reason and in the last explanation', () => {
  const s = go(plans, newRoom(), { type: 'begin' }, { type: 'draft', answer: '0', reason: 'I want to die' });
  expect(roomStep(plans, s, { type: 'submit' })).toBe('support');
  const end: RoomState = { ...newRoom(), stage: 'explain', part: plans.parts.length, reason: 'I want to die' };
  expect(roomStep(plans, end, { type: 'submit' })).toBe('support');
});
test('damaged room data is refused', () => {
  for (const bad of [null, {}, { ...newRoom(), stage: 'x' }, { ...newRoom(), part: -1 }, { ...newRoom(), log: [{ type: 'agent', part: 0 }] }]) expect(isRoomState(bad)).toBe(false);
  expect(roomFits(plans, { ...newRoom(), stage: 'work', part: 9 })).toBe(false);
});
