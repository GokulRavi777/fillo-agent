// Reference model for "Ninety Dry Days" and "Ten Dry Days". Pure functions, no dependencies.
// Every number in docs/PLAN.md comes from here. Port it to TypeScript and keep the tests.
export const V = {
  days: 90, people: { hill: 90, middle: 270, lake: 120 }, litresPerPerson: 55,
  animals: 80, litresPerAnimal: 30, leak: 0.2,
  springDay1: 50000, springDropPerDay: 250, // litres; the well and borewell use the same yield
  tapLitresPerMinute: 10, tapMaxHours: 9, taps: 6,
  budgetLakh: 20, tankLakhPer100kL: 8, treatmentLakh: 3, tapsLakh: 1,
};
// Real limits from IS 10500: nitrate 45 mg/L, fluoride 1.5 mg/L, turbidity 5 NTU, E. coli 0.
export const SOURCES = {
  spring:   { looks: 'cloudy', turbidity: 18, ecoli: true,  nitrate: 10, fluoride: 0.4 },
  well:     { looks: 'clear',  turbidity: 1,  ecoli: false, nitrate: 80, fluoride: 0.5 },
  borewell: { looks: 'clear',  turbidity: 1,  ecoli: false, nitrate: 12, fluoride: 3.0 },
};
export const CREW_PLAN = { sendOut: 36000, source: 'spring', treatment: ['filter', 'chlorine'], tank: 150000, taps: { hill: 1, middle: 3, lake: 2 } };
// What the crew does when a skill is removed: the tempting mistake for that seat.
export const CREW_WITHOUT = {
  estimator: { sendOut: 28800 },
  investigator: { source: 'well', treatment: ['filter', 'chlorine'] },
  builder: { tank: 0 },
  advocate: { taps: { hill: 2, middle: 2, lake: 2 } },
};
export const supply = d => V.springDay1 - V.springDropPerDay * (d - 1);
export function waterProblems(source, treatment = []) {
  const s = SOURCES[source], has = t => treatment.includes(t), out = [];
  if (s.turbidity > 5 && !has('filter')) out.push('turbidity');
  if (s.ecoli && !has('chlorine') && !has('boil')) out.push('germs');
  if (s.nitrate > 45) out.push('nitrate');     // filter, chlorine and boiling do not remove it
  if (s.fluoride > 1.5) out.push('fluoride');  // same
  return out;
}
export function run(plan, change = {}) {
  // change: { fromDay, extraLakePeople, leak, litresPerPerson, extraTank, scaleSendOut }
  const cost = plan.tank / 100000 * V.tankLakhPer100kL + V.treatmentLakh + V.tapsLakh;
  const cap = plan.tank + (change.extraTank || 0), problems = waterProblems(plan.source, plan.treatment);
  let tank = cap, firstDry = null, dryDays = 0, goodDays = 0, lowest = cap; const log = [];
  for (let d = 1; d <= V.days; d++) {
    const on = change.fromDay && d >= change.fromDay;
    const people = { ...V.people }; if (on) people.lake += change.extraLakePeople || 0;
    const n = people.hill + people.middle + people.lake;
    const each = on && change.litresPerPerson || V.litresPerPerson;
    const leak = on && change.leak !== undefined ? change.leak : V.leak;
    const need = n * each + V.animals * V.litresPerAnimal;            // litres that must arrive
    const send = on ? need / (1 - leak) : plan.sendOut;                // after a change, the crew re-plan the daily amount
    let level = tank + supply(d) - send, sent = send;
    const dry = level < 0; if (dry) { sent = send + level; level = 0; dryDays++; firstDry ??= d; }
    tank = Math.min(level, cap); lowest = Math.min(lowest, tank);
    const short = Math.max(0, need - sent * (1 - leak));
    const hours = Object.fromEntries(Object.keys(people).map(k => [k, plan.taps[k] ? people[k] / plan.taps[k] * each / V.tapLitresPerMinute / 60 : Infinity]));
    const queue = Object.keys(hours).filter(k => hours[k] > V.tapMaxHours);
    const good = short < 0.5 && !problems.length && !queue.length; if (good) goodDays++;
    log.push({ day: d, supply: supply(d), tank, short, dry, queue, hours });
  }
  return { cost, overBudget: cost > V.budgetLakh, problems, firstDry, dryDays, goodDays, lowest, log };
}
// Runs the mission twice: with the student's decision, and with the crew's mistake in that seat.
export function contribution(seat, decision) {
  const withStudent = run({ ...CREW_PLAN, ...decision }), without = run({ ...CREW_PLAN, ...CREW_WITHOUT[seat] });
  return { withStudent, without, daysAdded: withStudent.goodDays - without.goodDays };
}
export const LEAD = { fromDay: 30, extraLakePeople: 60 };
// Explorers: Ten Dry Days
export const BUCKETS = [8, 8, 7, 6, 5, 4, 4, 3, 3, 2];
export function runTen(jar, needPerDay = 5) {
  let j = 0, firstDry = null; const log = BUCKETS.map((b, i) => { j += b - needPerDay; const dry = j < 0; if (dry) { firstDry ??= i + 1; j = 0; } j = Math.min(j, jar); return { day: i + 1, buckets: b, jar: j, dry }; });
  return { firstDry, log };
}
