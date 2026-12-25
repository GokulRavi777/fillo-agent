// Everything the app saves, in one place. It runs on any SQLite database, so the tests use a real one.
// Players have a picture, not a name.
import type { Game } from '../core/engine';
import type { Level } from '../core/mission';
import { newModel, type PersonalModel } from '../core/model/personal';
import { isQuickState, type QuickState } from '../core/quick';

export interface Db {
  exec(sql: string): void;
  run(sql: string, params: (string | number | null)[]): void;
  all<T>(sql: string, params: (string | number | null)[]): T[];
}
export interface Player {
  id: number;
  avatar: string;
  level: Level;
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

export const SCHEMA_VERSION = 2;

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
}

export const listPlayers = (db: Db): Player[] => db.all<Player>('SELECT id, avatar, level FROM players ORDER BY id', []);

export function addPlayer(db: Db, avatar: string, level: Level): Player {
  db.run('INSERT INTO players (avatar, level) VALUES (?, ?)', [avatar, level]);
  return db.all<Player>('SELECT id, avatar, level FROM players ORDER BY id DESC LIMIT 1', [])[0];
}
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
  db.run('DELETE FROM players WHERE id = ?', [player]);
  db.exec('VACUUM');
}
export function deleteEverything(db: Db): void {
  db.exec('DELETE FROM progress; DELETE FROM players;');
  db.exec('VACUUM');
}
