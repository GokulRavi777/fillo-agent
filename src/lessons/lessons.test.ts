import { expect, test } from 'vitest';
import { guard } from '../core/guard';
import { lessonGuard, lessonStep, missingIdea, newLesson, isLessonState, shownOrder, SAFE_LINE, SUBJECTS, type Lesson, type LessonAction, type LessonState } from '../core/lesson';
import type { Level } from '../core/mission';
import { growth, nextLesson, overview, type Saved } from '../core/pathway';
import { lessonById, LESSONS } from '.';

const ALL = Object.values(LESSONS).flat();
const DAY = '2026-12-25';
const go = (l: Lesson, s: LessonState, a: LessonAction): LessonState => {
  const r = lessonStep(l, s, a, DAY);
  if (!r || r === 'support') throw new Error(`${l.id} ${s.stage}: ${a.type} gave ${r}`);
  return r;
};
const right = (l: Lesson, q: number): LessonAction => { const z = l.quiz[q]; return z.kind === 'choice' ? { type: 'pick', option: 0 } : { type: 'number', value: z.answer }; };
const wrong = (l: Lesson, q: number): LessonAction => { const z = l.quiz[q]; return z.kind === 'choice' ? { type: 'pick', option: 1 } : { type: 'number', value: z.answer + 1 }; };
/** Plays a lesson. Questions in `hard` need a hint. */
function play(l: Lesson, hard: number[] = [], from = newLesson()): LessonState {
  let s = from;
  while (s.stage === 'learn') s = go(l, s, { type: 'next' });
  if (s.stage === 'spot') { s = go(l, s, { type: 'pick', option: l.spot.wrong }); s = go(l, s, { type: 'pick', option: 0 }); s = go(l, s, { type: 'next' }); }
  while (s.stage === 'practise') { const q = s.results.length; if (hard.includes(q)) s = go(l, s, wrong(l, q)); s = go(l, s, right(l, q)); s = go(l, s, { type: 'next' }); }
  if ('options' in l.teach) { s = go(l, s, { type: 'pick', option: 0 }); return go(l, s, { type: 'next' }); }
  s = go(l, s, { type: 'teach', text: 'I am not sure.' });
  return go(l, s, { type: s.right ? 'next' : 'leave' });
}

