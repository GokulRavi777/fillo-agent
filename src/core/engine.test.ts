import { describe, expect, test } from 'vitest';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import type { AgentRequest } from './agents/types';
import { behindTheCrew } from './behind';
import { brainFor, builtInBrain, withFallback, type Brain } from './brains';
import { canFinish, currentChapter, NotAllowed, newGame, secretSeats, step, swapOptions, type Action, type Deps, type Session } from './engine';
import type { Decision, Level } from './mission';
import { newModel } from './model/personal';
import { STARTERS } from './model/starters';
import { AREAS, SEATS, type Seat } from './simulation';

const taps = (hill: number, middle: number, lake: number) => ({ hill, middle, lake });
const RIGHT: Record<'big' | 'small', Record<Seat, Decision>> = {
  big: { estimator: { sendOut: 36000 }, investigator: { source: 'spring', treatment: ['filter', 'chlorine'] }, builder: { tank: 150000 }, advocate: { taps: taps(1, 3, 2) } },
  small: { estimator: { buckets: 5 }, investigator: { pond: 'cloudy', clean: true }, builder: { jar: 10 }, advocate: { share: taps(1, 3, 1) } },
};
const MISTAKES: Record<'big' | 'small', Record<Seat, [Decision, string, RegExp][]>> = {
  big: {
    estimator: [[{ sendOut: 28800 }, 'leaks', /5,760 litres/], [{ sendOut: 34560 }, 'added', /1,152 litres/], [{ sendOut: 50000 }, 'too-much', /ran out on day/]],
    investigator: [
      [{ source: 'well', treatment: ['filter', 'chlorine'] }, 'well', /nitrate/], [{ source: 'borewell', treatment: ['boil'] }, 'borewell', /fluoride/],
      [{ source: 'spring', treatment: ['chlorine'] }, 'part-treated', /cloudiness/], [{ source: 'spring', treatment: [] }, 'part-treated', /germs/],
      [{ source: 'borewell', treatment: [] }, 'part-treated', /fluoride/],
    ],
    builder: [[{ tank: 0 }, 'none', /day 58/], [{ tank: 36000 }, 'small', /day 74/], [{ tank: 210000 }, 'over-budget', /costs ₹20.8 lakh/], [{ tank: 200500 }, 'over-budget', /costs ₹20.04 lakh. The village has ₹20 lakh/]],
    advocate: [[{ taps: taps(2, 2, 2) }, 'equal', /Middle needs 12.4 hours/], [{ taps: taps(3, 2, 1) }, 'uneven', /Lake needs 11.0 hours/], [{ taps: taps(0, 4, 2) }, 'uneven', /Hill has no tap/]],
  },
  small: {
    estimator: [[{ buckets: 4 }, 'few', /One family/], [{ buckets: 6 }, 'many', /too much/]],
    investigator: [[{ pond: 'clear', clean: true }, 'clear', /sick/], [{ pond: 'cloudy', clean: false }, 'dirty', /sick/]],
    builder: [[{ jar: 0 }, 'none', /day 6/], [{ jar: 3 }, 'small', /day 8/], [{ jar: 6 }, 'small', /day 10/]],
    advocate: [[{ share: taps(2, 2, 1) }, 'middle', /Middle/], [{ share: taps(0, 4, 1) }, 'hill', /Hill/], [{ share: taps(1, 4, 0) }, 'lake', /Lake/]],
  },
};
const kind = (l: Level) => (l === 'explorers' ? 'small' : 'big');
const LEVELS: Level[] = ['explorers', 'builders', 'leaders'];

