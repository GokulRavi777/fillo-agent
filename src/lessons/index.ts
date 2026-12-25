import type { Lesson, Subject } from '../core/lesson';
import type { Level } from '../core/mission';
import { builders } from './builders';
import { explorers } from './explorers';
import { leaders } from './leaders';
import type { Draft } from './make';

const join = (level: Level, set: Record<Subject, Draft[]>): Lesson[] =>
  (Object.keys(set) as Subject[]).flatMap((subject) => set[subject].map((d) => ({ ...d, level, subject })));
/** In path order within each subject. */
export const LESSONS: Record<Level, readonly Lesson[]> = { explorers: join('explorers', explorers), builders: join('builders', builders), leaders: join('leaders', leaders) };
export const lessonById = (id: string): Lesson | undefined => Object.values(LESSONS).flat().find((l) => l.id === id);
