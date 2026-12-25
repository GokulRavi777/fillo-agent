// Leaders (14 to 18). All student-facing text for this level is in this file and shared.ts.
import type { LeadDef, LevelDef } from '../../core/mission';
import { LEAD_NUMBERS as N, leadOutcomes, num, seatBase } from './shared';

export const WARMUP: LevelDef['warmup'] = [
  {
    situation: 'The school canteen runs out of food on Fridays.',
    options: {
      estimator: 'How many meals are made and eaten',
      investigator: 'What is different about Fridays',
      builder: 'How food moves from Monday to Friday',
      advocate: 'Who misses lunch',
    },
  },
  {
    situation: 'A plant in the classroom is dying.',
    options: {
      estimator: 'How much water it gets',
      investigator: 'Test one change at a time',
      builder: 'How light, water and soil work together',
      advocate: 'Who looks after it, and what they need',
    },
  },
  {
    situation: 'The bus is always late.',
    options: {
      estimator: 'Time each part of the trip',
      investigator: 'Check what happens on days it is on time',
      builder: 'Find where one delay causes the next',
      advocate: 'Ask who is affected most',
    },
  },
  {
    situation: 'Your team is losing a game.',
    options: {
      estimator: 'Count where points are lost',
      investigator: 'Watch for what the other team does',
      builder: 'See how the players work together',
      advocate: 'Ask how each player feels',
    },
  },
];

export const SAFETY_NOTE =
  'This is a made-up village. Never test or drink water from a real source because of this game.';