function deps(level: Level, brain: Brain = builtInBrain): Deps {
  let clock = 0;
  return { level: ninetyDryDays[level], net: STARTERS[level], brain, now: () => ++clock };
}
const start = (level: Level): Session => ({ game: newGame(ninetyDryDays[level]), model: newModel() });
async function play(s: Session, d: Deps, ...actions: Action[]): Promise<Session> {
  for (const a of actions) s = await step(s, a, d);
  return s;
}
async function toChapter1(level: Level, d: Deps, choices: Seat[] = ['builder', 'builder', 'advocate', 'estimator']): Promise<Session> {
  return play(start(level), d, { type: 'answer_opening', text: level === 'explorers' ? 'early' : 'It was empty.' }, ...choices.map((choice): Action => ({ type: 'answer_warmup', choice, why: '' })));
}
/** Moves to a chosen seat, whichever one the Director offered. */
async function sit(s: Session, d: Deps, seat: Seat): Promise<Session> {
  if (currentChapter(s.game)!.seat !== seat) s = await step(s, { type: 'swap_seat', seat }, d);
  return step(s, { type: 'take_seat' }, d);
}
const decide = (decision: Decision): Action => ({ type: 'decide', decision, explanation: 'Because I worked it out.' });

describe.each(LEVELS)('a scripted %s student', (level) => {
  test('finishes the mission after a mistake in every chapter', async () => {
    const d = deps(level);
    let s = await toChapter1(level, d);
    expect(s.game.scout).toBeTruthy();
    for (const stage of ['chapter1', 'chapter2'] as const) {
      expect(s.game.stage).toBe(stage);
      const seat = currentChapter(s.game)!.seat;
      s = await play(s, d, { type: 'take_seat' }, decide(MISTAKES[kind(level)][seat][0][0]), { type: 'show_result' });
      expect(currentChapter(s.game)!.question).toBeTruthy();
      expect(canFinish(currentChapter(s.game)!)).toBe(false);
      s = await play(s, d, { type: 'revise' }, decide(RIGHT[kind(level)][seat]), { type: 'show_result' });
      expect(currentChapter(s.game)!.attempts.at(-1)!.held).toBe(true);
      s = await step(s, { type: 'finish_chapter' }, d);
    }
    if (level === 'explorers') expect(s.game.stage).toBe('closing');
    else {
      expect(s.game.stage).toBe('lead');
      s = await play(s, d, { type: 'start_lead' }, { type: 'talk', id: 'z2' }, { type: 'decide_lead', choice: 'tank', explanation: 'Zoya sounds sure.' });
      const results = s.game.board.filter((e) => e.type === 'sim_result' && e.seat === 'lead').slice(-3);
      expect(results.map((e) => e.type === 'sim_result' && e.held)).toEqual([false, true, true]);
      s = await step(s, { type: 'finish_lead', reply: 'It hides the dry month.' }, d);
    }
    s = await step(s, { type: 'answer_closing', text: level === 'explorers' ? 'saves' : 'Because most sales come early, so it should save. I would check each month.' }, d);
    expect(s.game.stage).toBe('report');
    expect(s.game.mirror!.text).toBeTruthy();
    expect(s.model.history).toHaveLength(4);
    // Ids are in order, and the whole game survives being saved as text.
    expect(s.game.board.map((e) => e.id)).toEqual(s.game.board.map((_, i) => i + 1));
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
    // The built-in crew never needs a replacement line.
    expect(s.game.board.some((e) => e.type === 'guard_verdict' && e.verdict !== 'pass')).toBe(false);
    // Every message shown has just passed the Guard.
    for (const [i, e] of s.game.board.entries())
      if (e.type === 'agent_message') expect(s.game.board[i - 1]).toMatchObject({ type: 'guard_verdict', verdict: 'pass' });
  });

  test.each(SEATS)('%s: every known mistake breaks the plan in the stated way, and the right plan holds', async (seat) => {
    const d = deps(level);
    for (const [decision, cause, fact] of MISTAKES[kind(level)][seat]) {
      const s = await step(await sit(await toChapter1(level, d), d, seat), decide(decision), d);
      const last = currentChapter(s.game)!.attempts.at(-1)!;
      expect(last).toMatchObject({ held: false, cause });
      expect(last.facts.join(' ')).toMatch(fact);
      expect(currentChapter(s.game)!.question!.text).toBe(ninetyDryDays[level].seats[seat].questions[cause].text);
    }
    const s = await step(await sit(await toChapter1(level, d), d, seat), decide(RIGHT[kind(level)][seat]), d);
    expect(currentChapter(s.game)!.attempts[0]).toMatchObject({ held: true, cause: null });
    expect(currentChapter(s.game)!.attempts[0].daysAdded).toBeGreaterThan(0);
  });
});

