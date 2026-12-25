// Turns a simulation result into pictures: one frame for each day.
import type { Decision, Level } from '../../core/mission';
import {
  AREAS, BUCKETS, CREW_PLAN, CREW_WITHOUT, VILLAGE, run, runTen,
  type Area, type PerArea, type RunResult, type Seat,
} from '../../core/simulation';
import { FAMILIES, NEED } from './explorers';
import { LEAD_CHANGES, toPlan } from './shared';

export interface Frame {
  day: number;
  /** Water coming from the source, 0 to 1. */
  supply: number;
  /** How full the storage is, 0 to 1. Null when there is none. */
  tank: number | null;
  /** Areas where some people go without. */
  thirsty: Area[];
  /** Areas with a queue past closing time. */
  queue: Area[];
  sick: boolean;
  newFamilies: boolean;
  /** Explorers only: more buckets go out than there are families. */
  tooMany?: boolean;
  good: boolean;
}

function fromRun(r: RunResult, capacity: number, newFrom: number | null): Frame[] {
  return r.log.map((d) => {
    const thirsty = d.short >= 0.5 ? [...AREAS] : AREAS.filter((a) => d.hours[a] === Infinity);
    const sick = r.problems.length > 0;
    return {
      day: d.day, supply: d.supply / VILLAGE.springDay1, tank: capacity ? d.tank / capacity : null, thirsty, queue: d.queue, sick,
      newFamilies: newFrom !== null && d.day >= newFrom, good: !thirsty.length && !d.queue.length && !sick,
    };
  });
}

function tenFrames(seat: Seat, d: Decision): Frame[] {
  const buckets = seat === 'estimator' ? (d.buckets as number) : NEED;
  const jar = seat === 'builder' ? (d.jar as number) : 10;
  const share = seat === 'advocate' ? (d.share as PerArea) : null;
  const sick = seat === 'investigator' && !(d.pond === 'cloudy' && d.clean === true);
  return runTen(jar, buckets).log.map((day): Frame => {
    let thirsty: Area[] = [];
    if (day.dry) thirsty = [...AREAS];
    else if (buckets < NEED) thirsty = buckets === NEED - 1 ? ['middle'] : [...AREAS];
    else if (share) thirsty = AREAS.filter((a) => share[a] < FAMILIES[a]);
    return { day: day.day, supply: day.buckets / BUCKETS[0], tank: jar ? day.jar / jar : null, thirsty, queue: [], sick, newFamilies: false, tooMany: buckets > NEED, good: !thirsty.length && !sick };
  });
}

/** What the crew does in Ten Dry Days when a helper is missing. */
const TEN_WITHOUT: Record<Seat, Decision> = {
  estimator: { buckets: 4 }, investigator: { pond: 'clear', clean: true }, builder: { jar: 0 }, advocate: { share: { hill: 2, middle: 2, lake: 1 } },
};

export function framesFor(level: Level, seat: Seat, d: Decision): Frame[] {
  if (level === 'explorers') return tenFrames(seat, d);
  const plan = { ...CREW_PLAN, ...toPlan(seat, d) };
  return fromRun(run(plan), plan.tank, null);
}
/** The same days without the student: the crew's own mistake. */
export function framesWithout(level: Level, seat: Seat): Frame[] {
  if (level === 'explorers') return tenFrames(seat, TEN_WITHOUT[seat]);
  const plan = { ...CREW_PLAN, ...CREW_WITHOUT[seat] };
  return fromRun(run(plan), plan.tank, null);
}
export function leadFrames(id: string): Frame[] {
  const change = LEAD_CHANGES[id as keyof typeof LEAD_CHANGES];
  const extra = 'extraTank' in change ? change.extraTank : 0;
  return fromRun(run(CREW_PLAN, change), CREW_PLAN.tank + extra, change.fromDay);
}

/** One sentence for the day on screen, also read by TalkBack. */
export function dayWords(f: Frame, level: Level): string {
  const names = { hill: 'Hill', middle: 'Middle', lake: 'Lake' };
  if (f.sick) return `Day ${f.day}. People feel sick from the water.`;
  if (f.tooMany) return `Day ${f.day}. ${f.thirsty.length ? 'We used too much, and the jar is empty.' : 'Some buckets are left over.'}`;
  if (f.thirsty.length === 3) return `Day ${f.day}. ${level === 'explorers' ? 'Some families have no water.' : 'There is not enough water.'}`;
  if (f.thirsty.length) return `Day ${f.day}. ${f.thirsty.map((a) => names[a]).join(' and ')} is short of water.`;
  if (f.queue.length) return `Day ${f.day}. The queue at ${f.queue.map((a) => names[a]).join(' and ')} is still there at closing time.`;
  return `Day ${f.day}. Everyone has water.`;
}
