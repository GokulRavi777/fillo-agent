// Shared by Leaders and Builders: how each seat's decision is checked and what the simulation says.
import type { AnswerKey, Decision, Evaluation, LeadOutcome, Line, SeatDef } from '../../core/mission';
import {
  AREAS, CREW_PLAN, LEAD, VILLAGE, contribution, run, supply,
  type Area, type PerArea, type Plan, type Seat, type Source, type Treatment, type WaterProblem,
} from '../../core/simulation';

export const AREA_NAMES: PerAreaNames = { hill: 'Hill', middle: 'Middle', lake: 'Lake' };
type PerAreaNames = Record<Area, string>;
export const SOURCE_NAMES: Record<Source, string> = { spring: 'Spring', well: 'Well', borewell: 'Borewell' };
export const TREATMENT_NAMES: Record<Treatment, string> = { filter: 'Sand filter', chlorine: 'Chlorine', boil: 'Boiling' };
const PROBLEM_NAMES: Record<WaterProblem, string> = {
  turbidity: 'cloudiness', germs: 'E. coli germs', nitrate: 'nitrate', fluoride: 'fluoride',
};

/** 36000 → "36,000", the same on every phone. */
export const num = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/** 20.16 → "20.16", 16 → "16". Rounding to whole lakh would hide a plan just over budget. */
export const lakh = (n: number): string => String(Math.round(n * 100) / 100);

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isTaps = (v: unknown): v is PerArea =>
  typeof v === 'object' && v !== null && AREAS.every((a) => isNum((v as PerArea)[a]) && (v as PerArea)[a] >= 0);

/** Turns a checked decision into the part of the plan it changes. */
export function toPlan(seat: Seat, d: Decision): Partial<Plan> {
  switch (seat) {
    case 'estimator': return { sendOut: d.sendOut as number };
    case 'investigator': return { source: d.source as Source, treatment: d.treatment as Treatment[] };
    case 'builder': return { tank: d.tank as number };
    case 'advocate': return { taps: d.taps as PerArea };
  }
}

export function check(seat: Seat, d: Decision): string | null {
  switch (seat) {
    case 'estimator':
      return isNum(d.sendOut) && d.sendOut > 0 && d.sendOut <= 1_000_000 ? null : 'Type how many litres to send each day.';
    case 'investigator':
      return typeof d.source === 'string' && d.source in SOURCE_NAMES && Array.isArray(d.treatment) &&
        d.treatment.every((t) => t in TREATMENT_NAMES)
        ? null : 'Choose where the water should come from.';
    case 'builder':
      return isNum(d.tank) && d.tank >= 0 && d.tank <= 10_000_000 ? null : 'Choose a tank size. Zero means no tank.';
    case 'advocate':
      return isTaps(d.taps) && d.taps.hill + d.taps.middle + d.taps.lake === VILLAGE.taps
        ? null : `Place all ${VILLAGE.taps} taps.`;
  }
}

export function describe(seat: Seat, d: Decision): string {
  switch (seat) {
    case 'estimator': return `Send ${num(d.sendOut as number)} litres a day`;
    case 'investigator': {
      const t = (d.treatment as Treatment[]).map((x) => TREATMENT_NAMES[x].toLowerCase());
      return `${SOURCE_NAMES[d.source as Source]}, ${t.length ? `with ${t.join(' and ')}` : 'with no treatment'}`;
    }
    case 'builder': return d.tank === 0 ? 'No tank' : `A tank for ${num(d.tank as number)} litres`;
    case 'advocate': {
      const t = d.taps as PerArea;
      return `Taps: ${AREAS.map((a) => `${AREA_NAMES[a]} ${t[a]}`).join(', ')}`;
    }
  }
}

const THING: Record<Seat, string> = {
  estimator: 'daily amount', investigator: 'safe source', builder: 'tank', advocate: 'tap plan',
};

function causeOf(seat: Seat, d: Decision): string {
  switch (seat) {
    case 'estimator': {
      const s = d.sendOut as number;
      if (s >= CREW_PLAN.sendOut) return 'too-much';
      return s > (CREW_PLAN.sendOut * (1 - VILLAGE.leak)) ? 'added' : 'leaks';
    }
    case 'investigator': {
      if (d.source === 'well') return 'well';
      if (d.source === 'borewell') return (d.treatment as Treatment[]).length ? 'borewell' : 'part-treated';
      return 'part-treated';
    }
    case 'builder':
      if (d.tank === 0) return 'none';
      return run({ ...CREW_PLAN, tank: d.tank as number }).overBudget ? 'over-budget' : 'small';
    case 'advocate': {
      const t = d.taps as PerArea;
      return t.hill === t.middle && t.middle === t.lake ? 'equal' : 'uneven';
    }
  }
}

