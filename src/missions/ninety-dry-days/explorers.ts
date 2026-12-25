// Explorers (6 to 9): Ten Dry Days. Short sentences that work when read aloud. No typing.
import { NOT_SAFE } from './shared';
import type { AnswerKey, Decision, Evaluation, LevelDef, SeatDef } from '../../core/mission';
import { AREAS, BUCKETS, runTen, type PerArea, type Seat } from '../../core/simulation';

export const FAMILIES: PerArea = { hill: 1, middle: 3, lake: 1 };
export const NEED = 5;
export const JARS = [0, 3, 6, 10] as const;
export const DRINK_NOTE = 'In real life, only drink water a grown-up says is safe.';

/** Days on which every family had good water, out of 10. */
const jarDays = (jar: number) => runTen(jar, NEED).log.filter((d) => !d.dry).length;
const DAYS = BUCKETS.length;

function result(held: boolean, cause: string, facts: string[], days: number, without: number): Evaluation {
  const daysAdded = Math.max(0, days - without);
  return {
    held,
    cause: held ? null : cause,
    facts,
    daysAdded,
    contribution: held ? 'You helped! Everyone has water today.' : cause === 'clear' || cause === 'dirty' ? NOT_SAFE : 'The village still ran short. Your crew has a question for you.',
  };
}

const EVAL: Record<Seat, (d: Decision) => Evaluation> = {
  estimator: (d) => {
    const n = d.buckets as number;
    const held = n === NEED;
    const facts = held
      ? ['Every family got a bucket.']
      : n < NEED ? [n === NEED - 1 ? 'One family got no water.' : 'Some families got no water.'] : ['We used too much water. The jar ran out early.'];
    return result(held, n < NEED ? 'few' : 'many', facts, held ? DAYS : 0, 0);
  },
  investigator: (d) => {
    const held = d.pond === 'cloudy' && d.clean === true;
    const facts = held ? ['The water is good now. Everyone can drink.'] : ['The water made people feel sick.'];
    return result(held, d.pond === 'clear' ? 'clear' : 'dirty', facts, held ? DAYS : 0, 0);
  },
  builder: (d) => {
    const jar = d.jar as number;
    const { firstDry } = runTen(jar, NEED);
    const facts = [firstDry === null ? 'Everyone had water every day.' : `The water ran out on day ${firstDry}.`];
    return result(firstDry === null, jar === 0 ? 'none' : 'small', facts, jarDays(jar), jarDays(0));
  },
  advocate: (d) => {
    const s = d.share as PerArea;
    const short = AREAS.filter((a) => s[a] < FAMILIES[a]);
    const names = { hill: 'Hill', middle: 'Middle', lake: 'Lake' };
    const facts = short.length ? short.map((a) => `${names[a]} is still thirsty.`) : ['Every family got a bucket.'];
    return result(short.length === 0, short.includes('middle') ? 'middle' : short.includes('hill') ? 'hill' : 'lake', facts, short.length ? 0 : DAYS, 0);
  },
};

const CHECK: Record<Seat, (d: Decision) => string | null> = {
  estimator: (d) => (typeof d.buckets === 'number' && d.buckets > 0 ? null : 'Tap to count the buckets.'),
  investigator: (d) => (d.pond === 'clear' || d.pond === 'cloudy' ? null : 'Tap a pond.'),
  builder: (d) => (typeof d.jar === 'number' && d.jar >= 0 ? null : 'Tap a jar.'),
  advocate: (d) => {
    const s = d.share as PerArea | undefined;
    return s && AREAS.every((a) => typeof s[a] === 'number' && s[a] >= 0) && s.hill + s.middle + s.lake === NEED ? null : 'Share all the buckets.';
  },
};

const SAY: Record<Seat, (d: Decision) => string> = {
  estimator: (d) => `${d.buckets} buckets a day`,
  investigator: (d) => `The ${d.pond} pond, ${d.clean ? 'cleaned' : 'not cleaned'}`,
  builder: (d) => (d.jar === 0 ? 'No jar' : `A jar for ${d.jar} buckets`),
  advocate: (d) => {
    const s = d.share as PerArea;
    return `Hill ${s.hill}, Middle ${s.middle}, Lake ${s.lake}`;
  },
};

const KEY: Record<Seat, AnswerKey> = {
  estimator: { ranges: [[5, 5]], names: [], steps: [/\bbehind the tree\b/, /\b(?:one|a) more (?:family|bucket)\b/, /\bfour (?:and|plus) one\b/] },
  investigator: {
    ranges: [],
    names: [/\b(?:use|choose|pick|take|try|tap|clean)\b[^.?]{0,20}\bcloudy\b/, /\bcloudy (?:pond|one|water)?\b[^.?]{0,20}\b(?:is|gets) (?:good|safe|best|right|better)\b/],
    steps: [/\bclear (?:pond|one|water)?\b[^.?]{0,20}\b(?:is|stays) (?:bad|not safe|unsafe)\b/, /\bclean the\b/],
  },
  builder: { ranges: [[10, 10]], names: [/\b(?:big|biggest|largest|bigger) jar\b/], steps: [/\b(?:save|keep|store)\b[^.?]{0,20}\b(?:extra|early|first|water)\b/] },
  advocate: {
    ranges: [],
    names: [/\b(?:1|one)[ ,]+(?:3|three)[ ,]+(?:and )?(?:1|one)\b/, /\b(?:3|three) (?:buckets )?(?:for|to) middle\b/, /\bmiddle\b[^.?]{0,15}\b(?:3|three|more)\b/, /\bgive middle\b/],
    steps: [/\b(?:3|three) families\b/],
  },
};

