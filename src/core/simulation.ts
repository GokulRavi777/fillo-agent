// Village simulation for "Ninety Dry Days" and "Ten Dry Days". Pure functions, no dependencies.
// Ported from reference/simulation.mjs. Do not change the numbers without asking Vishali.

export type Seat = 'estimator' | 'investigator' | 'builder' | 'advocate';
export type Area = 'hill' | 'middle' | 'lake';
export type Source = 'spring' | 'well' | 'borewell';
export type Treatment = 'filter' | 'chlorine' | 'boil';
export type WaterProblem = 'turbidity' | 'germs' | 'nitrate' | 'fluoride';
export type PerArea = Record<Area, number>;

export interface Plan {
  /** Litres sent into the pipes each day. */
  sendOut: number;
  source: Source;
  treatment: readonly Treatment[];
  /** Tank size in litres. */
  tank: number;
  taps: PerArea;
}
export interface Change {
  fromDay?: number;
  extraLakePeople?: number;
  leak?: number;
  litresPerPerson?: number;
  extraTank?: number;
}
export interface DayLog {
  day: number;
  supply: number;
  tank: number;
  /** Litres missing at the taps, after leaks. */
  short: number;
  dry: boolean;
  /** Areas whose taps cannot serve everyone within opening hours. */
  queue: Area[];
  hours: PerArea;
}
export interface RunResult {
  /** Lakh rupees. */
  cost: number;
  overBudget: boolean;
  problems: WaterProblem[];
  firstDry: number | null;
  dryDays: number;
  /** Days with enough safe water for everyone. */
  goodDays: number;
  lowest: number;
  log: DayLog[];
}

export const SEATS: readonly Seat[] = ['estimator', 'investigator', 'builder', 'advocate'];
export const AREAS: readonly Area[] = ['hill', 'middle', 'lake'];

export const VILLAGE = {
  days: 90,
  people: { hill: 90, middle: 270, lake: 120 } as PerArea,
  litresPerPerson: 55,
  animals: 80,
  litresPerAnimal: 30,
  leak: 0.2,
  springDay1: 50000,
  springDropPerDay: 250, // litres; the well and borewell use the same yield
  tapLitresPerMinute: 10,
  tapMaxHours: 9,
  taps: 6,
  budgetLakh: 20,
  tankLakhPer100kL: 8,
  treatmentLakh: 3,
  tapsLakh: 1,
} as const;

/** Limits from IS 10500. E. coli must be absent. */
export const LIMITS = { turbidity: 5, nitrate: 45, fluoride: 1.5 } as const;

export interface SourceTest {
  looks: 'cloudy' | 'clear';
  turbidity: number;
  ecoli: boolean;
  nitrate: number;
  fluoride: number;
}
export const SOURCES: Record<Source, SourceTest> = {
  spring: { looks: 'cloudy', turbidity: 18, ecoli: true, nitrate: 10, fluoride: 0.4 },
  well: { looks: 'clear', turbidity: 1, ecoli: false, nitrate: 80, fluoride: 0.5 },
  borewell: { looks: 'clear', turbidity: 1, ecoli: false, nitrate: 12, fluoride: 3.0 },
};

export const CREW_PLAN: Plan = {
  sendOut: 36000,
  source: 'spring',
  treatment: ['filter', 'chlorine'],
  tank: 150000,
  taps: { hill: 1, middle: 3, lake: 2 },
};

/** What the crew does when a skill is removed: the tempting mistake for that seat. */
export const CREW_WITHOUT: Record<Seat, Partial<Plan>> = {
  estimator: { sendOut: 28800 },
  investigator: { source: 'well', treatment: ['filter', 'chlorine'] },
  builder: { tank: 0 },
  advocate: { taps: { hill: 2, middle: 2, lake: 2 } },
};

export const supply = (day: number): number =>
  VILLAGE.springDay1 - VILLAGE.springDropPerDay * (day - 1);

