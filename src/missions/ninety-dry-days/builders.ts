// Builders (10 to 13): same village and answers, with more guidance.
import type { LevelDef } from '../../core/mission';
import { LEAD, SAFETY_NOTE, WARMUP, leaders } from './leaders';

const s = leaders.seats;
/** Builders tasks are easier than the Leaders versions. */
const easier = (d: number) => d - 0.5;

export const BUILDER_CHOICES = {
  estimator: [28800, 34560, 36000],
  builder: [0, 36000, 100000, 150000],
} as const;

export const STARTERS = ['I chose this because ', 'I worked out that ', 'I noticed that '];

export const builders: LevelDef = {
  mission: 'ninety-dry-days',
  level: 'builders',
  title: 'Ninety Dry Days',
  intro: [
    'Neerur is a village with 90 dry days ahead. A crew of four computer helpers is planning its water.',
    'One seat on the crew is empty. They cannot finish without you.',
    'The crew ask questions, but they never tell you the answer.',
  ],
  opening: { text: 'A water tank gets enough water for the whole term, but it is empty in the last week. What might have happened?' },
  closing: { text: 'A shop makes enough money in a year, but in August it has none left for rent. What might have happened?' },
  warmup: WARMUP,
  seats: {
    estimator: {
      ...s.estimator,
      cards: [
        { id: 'people', title: 'People', lines: ['480 people live in Neerur.', 'Each person needs 55 litres a day.'] },
        { id: 'animals', title: 'Animals', lines: ['There are 80 farm animals.', 'Each animal needs 30 litres a day.'] },
        { id: 'pipes', title: 'Pipes', lines: ['1 litre in every 5 leaks away before it reaches the taps.'] },
      ],
      question: 'Work it out first. How many litres must we send each day?',
      difficulty: easier(s.estimator.difficulty),
    },
    investigator: {
      ...s.investigator,
      cards: [
        {
          id: 'tests', title: 'Water tests', visual: 'tests',
          lines: [
            'Spring: cloudy. Cloudiness 18 (over). Germs found (over). Nitrate 10 (under). Fluoride 0.4 (under).',
            'Well: clear. Cloudiness 1 (under). No germs. Nitrate 80 (over). Fluoride 0.5 (under).',
            'Borewell: clear. Cloudiness 1 (under). No germs. Nitrate 12 (under). Fluoride 3.0 (over).',
          ],
        },
        { id: 'treatments', title: 'Treatments', lines: ['A sand filter takes out cloudiness.', 'Chlorine or boiling kills germs.', 'None of them takes out nitrate or fluoride.'] },
      ],
      note: SAFETY_NOTE,
      question: 'Which water should we use, and how do we make it safe?',
      difficulty: easier(s.investigator.difficulty),
    },
    builder: {
      ...s.builder,
      question: 'How big should the water tank be?',
      difficulty: easier(s.builder.difficulty),
    },
    advocate: {
      ...s.advocate,
      question: 'Put the 6 taps on the map. Why is that fair?',
      difficulty: easier(s.advocate.difficulty),
    },
  },
  lead: LEAD,
  leadOptional: true,
  maxWords: 45,
  writes: true,
};