describe('the student stays in control', () => {
  test('can swap seats before and during the work, and the swap is logged', async () => {
    const d = deps('leaders');
    let s = await toChapter1('leaders', d);
    const first = currentChapter(s.game)!.seat;
    const other = swapOptions(s.game)[0];
    s = await play(s, d, { type: 'swap_seat', seat: other }, { type: 'take_seat' });
    expect(currentChapter(s.game)!.seat).toBe(other);
    expect(s.game.board.some((e) => e.type === 'seat_swapped' && e.from === first && e.to === other)).toBe(true);
    expect(swapOptions(s.game).length).toBeGreaterThan(0);
  });
  test('may move on after two tries, without being stuck', async () => {
    const d = deps('leaders');
    let s = await sit(await toChapter1('leaders', d), d, 'builder');
    s = await play(s, d, decide({ tank: 0 }), { type: 'show_result' }, { type: 'revise' }, decide({ tank: 0 }), { type: 'show_result' });
    // The second time, the crew offers the hint and not the same question again.
    expect(currentChapter(s.game)!.question!.text).toBe('Find the day the two lines cross.');
    expect(canFinish(currentChapter(s.game)!)).toBe(true);
    s = await step(s, { type: 'finish_chapter' }, d);
    expect(s.game.stage).toBe('chapter2');
  });
  test('a plan that costs too much adds no days', async () => {
    const d = deps('leaders');
    const s = await step(await sit(await toChapter1('leaders', d), d, 'builder'), decide({ tank: 210000 }), d);
    expect(currentChapter(s.game)!.attempts[0].daysAdded).toBe(0);
  });
  test('correct reasoning outside the listed answers still holds', async () => {
    const d = deps('leaders');
    for (const [seat, decision] of [['builder', { tank: 140250 }], ['investigator', { source: 'spring', treatment: ['filter', 'boil'] }], ['estimator', { sendOut: 36100 }]] as [Seat, Decision][]) {
      const s = await step(await sit(await toChapter1('leaders', d), d, seat), decide(decision), d);
      expect(currentChapter(s.game)!.attempts[0].held).toBe(true);
    }
  });
  test('help on later tries is recorded one level higher', async () => {
    const d = deps('leaders');
    let s = await sit(await toChapter1('leaders', d), d, 'builder');
    const { help } = currentChapter(s.game)!;
    for (let i = 0; i < 3; i++) s = await play(s, d, decide({ tank: 0 }), { type: 'show_result' }, { type: 'revise' });
    expect(s.model.history.map((h) => h.help)).toEqual([0, 0.5, 1].map((x) => Math.min(1, help + x)));
  });
  test('steps cannot be taken out of order', async () => {
    const d = deps('leaders');
    await expect(step(start('leaders'), { type: 'take_seat' }, d)).rejects.toThrow(NotAllowed);
    const s = await sit(await toChapter1('leaders', d), d, 'advocate');
    await expect(step(s, decide({ taps: taps(1, 1, 1) }), d)).rejects.toThrow('Place all 6 taps.');
    await expect(step(s, { type: 'decide', decision: { taps: taps(1, 3, 2) }, explanation: ' ' }, d)).rejects.toThrow('Tell the crew why');
  });
  test('strong Builders may lead or skip it; others go straight to the closing question', async () => {
    const d = deps('builders');
    const finish = async (hold: boolean) => {
      let s = await toChapter1('builders', d);
      for (let i = 0; i < 2; i++) {
        const seat = currentChapter(s.game)!.seat;
        s = await step(s, { type: 'take_seat' }, d);
        for (let n = 0; n < (hold ? 1 : 2); n++) {
          if (n) s = await step(s, { type: 'revise' }, d);
          s = await play(s, d, decide(hold ? RIGHT.big[seat] : MISTAKES.big[seat][0][0]), { type: 'show_result' });
        }
        s = await step(s, { type: 'finish_chapter' }, d);
      }
      return s;
    };
    expect((await finish(false)).game.stage).toBe('closing');
    expect((await step(await finish(true), { type: 'skip_lead' }, d)).game.stage).toBe('closing');
  });
});

