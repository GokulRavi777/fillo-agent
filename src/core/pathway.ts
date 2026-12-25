// The learning path and the progress page. Growth is shown in words, never as marks or ranks.
import { missingIdea, SUBJECTS, type Lesson, type LessonState, type Subject } from './lesson';

export type Growth = 'new' | 'started' | 'growing' | 'strong';
export const GROWTH: Record<Growth, string> = { new: 'Not started', started: 'Started', growing: 'Growing', strong: 'Strong' };
export type Saved = Readonly<Record<string, LessonState | undefined>>;

/** Strong: finished, and nearly every practice question was right without a hint. */
export function growth(l: Lesson, s: LessonState | undefined): Growth {
  if (!s || (s.stage === 'learn' && s.card === 0 && !s.finished)) return 'new';
  if (!s.finished) return 'started';
  return s.results.filter((r) => r === 'first').length >= l.quiz.length - 1 ? 'strong' : 'growing';
}
export const finished = (s: LessonState | undefined): boolean => !!s?.finished;

export interface Next { lesson: Lesson; reason: string }
/** What to do next: finish what is open, then the quietest subject, then what needs another look. */
export function nextLesson(all: readonly Lesson[], saved: Saved): Next | null {
  const last = (l: Lesson) => saved[l.id]?.days.at(-1) ?? '';
  const open = all.filter((l) => growth(l, saved[l.id]) === 'started').sort((a, b) => last(b).localeCompare(last(a)))[0];
  if (open) return { lesson: open, reason: 'You started this one. Carry on from where you stopped.' };
  const done = (sub: Subject) => all.filter((l) => l.subject === sub && finished(saved[l.id])).length;
  const fresh = [...SUBJECTS].sort((a, b) => done(a) - done(b)).flatMap((sub) => all.find((l) => l.subject === sub && !finished(saved[l.id])) ?? [])[0];
  if (fresh) return { lesson: fresh, reason: all.some((l) => finished(saved[l.id])) ? 'A subject you have done less of so far.' : 'A good place to begin.' };
  const again = all.filter((l) => growth(l, saved[l.id]) === 'growing').sort((a, b) => last(a).localeCompare(last(b)))[0];
  return again ? { lesson: again, reason: 'You needed hints here last time. Try it again.' } : null;
}

export interface SubjectView { subject: Subject; done: number; total: number; strong: string[]; again: string[] }
export interface Overview {
  subjects: SubjectView[];
  lessonsDone: number;
  mistakesFound: number;
  taught: number;
  /** The last seven days, oldest first. */
  week: { day: string; learned: boolean }[];
}
export function overview(all: readonly Lesson[], saved: Saved, today: string): Overview {
  const states = all.map((l) => saved[l.id]).filter((s): s is LessonState => !!s);
  const days = new Set(states.flatMap((s) => s.days));
  const start = Date.parse(`${today}T00:00:00Z`);
  return {
    subjects: SUBJECTS.map((subject) => {
      const list = all.filter((l) => l.subject === subject);
      const by = (g: Growth) => list.filter((l) => growth(l, saved[l.id]) === g).map((l) => l.title);
      return { subject, done: list.filter((l) => finished(saved[l.id])).length, total: list.length, strong: by('strong'), again: by('growing') };
    }),
    lessonsDone: states.filter((s) => s.finished).length,
    mistakesFound: states.filter((s) => s.finished || ['practise', 'teach', 'done'].includes(s.stage)).length,
    // Counts only explanations that covered every idea.
    taught: all.filter((l) => finished(saved[l.id]) && ('options' in l.teach || missingIdea(l, saved[l.id]!.explanation) === null)).length,
    week: Array.from({ length: 7 }, (_, i) => new Date(start - (6 - i) * 86_400_000).toISOString().slice(0, 10)).map((day) => ({ day, learned: days.has(day) })),
  };
}
/** The phone's own date, not the date in London. */
export const dayOf = (d: Date): string => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