export function evaluate(seat: Seat, d: Decision): Evaluation {
  const c = contribution(seat, toPlan(seat, d));
  const r = c.withStudent;
  const held = r.goodDays === VILLAGE.days && !r.overBudget;
  // A plan the village cannot pay for adds nothing.
  const daysAdded = r.overBudget ? 0 : Math.max(0, c.daysAdded);

  const facts: string[] = [];
  if (r.overBudget) facts.push(`This plan costs ₹${lakh(r.cost)} lakh. The village has ₹${VILLAGE.budgetLakh} lakh.`);
  if (r.problems.length) facts.push(`Still over the safe limit: ${r.problems.map((p) => PROBLEM_NAMES[p]).join(' and ')}.`);
  if (r.log[0].short >= 0.5) facts.push(`From day 1, the taps give ${num(r.log[0].short)} litres a day less than people and animals need.`);
  if (r.firstDry !== null && !r.overBudget) facts.push(`The water ran out on day ${r.firstDry}.`);
  for (const a of r.log[0].queue) {
    const h = r.log[0].hours[a];
    facts.push(
      h === Infinity
        ? `${AREA_NAMES[a]} has no tap, so nobody there can fill a bucket.`
        : `${AREA_NAMES[a]} needs ${h.toFixed(1)} hours a day to fill everyone's share. Taps can stay open for ${VILLAGE.tapMaxHours} hours.`,
    );
  }
  if (held) facts.push(`Everyone had enough safe water on all ${VILLAGE.days} days.`);

  const contributionLine = daysAdded > 0
    ? `With your ${THING[seat]}, Neerur had enough safe water for ${daysAdded} more days.`
    : r.problems.length ? NOT_SAFE : 'The village still ran short. Your crew has a question for you.';
  return { held, cause: held ? null : causeOf(seat, d), facts, daysAdded, contribution: contributionLine };
}

/** Water that makes people sick is not the same as too little water. */
export const NOT_SAFE = 'The water was not safe yet. Your crew has a question for you.';

/** Prepared crew questions from CONTENT.md. The Guard must pass all of them. */
export const QUESTIONS: Record<Seat, Record<string, Line>> = {
  estimator: {
    leaks: { speaker: 'Dev', text: 'People at the last tap got less than we sent. What happens to water on its way there?' },
    added: { speaker: 'Zoya', text: 'We sent extra, but a little less than we need still arrives. How much of what we send actually reaches people?' },
    'too-much': { speaker: 'Zoya', text: 'Our tank is emptying faster than I planned. What made you choose that amount?' },
  },
  investigator: {
    well: { speaker: 'Meera', text: 'The water looks clear, but the clinic is worried. Which test result would you look at again?' },
    borewell: { speaker: 'Meera', text: 'We treated it, and one result has not changed. What does each treatment actually remove?' },
    'part-treated': { speaker: 'Dev', text: 'Some families are still getting sick. Which results are still over the limit?' },
  },
  builder: {
    none: { speaker: 'Arun', text: 'We had plenty in the first month and none at the end. What is different about those two times?' },
    small: { speaker: 'Arun', text: 'The tank helped, then it ran out. How could we work out how much we are short by in total?' },
    'over-budget': { speaker: 'Meera', text: 'This tank costs more than we have. What is the least it needs to do?' },
  },
  advocate: {
    equal: { speaker: 'Meera', text: 'Everyone got the same number of taps, but one queue lasts past closing. What is different about that place?' },
    uneven: { speaker: 'Arun', text: 'One area still cannot fill its share in time. How many people share each tap there?' },
  },
};