describe('answers stay hidden', () => {
  test("Builder's evidence shows the daily need, so Estimator is closed after it is seen", async () => {
    const d = deps('leaders');
    let s = await sit(await toChapter1('leaders', d), d, 'builder');
    expect(swapOptions(s.game)).not.toContain('estimator');
    s = await play(s, d, decide({ tank: 150000 }), { type: 'show_result' }, { type: 'finish_chapter' });
    expect(['investigator', 'advocate']).toContain(currentChapter(s.game)!.seat);
    expect(swapOptions(s.game)).not.toContain('estimator');
  });
  test('Estimator is never offered second after a seat that shows its answer, for any warm-up', async () => {
    for (const level of LEVELS)
      for (let n = 0; n < 256; n += 7) {
        const d = deps(level);
        const choices = [0, 1, 2, 3].map((i) => SEATS[(n >> (2 * i)) & 3]);
        let s = await toChapter1(level, d, choices);
        const first = currentChapter(s.game)!.seat;
        s = await play(s, d, { type: 'take_seat' }, decide(RIGHT[kind(level)][first]), { type: 'show_result' }, { type: 'finish_chapter' });
        const second = currentChapter(s.game)!.seat;
        expect(second).not.toBe(first);
        if (ninetyDryDays[level].seats[first].reveals.includes('estimator')) expect(second).not.toBe('estimator');
      }
  });
  test("the crew never receive the missing seat's evidence, the answer or the personal model", async () => {
    const seen: AgentRequest[] = [];
    const spy: Brain = { kind: 'built-in', respond: (r) => { seen.push(r); return builtInBrain.respond(r); } };
    const d = deps('leaders', spy);
    for (const seat of SEATS) await step(await sit(await toChapter1('leaders', d), d, seat), decide(MISTAKES.big[seat][0][0]), d);
    const crew = seen.filter((r) => r.agent === 'crew').map((r) => JSON.stringify(r));
    expect(crew.length).toBeGreaterThan(4);
    for (const text of crew) {
      expect(text).not.toMatch(/36,?000|1[45]\d,?000|Turbidity|"weights"|"history"|"p":/);
      for (const seat of SEATS) for (const card of ninetyDryDays.leaders.seats[seat].cards) for (const l of card.lines) expect(text).not.toContain(l);
    }
    const director = seen.filter((r) => r.agent === 'director').map((r) => JSON.stringify(r)).join();
    expect(director).not.toMatch(/36,?000|spring|"cards"|"key"/i);
  });
  test('a leaking brain is blocked, retried once and replaced, and the panel does not show the draft early', async () => {
    const leaky: Brain = { kind: 'live', respond: async (r) => (r.agent === 'crew' ? { speaker: 'Dev', text: 'You forgot the leaks. Try 36,000!' } : builtInBrain.respond(r)) };
    const d = deps('leaders', leaky);
    let s = await step(await sit(await toChapter1('leaders', d), d, 'estimator'), decide({ sendOut: 28800 }), d);
    const verdicts = s.game.board.filter((e) => e.type === 'guard_verdict').slice(-2).map((e) => e.type === 'guard_verdict' && e.verdict);
    expect(verdicts).toEqual(['retry', 'replaced']);
    expect(currentChapter(s.game)!.question!.text).toBe('People at the last tap got less than we sent. What happens to water on its way there?');
    const panel = () => behindTheCrew(s.game, ninetyDryDays.leaders).map((l) => l.text).join(' ');
    expect(secretSeats(s.game)).toContain('estimator');
    expect(panel()).toContain('Blocked a draft');
    expect(panel()).not.toContain('36,000');
    s = await play(s, d, { type: 'show_result' }, { type: 'revise' }, decide({ sendOut: 36000 }), { type: 'show_result' }, { type: 'finish_chapter' });
    const seat = currentChapter(s.game)!.seat;
    s = await play(s, d, { type: 'take_seat' }, decide(RIGHT.big[seat]), { type: 'show_result' }, { type: 'finish_chapter' });
    expect(panel()).toContain('The draft was: “You forgot the leaks. Try 36,000!”');
  });
});

