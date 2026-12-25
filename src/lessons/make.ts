// Short helpers, so lesson files read like lessons.
import type { Lesson, Quiz } from '../core/lesson';
/** A choice. The first option is the right one. */
export const c = (ask: string, options: string[], hint: string, why: string, pic?: string): Quiz => ({ kind: 'choice', ask, options, hint, why, pic });
/** A number. Write the answer as a sum where possible, so code works it out. */
export const n = (ask: string, answer: number, unit: string, hint: string, why: string, pic?: string): Quiz => ({ kind: 'number', ask, answer, unit, hint, why, pic });
export type Draft = Omit<Lesson, 'level' | 'subject'>;
