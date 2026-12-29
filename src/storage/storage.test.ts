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
import { newLesson } from '../core/lesson';
import { tidyName } from '../core/pin';
import { newRoom } from '../core/room';
import { addRoom, addTeacher, checkTeacherPin, deleteTeacher, listTeachers, loadRooms, saveRoom, setTeacherPin, addPlayer, checkPin, deleteEverything, deletePlayer, listPlayers, loadLessons, loadProgress, migrate, saveLesson, saveProgress, setPin, type Db } from './repo';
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
  saveProgress(db, p.id, { level: 'leaders', ...s, draft: { explanation: 'I was in the middle of' }, quick: null });
  open.pop()!.close();
  const again = openDb('a.db');
  expect(listPlayers(again)).toEqual([p]);
  expect(loadProgress(again, p.id, 'leaders')).toEqual({ level: 'leaders', ...s, draft: { explanation: 'I was in the middle of' }, quick: null });
});

test('players and levels are kept apart', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders');
  const b = addPlayer(db, 'fox', 'leaders');
  saveProgress(db, a.id, { level: 'leaders', ...s, draft: {}, quick: null });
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
    saveProgress(db, p.id, { level: 'leaders', ...s, draft: { explanation: SECRET }, quick: null });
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
  saveProgress(one, p.id, { level: 'leaders', ...s, draft: {}, quick: null });
  const two = openDb('two.db');
  addPlayer(two, 'fox', 'explorers');
  const moved = importPlayer(two, exportPlayer(one, p))!;
  expect(listPlayers(two)).toHaveLength(2);
  expect(moved).toMatchObject({ avatar: 'owl', level: 'leaders' });
  expect(loadProgress(two, moved.id, 'leaders')).toEqual({ level: 'leaders', ...s, draft: {}, quick: null });
});