const seat = (id: Seat, rest: Omit<SeatDef, 'seat' | 'key' | 'check' | 'describe' | 'evaluate'>): SeatDef => ({
  ...rest, seat: id, key: KEY[id], check: CHECK[id], describe: SAY[id], evaluate: EVAL[id],
});

export const explorers: LevelDef = {
  mission: 'ninety-dry-days',
  level: 'explorers',
  title: 'Ten Dry Days',
  intro: ['It will not rain for ten days.', 'The crew must share the water.', 'One helper is missing. It is you!'],
  opening: {
    text: 'Two squirrels have the same nuts. One eats them all early. One stores some. Who has nuts on the last cold day?',
    choices: [
      { id: 'early', label: 'The one that eats early', picture: 'squirrel-eats' },
      { id: 'saves', label: 'The one that stores some', picture: 'squirrel-stores' },
    ],
  },
  closing: {
    text: 'Two children get the same sweets for a week. One eats them all early. One keeps some. Who has a sweet on the last day?',
    choices: [
      { id: 'early', label: 'The one that eats early', picture: 'child-eats' },
      { id: 'saves', label: 'The one that keeps some', picture: 'child-keeps' },
    ],
  },
  warmup: [
    { situation: 'There is no food left at lunch. What do you look at first?', options: { estimator: 'Count the plates', investigator: 'Look for clues', builder: 'See where food goes', advocate: 'See who is hungry' } },
    { situation: 'A plant is sad. What do you look at first?', options: { estimator: 'How much water it gets', investigator: 'Try one new thing', builder: 'Sun, water and soil', advocate: 'Who looks after it' } },
    { situation: 'The bus is late. What do you look at first?', options: { estimator: 'Count the minutes', investigator: 'Look for clues', builder: 'See where it stops', advocate: 'See who is waiting' } },
    { situation: 'Your team is losing. What do you look at first?', options: { estimator: 'Count the goals', investigator: 'Watch the other team', builder: 'See how we pass', advocate: 'Ask how friends feel' } },
  ],
  seats: {
    estimator: seat('estimator', {
      title: 'Counter', owner: 'Meera',
      job: 'Count the buckets we need.',
      question: 'Each family needs one bucket a day. How many buckets?',
      cards: [{ id: 'families', title: 'The families', visual: 'families', lines: ['Look for every family.', 'Each family needs one bucket.'] }],
      difficulty: -0.3,
      hint: 'Touch each family as you count.',
      example: 'Two cats need one fish each. One, two. That is two fish.',
      without: { speaker: 'Zoya', text: 'We counted fast. We think it is four.' },
      questions: {
        few: { speaker: 'Dev', text: 'One family has no water. Shall we count again?' },
        many: { speaker: 'Zoya', text: 'Some buckets had no family. Shall we count again?' },
      },
      reveals: [],
    }),
    investigator: seat('investigator', {
      title: 'Water checker', owner: 'Arun',
      job: 'Find water that is good to drink.',
      question: 'Which pond is good to drink from?',
      cards: [{ id: 'ponds', title: 'Two ponds', visual: 'ponds', lines: ['Clear pond: bad, even after cleaning.', 'Cloudy pond: good after cleaning.'] }],
      note: DRINK_NOTE,
      difficulty: 0,
      hint: 'Read the card for each pond.',
      example: 'A red apple can be bad inside. We look at the card, not only the colour.',
      without: { speaker: 'Dev', text: 'We picked the pond that looks clean.' },
      questions: {
        clear: { speaker: 'Meera', text: 'It looks clean. What does the card say?' },
        dirty: { speaker: 'Dev', text: 'People feel sick. What does the card say?' },
      },
      reveals: [],
    }),
    builder: seat('builder', {
      title: 'Jar maker', owner: 'Zoya',
      job: 'Pick a jar to save water.',
      question: 'Which jar will help us on all ten days?',
      cards: [{ id: 'buckets', title: 'Water each day', visual: 'buckets', lines: ['We get lots of water first. Then we get less.', 'We need five buckets every day.'] }],
      difficulty: 0.2,
      hint: 'Look at the last days. Is there enough water?',
      example: 'You get four grapes, then none. Keep two, and you have some for later.',
      without: { speaker: 'Meera', text: 'We have lots of water today. We did not get a jar.' },
      questions: {
        none: { speaker: 'Arun', text: 'We had lots of water before. Where did it go?' },
        small: { speaker: 'Arun', text: 'The jar helped, then it was empty. How much water did not fit?' },
      },
      reveals: ['estimator'],
    }),
    advocate: seat('advocate', {
      title: 'Sharer', owner: 'Dev',
      job: 'Share the water so it is fair.',
      question: 'Share the five buckets. Who gets how many?',
      cards: [{ id: 'areas', title: 'Where families live', visual: 'areas', lines: ['Hill has one family.', 'Middle has three families.', 'Lake has one family.'] }],
      difficulty: -0.2,
      hint: 'Each family needs one bucket.',
      example: 'One nest has two birds. One nest has one bird. Two worms go to the first nest, and one to the other.',
      without: { speaker: 'Arun', text: 'We gave two to Hill, two to Middle and one to Lake.' },
      questions: {
        middle: { speaker: 'Meera', text: 'Middle is still thirsty. Who lives there?' },
        hill: { speaker: 'Meera', text: 'Hill is still thirsty. Who lives there?' },
        lake: { speaker: 'Meera', text: 'Lake is still thirsty. Who lives there?' },
      },
      reveals: ['estimator'],
    }),
  },
  lead: null,
  leadOptional: false,
  maxWords: 20,
  writes: false,
};
