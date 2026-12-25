// How the Director chooses the gap: rehearse 12 candidates, then pick the one closest to a 70% chance.
import type { Rehearsal } from '../board';
import { HELP_LEVELS } from '../mission';
import { SEATS, type Seat } from '../simulation';
import type { Weights } from './network';
import { predict, type PersonalModel } from './personal';

export const TARGET = 0.7;

export function rehearse(net: Weights, m: PersonalModel, difficulty: Record<Seat, number>): Rehearsal[] {
  return SEATS.flatMap((seat) =>
    HELP_LEVELS.map((help) => ({ seat, help, difficulty: difficulty[seat], p: predict(net, m, seat, difficulty[seat], help) })),
  );
}

/** Seats from most to least comfortable, compared at the same difficulty and help. */
export function rankSeats(net: Weights, m: PersonalModel): Seat[] {
  return [...SEATS].sort((a, b) => predict(net, m, b, 0, 0) - predict(net, m, a, 0, 0));
}

export const closest = (list: readonly Rehearsal[]): Rehearsal =>
  list.reduce((best, c) => (Math.abs(c.p - TARGET) < Math.abs(best.p - TARGET) ? c : best));

/** Chapter 1 uses the two most comfortable seats. Chapter 2 uses the two least comfortable that are still open. */
export function chooseGap(
  chapter: 'chapter1' | 'chapter2', rehearsal: readonly Rehearsal[], ranked: readonly Seat[], closed: readonly Seat[],
): Rehearsal {
  const open = ranked.filter((s) => !closed.includes(s));
  const two = chapter === 'chapter1' ? open.slice(0, 2) : open.slice(-2);
  return closest(rehearsal.filter((c) => two.includes(c.seat)));
}

/** The best help level for a seat the student picked themselves. */
export const helpFor = (rehearsal: readonly Rehearsal[], seat: Seat): Rehearsal =>
  closest(rehearsal.filter((c) => c.seat === seat));
