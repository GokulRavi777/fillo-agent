// Everything the app saves, in one place. It runs on any SQLite database, so the tests use a real one.
// Players have a nickname and a picture. The PIN is stored only in a scrambled form.
import type { Game } from '../core/engine';
import { isLessonState, type LessonState } from '../core/lesson';
import type { Level } from '../core/mission';
import { newModel, type PersonalModel } from '../core/model/personal';
import { lockPin, pinMatches } from '../core/pin';
import { isRoomState, newRoom, type RoomState } from '../core/room';
import { isQuickState, type QuickState } from '../core/quick';

export interface Db {
  exec(sql: string): void;
  run(sql: string, params: (string | number | null)[]): void;
  all<T>(sql: string, params: (string | number | null)[]): T[];
}
export interface Player {
  id: number;
  /** Empty for players made before nicknames existed. */
  name: string;
  avatar: string;
  level: Level;
  hasPin: boolean;
}
/** What is on screen but not yet submitted, so closing the app loses nothing. */
export type Draft = Record<string, unknown>;
export interface Progress {
  level: Level;
  model: PersonalModel;
  game: Game | null;
  draft: Draft;
  /** The quick job in progress, if any. */
  quick: QuickState | null;
}

/** A teacher on this phone. Like students, only a nickname and a scrambled PIN are kept. */
export interface Teacher { id: number; name: string; hasPin: boolean }
/** One piece of homework: a teacher put one student and one subject agent in a room. */
export interface Room { id: number; teacher: number; player: number; problem: string; note: string; state: RoomState }

export const SCHEMA_VERSION = 4;

/** Safe to run on every start. Later versions add steps here and never drop a table. */
export function migrate(db: Db): void {
  // Deleted rows are overwritten with zeros, not only marked as free.
  db.exec('PRAGMA secure_delete = ON');
  db.exec('PRAGMA foreign_keys = ON');
  const version = db.all<{ user_version: number }>('PRAGMA user_version', [])[0].user_version;
  if (version < 1) {
    db.exec(`
      CREATE TABLE players (id INTEGER PRIMARY KEY, avatar TEXT NOT NULL, level TEXT NOT NULL);
      CREATE TABLE progress (
        player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        level TEXT NOT NULL, model TEXT NOT NULL, game TEXT, draft TEXT NOT NULL,
        PRIMARY KEY (player, level)
      );
      PRAGMA user_version = 1;
    `);
  }
  if (version < 2) db.exec('ALTER TABLE progress ADD COLUMN quick TEXT; PRAGMA user_version = 2;');
  if (version < 3)
    db.exec(`
      ALTER TABLE players ADD COLUMN name TEXT NOT NULL DEFAULT '';
      ALTER TABLE players ADD COLUMN pin TEXT;
      CREATE TABLE lessons (
        player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        lesson TEXT NOT NULL, state TEXT NOT NULL, PRIMARY KEY (player, lesson)
      );
      PRAGMA user_version = 3;
    `);
  if (version < 4)
    db.exec(`
      CREATE TABLE teachers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, pin TEXT);
      CREATE TABLE rooms (
        id INTEGER PRIMARY KEY,
        teacher INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
        player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        problem TEXT NOT NULL, note TEXT NOT NULL, state TEXT NOT NULL
      );
      PRAGMA user_version = 4;
    `);
}

export const listPlayers = (db: Db): Player[] =>
  db.all<Omit<Player, 'hasPin'> & { pin: string | null }>('SELECT id, name, avatar, level, pin FROM players ORDER BY id', [])
    .map(({ pin, ...p }) => ({ ...p, hasPin: pin !== null }));

export function addPlayer(db: Db, avatar: string, level: Level, name = '', pin: string | null = null): Player {
  db.run('INSERT INTO players (avatar, level, name) VALUES (?, ?, ?)', [avatar, level, name]);
  const p = listPlayers(db).at(-1)!;
  setPin(db, p.id, pin);
  return { ...p, hasPin: pin !== null };
}
/** The salt only has to differ between players, so equal PINs do not look equal. */
export const setPin = (db: Db, player: number, pin: string | null): void =>
  db.run('UPDATE players SET pin = ? WHERE id = ?', [pin === null ? null : lockPin(pin, `${player}-${Math.random().toString(36).slice(2, 10)}`), player]);
export function checkPin(db: Db, player: number, pin: string): boolean {
  const saved = db.all<{ pin: string | null }>('SELECT pin FROM players WHERE id = ?', [player])[0]?.pin;
  return saved === null || (saved !== undefined && pinMatches(pin, saved));
}

export const listTeachers = (db: Db): Teacher[] =>
  db.all<{ id: number; name: string; pin: string | null }>('SELECT id, name, pin FROM teachers ORDER BY id', []).map(({ pin, ...t }) => ({ ...t, hasPin: pin !== null }));
export const setTeacherPin = (db: Db, teacher: number, pin: string | null): void =>
  db.run('UPDATE teachers SET pin = ? WHERE id = ?', [pin === null ? null : lockPin(pin, `t${teacher}-${Math.random().toString(36).slice(2, 10)}`), teacher]);