export const LEAD: LeadDef = {
  story: [
    'It is day 30. Sixty people arrive from a flooded village and settle near Lake.',
    `If nothing changes, the water now runs out on day ${N.noChange}.`,
    'There is ₹4 lakh left. The crew disagree about what to do, so this time you lead.',
  ],
  facts: [
    `Average supply over the ${90} days: ${num(N.averageSupply)} litres a day.`,
    `Average need over the ${90} days, with the new families: about ${num(Math.round(N.averageNeed / 100) * 100)} litres a day.`,
    `From day 30, ${num(N.sendNow)} litres must be sent each day. With leaks at 5%, it would be about ${num(N.sendFixed)}.`,
    'Pipes leak 20% now. The minimum share is 55 litres a person. A share of 45 is 10 litres less.',
    'Money left: ₹4 lakh. The season ends on day 90.',
  ],
  proposals: [
    { id: 'tank', speaker: 'Zoya', title: 'Bigger tank', text: 'Average supply is 38,875 litres and average need is about 38,800. We have enough. A bigger tank makes us safe.' },
    { id: 'pipes', speaker: 'Arun', title: 'Fix the pipes', text: 'For the same ₹4 lakh, we can cut leaks from 20% to 5%.' },
    { id: 'share', speaker: 'Meera', title: 'Smaller shares', text: 'Give everyone 45 litres instead of 55. It costs nothing.' },
  ],
  asks: { speaker: 'Dev', text: 'I have no plan of my own. Who would feel each choice most?' },
  talk: [
    { id: 'z1', to: 'Zoya', ask: 'How sure are you?', reply: 'Very sure. Average supply is higher than average need. What else is there to know?' },
    { id: 'z2', to: 'Zoya', ask: 'When does most of the water come?', reply: 'Mostly in the first weeks. But my average covers the whole season, so I am not worried.' },
    { id: 'a1', to: 'Arun', ask: 'How much water would it save?', reply: `We would send about ${num(N.sendFixed)} litres a day, not ${num(N.sendNow)}.` },
    { id: 'a2', to: 'Arun', ask: 'What could go wrong?', reply: 'It uses all the money we have left. If something else breaks, we cannot pay for it.' },
    { id: 'm1', to: 'Meera', ask: 'Is 45 litres enough?', reply: 'It is 10 litres under the minimum. People could drink and cook, but washing would be harder.' },
    { id: 'm2', to: 'Meera', ask: 'How long would it last?', reply: 'Every day from day 30 to day 90.' },
    { id: 'd1', to: 'Dev', ask: 'Who should we think about first?', reply: 'The new families have just lost their homes. The people already here gave up space for them. Both will live with what you choose.' },
  ],
  hint: 'Look at the last month on the graph, as well as the whole season.',
  question: 'Which plan do you choose, and why? What would you say to the people who disagree?',
  after: {
    tank: { speaker: 'Dev', text: "Zoya's average was right, and the water still ran out. What can an average hide?" },
    pipes: { speaker: 'Dev', text: 'The water lasted, and all our money is spent. What would you say to Zoya about her average?' },
    share: { speaker: 'Dev', text: 'The water lasted, and everyone had less than the minimum. How would you explain that to a family near Lake?' },
  },
  key: {
    ranges: [],
    names: [
      /\b(?:choose|pick|go with|vote for|support|best (?:plan|choice|option) is)\b[^.?]{0,20}\b(?:arun|pipes?|zoya|tank|meera|smaller share)/,
      /\b(?:arun|zoya|meera)(?:'s)?(?: plan| idea)? (?:is|was) (?:right|wrong|best|correct|mistaken)\b/,
    ],
    steps: [/\b(?:tank|zoya's plan|zoya's idea) (?:will not|won't|does not|doesn't|cannot|can't) (?:work|last|help|be enough)\b/],
  },
  outcomes: leadOutcomes,
};

export const leaders: LevelDef = {
  mission: 'ninety-dry-days',
  level: 'leaders',
  title: 'Ninety Dry Days',
  intro: [
    'Neerur is a village with 90 dry days ahead. A crew of four AI agents must plan its water with ₹20 lakh.',
    'They cannot finish, because one seat on the crew is empty. That seat is yours.',
    'The crew are computer characters. They ask questions, but they never give you the answer.',
  ],
  opening: { text: "A hostel's water tank gets more water in a term than the students use. It still runs dry in the last week. How could that happen?" },
  closing: { text: 'A shop earns more in a year than it spends. In August it cannot pay its rent. How could that happen?' },
  warmup: WARMUP,
  seats: {
    estimator: {
      ...seatBase('estimator'),
      title: 'Estimator',
      owner: 'Meera',
      job: 'Work out how much water the village needs.',
      question: 'How many litres must be sent out each day?',
      cards: [
        { id: 'people', title: 'People', lines: ['480 people live in Neerur.', 'Each person needs 55 litres a day.'] },
        { id: 'animals', title: 'Animals', lines: ['There are 80 farm animals.', 'Each animal needs 30 litres a day.'] },
        { id: 'pipes', title: 'Pipes', lines: ['Pipes lose 20% of the water sent through them.'] },
      ],
      difficulty: 0.4,
      without: { speaker: 'Zoya', text: 'Without an Estimator, we just added up what everyone uses and sent that much.' },
    },
    investigator: {
      ...seatBase('investigator'),
      title: 'Investigator',
      owner: 'Arun',
      job: 'Find water that is safe to drink.',
      question: 'Which source should we use, and how should we treat it?',
      cards: [
        {
          id: 'tests', title: 'Water tests', visual: 'tests',
          lines: [
            'Spring: cloudy. Turbidity 18, E. coli found, nitrate 10, fluoride 0.4.',
            'Well: clear. Turbidity 1, no E. coli, nitrate 80, fluoride 0.5.',
            'Borewell: clear. Turbidity 1, no E. coli, nitrate 12, fluoride 3.0.',
          ],
        },
        { id: 'limits', title: 'Safe limits', lines: ['Turbidity: 5 NTU at most.', 'E. coli: none.', 'Nitrate: 45 mg/L at most.', 'Fluoride: 1.5 mg/L at most.', 'These limits are from the Indian drinking water standard, IS 10500.'] },
        { id: 'treatments', title: 'Treatments', lines: ['A sand filter removes cloudiness.', 'Chlorine or boiling kills germs.', 'None of them removes nitrate or fluoride.', 'All three sources give the same amount of water.'] },
      ],
      note: SAFETY_NOTE,
      difficulty: 0.2,
      without: { speaker: 'Dev', text: 'Without an Investigator, we picked the water that looks clearest. It comes from the well.' },
    },
    builder: {
      ...seatBase('builder'),
      title: 'Builder',
      owner: 'Zoya',
      job: 'Decide how much water the village can store.',
      question: 'How many litres should the storage tank hold?',
      cards: [
        { id: 'graph', title: 'Water from the source', visual: 'supply-graph', lines: ['Day 1 gives 50,000 litres. Each day gives 250 litres less than the day before.', 'The village must send out 36,000 litres every day.'] },
        { id: 'tank', title: 'Tank', lines: ['The tank starts full on day 1.', 'Water that does not fit in the tank is lost.', 'Every 100,000 litres of tank costs ₹8 lakh.'] },
        { id: 'budget', title: 'Money', lines: ['The village has ₹20 lakh.', 'Treatment costs ₹3 lakh and taps cost ₹1 lakh.'] },
      ],
      difficulty: 0.7,
      without: { speaker: 'Meera', text: 'Without a Builder, we looked at the average. There is enough water on average, so we planned no tank.' },
    },
    advocate: {
      ...seatBase('advocate'),
      title: 'Advocate',
      owner: 'Dev',
      job: 'Make sure the plan is fair to everyone.',
      question: 'Where should the 6 taps go, and why is that fair?',
      cards: [
        { id: 'areas', title: 'Three areas', visual: 'areas', lines: ['Hill: 90 people.', 'Middle: 270 people.', 'Lake: 120 people.'] },
        { id: 'taps', title: 'Taps', lines: ['There are 6 taps.', 'Each tap fills 10 litres a minute.', 'Taps can stay open for 9 hours a day at most.', 'Each person needs 55 litres a day.'] },
      ],
      difficulty: 0,
      without: { speaker: 'Arun', text: 'Without an Advocate, we gave every area the same number of taps. Equal sounds fair.' },
    },
  },
  lead: LEAD,
  leadOptional: false,
  maxWords: 45,
  writes: true,
};
