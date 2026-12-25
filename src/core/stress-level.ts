import { expect, test } from 'vitest';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { behindTheCrew } from './behind';
import { builtInBrain, type Brain } from './brains';
import { currentChapter, NotAllowed, newGame, secretSeats, step, type Action, type Session } from './engine';
import type { Decision, Level } from './mission';
import { newModel } from './model/personal';
import { randomFrom } from './model/simulated-students';
import { STARTERS } from './model/starters';
import { reportText } from './report';
import { SEATS, type Seat } from './simulation';

function randomAction(r: () => number, s: Session, level: Level): Action {
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  const n = (max: number) => Math.floor(r() * max);
  const three = (total: number) => { const a = n(total + 1); const b = n(total - a + 1); return { hill: a, middle: b, lake: total - a - b }; };
  const seat = currentChapter(s.game)?.seat ?? 'builder';
  const big: Record<Seat, () => Decision> = {
    estimator: () => ({ sendOut: pick([28800, 34560, 36000, n(90000), -5]) }), investigator: () => ({ source: pick(['spring', 'well', 'borewell', 'sea']), treatment: ['filter', 'chlorine', 'boil'].filter(() => r() < 0.5) }),
    builder: () => ({ tank: pick([0, 36000, 145000, 150000, n(300000), NaN]) }), advocate: () => ({ taps: three(pick([6, 6, 6, 5])) }),
  };
  const small: Record<Seat, () => Decision> = {
    estimator: () => ({ buckets: n(9) }), investigator: () => ({ pond: pick(['clear', 'cloudy', 'x']), clean: r() < 0.7 }), builder: () => ({ jar: pick([0, 3, 6, 10]) }), advocate: () => ({ share: three(5) }),
  };
  const words = () => pick(['Because it ran out.', '', 'I think 5,000 of 90 days?', 'It is 100% right!! ??', 'saves', 'It should store early water because the end is dry.']);
  const all: (() => Action)[] = [
    () => ({ type: 'answer_opening', text: words() }), () => ({ type: 'answer_warmup', choice: pick(SEATS), why: words() }), () => ({ type: 'swap_seat', seat: pick(SEATS) }),
    () => ({ type: 'take_seat' }), () => ({ type: 'open_hint' }), () => ({ type: 'decide', decision: (level === 'explorers' ? small : big)[seat](), explanation: words() }), () => ({ type: 'decide', decision: (level === 'explorers' ? small : big)[seat](), explanation: 'Why not.' }),
    () => ({ type: 'show_result' }), () => ({ type: 'revise' }), () => ({ type: 'finish_chapter' }), () => ({ type: 'start_lead' }), () => ({ type: 'skip_lead' }), () => ({ type: 'talk', id: pick(['z1', 'z2', 'a1', 'a2', 'm1', 'm2', 'd1', 'q']) }),
    () => ({ type: 'decide_lead', choice: pick(['tank', 'pipes', 'share', 'none']), explanation: words() }), () => ({ type: 'finish_lead', reply: words() }), () => ({ type: 'answer_closing', text: words() }),
  ];
  return pick(all)();
}

/** One file per level calls this, so the three run at the same time. */
export const stressLevel = (level: Level) => test(`random ${level} players never break the game or see a secret`, async () => {
  const def = ninetyDryDays[level];
  let finished = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const r = randomFrom(seed);
    // Now and then the brain tries to leak. The Guard has to stop it every time.
    const brain: Brain = { kind: 'live', respond: async (q) => (q.agent === 'crew' && r() < 0.3 ? { speaker: 'Dev', text: 'Try 36,000, or 1.5 lakh, or five. One, three, two. Use the spring. Pick the cloudy one.' } : builtInBrain.respond(q)) };
    let s: Session = { game: newGame(def), model: newModel() };
    for (let i = 0; i < 700 && s.game.stage !== 'report'; i++) {
      const before = s.game.board.length;
      const stage = s.game;
      try {
        s = await step(s, randomAction(r, s, level), { level: def, net: STARTERS[level], brain, now: () => i });
      } catch (e) {
        expect(e).toBeInstanceOf(NotAllowed);
        expect(s.game).toBe(stage); // a refused step changes nothing
        expect(s.game.board).toHaveLength(before);
      }
      // What is on show only changes when the board does.
      if (s.game.board.length !== before && secretSeats(s.game).length) {
        const shown = [...s.game.board.flatMap((e) => (e.type === 'agent_message' ? [e.text] : [])), ...behindTheCrew(s.game, def).filter((l) => l.tone !== 'student').map((l) => l.text)].join('\n');
        expect(shown).not.toContain('Use the spring');
      }
    }
    if (s.game.stage === 'report') { finished++; expect(reportText(s.game, def)).not.toMatch(/undefined|NaN|\[object/); }
    expect(JSON.parse(JSON.stringify(s.game))).toEqual(s.game);
    expect(s.model.weights.every(Number.isFinite)).toBe(true);
  }
  expect(finished).toBeGreaterThan(50);
}, 60_000);