describe('safety', () => {
  test('distress stops the game, and the words are not stored', async () => {
    const d = deps('leaders');
    let s = await step(start('leaders'), { type: 'answer_opening', text: 'I want to die' }, d);
    expect(s.game.paused).toBe(true);
    expect(JSON.stringify(s)).not.toContain('die');
    await expect(step(s, { type: 'answer_opening', text: 'hello' }, d)).rejects.toThrow('paused');
    s = await step(s, { type: 'resume' }, d);
    expect(s.game).toMatchObject({ paused: false, stage: 'opening' });
  });
  test('Explorers and Builders can never reach a live brain', async () => {
    let calls = 0;
    const live: Brain = { kind: 'live', respond: async (r) => { calls++; return builtInBrain.respond(r); } };
    const never = () => new Promise<void>(() => {});
    for (const level of ['explorers', 'builders'] as Level[]) {
      const brain = brainFor(level, live, never);
      expect(brain).toBe(builtInBrain);
      await toChapter1(level, deps(level, brain));
    }
    expect(calls).toBe(0);
    await toChapter1('leaders', deps('leaders', brainFor('leaders', live, never)));
    expect(calls).toBeGreaterThan(0);
  });
  test('errors, timeouts, bad shapes and invented quotes fall back to the built-in crew', async () => {
    const req: AgentRequest<'mirror'> = { agent: 'mirror', retryReason: null, input: { level: 'leaders', before: 'a', after: 'b', pictures: false } };
    const expected = await builtInBrain.respond(req);
    const live = (f: () => Promise<unknown>): Brain => ({ kind: 'live', respond: f as Brain['respond'] });
    const never = () => new Promise<void>(() => {});
    const bad: [Brain, () => Promise<void>][] = [
      [live(async () => { throw new Error('offline'); }), never],
      [live(() => new Promise(() => {})), async () => {}],
      [live(async () => ({ words: 'hi' })), never],
      [live(async () => ({ speaker: null, text: 'ok', signs: [{ id: 'fact', before: null, after: 'the student never wrote this' }] })), never],
    ];
    for (const [brain, wait] of bad) expect(await withFallback(brain, wait).respond(req)).toEqual(expected);
  });
  test('the Mirror quotes the student exactly and gives no mark', async () => {
    const after = 'Most money comes early. So it is gone by August, because nobody saved. I would check each month.';
    const out = await builtInBrain.respond({ agent: 'mirror', retryReason: null, input: { level: 'leaders', before: 'I do not know.', after, pictures: false } });
    expect(out.text).toMatch(/^I noticed/);
    expect(out.signs!.filter((s) => s.after)).toHaveLength(4);
    for (const s of out.signs!) if (s.after) expect(after).toContain(s.after);
  });
});

test('areas are the same everywhere', () => expect(AREAS).toEqual(['hill', 'middle', 'lake']));
