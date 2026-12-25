// The student does the job: look at the evidence, decide, then tell the crew why.
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { currentChapter } from '../core/engine';
import type { Decision } from '../core/mission';
import { AREAS, VILLAGE, type Area, type PerArea, type Source, type Treatment } from '../core/simulation';
import { BUILDER_CHOICES, STARTERS } from '../missions/ninety-dry-days/builders';
import { JARS, NEED } from '../missions/ninety-dry-days/explorers';
import { AREA_NAMES, lakh, num, SOURCE_NAMES, TREATMENT_NAMES } from '../missions/ninety-dry-days/shared';
import { numberOf, textOf, useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { CrewLine } from '../ui/CrewLine';
import { Evidence } from '../ui/Evidence';
import { Button, Card, Choice, Heading, Say, Screen, Small, Stepper, TextBox, Toggle } from '../ui/kit';
import { Jar, Pond } from '../ui/Pictures';
import { space } from '../ui/theme';
import { Err, GameBar, Starters } from './parts';
import { SwapSeat } from './SeatOffer';

export function Working({ onHome }: { onHome: () => void }) {
  const { game, level, draft, set, act } = useGame();
  const [swapping, setSwapping] = useState(false);
  const c = currentChapter(game)!;
  const def = level.seats[c.seat];
  const young = !level.writes;
  const page = young ? 0 : Math.min(2, numberOf(draft, 'page'));
  // After a plan breaks, start from the last decision.
  const decision = (draft.decision as Decision | undefined) ?? c.attempts.at(-1)?.decision ?? {};
  const setDecision = (change: Decision) => set({ decision: { ...decision, ...change } });
  const why = textOf(draft, 'why');
  const card = Math.min(def.cards.length - 1, numberOf(draft, 'card'));
  const back = () => {
    if (swapping) setSwapping(false);
    else if (page > 0) set({ page: page - 1 });
    else onHome();
    return true;
  };
  useBack(back);
  if (swapping) return <SwapSeat onBack={() => setSwapping(false)} />;

  const ready = def.check(decision) === null;
  const run = () => act({ type: 'decide', decision, explanation: why });
  const bar = <GameBar title={def.title} onHome={onHome} onBack={page > 0 ? back : undefined} />;
  const asked = c.question ? <CrewLine line={c.question} /> : null;
  const evidence = <Evidence cards={def.cards} level={level.level} index={card} onIndex={(i) => set({ card: i })} />;
  const hint = <Hint help={c.help} open={c.hintOpened} hint={def.hint} example={def.example} onOpen={() => act({ type: 'open_hint' })} />;
  const note = def.note ? <Card><Say>{def.note}</Say></Card> : null;
  const swap = <Button kind="plain" label={young ? 'Pick another job' : 'Choose another seat'} onPress={() => setSwapping(true)} />;

  if (young)
    return (
      <Screen top={bar} footer={<><Err /><Button label="Try it!" disabled={!ready} onPress={run} />{swap}</>}>
        {asked}
        <Say big>{def.question}</Say>
        {evidence}
        <Decide seat={def.seat} young builders={false} d={decision} set={setDecision} />
        {hint}{note}
      </Screen>
    );
  if (page === 0)
    return (
      <Screen top={bar} footer={<><Button label="I am ready to decide" onPress={() => set({ page: 1 })} />{swap}</>}>
        {asked}
        <Heading style={{ fontSize: 21 }}>{def.question}</Heading>
        {evidence}{hint}{note}
      </Screen>
    );
  if (page === 1)
    return (
      <Screen top={bar} footer={<><Err /><Button label="Next" disabled={!ready} onPress={() => set({ page: 2 })} /></>}>
        <Heading>{def.question}</Heading>
        <Decide seat={def.seat} young={false} builders={level.level === 'builders'} d={decision} set={setDecision} />
        <Small>Go back to see the evidence again. Nothing is lost.</Small>
        {note}
      </Screen>
    );
  return (
    <Screen top={bar} footer={<><Err /><Button label="Run the plan" disabled={!why.trim() || !ready} onPress={run} /></>}>
      {asked}
      <Heading>Tell the crew why</Heading>
      <Card><Say>{`Your decision: ${ready ? def.describe(decision) : 'not finished'}`}</Say></Card>
      <TextBox label={level.level === 'builders' ? 'One or two sentences' : 'How did you decide?'} value={why} onChange={(t) => set({ why: t })} />
      {level.level === 'builders' ? <Starters items={STARTERS} value={why} onPick={(t) => set({ why: t })} /> : null}
      <Small>Please do not write names or personal details.</Small>
    </Screen>
  );
}

export function Hint({ help, open, hint, example, onOpen }: { help: number; open: boolean; hint: string; example: string; onOpen: () => void }) {
  if (help === 0) return null;
  if (!open) return <Button kind="plain" label="Where could I start?" onPress={onOpen} />;
  return (
    <Card>
      <Small style={{ fontWeight: '800' }}>Where could I start?</Small><Say>{hint}</Say>
      {help === 1 ? <><Small style={{ fontWeight: '800' }}>An example from somewhere else</Small><Say>{example}</Say></> : null}
    </Card>
  );
}

export const Group = ({ children }: { children: ReactNode }) => <View accessibilityRole="radiogroup" style={{ gap: space.m }}>{children}</View>;

function Decide({ seat, young, builders, d, set }: { seat: string; young: boolean; builders: boolean; d: Decision; set: (d: Decision) => void }) {
  if (young) return <YoungDecide seat={seat} d={d} set={set} />;
  switch (seat) {
    case 'estimator':
      return builders ? (
        <Group>{BUILDER_CHOICES.estimator.map((n) => <Choice key={n} label={`${num(n)} litres`} selected={d.sendOut === n} onPress={() => set({ sendOut: n })} />)}</Group>
      ) : <Litres label="Litres to send out each day" value={d.sendOut} onChange={(n) => set({ sendOut: n })} />;
    case 'builder':
      return builders ? (
        <Group>{BUILDER_CHOICES.builder.map((n) => <Choice key={n} label={n ? `${num(n)} litres` : 'No tank'} detail={n ? `Costs ₹${lakh((n / 100000) * VILLAGE.tankLakhPer100kL)} lakh` : 'Costs nothing'} selected={d.tank === n} onPress={() => set({ tank: n })} />)}</Group>
      ) : (
        <><Litres label="Tank size in litres" value={d.tank} onChange={(n) => set({ tank: n })} /><Small>Type 0 if you think the village needs no tank.</Small></>
      );
    case 'investigator': {
      const treatment = (d.treatment as Treatment[] | undefined) ?? [];
      const flip = (t: Treatment) => set({ treatment: treatment.includes(t) ? treatment.filter((x) => x !== t) : [...treatment, t] });
      return (
        <>
          <Group>{(Object.keys(SOURCE_NAMES) as Source[]).map((n) => <Choice key={n} label={SOURCE_NAMES[n]} selected={d.source === n} onPress={() => set({ source: n, treatment })} />)}</Group>
          <Heading style={{ fontSize: 19 }}>Treatment (choose any, or none)</Heading>
          {(Object.keys(TREATMENT_NAMES) as Treatment[]).map((t) => <Toggle key={t} label={TREATMENT_NAMES[t]} on={treatment.includes(t)} onPress={() => flip(t)} />)}
        </>
      );
    }
    default: return <Share total={VILLAGE.taps} thing="taps" value={d.taps} onChange={(taps) => set({ taps })} />;
  }
}

function YoungDecide({ seat, d, set }: { seat: string; d: Decision; set: (d: Decision) => void }) {
  switch (seat) {
    case 'estimator': return <Stepper label="Buckets" value={(d.buckets as number) ?? 0} min={0} max={9} onChange={(buckets) => set({ buckets })} />;
    case 'builder': return <Group>{JARS.map((n) => <Choice key={n} picture={<Jar size={n} />} label={n ? `Holds ${n}` : 'No jar'} selected={d.jar === n} onPress={() => set({ jar: n })} />)}</Group>;
    case 'investigator':
      return (
        <>
          <Group>{(['clear', 'cloudy'] as const).map((p) => <Choice key={p} picture={<Pond kind={p} />} label={p === 'clear' ? 'Clear pond' : 'Cloudy pond'} selected={d.pond === p} onPress={() => set({ pond: p, clean: d.clean === true })} />)}</Group>
          <Toggle label="Clean it first" on={d.clean === true} onPress={() => set({ clean: d.clean !== true })} />
        </>
      );
    default: return <Share total={NEED} thing="buckets" value={d.share} onChange={(share) => set({ share })} />;
  }
}

export function Litres({ label, value, onChange }: { label: string; value: unknown; onChange: (n: number | null) => void }) {
  const n = typeof value === 'number' ? value : null;
  return (
    <>
      <TextBox numeric label={label} value={n === null ? '' : String(n)} onChange={(t) => { const digits = t.replace(/\D/g, ''); onChange(digits ? Number(digits) : null); }} />
      <Say>{n === null ? 'Use paper or a calculator if you like.' : `${num(n)} litres`}</Say>
    </>
  );
}

function Share({ total, thing, value, onChange }: { total: number; thing: string; value: unknown; onChange: (v: PerArea) => void }) {
  const v = (value as PerArea | undefined) ?? { hill: 0, middle: 0, lake: 0 };
  const left = total - AREAS.reduce((t, a) => t + v[a], 0);
  return (
    <>
      {AREAS.map((a: Area) => <Stepper key={a} label={AREA_NAMES[a]} value={v[a]} min={0} max={v[a] + left} onChange={(n) => onChange({ ...v, [a]: n })} />)}
      <Say>{left ? `${left} ${thing} left to place.` : `All ${thing} are placed.`}</Say>
    </>
  );
}