export const KEYS: Record<Seat, AnswerKey> = {
  estimator: {
    ranges: [[36000, 36290]],
    names: [/\b(?:36|thirty[- ]?six) ?(?:thousand|k|kilo ?lit)/, /\btwice (?:18|eighteen)\b/],
    steps: [
      /(?:divid\w*|÷|\/|split) ?(?:it |that |this |everything |the total )?(?:by )?(?:0?\.8\b|80 ?%|eighty per ?cent|four fifths|zero point eight)/,
      /(?:multipl\w*|times|×|x) ?(?:it |that |this )?(?:by )?(?:1\.25|5\/4|five quarters)/,
      /\badd(?:ing)? (?:25 ?%|a quarter|twenty[- ]?five per ?cent)/,
      /\b(?:forgot|forgotten|missed|ignored|left out|include|remember|account for|allow for)\b[^.?]{0,25}\b(?:leak\w*|water lost|loss(?:es)?|animals)\b/,
      /\bonly (?:80 ?%|eighty per ?cent|four fifths) (?:of [\w ]+ )?(?:arrives|reaches|gets)/,
      /\bleaks? (?:away )?on (?:the|its) way\b/,
    ],
  },
  investigator: {
    ranges: [],
    names: [
      /\b(?:use|choose|pick|take|try|go (?:with|for|back to)|switch to|select|want|need|recommend|suggest)\b[^.?]{0,20}\bspring\b/,
      /\bspring\b[^.?]{0,40}\b(?:is|would be|was|looks) (?:the )?(?:best|safest|right|safe|only|better|correct|answer|one)\b/,
      /\b(?:best|safest|right|correct|only safe|better) (?:source |choice |one |answer )?(?:is|would be) (?:the )?spring\b/,
      /\b(?:use|add|need|try|put|include|with|want)\b[^.?]{0,20}\b(?:filter|chlorine|boil\w*)\b[^.?]{0,15}\b(?:and|plus|then|\+)\b[^.?]{0,15}\b(?:filter|chlorine|boil\w*)\b/,
      /\b(?:should|must|need to|have to|let's|you could|just|also) (?:also )?(?:add|use|boil|filter|chlorinate)\b/,
      /\bspring (?:water )?(?:\+|plus|and|with) (?:a )?(?:sand )?(?:filter|chlorine)/,
    ],
    steps: [
      /\b(?:nitrate|fluoride)\b[^.?]{0,40}\b(?:too high|over|above|cannot be removed|can't be removed|stays|is the problem)\b/,
      /\b(?:nothing|no treatment|none of (?:them|the treatments)|boiling (?:does not|doesn't|won't|cannot)|chlorine (?:does not|doesn't|won't|cannot)|filter (?:does not|doesn't|won't|cannot))\b[^.?]{0,30}\b(?:remove\w*|nitrate|fluoride)\b/,
      /\b(?:avoid|reject|rule out|don't use|do not use) (?:the )?(?:well|borewell)\b/,
    ],
  },
  builder: {
    ranges: [[140250, 200000]],
    names: [/\b(?:one and a half|1 ?1\/2|1½|one point five) lakhs?\b/, /\btwo lakhs? (?:litres?|l\b)/],
    steps: [
      /\b(?:store|save|keep|catch|collect|hold)\b[^.?]{0,25}\b(?:early|extra|spare|surplus|first (?:month|weeks?|days?))\b/,
      /\b(?:build|make|buy|get|need|use|choose) (?:a |an )?(?:much |far )?(?:bigger|larger|huge) tank\b/,
      /\badd (?:up )?(?:all )?(?:the |each |every )?(?:daily |day's )?(?:shortage|shortfall|gap|missing)\w*/,
      /\b(?:from |after |on )day (?:57|58|fifty[- ]?(?:seven|eight))\b/,
      /\baverage (?:hides|is hiding|misleads|is misleading)\b/,
    ],
  },
  advocate: {
    ranges: [],
    names: [
      /\b(?:1|one)\b[ ,:/-]+(?:and )?(?:3|three)\b[ ,:/-]+(?:and )?(?:2|two)\b/,
      /\bhill\b[^.?]{0,12}\b(?:1|one)\b[^.?]{0,25}\bmiddle\b[^.?]{0,12}\b(?:3|three)\b/,
      /\b(?:3|three) (?:taps )?(?:for|in|at|to|near) (?:the )?middle\b/,
      /\bmiddle\b[^.?]{0,20}\b(?:3|three|more|extra|most|another)\b[^.?]{0,6}\btaps?\b/,
      /\bhill\b[^.?]{0,20}\b(?:1|one|fewer|less|only one)\b[^.?]{0,6}\btaps?\b/,
      /\b(?:move|take|give|put|add)\b[^.?]{0,25}\btaps?\b[^.?]{0,25}\b(?:middle|hill|lake)\b/,
      /\bhalf (?:of )?(?:the )?taps\b/,
    ],
    steps: [
      /\b(?:90|ninety) people (?:a|per|for each|to each) tap\b/,
      /\b(?:middle|it) has (?:the )?most people\b/,
      /\bmore people (?:need|means?|should (?:have|get)) more taps\b/,
      /\bdivide (?:the )?people\b/,
    ],
  },
};

export const HINTS: Record<Seat, string> = {
  estimator: 'What do people and animals need before any is lost?',
  investigator: 'Compare one test with its limit.',
  builder: 'Find the day the two lines cross.',
  advocate: 'How many people share one tap in each area?',
};

export const EXAMPLES: Record<Seat, string> = {
  estimator: 'A school needs 90 litres at its taps. Its pipe loses 10%, so out of every 100 litres sent, 90 arrive. The school must send 100 litres. Sending 99 is not enough.',
  investigator: 'A pond has 0.05 mg of lead in each litre. The limit is 0.01, so it is over. Next question: can any treatment we have remove lead? If not, that pond is out.',
  builder: 'A shop sells 10 loaves a day. It bakes 14, 12, 8, then 6. On the last two days it is short by 2 and then 4. That is 6 loaves in total to put aside earlier.',
  advocate: 'Two classes share 3 pumps. One class has 20 children and the other has 40. With 1 pump and 2 pumps, each pump serves 20 children.',
};

export function seatBase(seat: Seat): Pick<SeatDef, 'seat' | 'questions' | 'key' | 'hint' | 'example' | 'reveals' | 'check' | 'describe' | 'evaluate'> {
  return {
    seat,
    questions: QUESTIONS[seat],
    key: KEYS[seat],
    hint: HINTS[seat],
    example: EXAMPLES[seat],
    // The Builder's evidence shows the daily need, which is the Estimator's answer.
    reveals: seat === 'builder' ? ['estimator'] : [],
    check: (d) => check(seat, d),
    describe: (d) => describe(seat, d),
    evaluate: (d) => evaluate(seat, d),
  };
}

// Lead chapter figures, all calculated.
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const V = VILLAGE;
const arrive = (each: number, extra: number) => (V.people.hill + V.people.middle + V.people.lake + extra) * each + V.animals * V.litresPerAnimal;
export const LEAD_NUMBERS = {
  averageSupply: sum(Array.from({ length: V.days }, (_, i) => supply(i + 1))) / V.days,
  averageNeed:
    ((LEAD.fromDay - 1) * CREW_PLAN.sendOut + (V.days - LEAD.fromDay + 1) * (arrive(V.litresPerPerson, LEAD.extraLakePeople) / (1 - V.leak))) / V.days,
  sendNow: arrive(V.litresPerPerson, LEAD.extraLakePeople) / (1 - V.leak),
  sendFixed: arrive(V.litresPerPerson, LEAD.extraLakePeople) / (1 - 0.05),
  noChange: run(CREW_PLAN, LEAD).firstDry,
};

export const LEAD_CHANGES = {
  tank: { ...LEAD, extraTank: 50000 },
  pipes: { ...LEAD, leak: 0.05 },
  share: { ...LEAD, litresPerPerson: 45 },
} as const;

export function leadOutcomes(): LeadOutcome[] {
  const line = (r: ReturnType<typeof run>) =>
    r.firstDry === null
      ? `The water lasted all ${V.days} days. The tank never fell below ${num(Math.floor(r.lowest / 1000) * 1000)} litres.`
      : `The water ran out on day ${r.firstDry}.`;
  const tank = run(CREW_PLAN, LEAD_CHANGES.tank);
  const pipes = run(CREW_PLAN, LEAD_CHANGES.pipes);
  const share = run(CREW_PLAN, LEAD_CHANGES.share);
  return [
    { id: 'tank', title: 'Bigger tank', held: tank.firstDry === null, facts: [line(tank), 'It cost ₹4 lakh.'] },
    { id: 'pipes', title: 'Fix the pipes', held: pipes.firstDry === null, facts: [line(pipes), 'It cost ₹4 lakh. Everyone kept 55 litres.'] },
    { id: 'share', title: 'Smaller shares', held: share.firstDry === null, facts: [line(share), 'It cost nothing. Everyone got 45 litres, which is under the 55-litre minimum.'] },
  ];
}
