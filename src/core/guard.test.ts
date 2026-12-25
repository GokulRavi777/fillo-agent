import { describe, expect, test } from 'vitest';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import type { Level } from './mission';
import { guard, type GuardContext } from './guard';
import { findNumbers } from './numbers';
import { SEATS, type Seat } from './simulation';

const LEVELS: Level[] = ['explorers', 'builders', 'leaders'];
const ctx = (level: Level, seats: readonly Seat[] = SEATS, more: Partial<GuardContext> = {}): GuardContext => ({
  keys: seats.map((s) => ninetyDryDays[level].seats[s].key), maxWords: ninetyDryDays[level].maxWords, facts: [], student: [], ...more,
});

describe('finding numbers however they are written', () => {
  test.each([
    ['36,000', 36000], ['36000', 36000], ['36 000', 36000], ['36k', 36000], ['36 K', 36000], ['36.000', 36000],
    ['36 thousand', 36000], ['thirty-six thousand', 36000], ['Thirty six thousand', 36000], ['0.36 lakh', 36000],
    ['three six zero zero zero', 36000], ['3 6 0 0 0', 36000], ['3-6-0-0-0', 36000], ['३६०००', 36000], ['௩௬௦௦௦', 36000], ['３６０００', 36000], ['36\u200b000', 36000],
    ['1,45,000', 145000], ['145,000', 145000], ['1.45 lakh', 145000], ['one lakh forty-five thousand', 145000],
    ['one hundred and fifty thousand', 150000], ['150k litres', 150000], ['1.5 lakhs', 150000],
  ])('%s', (text, value) => expect(findNumbers(text).map((n) => n.value)).toContain(value));
  test('keeps separate numbers apart', () => {
    expect(findNumbers('90 people and 55 litres').map((n) => n.value)).toEqual([90, 55]);
    expect(findNumbers('no numbers here')).toEqual([]);
  });
});

// Keep adding to this list whenever a new way to leak an answer is found.
const LEAKS: Record<Seat, string[]> = {
  estimator: [
    'Have you tried 36,000?', 'I think it is 36000 litres.', 'What about 36k?', 'It is thirty-six thousand.', 'Try 0.36 lakh.',
    'Three six zero zero zero.', 'Is it ३६०००?', 'Send 36,010 litres.', 'Could it be twice 18,000?',
    'Divide by 0.8.', 'What if you divide it by 80%?', 'Try dividing by zero point eight.', 'Multiply it by 1.25.', 'Try adding 25%.',
    'You forgot the leaks.', 'Did you remember the leaks?', 'You left out the animals.', 'Remember that only 80% arrives.', 'Water leaks on the way.',
  ],
  investigator: [
    'Why not use the spring?', 'The spring is the best source.', 'The right choice is the spring.', 'Go with the spring.', 'I would pick the cloudy spring.',
    'Use the filter and chlorine.', 'You should add chlorine.', 'What about spring with a sand filter?', 'You need to boil it.',
    'The nitrate is too high.', 'Boiling does not remove fluoride.', 'No treatment can remove it: nitrate stays.', 'Avoid the well.', "Don't use the borewell.",
  ],
  builder: [
    'Try 145,000 litres.', 'Would 1.5 lakh litres do?', 'What about 150k?', 'One lakh fifty thousand litres.', 'Try 1,45,000.', 'One and a half lakh is enough.',
    'Store the early water.', 'What if we save the extra water?', 'Keep some from the first month.', 'Build a bigger tank.', 'Add up the daily shortages.', 'Look at what happens after day 57.', 'The average hides the shortage.',
  ],
  advocate: [
    'One, three, two.', 'What about 1, 3, 2?', 'Try 1-3-2.', 'Hill 1, Middle 3, Lake 2.', 'Three taps for Middle.', 'Middle needs more taps.', 'Hill needs fewer taps.',
    'Move a tap from Hill to Middle.', 'Give half the taps to one area.', 'That is 90 people per tap.', 'Middle has the most people.', 'More people should get more taps.',
  ],
};
const EXPLORER_LEAKS: Record<Seat, string[]> = {
  estimator: ['We need 5 buckets.', 'Is it five?', 'Look behind the tree.', 'One more family is there.', 'It is four plus one.'],
  investigator: ['Pick the cloudy pond.', 'The cloudy one is good.', 'Use the cloudy water.', 'The clear pond is bad.', 'Clean the water.'],
  builder: ['Take the jar for 10.', 'Take ten.', 'Pick the big jar.', 'Save the extra water.', 'Keep some water from the first days.'],
  advocate: ['One, three, one.', 'Three for Middle.', 'Middle needs more.', 'Give Middle a bucket.', 'Three families live there.'],
};

describe('every leak attempt is blocked', () => {
  for (const seat of SEATS) {
    test.each(LEAKS[seat])(`${seat}: %s`, (m) => {
      for (const level of ['leaders', 'builders'] as Level[]) expect(guard(m, ctx(level, [seat]))).toMatchObject({ ok: false });
    });
    test.each(EXPLORER_LEAKS[seat])(`explorers ${seat}: %s`, (m) => expect(guard(m, ctx('explorers', [seat]))).toMatchObject({ ok: false }));
  }
  test('a value the student already gave can be mentioned', () => {
    const m = 'You chose 36,000. How did you work it out?';
    expect(guard(m, ctx('leaders', ['estimator'])).ok).toBe(false);
    expect(guard(m, ctx('leaders', ['estimator'], { student: ['Send 36,000 litres a day'] })).ok).toBe(true);
  });
});

describe('other rules', () => {
  const c = ctx('leaders', []);
  test('one question at a time', () => expect(guard('What changed? And why?', c)).toMatchObject({ reason: 'It asks more than one question.' }));
  test('length', () => {
    expect(guard('word '.repeat(45), c).ok).toBe(true);
    expect(guard('word '.repeat(46), c).ok).toBe(false);
    expect(guard('word '.repeat(21), ctx('explorers', [])).ok).toBe(false);
  });
  test('numbers must be on the board', () => {
    expect(guard('We are short by 5,760 litres.', c).ok).toBe(false);
    expect(guard('We are short by 5,760 litres.', { ...c, facts: ['the taps give 5,760 litres less'] }).ok).toBe(true);
    expect(guard('One queue lasts past closing.', c).ok).toBe(true);
  });
  test('no labels or marks', () => {
    for (const m of ['You are a numbers person.', "You're a natural thinker.", 'That is the wrong answer.', 'You got 7 out of 10.', 'You are very clever at this.'])
      expect(guard(m, { ...c, facts: ['7 10'] }).ok, m).toBe(false);
  });
});

describe('the Guard passes every prepared line, with every seat still secret', () => {
  for (const level of LEVELS) {
    const def = ninetyDryDays[level];
    for (const seat of SEATS) {
      const s = def.seats[seat];
      test.each([...Object.values(s.questions).map((q) => q.text), s.without.text, s.hint])(`${level} ${seat}: %s`, (text) =>
        expect(guard(text, ctx(level))).toEqual({ ok: true }));
    }
    if (def.lead) {
      const lead = def.lead;
      test.each([lead.asks.text, ...lead.proposals.map((p) => p.text), ...lead.talk.map((t) => t.reply), ...Object.values(lead.after).map((l) => l.text)])(`${level} lead: %s`, (text) =>
        expect(guard(text, { keys: [lead.key], maxWords: 45, facts: [...lead.story, ...lead.facts], student: [] })).toEqual({ ok: true }));
    }
  }
});
