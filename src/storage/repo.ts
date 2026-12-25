// Everything the app saves, in one place. It runs on any SQLite database, so the tests use a real one.
// Players have a nickname and a picture. The PIN is stored only in a scrambled form.
import type { Game } from '../core/engine';
import { isLessonState, type LessonState } from '../core/lesson';
import type { Level } from '../core/mission';
import { newModel, type PersonalModel } from '../core/model/personal';
import { lockPin, pinMatches } from '../core/pin';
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

export const SCHEMA_VERSION = 3;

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
  db.run('DELETE FROM players WHERE id = ?', [player]);
  db.exec('VACUUM');
}
export function deleteEverything(db: Db): void {
  db.exec('DELETE FROM progress; DELETE FROM lessons; DELETE FROM players;');
  db.exec('VACUUM');
}