export function addTeacher(db: Db, name: string, pin: string): Teacher {
  db.run('INSERT INTO teachers (name) VALUES (?)', [name]);
  const t = listTeachers(db).at(-1)!;
  setTeacherPin(db, t.id, pin);
  return { ...t, hasPin: true };
}
export function checkTeacherPin(db: Db, teacher: number, pin: string): boolean {
  const saved = db.all<{ pin: string | null }>('SELECT pin FROM teachers WHERE id = ?', [teacher])[0]?.pin;
  return saved === null || (saved !== undefined && pinMatches(pin, saved));
}
export function deleteTeacher(db: Db, teacher: number): void {
  db.run('DELETE FROM rooms WHERE teacher = ?', [teacher]);
  db.run('DELETE FROM teachers WHERE id = ?', [teacher]);
  db.exec('VACUUM');
}

/** A teacher sees only the rooms they made, and a student only their own. */
export const loadRooms = (db: Db, who: { teacher: number } | { player: number }): Room[] =>
  db.all<Omit<Room, 'state'> & { state: string }>(`SELECT id, teacher, player, problem, note, state FROM rooms WHERE ${'teacher' in who ? 'teacher' : 'player'} = ? ORDER BY id`, ['teacher' in who ? who.teacher : who.player])
    .flatMap((r) => { const state: unknown = JSON.parse(r.state); return isRoomState(state) ? [{ ...r, state }] : []; });
export const addRoom = (db: Db, teacher: number, player: number, problem: string, note: string): void =>
  db.run('INSERT INTO rooms (teacher, player, problem, note, state) VALUES (?, ?, ?, ?, ?)', [teacher, player, problem, note, JSON.stringify(newRoom())]);
export const saveRoom = (db: Db, room: number, s: RoomState): void => db.run('UPDATE rooms SET state = ? WHERE id = ?', [JSON.stringify(s), room]);
export function deleteRoom(db: Db, room: number): void {
  db.run('DELETE FROM rooms WHERE id = ?', [room]);
  db.exec('VACUUM');
}

export function loadLessons(db: Db, player: number): Record<string, LessonState> {
  const out: Record<string, LessonState> = {};
  for (const r of db.all<{ lesson: string; state: string }>('SELECT lesson, state FROM lessons WHERE player = ?', [player])) {
    const s: unknown = JSON.parse(r.state);
    if (isLessonState(s)) out[r.lesson] = s;
  }
  return out;
}
export const saveLesson = (db: Db, player: number, lesson: string, s: LessonState): void =>
  db.run('INSERT INTO lessons (player, lesson, state) VALUES (?, ?, ?) ON CONFLICT (player, lesson) DO UPDATE SET state = excluded.state', [player, lesson, JSON.stringify(s)]);
export const setLevel = (db: Db, player: number, level: Level): void =>
  db.run('UPDATE players SET level = ? WHERE id = ?', [level, player]);

type Row = { level: Level; model: string; game: string | null; draft: string; quick: string | null };
const readQuick = (text: string | null): QuickState | null => {
  const q: unknown = text ? JSON.parse(text) : null;
  return isQuickState(q) ? q : null;
};
const read = (r: Row): Progress => ({
  level: r.level, model: JSON.parse(r.model), game: r.game ? JSON.parse(r.game) : null, draft: JSON.parse(r.draft), quick: readQuick(r.quick),
});
export function loadProgress(db: Db, player: number, level: Level): Progress {
  const row = db.all<Row>('SELECT level, model, game, draft, quick FROM progress WHERE player = ? AND level = ?', [player, level])[0];
  return row ? read(row) : { level, model: newModel(), game: null, draft: {}, quick: null };
}
export const allProgress = (db: Db, player: number): Progress[] =>
  db.all<Row>('SELECT level, model, game, draft, quick FROM progress WHERE player = ? ORDER BY level', [player]).map(read);

export function saveProgress(db: Db, player: number, p: Progress): void {
  db.run(
    'INSERT INTO progress (player, level, model, game, draft, quick) VALUES (?, ?, ?, ?, ?, ?) ' +
      'ON CONFLICT (player, level) DO UPDATE SET model = excluded.model, game = excluded.game, draft = excluded.draft, quick = excluded.quick',
    [player, p.level, JSON.stringify(p.model), p.game ? JSON.stringify(p.game) : null, JSON.stringify(p.draft), p.quick ? JSON.stringify(p.quick) : null],
  );
}
export function deletePlayer(db: Db, player: number): void {
  db.run('DELETE FROM progress WHERE player = ?', [player]);
  db.run('DELETE FROM lessons WHERE player = ?', [player]);
  db.run('DELETE FROM rooms WHERE player = ?', [player]);
  db.run('DELETE FROM players WHERE id = ?', [player]);
  db.exec('VACUUM');
}
export function deleteEverything(db: Db): void {
  db.exec('DELETE FROM rooms; DELETE FROM teachers; DELETE FROM progress; DELETE FROM lessons; DELETE FROM players;');
  db.exec('VACUUM');
}
