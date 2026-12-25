// Pretrains one starter model per level on simulated students and saves it as JSON.
// Run: npm run pretrain
import { writeFileSync } from 'node:fs';
import { features, } from '../src/core/model/personal';
import { trainStarter, type Example } from '../src/core/model/network';
import { normalFrom, randomFrom, simStudent } from '../src/core/model/simulated-students';
import { SEATS } from '../src/core/simulation';
import type { Level } from '../src/core/mission';

const STUDENTS = 2000;
const DECISIONS = 60;
const round = (xs: number[]) => xs.map((v) => Math.round(v * 1e5) / 1e5);

for (const [i, level] of (['explorers', 'builders', 'leaders'] as Level[]).entries()) {
  const random = randomFrom(100 + i);
  const normal = normalFrom(random);
  const data: Example[] = [];
  for (let s = 0; s < STUDENTS; s++) {
    const student = simStudent(level, random);
    for (let t = 0; t < DECISIONS; t++) {
      const seat = SEATS[Math.floor(random() * 4)];
      const difficulty = normal() * 0.8;
      const help = Math.floor(random() * 3) / 2;
      data.push({ x: features(seat, difficulty, help), y: random() < student.chance(seat, difficulty, help) ? 1 : 0 });
      student.practise(seat);
    }
  }
  const net = trainStarter(data, random);
  const file = `src/core/model/starter-${level}.json`;
  writeFileSync(file, JSON.stringify({ w: net.w.map(round), v: round(net.v) }) + '\n');
  console.log(`${file}: trained on ${data.length} simulated decisions`);
}