test('damaged or strange save files are refused', async () => {
  const s = await midMission();
  const db = openDb('a.db');
  const p = addPlayer(db, 'owl', 'leaders');
  saveProgress(db, p.id, { level: 'leaders', ...s, draft: {}, quick: null });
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

test('an update keeps the work saved by version 1 of the app', async () => {
  const s = await midMission();
  const raw = new DatabaseSync(join(dir, 'old.db'));
  // Exactly what version 1 created. Never edit this: it stands for phones already in use.
  raw.exec(`
    CREATE TABLE players (id INTEGER PRIMARY KEY, avatar TEXT NOT NULL, level TEXT NOT NULL);
    CREATE TABLE progress (
      player INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
      level TEXT NOT NULL, model TEXT NOT NULL, game TEXT, draft TEXT NOT NULL,
      PRIMARY KEY (player, level)
    );
    PRAGMA user_version = 1;
    INSERT INTO players VALUES (1, 'owl', 'leaders');
  `);
  raw.prepare('INSERT INTO progress VALUES (1, ?, ?, ?, ?)').run('leaders', JSON.stringify(s.model), JSON.stringify(s.game), '{"why":"half"}');
  raw.close();
  for (let start = 0; start < 2; start++) {
    const db = openDb('old.db');
    expect(listPlayers(db)).toEqual([{ id: 1, name: '', avatar: 'owl', level: 'leaders', hasPin: false }]);
    expect(loadProgress(db, 1, 'leaders')).toEqual({ level: 'leaders', ...s, draft: { why: 'half' }, quick: null });
    open.pop()!.close();
  }
});

test('login: a nickname and PIN, and lessons kept apart for each student', () => {
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders', 'Asha', '4821');
  const b = addPlayer(db, 'fox', 'builders', 'Ravi', '4821');
  expect(listPlayers(db)).toEqual([a, b]);
  expect(a).toMatchObject({ name: 'Asha', hasPin: true });
  expect([checkPin(db, a.id, '4821'), checkPin(db, a.id, '4822'), checkPin(db, a.id, ''), checkPin(db, 99, '4821')]).toEqual([true, false, false, false]);
  const pins = db.all<{ pin: string }>('SELECT pin FROM players', []).map((r) => r.pin);
  expect(pins[0]).not.toBe(pins[1]);
  expect(pins.join()).not.toContain('4821');
  setPin(db, a.id, null);
  expect(checkPin(db, a.id, '')).toBe(true);
  const s = { ...newLesson(), card: 2, draft: 'half typed', days: ['2026-12-25'] };
  saveLesson(db, a.id, 'l-m-linear', s);
  expect(loadLessons(db, a.id)).toEqual({ 'l-m-linear': s });
  expect(loadLessons(db, b.id)).toEqual({});
  open.pop()!.close();
  expect(loadLessons(openDb('a.db'), a.id)).toEqual({ 'l-m-linear': s });
});
test('deleting a student removes the lessons, even from the raw file', () => {
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders', 'Asha', '4821');
  saveLesson(db, a.id, 'l-m-linear', { ...newLesson(), explanation: SECRET });
  deletePlayer(db, a.id);
  open.pop()!.close();
  for (const f of readdirSync(dir)) expect(readFileSync(join(dir, f)).includes(SECRET), f).toBe(false);
});
test('a save file carries the nickname and lessons, but never the PIN', () => {
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders', 'Asha', '4821');
  saveLesson(db, a.id, 'l-m-linear', { ...newLesson(), card: 1 });
  const text = exportPlayer(db, a);
  expect(text).not.toContain('pin');
  const copy = importPlayer(db, text)!;
  expect(copy).toMatchObject({ name: 'Asha', hasPin: false });
  expect(loadLessons(db, copy.id)['l-m-linear'].card).toBe(1);
  expect(parseSaveFile(text.replace('"card":1', '"card":"x"'))).toBeNull();
});
test('nicknames are tidied', () => {
  expect(tidyName('  Asha   K \n')).toBe('Asha K');
  expect(tidyName('x'.repeat(40))).toHaveLength(16);
  expect(tidyName('   ')).toBe('');
});

test('homework: each teacher and each student sees only their own rooms', () => {
  const db = openDb('a.db');
  const a = addPlayer(db, 'owl', 'leaders', 'Asha'), b = addPlayer(db, 'fox', 'leaders', 'Ravi');
  const t = addTeacher(db, 'Ms Rao', '4821'), u = addTeacher(db, 'Mr Das', '4821');
  addRoom(db, t.id, a.id, 'l-plans', 'Take your time');
  addRoom(db, u.id, b.id, 'l-tree', '');
  expect(loadRooms(db, { teacher: t.id }).map((r) => r.problem)).toEqual(['l-plans']);
  expect(loadRooms(db, { player: b.id }).map((r) => r.problem)).toEqual(['l-tree']);
  const [room] = loadRooms(db, { player: a.id });
  expect(room).toMatchObject({ note: 'Take your time', state: newRoom() });
  const state = { ...newRoom(), stage: 'work' as const, reason: 'half typed' };
  saveRoom(db, room.id, state);
  open.pop()!.close();
  const again = openDb('a.db');
  expect(loadRooms(again, { player: a.id })[0].state).toEqual(state);
  expect(loadRooms(again, { player: b.id })[0].state).toEqual(newRoom());
});
test('a teacher needs the right PIN, and it is never stored as typed', () => {
  const db = openDb('a.db');
  const t = addTeacher(db, 'Ms Rao', '4821');
  expect(listTeachers(db)).toEqual([t]);
  expect([checkTeacherPin(db, t.id, '4821'), checkTeacherPin(db, t.id, '1111'), checkTeacherPin(db, t.id, ''), checkTeacherPin(db, 99, '4821')]).toEqual([true, false, false, false]);
  expect(db.all<{ pin: string }>('SELECT pin FROM teachers', [])[0].pin).not.toContain('4821');
  setTeacherPin(db, t.id, null);
  expect(checkTeacherPin(db, t.id, '')).toBe(true);
});
test('deleting a student, a teacher or everything removes the homework, even from the raw file', () => {
  for (const how of ['student', 'teacher', 'all']) {
    const name = `${how}.db`;
    const db = openDb(name);
    const p = addPlayer(db, 'owl', 'leaders'), t = addTeacher(db, 'Ms Rao', '4821');
    addRoom(db, t.id, p.id, 'l-plans', SECRET);
    if (how === 'student') deletePlayer(db, p.id); else if (how === 'teacher') deleteTeacher(db, t.id); else deleteEverything(db);
    expect(loadRooms(db, { teacher: t.id })).toEqual([]);
    expect(listTeachers(db)).toHaveLength(how === 'student' ? 1 : 0);
    open.pop()!.close();
    expect(readFileSync(join(dir, name)).includes(SECRET), how).toBe(false);
  }
});