export function waterProblems(source: Source, treatment: readonly Treatment[] = []): WaterProblem[] {
  const test = SOURCES[source];
  const has = (t: Treatment) => treatment.includes(t);
  const out: WaterProblem[] = [];
  if (test.turbidity > LIMITS.turbidity && !has('filter')) out.push('turbidity');
  if (test.ecoli && !has('chlorine') && !has('boil')) out.push('germs');
  // Filter, chlorine and boiling do not remove nitrate or fluoride.
  if (test.nitrate > LIMITS.nitrate) out.push('nitrate');
  if (test.fluoride > LIMITS.fluoride) out.push('fluoride');
  return out;
}

export function run(plan: Plan, change: Change = {}): RunResult {
  const V = VILLAGE;
  const cost = (plan.tank / 100000) * V.tankLakhPer100kL + V.treatmentLakh + V.tapsLakh;
  const capacity = plan.tank + (change.extraTank ?? 0);
  const problems = waterProblems(plan.source, plan.treatment);

  let tank = capacity;
  let lowest = capacity;
  let firstDry: number | null = null;
  let dryDays = 0;
  let goodDays = 0;
  const log: DayLog[] = [];

  for (let day = 1; day <= V.days; day++) {
    const changed = change.fromDay !== undefined && day >= change.fromDay;
    const people: PerArea = { ...V.people };
    if (changed) people.lake += change.extraLakePeople ?? 0;
    const each = changed ? (change.litresPerPerson ?? V.litresPerPerson) : V.litresPerPerson;
    const leak = changed ? (change.leak ?? V.leak) : V.leak;

    // Litres that must arrive at the taps.
    const need = (people.hill + people.middle + people.lake) * each + V.animals * V.litresPerAnimal;
    // After a change, the crew re-plan the daily amount.
    const send = changed ? need / (1 - leak) : plan.sendOut;

    let level = tank + supply(day) - send;
    let sent = send;
    const dry = level < 0;
    if (dry) {
      sent = send + level;
      level = 0;
      dryDays++;
      firstDry ??= day;
    }
    tank = Math.min(level, capacity);
    lowest = Math.min(lowest, tank);

    const short = Math.max(0, need - sent * (1 - leak));
    const hoursFor = (a: Area) =>
      plan.taps[a] ? ((people[a] / plan.taps[a]) * each) / V.tapLitresPerMinute / 60 : Infinity;
    const hours: PerArea = { hill: hoursFor('hill'), middle: hoursFor('middle'), lake: hoursFor('lake') };
    const queue = AREAS.filter((a) => hours[a] > V.tapMaxHours);

    if (short < 0.5 && problems.length === 0 && queue.length === 0) goodDays++;
    log.push({ day, supply: supply(day), tank, short, dry, queue, hours });
  }
  return { cost, overBudget: cost > V.budgetLakh, problems, firstDry, dryDays, goodDays, lowest, log };
}

export interface Contribution {
  withStudent: RunResult;
  without: RunResult;
  daysAdded: number;
}
/** Runs the mission twice: with the student's decision, and with the crew's mistake in that seat. */
export function contribution(seat: Seat, decision: Partial<Plan>): Contribution {
  const withStudent = run({ ...CREW_PLAN, ...decision });
  const without = run({ ...CREW_PLAN, ...CREW_WITHOUT[seat] });
  return { withStudent, without, daysAdded: withStudent.goodDays - without.goodDays };
}

export const LEAD = { fromDay: 30, extraLakePeople: 60 } as const satisfies Change;

// Explorers: Ten Dry Days
export const BUCKETS: readonly number[] = [8, 8, 7, 6, 5, 4, 4, 3, 3, 2];
export interface TenDay {
  day: number;
  buckets: number;
  jar: number;
  dry: boolean;
}
export function runTen(jarSize: number, needPerDay = 5): { firstDry: number | null; log: TenDay[] } {
  let jar = 0;
  let firstDry: number | null = null;
  const log = BUCKETS.map((buckets, i): TenDay => {
    const day = i + 1;
    jar += buckets - needPerDay;
    const dry = jar < 0;
    if (dry) {
      firstDry ??= day;
      jar = 0;
    }
    jar = Math.min(jar, jarSize);
    return { day, buckets, jar, dry };
  });
  return { firstDry, log };
}