test('every level has three lessons in every subject, each with five questions', () => {
  for (const level of Object.keys(LESSONS) as Level[]) for (const subject of SUBJECTS) {
    const list = LESSONS[level].filter((l) => l.subject === subject);
    expect(list.length, `${level} ${subject}`).toBe(3);
    for (const l of list) { expect(l.cards.length, l.id).toBe(3); expect(l.quiz.length, l.id).toBe(5); }
  }
  expect(new Set(ALL.map((l) => l.id)).size).toBe(36);
  expect(lessonById('l-s-genes')?.title).toBe('Inheritance');
});
test('options are different, wrong steps exist, and numbers are clean', () => {
  for (const l of ALL) {
    const sets = [l.spot.fix, l.spot.steps, ...l.quiz.flatMap((q) => (q.kind === 'choice' ? [q.options] : [])), ...('options' in l.teach ? [l.teach.options] : [])];
    for (const o of sets) { expect(new Set(o).size, l.id).toBe(o.length); expect(o.length).toBeGreaterThan(1); }
    expect(l.spot.wrong).toBeLessThan(l.spot.steps.length);
    for (const q of l.quiz) if (q.kind === 'number') { expect(Number.isFinite(q.answer), q.ask).toBe(true); expect(Math.abs(q.answer * 100 - Math.round(q.answer * 100)), q.ask).toBeLessThan(1e-6); }
    if (l.level === 'explorers') expect('options' in l.teach, l.id).toBe(true); else expect('ideas' in l.teach, l.id).toBe(true);
  }
});
test('every hint passes the Guard, so no buddy ever gives an answer', () => {
  const bad: string[] = [];
  const check = (l: Lesson, stage: 'spot' | 'fix' | 'practise' | 'teach', q: number, text: string) => {
    const v = guard(text, lessonGuard(l, stage, q));
    if (!v.ok) bad.push(`${l.id} ${stage} ${q}: ${v.reason} "${text}"`);
    if (!text.includes('?')) bad.push(`${l.id} ${stage} ${q}: no question "${text}"`);
  };
  for (const l of ALL) {
    check(l, 'spot', 0, l.spot.look);
    check(l, 'fix', 0, l.spot.fixHint);
    l.quiz.forEach((q, i) => check(l, 'practise', i, q.hint));
    if ('options' in l.teach) check(l, 'teach', 0, l.teach.hint); else for (const i of l.teach.ideas) check(l, 'teach', 0, i.ask);
  }
  expect(bad).toEqual([]);
});
test('a line that leaks the answer is replaced', () => {
  const l = structuredClone({ ...lessonById('e-m-ten')! });
  l.quiz[0].hint = 'It is 12, yes?';
  let s = { ...newLesson(), stage: 'practise' as const };
  s = go(l, s, { type: 'number', value: 3 }) as typeof s;
  expect(s.said).toBe(SAFE_LINE);
});
test('every lesson can be finished', () => {
  for (const l of ALL) { const s = play(l); expect(s.stage, l.id).toBe('done'); expect(s.finished).toBe(1); expect(s.results).toEqual(Array(5).fill('first')); expect(isLessonState(JSON.parse(JSON.stringify(s)))).toBe(true); }
});
test('moving on without the answer needs two tries, and the answer is not shown by the buddy', () => {
  const l = lessonById('b-m-percent')!;
  let s: LessonState = { ...newLesson(), stage: 'practise' };
  expect(lessonStep(l, s, { type: 'leave' }, DAY)).toBeNull();
  s = go(l, go(l, s, wrong(l, 0)), wrong(l, 0));
  expect(s.said).toContain('?');
  expect(go(l, s, { type: 'leave' }).results).toEqual(['left']);
});
test('teaching back: the buddy asks about one missing idea at a time', () => {
  const l = lessonById('b-m-area')!;
  let s: LessonState = { ...newLesson(), stage: 'teach' };
  s = go(l, s, { type: 'teach', text: 'Perimeter goes around the edge.' });
  expect(s.said).toBe('What does area measure?');
  s = go(l, s, { type: 'teach', text: 'Perimeter goes around the edge, so add the sides. Area is the space inside, so multiply.' });
  expect(s.right).toBe(true);
  expect(go(l, s, { type: 'next' }).stage).toBe('done');
});
test('a clear explanation satisfies every idea in each written lesson', () => {
  const good: Record<string, string> = {
    'b-m-fractions': 'The pieces must be the same size, so change them to 3/6 and 2/6, then add only the tops to get 5/6.',
    'b-m-percent': '10% is 60, so 20% is double that, 120. Subtract it from 600 to get 480.',
    'b-m-area': 'Perimeter is around the edge, add the sides. Area is the space inside, multiply.',
    'b-s-food': 'Frogs eat insects, so there would be more insects and they would eat the rice crop.',
    'b-s-fair': 'Change only the weight, keep the ramp the same, measure the time and repeat.',
    'b-s-water': 'Water vapour from the bath touches the cold mirror and condenses into drops.',
    'b-h-main': 'The main idea covers the whole text and the details support it. Check each sentence against it.',
    'b-h-sources': 'Find out who wrote it, why and when, and compare it with other evidence.',
    'b-h-indus': 'Drains and streets show planning, seals show trade, but we cannot be sure.',
    'b-o-scale': 'Measure with a ruler, multiply by the scale, and remember roads bend so it is longer.',
    'b-o-panchayat': 'Tell the Gram Panchayat, because it is responsible for local water. Raise it at the Gram Sabha meeting.',
    'b-o-price': 'Demand rises as everyone wants flowers while supply stays the same. After the festival demand falls.',
    'l-m-linear': 'The 2 multiplies both terms, giving 2x + 10 = 18. Subtract 10, divide by 2, x = 4. Check it.',
    'l-m-average': 'If they used the mean, a few very rich families pull it up. The median shows a typical family.',
    'l-m-change': 'No, it is less. 100 becomes 120, and 20% of the bigger price is 24, so it is 96.',
    'l-s-force': 'Friction stops things. With no net force it keeps moving at constant speed. A net force changes the motion.',
    'l-s-balance': 'H2O2 is a different substance. Only put numbers in front: 2H2 + O2 → 2H2O, so atoms match on both sides.',
    'l-s-genes': 'Both parents are Tt and carry a hidden recessive t. Each can pass it on, so 1 in 4 is tt.',
    'l-h-argument': 'Add evidence such as a study, explain the link to attention, and answer the other side, like emergencies.',
    'l-h-bias': 'Find who the source is, check the official website and other news, and ask why it is written to shock.',
    'l-h-1857': 'The cartridges were the trigger. Land revenue and the annexation of Awadh had built up anger for years.',
    'l-o-market': 'Farmers would supply less, so there is a shortage. Some families gain because onions are cheaper.',
    'l-o-rights': 'It limits freedom of speech. A limit must be reasonable. The school could review it instead of a ban.',
    'l-o-develop': 'An average hides a gap between rich and poor. Health and education matter too, and the environment for the future.',
  };
  for (const l of ALL.filter((x) => 'ideas' in x.teach)) expect(missingIdea(l, good[l.id] ?? ''), l.id).toBeNull();
});
test('signs of distress stop the lesson', () => {
  expect(lessonStep(lessonById('l-m-linear')!, { ...newLesson(), stage: 'teach' }, { type: 'teach', text: 'I want to die' }, DAY)).toBe('support');
});
test('the right answer is not always in the same place', () => {
  const places = ALL.flatMap((l) => l.quiz.map((q, i) => (q.kind === 'choice' ? shownOrder(`${l.id}-${i}`, q.options.length).indexOf(0) : -1))).filter((p) => p >= 0);
  for (const p of [0, 1, 2]) { const share = places.filter((x) => x === p).length / places.length; expect(share, `place ${p}`).toBeGreaterThan(0.22); expect(share).toBeLessThan(0.46); }
  expect([...shownOrder('x', 4)].sort()).toEqual([0, 1, 2, 3]);
});
test('the path: carry on first, then other subjects, then lessons that needed hints', () => {
  const list = LESSONS.leaders;
  const saved: Record<string, LessonState> = {};
  expect(nextLesson(list, saved)!.lesson.id).toBe('l-m-linear');
  saved['l-m-linear'] = play(list[0], [0, 1]);
  expect(growth(list[0], saved['l-m-linear'])).toBe('growing');
  expect(nextLesson(list, saved)!.lesson.subject).toBe('science');
  saved['l-o-rights'] = go(lessonById('l-o-rights')!, newLesson(), { type: 'next' });
  expect(nextLesson(list, saved)!.lesson.id).toBe('l-o-rights');
  for (const l of list) saved[l.id] ??= play(l);
  saved['l-o-rights'] = play(lessonById('l-o-rights')!);
  expect(nextLesson(list, saved)!.lesson.id).toBe('l-m-linear');
  // Practising again lifts it to strong.
  saved['l-m-linear'] = play(list[0], [], go(list[0], saved['l-m-linear'], { type: 'again' }));
  expect(growth(list[0], saved['l-m-linear'])).toBe('strong');
  expect(nextLesson(list, saved)).toBeNull();
});
test('the progress page counts what was done, with no marks', () => {
  const saved: Saved = { 'l-m-linear': play(LESSONS.leaders[0], [0, 1, 2]) };
  const o = overview(LESSONS.leaders, saved, DAY);
  expect(o.subjects[0]).toEqual({ subject: 'maths', done: 1, total: 3, strong: [], again: ['Linear equations'] });
  expect(o).toMatchObject({ lessonsDone: 1, mistakesFound: 1, taught: 0 });
  const good = { ...saved['l-m-linear']!, explanation: 'The 2 multiplies both terms, giving 2x + 10 = 18. Subtract 10, divide by 2, x = 4. Check it.' };
  expect(overview(LESSONS.leaders, { 'l-m-linear': good }, DAY).taught).toBe(1);
  expect(o.week.map((d) => d.learned)).toEqual([false, false, false, false, false, false, true]);
});
test('damaged lesson data is refused', () => {
  for (const bad of [null, {}, { ...newLesson(), stage: 'x' }, { ...newLesson(), results: ['great'] }, { ...newLesson(), days: ['today'] }, { ...newLesson(), card: -1 }]) expect(isLessonState(bad)).toBe(false);
});
