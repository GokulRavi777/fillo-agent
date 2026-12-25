import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { builtInBrain } from '../core/brains';
import { newGame, step, type Action, type Session } from '../core/engine';
import { newModel } from '../core/model/personal';
import { STARTERS } from '../core/model/starters';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { addPlayer, deleteEverything, deletePlayer, listPlayers, loadProgress, migrate, saveProgress, type Db } from './repo';
import { exportPlayer, importPlayer, parseSaveFile } from './save-file';

let dir: string;
const open: DatabaseSync[] = [];
function openDb(name: string): Db {
  const raw = new DatabaseSync(join(dir, name));
  open.push(raw);
  const db: Db = {
    exec: (sql) => raw.exec(sql),
    run: (sql, params) => void raw.prepare(sql).run(...params),
    all: <T,>(sql: string, params: (string | number | null)[]) => raw.prepare(sql).all(...params).map((r) => ({ ...r })) as T[],
  };
  migrate(db);
  return db;
}
beforeEach(() => { dir = mkdtempSync(join(tmpdir(), 'fillo-')); });
afterEach(() => { for (const d of open.splice(0)) if (d.isOpen) d.close(); rmSync(dir, { recursive: true, force: true }); });

const SECRET = 'PURPLE-ELEPHANT-7731';
async function midMission(): Promise<Session> {
  let s: Session = { game: newGame(ninetyDryDays.leaders), model: newModel() };
  const actions: Action[] = [
    { type: 'answer_opening', text: `${SECRET} because it was used late.` },
    ...(['builder', 'builder', 'advocate', 'estimator'] as const).map((choice): Action => ({ type: 'answer_warmup', choice, why: SECRET })),
    { type: 'take_seat' },
  ];
  for (const a of actions) s = await step(s, a, { level: ninetyDryDays.leaders, net: STARTERS.leaders, brain: builtInBrain, now: () => 1 });
  return s;
}

test('closing the app mid-mission loses nothing, including half-typed text', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const p = addPlayer(db, 'owl', 'leaders');
  saveProgress(db, p.id, { level: 'leaders', ...s, draft: { explanation: 'I was in the middle of' } });
  open.pop()!.close();
  const again = openDb('a.db');
  expect(listPlayers(again)).toEqual([p]);
  expect(loadProgress(again, p.id, 'leaders')).toEqual({ level: 'leaders', ...s, draft: { explanation: 'I was in the middle of' } });
});

test('players and levels are kept apart', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders');
  const b = addPlayer(db, 'fox', 'leaders');
  saveProgress(db, a.id, { level: 'leaders', ...s, draft: {} });
  expect(loadProgress(db, b.id, 'leaders').game).toBeNull();
  expect(loadProgress(db, a.id, 'builders').game).toBeNull();
  deletePlayer(db, a.id);
  expect(listPlayers(db)).toEqual([b]);
  expect(loadProgress(db, a.id, 'leaders').game).toBeNull();
});

test('delete removes everything, even from the raw file', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const bytes = () => readdirSync(dir).map((f) => readFileSync(join(dir, f)).toString('latin1')).join();
  for (const avatar of ['owl', 'fox', 'elephant-cub']) {
    const p = addPlayer(db, avatar, 'leaders');
    saveProgress(db, p.id, { level: 'leaders', ...s, draft: { explanation: SECRET } });
  }
  expect(bytes()).toContain(SECRET);
  deleteEverything(db);
  expect(listPlayers(db)).toEqual([]);
  open.pop()!.close();
  expect(bytes()).not.toContain(SECRET);
  expect(bytes()).not.toContain('elephant-cub');
});

test('a save file restores the player on another phone', async () => {
  const s = await midMission();
  const one = openDb('one.db');
  const p = addPlayer(one, 'owl', 'leaders');
  saveProgress(one, p.id, { level: 'leaders', ...s, draft: {} });
  const two = openDb('two.db');
  addPlayer(two, 'fox', 'explorers');
  const moved = importPlayer(two, exportPlayer(one, p))!;
  expect(listPlayers(two)).toHaveLength(2);
  expect(moved).toMatchObject({ avatar: 'owl', level: 'leaders' });
  expect(loadProgress(two, moved.id, 'leaders')).toEqual({ level: 'leaders', ...s, draft: {} });
});

test('damaged or strange save files are refused', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const p = addPlayer(db, 'owl', 'leaders');
  saveProgress(db, p.id, { level: 'leaders', ...s, draft: {} });
  const good = exportPlayer(db, p);
  expect(parseSaveFile(good)).not.toBeNull();
  const change = (f: (v: any) => void) => { const v = JSON.parse(good); f(v); return JSON.stringify(v); };
  const bad = [
    '', 'not json', '[]', '{}', good.slice(0, -5),
    change((v) => { v.version = 2; }), change((v) => { v.level = 'admin'; }), change((v) => { v.progress[0].model.weights = [1]; }),
    change((v) => { v.progress[0].model.history = [{ seat: 'x' }]; }), change((v) => { v.progress[0].game.stage = 'report'; }),
    change((v) => { v.progress[0].game.board[0].type = 'constructor'; }), change((v) => { v.progress[0].game.chapters.chapter1.seat = '__proto__'; }),
    change((v) => { v.progress[0].game.board[0].explanation = { a: 1 }; }), change((v) => { v.progress.push(v.progress[0]); }),
  ];
  for (const b of bad) expect(importPlayer(db, b)).toBeNull();
  expect(listPlayers(db)).toHaveLength(1);
});
