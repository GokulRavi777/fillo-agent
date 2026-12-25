import { expect, test } from 'vitest';
import type { Decision, Level } from '../../core/mission';
import { SEATS, type Seat } from '../../core/simulation';
import { ninetyDryDays } from '.';
import { BUILDER_CHOICES } from './builders';
import { JARS } from './explorers';
import { dayWords, framesFor, framesWithout, leadFrames } from './scene';
import { LEAD_NUMBERS } from './shared';

const good = (f: { good: boolean }[]) => f.filter((x) => x.good).length;
const taps = (hill: number, middle: number, lake: number) => ({ hill, middle, lake });
const DECISIONS: Record<'big' | 'small', Record<Seat, Decision[]>> = {
  big: {
    estimator: [{ sendOut: 28800 }, { sendOut: 36000 }, { sendOut: 45000 }],
    investigator: [{ source: 'well', treatment: [] }, { source: 'spring', treatment: ['filter', 'boil'] }],
    builder: BUILDER_CHOICES.builder.map((tank) => ({ tank })),
    advocate: [{ taps: taps(2, 2, 2) }, { taps: taps(1, 3, 2) }, { taps: taps(0, 4, 2) }],
  },
  small: {
    estimator: [{ buckets: 4 }, { buckets: 5 }, { buckets: 7 }],
    investigator: [{ pond: 'clear', clean: true }, { pond: 'cloudy', clean: true }],
    builder: JARS.map((jar) => ({ jar })),
    advocate: [{ share: taps(2, 2, 1) }, { share: taps(1, 3, 1) }],
  },
};

test('the picture always agrees with the result: held means every day is good', () => {
  for (const level of ['explorers', 'builders', 'leaders'] as Level[])
    for (const seat of SEATS)
      for (const d of DECISIONS[level === 'explorers' ? 'small' : 'big'][seat]) {
        const e = ninetyDryDays[level].seats[seat].evaluate(d);
        const f = framesFor(level, seat, d);
        expect(good(f) === f.length, `${level} ${seat} ${JSON.stringify(d)}`).toBe(e.held);
        if (e.daysAdded) expect(good(f) - good(framesWithout(level, seat))).toBe(e.daysAdded);
      }
});
test('the crew alone never manages every day', () => {
  for (const level of ['explorers', 'builders', 'leaders'] as Level[])
    for (const seat of SEATS) expect(good(framesWithout(level, seat))).toBeLessThan(level === 'explorers' ? 10 : 90);
});
test('lead plans: the bigger tank runs out on day 81, the others last', () => {
  expect(leadFrames('tank').findIndex((f) => !f.good) + 1).toBe(81);
  for (const id of ['pipes', 'share']) expect(good(leadFrames(id))).toBe(90);
  expect(dayWords(leadFrames('tank')[80], 'leaders')).toBe('Day 81. There is not enough water.');
});
test('the lead chapter quotes the numbers in the plan', () => {
  expect(LEAD_NUMBERS.averageSupply).toBe(38875);
  expect(Math.round(LEAD_NUMBERS.averageNeed / 100) * 100).toBe(38800);
  expect(LEAD_NUMBERS.noChange).toBe(75);
});

test('the picture, the heading and the crew tell the same story', () => {
  const words = framesFor('explorers', 'estimator', { buckets: 9 }).map((f) => dayWords(f, 'explorers'));
  expect(words.join(' ')).not.toContain('Some families have no water');
  expect(words.at(-1)).toContain('We used too much');
  expect(ninetyDryDays.explorers.seats.investigator.evaluate({ pond: 'clear', clean: true }).contribution).toContain('not safe');
  expect(ninetyDryDays.leaders.seats.investigator.evaluate({ source: 'well', treatment: [] }).contribution).toContain('not safe');
  expect(ninetyDryDays.leaders.seats.builder.evaluate({ tank: 0 }).contribution).toContain('ran short');
});
