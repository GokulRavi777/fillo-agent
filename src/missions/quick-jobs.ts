// The quick jobs themselves: four kinds, three sizes, three levels, fresh numbers every time.
import type { AnswerKey, Card, Decision, Level, Line } from '../core/mission';
import { randomFrom } from '../core/model/simulated-students';
import type { MakeJob, QuickJob, Tier } from '../core/quick';
import { LIMITS } from '../core/simulation';
import { DRINK_NOTE } from './ninety-dry-days/explorers';
import { SAFETY_NOTE } from './ninety-dry-days/leaders';
import { EXAMPLES, HINTS, KEYS, num } from './ninety-dry-days/shared';

type Random = () => number;
const pick = <T,>(r: Random, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
const between = (r: Random, lo: number, hi: number, step = 1): number => lo + step * Math.floor(r() * (Math.floor((hi - lo) / step) + 1));
function shuffle<T>(r: Random, xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const key = (ranges: AnswerKey['ranges'], from?: AnswerKey): AnswerKey => ({ ranges, names: from?.names ?? [], steps: from?.steps ?? [] });
const amount = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const some = (n: number, one: string, many = `${one}s`): string => `${num(n)} ${n === 1 ? one : many}`;
const HELD = 'It worked. Everyone has enough.';
const say = (speaker: Line['speaker'], text: string): Line => ({ speaker, text });

// Estimator: how much to send, sometimes through a leaking pipe.
function estimator(level: Level, tier: Tier, r: Random): QuickJob {
  const place = pick(r, ['school', 'clinic', 'hostel', 'market']);
  if (level === 'explorers') {
    const a = between(r, 2 + tier, 3 + tier);
    const b = between(r, 1 + tier, 2 + tier);
    const total = a + b;
    return {
      seat: 'estimator', title: 'Counter', maxWords: 20, story: 'More families are here today.', question: 'Each family needs one bucket. How many buckets?',
      cards: [{ id: 'a', title: 'Families', lines: [`${a} families live near the hill.`, `${some(b, 'family lives', 'families live')} near the lake.`] }],
      input: { kind: 'number', label: 'Buckets', unit: 'buckets' }, hint: 'Count one group, then keep counting.', example: 'Two cats and one more cat. One, two, three.',
      key: key([[total, total]]),
      judge: (d) => {
        const n = amount(d.value);
        if (n === null || n === 0) return null;
        return { held: n === total, facts: [n === total ? 'Every family has a bucket.' : n < total ? 'Some families have no water.' : 'Some buckets are left over.'],
          question: n < total ? say('Dev', 'Someone has no water. Shall we count again?') : say('Zoya', 'Some buckets had no family. Shall we count again?') };
      },
    };
  }
  const loss = tier === 0 ? 0 : tier === 1 ? pick(r, [20, 50]) : pick(r, [10, 20, 25]);
  const keep = 100 - loss;
  // People come in steps of 180, so every pipe loss gives a whole number of litres.
  const people = between(r, 180, 900, 180);
  const each = pick(r, [40, 50, 60]);
  const animals = tier === 1 ? 0 : between(r, 18, 90, 18);
  const drink = pick(r, [20, 30]);
  const need = people * each + animals * drink;
  const send = (need * 100) / keep;
  const top = Math.floor(send * 1.02);
  const lines = [`${num(people)} people use the ${place}. Each needs ${each} litres a day.`];
  if (animals) lines.push(`There are also ${animals} animals. Each needs ${drink} litres a day.`);
  if (loss) lines.push(level === 'builders' ? `1 litre in every ${100 / loss} leaks out of the pipe.` : `The pipe loses ${loss}% of the water sent through it.`);
  else lines.push('The pipe is new and does not leak.');
  const wrong = loss ? [need, Math.round(need * (1 + loss / 100))] : [people * each, need + people * drink];
  return {
    seat: 'estimator', title: 'Estimator', maxWords: 45, story: `The ${place} needs water every day.`, question: 'How many litres must be sent each day?',
    cards: [{ id: 'a', title: 'What we know', lines }],
    input: level === 'builders' ? { kind: 'choice', options: [send, ...wrong].sort((a, b) => a - b).map((n) => ({ id: String(n), label: `${num(n)} litres` })) }
      : { kind: 'number', label: 'Litres to send each day', unit: 'litres' },
    hint: loss ? 'What is needed at the taps, before any is lost?' : 'Who needs water, and how much does each one need?',
    example: EXAMPLES.estimator, key: key([[send, top]], KEYS.estimator),
    judge: (d) => {
      const n = amount(level === 'builders' ? Number(d.choice ?? NaN) : d.value);
      if (n === null || n === 0) return null;
      const arrives = Math.round((n * keep) / 100);
      const held = n >= send && n <= top;
      if (held) return { held, facts: [HELD], question: SAFE };
      return arrives < need
        ? { held, facts: [`${num(need - arrives)} litres a day are missing at the taps.`], question: say('Dev', loss ? 'People at the last tap got less than we sent. What happens to water on its way there?' : 'Some of us are still thirsty. Who or what have we counted so far?') }
        : { held, facts: ['There is far more water than anyone uses, and the store empties early.'], question: say('Zoya', 'Our store is emptying faster than I planned. What made you choose that amount?') };
    },
  };
}

// Investigator: which source can be made safe with a sand filter and chlorine?
function investigator(level: Level, tier: Tier, r: Random): QuickJob {
  if (level === 'explorers') {
    const names = shuffle(r, ['Red pond', 'Blue pond', 'Green pond']).slice(0, tier === 0 ? 2 : 3);
    const good = names[0];
    // How a pond looks is random, so neither clear nor cloudy ever becomes a sign of good water.
    const lines = shuffle(r, names.map((n, i) => `${n}: looks ${r() < 0.5 ? 'cloudy' : 'clear'}. ${i === 0 ? 'Good after cleaning.' : 'Still bad after cleaning.'}`));
    const low = good.toLowerCase();
    return {
      seat: 'investigator', title: 'Water checker', maxWords: 20, story: `We found new ponds. ${DRINK_NOTE}`, question: 'Which pond can we use, if we clean it?',
      cards: [{ id: 'a', title: 'Pond cards', lines }], input: { kind: 'choice', options: [...names].sort().map((n) => ({ id: n, label: n })) },
      hint: 'Read the card for each pond.', example: 'A red apple can be bad inside. We look at the card, not only the colour.',
      key: { ranges: [], names: [new RegExp(`\\b${low}\\b`)], steps: [] },
      judge: (d) => {
        if (typeof d.choice !== 'string' || !names.includes(d.choice)) return null;
        const held = d.choice === good;
        return { held, facts: [held ? 'The water is good now.' : 'The water made people feel sick.'], question: say('Meera', 'What does the card for this pond say?') };
      },
    };
  }
  const names = shuffle(r, ['North pond', 'Old well', 'Canal', 'Deep pump']).slice(0, 3);
  // Larger tiers sit closer to the limits, so a quick glance is not enough.
  const over = (limit: number) => (tier === 0 ? limit * 2 : tier === 1 ? limit * 1.4 : limit * 1.1);
  const under = (limit: number) => (tier === 0 ? limit * 0.2 : tier === 1 ? limit * 0.6 : limit * 0.9);
  const one = (n: number) => String(Math.round(n * 10) / 10);
  const tests = names.map((name, i) => ({
    // Cloudiness and germs are random, so they never point to the answer.
    name, turbidity: r() < 0.5 ? between(r, 9, 22) : between(r, 1, 4), ecoli: r() < 0.5,
    nitrate: i === 1 ? over(LIMITS.nitrate) : under(LIMITS.nitrate), fluoride: i === 2 ? over(LIMITS.fluoride) : under(LIMITS.fluoride),
  }));
  const good = names[0];
  const cards: Card[] = shuffle(r, tests).map((t) => ({
    id: t.name, title: t.name,
    lines: [`${level === 'builders' ? 'Cloudiness' : 'Turbidity'}: ${t.turbidity} (limit ${LIMITS.turbidity})`, `E. coli: ${t.ecoli ? 'found' : 'none'} (limit: none)`, `Nitrate: ${one(t.nitrate)} (limit ${LIMITS.nitrate})`, `Fluoride: ${one(t.fluoride)} (limit ${LIMITS.fluoride})`],
  }));
  return {
    seat: 'investigator', title: 'Investigator', maxWords: 45, story: `A nearby village has a sand filter and chlorine, and three places to get water. ${SAFETY_NOTE}`,
    question: 'Which source can they make safe?', cards: [...cards, { id: 'treat', title: 'Treatments', lines: ['A sand filter removes cloudiness.', 'Chlorine kills germs.', 'Neither removes nitrate or fluoride.'] }],
    input: { kind: 'choice', options: [...names].sort().map((n) => ({ id: n, label: n })) }, hint: HINTS.investigator, example: EXAMPLES.investigator,
    key: { ranges: [], names: [new RegExp(`\\b${good.toLowerCase()}\\b`)], steps: KEYS.investigator.steps },
    judge: (d) => {
      const t = tests.find((x) => x.name === d.choice);
      if (!t) return null;
      const held = t.name === good;
      return { held, facts: [held ? 'After treatment, every result is within its limit.' : `After treatment, one result is still over its limit: ${t.nitrate > LIMITS.nitrate ? 'nitrate' : 'fluoride'}.`],
        question: say('Meera', 'We treated it, and one result has not changed. What does each treatment actually remove?') };
    },
  };
}

/** Plays the days with an empty store at the start. Returns the first day it runs short, or null. */
export function firstShort(supply: readonly number[], need: number, size: number): number | null {
  let kept = 0;
  for (const [i, s] of supply.entries()) {
    kept += s - need;
    if (kept < 0) return i + 1;
    kept = Math.min(kept, size);
  }
  return null;
}

// Builder: how big must the store be?
function builder(level: Level, tier: Tier, r: Random): QuickJob {
  const young = level === 'explorers';
  const unit = young ? 1 : level === 'builders' ? 100 : 1000;
  const need = young ? 3 : between(r, 4, 8);
  const days = young ? 4 : 4 + tier;
  let supply: number[] = [];
  let min = 0;
  // Rainy starts and dry ends. The largest size has one extra swing in the middle.
  do {
    const early = Math.ceil(days / 2);
    supply = Array.from({ length: days }, (_, i) => (i < early ? need + between(r, 1, young ? 2 : 4) : need - between(r, 1, young ? 2 : 3)));
    if (tier === 2) supply[early] = need + 1;
    min = 1;
    while (min < 40 && firstShort(supply, need, min) !== null) min++;
  } while (min >= 40 || min < 2);
  const max = young ? min + 1 : Math.ceil(min * 1.5);
  const total = supply.map((s) => s * unit);
  const lines = total.map((s, i) => `Day ${i + 1}: ${young ? some(s, 'bucket') : `${num(s)} litres`}`);
  const sizes = [...new Set([0, Math.max(1, Math.floor(min / 2)), min])];
  return {
    seat: 'builder', title: young ? 'Jar maker' : 'Builder', maxWords: young ? 20 : 45,
    story: young ? 'Some days have lots of water. Some have less.' : `A farm uses ${num(need * unit)} litres every day. Its stream changes from day to day. The store starts empty.`,
    question: young ? 'We need three buckets every day. Which jar will help?' : `How big must the store be? The farm can pay for ${num(max * unit)} litres at most.`,
    cards: [{ id: 'a', title: 'Water each day', lines }],
    input: level === 'leaders' ? { kind: 'number', label: 'Size of the store in litres', unit: 'litres' }
      : { kind: 'choice', options: sizes.map((n) => ({ id: String(n * unit), label: n ? `Holds ${num(n * unit)}${young ? '' : ' litres'}` : young ? 'No jar' : 'No store' })) },
    hint: young ? 'Look at the last days. Is there enough water?' : 'On which days is there less than the farm needs?', example: young ? 'You get four grapes, then none. Keep two, and you have some for later.' : EXAMPLES.builder,
    key: key([[min * unit, max * unit]], KEYS.builder),
    judge: (d) => {
      const n = amount(level === 'leaders' ? d.value : Number(d.choice ?? NaN));
      if (n === null) return null;
      const short = firstShort(total, need * unit, n);
      if (n > max * unit) return { held: false, facts: ['The farm cannot pay for a store this big.'], question: say('Meera', 'This costs more than we have. What is the least it needs to do?') };
      return { held: short === null, facts: [short === null ? HELD : `The water ran out on day ${short}.`],
        question: young ? say('Arun', 'We had lots of water before. Where did it go?') : n === 0 ? say('Arun', 'We had plenty at the start and too little later. What is different about those two times?') : say('Arun', 'The store helped, then it ran out. How could we work out how much we are short by in total?') };
    },
  };
}

// Advocate: share so that nobody is left out. Equal is never the answer.
function advocate(level: Level, tier: Tier, r: Random): QuickJob {
  const young = level === 'explorers';
  const places = shuffle(r, ['North', 'South', 'East', 'West']).slice(0, tier === 0 ? 2 : 3);
  let right: number[];
  do right = places.map(() => between(r, 1, young ? 3 : 3 + (tier === 2 ? 1 : 0)));
  while (new Set(right).size === 1);
  const total = right.reduce((a, b) => a + b, 0);
  const most = young ? 1 : pick(r, [40, 50, 60]);
  // Harder jobs do not fill the last tap, so a plain division is not enough.
  const people = right.map((n) => (young ? n : n * most - (tier === 0 ? 0 : between(r, 1, Math.floor(most / 2) - 1))));
  const thing = young ? 'buckets' : 'taps';
  return {
    seat: 'advocate', title: young ? 'Sharer' : 'Advocate', maxWords: young ? 20 : 45,
    story: young ? 'Share the water so it is fair.' : `A town has ${total} new taps. One tap can serve ${most} people a day at most.`,
    question: young ? 'Each family needs one bucket. Who gets how many?' : 'How many taps should each area get?',
    cards: [{ id: 'a', title: 'Who lives where', lines: places.map((p, i) => (young ? `${p}: ${people[i]} ${people[i] === 1 ? 'family' : 'families'}` : `${p}: ${people[i]} people`)) }],
    input: { kind: 'share', total, thing, places }, hint: young ? 'Count the families in each place.' : HINTS.advocate, example: young ? 'One nest has two birds. One nest has one bird. Two worms go to the first nest, and one to the other.' : EXAMPLES.advocate,
    key: { ranges: [], names: [/\b(?:give|move|add|put)\b[^.?]{0,25}\b(?:north|south|east|west)\b/, /\b(?:north|south|east|west)\b[^.?]{0,20}\b(?:needs|should|more|fewer)\b/], steps: KEYS.advocate.steps },
    judge: (d) => {
      const s = d.share as number[] | undefined;
      if (!Array.isArray(s) || s.length !== places.length || !s.every((n) => Number.isInteger(n) && n >= 0) || s.reduce((a, b) => a + b, 0) !== total) return null;
      const short = places.filter((_, i) => s[i] < right[i]);
      const equal = new Set(s).size === 1;
      return { held: short.length === 0, facts: short.length ? short.map((p) => (young ? `${p} is still thirsty.` : `The queue at ${p} lasts past closing time.`)) : [HELD],
        question: young ? say('Meera', 'Someone is still thirsty. Who lives there?') : equal ? say('Meera', 'Everyone got the same number of taps, but one queue lasts past closing. What is different about that place?') : say('Arun', 'One area still cannot fill its share in time. How many people share each tap there?') };
    },
  };
}
const SAFE = say('Dev', 'What could we check next?');

export const makeJob: MakeJob = (level, seat, tier, seed) => {
  const r = randomFrom(seed);
  return { estimator, investigator, builder, advocate }[seat](level, tier, r);
};
export type { Decision };
