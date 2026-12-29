// Joins the engine, the saved data and the screens. Every step is saved before the next one is shown.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { brainFor } from '../core/brains';
import { NotAllowed, newGame, step, type Action, type Deps, type Game } from '../core/engine';
import { fits, lessonStep, newLesson, type LessonAction, type LessonState } from '../core/lesson';
import type { Decision, Level, LevelDef } from '../core/mission';
import { dayOf } from '../core/pathway';
import { lessonById } from '../lessons';
import type { PersonalModel } from '../core/model/personal';
import { newRoom, roomFits, roomStep, teacherReply, type RoomAction } from '../core/room';
import { problemById } from '../homework/problems';
import { answerQuick, nextQuick } from '../core/quick';
import { STARTERS } from '../core/model/starters';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { makeJob } from '../missions/quick-jobs';
import { clearCopies, openDevice } from '../storage/device';
import {
  addRoom, addTeacher, checkTeacherPin, deleteRoom, deleteTeacher, listTeachers, loadRooms, saveRoom, setTeacherPin,
  addPlayer, checkPin, deleteEverything, deletePlayer, listPlayers, loadLessons, loadProgress, saveLesson, saveProgress, setLevel, setPin,
  type Db, type Draft, type Player, type Progress, type Room, type Teacher,
} from '../storage/repo';
import { liveAddress, liveBrain } from '../live/live-brain';
import { hush } from './voice';

/** Set only when a live build is made. The offline release has no address and no internet permission. */
export const LIVE_ADDRESS = liveAddress(process.env.EXPO_PUBLIC_LIVE_URL);

let db: Db | null = null;
const store = (): Db => (db ??= openDevice());
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export interface AppData {
  db: Db;
  players: Player[];
  player: Player | null;
  progress: Progress | null;
  error: string | null;
  choosePlayer(p: Player | null): void;
  /** Saved lessons of the student who is logged in. */
  lessons: Record<string, LessonState>;
  /** Returns false if the writing suggests distress. Nothing written is kept then. */
  lessonAct(id: string, action: LessonAction): boolean;
  teachers: Teacher[];
  /** The teacher who is logged in. A teacher and a student are never logged in together. */
  teacher: Teacher | null;
  /** Homework rooms of whoever is logged in. */
  rooms: Room[];
  createTeacher(name: string, pin: string): void;
  logInTeacher(t: Teacher, pin: string): boolean;
  logOutTeacher(): void;
  clearTeacherPin(t: Teacher): void;
  removeTeacher(t: Teacher): void;
  /** Puts a student and the agent of the problem's subject in a room. */
  assign(player: number, problem: string, note: string): void;
  replyInRoom(room: number, text: string): void;
  removeRoom(room: number): void;
  /** Returns false if the writing suggests distress. Nothing written is kept then. */
  roomAct(room: number, action: RoomAction): boolean;
  createPlayer(name: string, avatar: string, level: Level, pin: string | null): void;
  /** Opens the student only if the PIN is right. */
  logIn(p: Player, pin: string): boolean;
  clearPin(p: Player): void;
  changeLevel(level: Level): void;
  startMission(): void;
  leaveMission(): void;
  act(action: Action): Promise<boolean>;
  setDraft(change: Draft): void;
  /** Opens a fresh quick job, chosen by the Director. */
  newQuickJob(): void;
  answerQuickJob(answer: Decision): void;
  setModel(change: (m: PersonalModel) => PersonalModel): void;
  removePlayer(p: Player): void;
  removeAll(): void;
  refresh(): void;
  /** The class code while the live crew is on. It is never saved. */
  live: string | null;
  setLive(code: string | null): void;
}

