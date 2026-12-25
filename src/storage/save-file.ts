// The save file moves one player to another phone. It is only made when someone asks for it.
// A file from outside is untrusted, so every part is checked before anything is saved.
import type { Game } from '../core/engine';
import { isLessonState, type LessonState } from '../core/lesson';
import type { Level } from '../core/mission';
import type { PersonalModel } from '../core/model/personal';
import { tidyName } from '../core/pin';
import { SEATS } from '../core/simulation';
import { addPlayer, allProgress, loadLessons, saveLesson, saveProgress, type Db, type Player, type Progress } from './repo';

export const FORMAT = 'fillo-agent-save';
export const MAX_FILE_CHARS = 5_000_000;
const LEVELS: Level[] = ['explorers', 'builders', 'leaders'];
const STAGES = ['opening', 'warmup', 'chapter1', 'chapter2', 'lead', 'closing', 'report'];

export interface SaveFile {
  format: typeof FORMAT;
  version: 1;
  avatar: string;
  level: Level;
  progress: Progress[];
  /** Missing in files made before version 1.2. The PIN is never put in a file. */
  name?: string;
  lessons?: Record<string, LessonState>;
}
export function exportPlayer(db: Db, player: Player): string {
  const file: SaveFile = { format: FORMAT, version: 1, avatar: player.avatar, level: player.level, progress: allProgress(db, player.id), name: player.name, lessons: loadLessons(db, player.id) };
  return JSON.stringify(file);
}

type Obj = Record<string, unknown>;
const obj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): v is string => typeof v === 'string';
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const list = (v: unknown, ok: (x: unknown) => boolean): boolean => Array.isArray(v) && v.every(ok);
const seat = (v: unknown): boolean => SEATS.includes(v as never);
const line = (v: unknown): boolean => obj(v) && str(v.speaker) && str(v.text);
const orNull = (v: unknown, ok: (x: unknown) => boolean): boolean => v === null || ok(v);

function isModel(v: unknown): v is PersonalModel {
  const seats = (x: unknown) => obj(x) && SEATS.every((s) => num(x[s]) && Math.abs(x[s] as number) <= 1);
  return obj(v) && seats(v.start) && seats(v.corrections) &&
    list(v.weights, num) && (v.weights as unknown[]).length === 6 &&
    list(v.history, (h) => obj(h) && seat(h.seat) && num(h.difficulty) && num(h.help) && typeof h.held === 'boolean');
}
const isAttempt = (a: unknown): boolean =>
  obj(a) && obj(a.decision) && str(a.explanation) && typeof a.held === 'boolean' && orNull(a.cause, str) && num(a.daysAdded) && str(a.contribution) && list(a.facts, str);
const isChapter = (c: unknown): boolean =>
  obj(c) && seat(c.seat) && [0, 0.5, 1].includes(c.help as number) && ['seat_offered', 'working', 'running', 'result', 'done'].includes(c.phase as string) &&
  str(c.offer) && line(c.without) && list(c.attempts, isAttempt) && orNull(c.question, line) && typeof c.hintOpened === 'boolean' &&
  // Phases that show a result need one.
  (['seat_offered', 'working'].includes(c.phase as string) || (c.attempts as unknown[]).length > 0);
const isLead = (l: unknown): boolean =>
  obj(l) && ['offered', 'working', 'result'].includes(l.phase as string) && line(l.asks) && list(l.talk, (t) => obj(t) && str(t.id) && line(t.line)) &&
  orNull(l.choice, (c) => ['tank', 'pipes', 'share'].includes(c as string)) && str(l.explanation) && orNull(l.question, line) && str(l.reply) && typeof l.hintOpened === 'boolean' &&
  (l.phase !== 'result' || l.choice !== null);

