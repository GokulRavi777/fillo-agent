// Joins the engine, the saved data and the screens. Every step is saved before the next one is shown.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { brainFor } from '../core/brains';
import { NotAllowed, newGame, step, type Action, type Deps, type Game } from '../core/engine';
import type { Decision, Level, LevelDef } from '../core/mission';
import type { PersonalModel } from '../core/model/personal';
import { answerQuick, nextQuick } from '../core/quick';
import { STARTERS } from '../core/model/starters';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { makeJob } from '../missions/quick-jobs';
import { clearCopies, openDevice } from '../storage/device';
import {
  addPlayer, deleteEverything, deletePlayer, listPlayers, loadProgress, saveProgress, setLevel,
  type Db, type Draft, type Player, type Progress,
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
  createPlayer(avatar: string, level: Level): void;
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
    const open = (p: Player | null) => {
      flush();
      live.current = { player: p, progress: p ? loadProgress(store(), p.id, p.level) : null };
      setPlayer(p);
      setProgress(live.current.progress);
      setError(null);
    };
    const forget = () => {
      // Nothing waiting to be saved may be written after a delete.
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      live.current = { player: null, progress: null };
      setPlayer(null);
      setProgress(null);
    };
    return {
      db: store(), players, player, progress, error, live: liveCode,
      setLive: (c) => { code.current = c; setLiveCode(c); },
      choosePlayer: open,
      createPlayer: (avatar, level) => {
        const p = addPlayer(store(), avatar, level);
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
      },
      refresh: () => setPlayers(listPlayers(store())),
    };
  }, [players, player, progress, error, flush, put, liveCode]);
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