export function useAppData(): AppData {
  const [players, setPlayers] = useState<Player[]>(() => listPlayers(store()));
  const [player, setPlayer] = useState<Player | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lessons, setLessons] = useState<Record<string, LessonState>>({});
  const book = useRef<Record<string, LessonState>>({});
  const [teachers, setTeachers] = useState<Teacher[]>(() => listTeachers(store()));
  const [teacher, setTeacher] = useState<Teacher | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const shelf = useRef<Room[]>([]);
  const [liveCode, setLiveCode] = useState<string | null>(null);
  const code = useRef<string | null>(null);
  const live = useRef<{ player: Player | null; progress: Progress | null }>({ player: null, progress: null });
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const { player: p, progress: g } = live.current;
    if (p && g) saveProgress(store(), p.id, g);
  }, []);
  const put = useCallback((g: Progress | null, now = true) => {
    live.current.progress = g;
    setProgress(g);
    if (now) flush();
    else timer.current ??= setTimeout(flush, 400);
  }, [flush]);

  // A call or the home button can close the app at any moment.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s !== 'active') { flush(); hush(); } });
    return () => sub.remove();
  }, [flush]);

  return useMemo<AppData>(() => {
    const shelve = (list: Room[]) => { shelf.current = list; setRooms(list); };
    const enter = (t: Teacher | null) => { open(null); setTeacher(t); shelve(t ? loadRooms(store(), { teacher: t.id }) : []); };
    const open = (p: Player | null) => {
      flush();
      setTeacher(null);
      shelve(p ? loadRooms(store(), { player: p.id }) : []);
      live.current = { player: p, progress: p ? loadProgress(store(), p.id, p.level) : null };
      setPlayer(p);
      setProgress(live.current.progress);
      setError(null);
      book.current = p ? loadLessons(store(), p.id) : {};
      setLessons(book.current);
    };
    const forget = () => {
      // Nothing waiting to be saved may be written after a delete.
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      live.current = { player: null, progress: null };
      setPlayer(null);
      setTeacher(null);
      shelve([]);
      setProgress(null);
      book.current = {};
      setLessons({});
    };
    return {
      db: store(), players, player, progress, error, live: liveCode,
      setLive: (c) => { code.current = c; setLiveCode(c); },
      choosePlayer: open,
      logIn: (p, pin) => {
        if (!checkPin(store(), p.id, pin)) return false;
        open(p);
        return true;
      },
      clearPin: (p) => { setPin(store(), p.id, null); setPlayers(listPlayers(store())); },
      teachers, teacher, rooms,
      createTeacher: (name, pin) => { const t = addTeacher(store(), name, pin); setTeachers(listTeachers(store())); enter(t); },
      logInTeacher: (t, pin) => {
        if (!checkTeacherPin(store(), t.id, pin)) return false;
        enter(t);
        return true;
      },
      logOutTeacher: () => enter(null),
      clearTeacherPin: (t) => { setTeacherPin(store(), t.id, null); setTeachers(listTeachers(store())); },
      removeTeacher: (t) => { forget(); deleteTeacher(store(), t.id); setTeachers(listTeachers(store())); },
      assign: (p, problem, note) => {
        if (!teacher || !problemById(problem)) return;
        addRoom(store(), teacher.id, p, problem, note.trim().slice(0, 300));
        shelve(loadRooms(store(), { teacher: teacher.id }));
      },
      replyInRoom: (id, text) => {
        const r = shelf.current.find((x) => x.id === id);
        if (!teacher || !r) return;
        saveRoom(store(), id, teacherReply(r.state, text));
        shelve(loadRooms(store(), { teacher: teacher.id }));
      },
      removeRoom: (id) => {
        if (!teacher || !shelf.current.some((x) => x.id === id)) return;
        deleteRoom(store(), id);
        shelve(loadRooms(store(), { teacher: teacher.id }));
      },
      roomAct: (id, action) => {
        const r = shelf.current.find((x) => x.id === id);
        const problem = r && problemById(r.problem);
        if (!r || !problem || !live.current.player) return true;
        if (action.type !== 'draft') hush();
        const now = roomFits(problem, r.state) ? r.state : newRoom();
        const result = roomStep(problem, now, action);
        if (result === null) return true;
        const next = result === 'support' ? { ...now, reason: '' } : result;
        // Saved before it is shown, so closing the app loses nothing.
        saveRoom(store(), id, next);
        shelve(shelf.current.map((x) => (x.id === id ? { ...x, state: next } : x)));
        return result !== 'support';
      },
      lessons,
      lessonAct: (id, action) => {
        const l = lessonById(id);
        const p = live.current.player;
        if (!l || !p) return true;
        if (action.type !== 'draft') hush();
        const old = book.current[id];
        const now = old && fits(l, old) ? old : newLesson();
        const r = lessonStep(l, now, action, dayOf(new Date()));
        if (r === null) return true;
        const next = r === 'support' ? { ...now, draft: '' } : r;
        // Saved before it is shown, so closing the app loses nothing.
        saveLesson(store(), p.id, id, next);
        book.current = { ...book.current, [id]: next };
        setLessons(book.current);
        return r !== 'support';
      },
      createPlayer: (name, avatar, level, pin) => {
        const p = addPlayer(store(), avatar, level, name, pin);
        setPlayers(listPlayers(store()));
        open(p);
      },
      changeLevel: (level) => {
        const p = live.current.player;
        if (!p) return;
        flush();
        setLevel(store(), p.id, level);
        setPlayers(listPlayers(store()));
        open({ ...p, level });
      },
      startMission: () => {
        const g = live.current.progress;
        if (g) put({ ...g, game: newGame(ninetyDryDays[g.level]), draft: {} });
      },
      leaveMission: () => {
        const g = live.current.progress;
        if (g) put({ ...g, game: null, draft: {} });
      },
      act: async (action) => {
        const g = live.current.progress;
        // A second tap while the first is still being handled does nothing.
        if (busy.current || !g?.game) return false;
        busy.current = true;
        hush();
        try {
          const level = ninetyDryDays[g.level];
          const deps: Deps = { level, net: STARTERS[g.level], brain: brainFor(g.level, LIVE_ADDRESS && code.current ? liveBrain(LIVE_ADDRESS, code.current, fetch) : null, wait), now: Date.now };
          const next = await step({ game: g.game, model: g.model }, action, deps);
          // Asking a question or opening a hint keeps half-typed work. Every other step starts clean, so
          // words that stopped the game are not kept, not even as a draft.
          const keep = action.type === 'talk' || action.type === 'open_hint';
          put({ ...g, model: next.model, game: next.game, draft: keep ? (live.current.progress?.draft ?? {}) : {} });
          setError(null);
          return true;
        } catch (e) {
          if (!(e instanceof NotAllowed)) throw e;
          setError(e.message);
          return false;
        } finally {
          busy.current = false;
        }
      },
      setDraft: (change) => {
        const g = live.current.progress;
        if (g) put({ ...g, draft: { ...g.draft, ...change } }, false);
        setError(null);
      },
      newQuickJob: () => {
        const g = live.current.progress;
        hush();
        if (g) put({ ...g, quick: nextQuick(STARTERS[g.level], g.model, g.level, g.quick?.recent ?? [], Math.floor(Math.random() * 2 ** 31)) });
      },
      answerQuickJob: (answer) => {
        const g = live.current.progress;
        hush();
        const r = g?.quick ? answerQuick(STARTERS[g.level], g.model, g.level, g.quick, answer, makeJob) : null;
        if (g && r) put({ ...g, model: r.model, quick: r.state });
      },
      setModel: (change) => {
        const g = live.current.progress;
        if (g) put({ ...g, model: change(g.model) });
      },
      removePlayer: (p) => {
        forget();
        deletePlayer(store(), p.id);
        clearCopies();
        setPlayers(listPlayers(store()));
      },
      removeAll: () => {
        forget();
        deleteEverything(store());
        clearCopies();
        setPlayers([]);
        setTeachers([]);
      },
      refresh: () => setPlayers(listPlayers(store())),
    };
  }, [players, player, progress, error, flush, put, liveCode, lessons, teachers, teacher, rooms]);
}

export const AppContext = createContext<AppData | null>(null);
export function useApp(): AppData {
  const a = useContext(AppContext);
  if (!a) throw new Error('useApp needs AppContext');
  return a;
}
/** For screens shown only during a mission. */
export function useGame(): { app: AppData; game: Game; level: LevelDef; draft: Draft; set: (d: Draft) => void; act: AppData['act'] } {
  const app = useApp();
  const g = app.progress;
  if (!g?.game) throw new Error('No mission is open');
  return { app, game: g.game, level: ninetyDryDays[g.level], draft: g.draft, set: app.setDraft, act: app.act };
}
/** Reads saved half-typed text safely. */
export const textOf = (d: Draft, key: string): string => (typeof d[key] === 'string' ? (d[key] as string) : '');
export const numberOf = (d: Draft, key: string): number => (typeof d[key] === 'number' ? (d[key] as number) : 0);