const EVENT: Record<string, (e: Obj) => boolean> = {
  student_decision: (e) => str(e.seat) && obj(e.decision) && str(e.summary) && str(e.explanation),
  sim_result: (e) => str(e.seat) && list(e.facts, str),
  agent_draft: (e) => ['scout', 'director', 'crew', 'mirror'].includes(e.agent as string) && str(e.text) && num(e.attempt) && list(e.read, str),
  guard_verdict: (e) => ['pass', 'retry', 'replaced'].includes(e.verdict as string) && orNull(e.reason, str),
  agent_message: (e) => ['scout', 'director', 'crew', 'mirror'].includes(e.agent as string) && orNull(e.speaker, str) && str(e.text),
  seat_opened: (e) => seat(e.seat) && [0, 0.5, 1].includes(e.help as number) && list(e.rehearsal, obj),
  seat_swapped: (e) => seat(e.from) && seat(e.to),
  model_updated: (e) => num(e.decisions),
};
function isGame(v: unknown, level: Level): v is Game {
  if (!obj(v) || v.version !== 1 || v.mission !== 'ninety-dry-days' || v.level !== level || !STAGES.includes(v.stage as string)) return false;
  if (!list(v.board, (e) => obj(e) && num(e.id) && num(e.time) && str(e.chapter) && str(e.type) && Object.hasOwn(EVENT, e.type) && EVENT[e.type](e))) return false;
  const ch = v.chapters;
  if (!obj(ch) || !orNull(ch.chapter1, isChapter) || !orNull(ch.chapter2, isChapter)) return false;
  const signs = (s: unknown) => obj(s) && ['fact', 'link', 'limits', 'check'].includes(s.id as string) && orNull(s.before, str) && orNull(s.after, str);
  const parts =
    str(v.opening) && str(v.closing) && list(v.warmup, (w) => obj(w) && seat(w.choice) && str(w.why)) && (v.warmup as unknown[]).length <= 4 &&
    orNull(v.scout, str) && list(v.revealed, seat) && orNull(v.lead, isLead) && typeof v.paused === 'boolean' &&
    orNull(v.mirror, (m) => obj(m) && str(m.text) && list(m.signs, signs));
  if (!parts) return false;
  // The stage must have the data its screen needs.
  if (v.stage === 'chapter1') return ch.chapter1 !== null;
  if (v.stage === 'chapter2') return ch.chapter1 !== null && ch.chapter2 !== null;
  if (v.stage === 'lead') return v.lead !== null;
  return v.stage !== 'report' || v.mirror !== null;
}

/** Returns the checked file, or null if anything is not as expected. */
export function parseSaveFile(text: string): SaveFile | null {
  if (text.length > MAX_FILE_CHARS) return null;
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return null;
  }
  if (!obj(v) || v.format !== FORMAT || v.version !== 1 || !str(v.avatar) || v.avatar.length > 20 || !LEVELS.includes(v.level as Level)) return null;
  if (v.name !== undefined && (!str(v.name) || v.name.length > 16)) return null;
  if (v.lessons !== undefined && !(obj(v.lessons) && Object.entries(v.lessons).every(([id, s]) => /^[a-z]-[a-z]-[a-z0-9]{1,20}$/.test(id) && isLessonState(s)))) return null;
  const seen = new Set<unknown>();
  const ok = list(v.progress, (p) => {
    if (!obj(p) || !LEVELS.includes(p.level as Level) || seen.has(p.level)) return false;
    seen.add(p.level);
    return isModel(p.model) && orNull(p.game, (g) => isGame(g, p.level as Level)) && obj(p.draft);
  });
  return ok ? (v as unknown as SaveFile) : null;
}

/** Adds the player from the file. It never replaces a player already on this phone. */
export function importPlayer(db: Db, text: string): Player | null {
  const file = parseSaveFile(text);
  if (!file) return null;
  const player = addPlayer(db, file.avatar, file.level, tidyName(file.name ?? ''));
  // Drafts and a half-finished quick job are not worth carrying over.
  for (const p of file.progress) saveProgress(db, player.id, { ...p, draft: {}, quick: null });
  for (const [id, s] of Object.entries(file.lessons ?? {})) saveLesson(db, player.id, id, { ...s, draft: '' });
  return player;
}
