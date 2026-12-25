import { describe, expect, test } from 'vitest';
import type { Level } from '../mission';
import { SEATS, type Seat } from '../simulation';
import { closest, rehearse } from './director-choice';
import { sigmoid, starterLogit } from './network';
import { features, learn, newModel, predict } from './personal';
import { normalFrom, randomFrom, simStudent } from './simulated-students';
import { STARTERS } from './starters';

// The phase 3 checks. Simulated students only: this shows that training works, not that students learn.
export const checkPrediction = (level: Level) => describe(`on simulated ${level}`, () => {
  const starter = STARTERS[level];
  test('the personal model predicts better than the starter after 20 decisions', () => {
    const random = randomFrom(9001);
    const normal = normalFrom(random);
    const right = { starter: 0, personal: 0 };
    const loss = { starter: 0, personal: 0 };
    let n = 0;
    for (let s = 0; s < 400; s++) {
      const student = simStudent(level, random);
      let m = newModel();
      for (let t = 0; t < 40; t++) {
        const seat = SEATS[Math.floor(random() * 4)];
        const difficulty = normal() * 0.8;
        const help = Math.floor(random() * 3) / 2;
        const held = random() < student.chance(seat, difficulty, help);
        student.practise(seat);
        if (t >= 20) {
          const p = { starter: sigmoid(starterLogit(starter, features(seat, difficulty, help))), personal: predict(starter, m, seat, difficulty, help) };
          for (const k of ['starter', 'personal'] as const) {
            right[k] += Number(p[k] > 0.5 === held);
            loss[k] -= Math.log(held ? p[k] : 1 - p[k]);
          }
          n++;
        }
        m = learn(starter, m, { seat, difficulty, help, held });
      }
    }
    console.log(`${level}, decisions 21-40, predicted correctly: starter ${((100 * right.starter) / n).toFixed(1)}%, personal ${((100 * right.personal) / n).toFixed(1)}% (log loss ${(loss.starter / n).toFixed(3)} and ${(loss.personal / n).toFixed(3)})`);
    expect(right.personal).toBeGreaterThan(right.starter);
    expect(loss.personal).toBeLessThan(loss.starter);
  }, 60_000);
});

export const checkDirector = (level: Level) => describe(`on simulated ${level}`, () => {
  const starter = STARTERS[level];
  test('the Director finds a good fit more often than random choice', () => {
    const rate = (policy: 'random' | 'starter' | 'personal') => {
      const random = randomFrom(4242);
      const normal = normalFrom(random);
      let good = 0;
      let n = 0;
      for (let s = 0; s < 300; s++) {
        const student = simStudent(level, random);
        let m = newModel();
        for (let t = 0; t < 40; t++) {
          const d = Object.fromEntries(SEATS.map((x) => [x, normal() * 0.8])) as Record<Seat, number>;
          const r = rehearse(starter, policy === 'personal' ? m : newModel(), d);
          const pick = policy === 'random' ? r[Math.floor(random() * 12)] : closest(r);
          const p = student.chance(pick.seat, pick.difficulty, pick.help);
          const held = random() < p;
          student.practise(pick.seat);
          if (policy === 'personal') m = learn(starter, m, { ...pick, held });
          if (t >= 20) { n++; if (p >= 0.55 && p <= 0.85) good++; }
        }
      }
      return (100 * good) / n;
    };
    const r = { random: rate('random'), starter: rate('starter'), personal: rate('personal') };
    console.log(`${level}, decisions 21-40, good fit (true chance 55-85%): random ${r.random.toFixed(1)}%, starter ${r.starter.toFixed(1)}%, personal ${r.personal.toFixed(1)}%`);
    expect(r.personal).toBeGreaterThan(r.random);
    expect(r.personal).toBeGreaterThan(r.starter);
  }, 60_000);
});
