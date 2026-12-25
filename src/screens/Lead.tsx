// The lead chapter: the crew disagree, one of them is confidently wrong, and the student decides.
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { dayWords, leadFrames } from '../missions/ninety-dry-days/scene';
import { numberOf, textOf, useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { CrewLine } from '../ui/CrewLine';
import { DayRun } from '../ui/DayRun';
import { Button, Card, Choice, Heading, Say, Screen, Small, TextBox } from '../ui/kit';
import { SupplyGraph } from '../ui/SupplyGraph';
import { color, space } from '../ui/theme';
import { Village } from '../ui/Village';
import { Err, GameBar } from './parts';

const STORY = leadFrames('share')[30];

export function LeadScreen({ onHome }: { onHome: () => void }) {
  const { game, level, draft, set, act } = useGame();
  const lead = game.lead!;
  const def = level.lead!;
  const page = lead.phase === 'working' ? Math.min(2, numberOf(draft, 'page')) : 0;
  const back = () => { if (page > 0) set({ page: page - 1 }); else onHome(); return true; };
  useBack(back);
  const bar = <GameBar title="You lead" onHome={onHome} onBack={page > 0 ? back : undefined} />;
  const choice = textOf(draft, 'choice');
  const why = textOf(draft, 'why');

  if (lead.phase === 'offered')
    return (
      <Screen top={bar} footer={<><Button label="Lead the crew" onPress={() => act({ type: 'start_lead' })} />{level.leadOptional ? <Button kind="plain" label="Skip this part" onPress={() => act({ type: 'skip_lead' })} /> : null}</>}>
        <Village frame={STORY} label={`New families arrive near Lake. ${dayWords(STORY, level.level)}`} />
        <Heading>Something has changed</Heading>
        {def.story.map((l) => <Say key={l}>{l}</Say>)}
      </Screen>
    );
  if (lead.phase === 'result') return <LeadResult onHome={onHome} />;
  if (page === 0)
    return (
      <Screen top={bar} footer={<Button label="Question the crew" onPress={() => set({ page: 1 })} />}>
        <Heading>What we know</Heading>
        <Card>{def.facts.map((f) => <Say key={f}>{f}</Say>)}</Card>
        <Card><Heading style={{ fontSize: 19 }}>Water from the spring</Heading><SupplyGraph need={false} /></Card>
      </Screen>
    );
  if (page === 1)
    return (
      <Screen top={bar} footer={<><Err /><Button label="I am ready to decide" onPress={() => set({ page: 2 })} /></>}>
        <Heading>The crew disagree</Heading>
        <Say>Listen to each one, then ask questions. An agent can sound sure and still be mistaken.</Say>
        {[...def.proposals.map((p) => ({ line: { speaker: p.speaker, text: p.text }, id: p.id })), { line: lead.asks, id: 'dev' }].map(({ line, id }) => (
          <View key={id} style={{ gap: space.s }}>
            <CrewLine line={line} />
            {def.talk.filter((t) => t.to === line.speaker).map((t) => {
              const said = lead.talk.find((x) => x.id === t.id);
              return said ? <View key={t.id} style={s.reply}><Text style={s.you}>You: {t.ask}</Text><CrewLine line={said.line} /></View>
                : <View key={t.id} style={s.reply}><Button kind="plain" label={t.ask} onPress={() => act({ type: 'talk', id: t.id }).then(() => set({ page: 1 }))} /></View>;
            })}
          </View>
        ))}
        {lead.hintOpened ? <Card><Small style={{ fontWeight: '800' }}>Where could I start?</Small><Say>{def.hint}</Say></Card>
          : <Button kind="plain" label="Where could I start?" onPress={() => act({ type: 'open_hint' }).then(() => set({ page: 1 }))} />}
      </Screen>
    );
  return (
    <Screen top={bar} footer={<><Err /><Button label="Run all three plans" disabled={!choice || !why.trim()} onPress={() => act({ type: 'decide_lead', choice, explanation: why })} /></>}>
      <Heading>{def.question}</Heading>
      <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
        {def.proposals.map((p) => <Choice key={p.id} label={p.title} detail={`${p.speaker}'s plan`} selected={choice === p.id} onPress={() => set({ choice: p.id })} />)}
      </View>
      <TextBox label="Defend your decision" value={why} onChange={(t) => set({ why: t })} />
    </Screen>
  );
}

function LeadResult({ onHome }: { onHome: () => void }) {
  const { game, level, draft, set, act } = useGame();
  const lead = game.lead!;
  const outcomes = useMemo(() => level.lead!.outcomes(), [level]);
  const frames = useMemo(() => leadFrames(lead.choice!), [lead.choice]);
  const reply = textOf(draft, 'reply');
  return (
    <Screen top={<GameBar title="All three plans" onHome={onHome} />} footer={<><Err /><Button label="Carry on" onPress={() => act({ type: 'finish_lead', reply })} /></>}>
      <Heading>You chose: {outcomes.find((o) => o.id === lead.choice)!.title}</Heading>
      <DayRun frames={frames} level={level.level} autoPlay={false} />
      <Heading style={{ fontSize: 20 }}>All three, side by side</Heading>
      {outcomes.map((o) => (
        <Card key={o.id} style={o.id === lead.choice ? { borderColor: color.water, borderWidth: 3 } : undefined}>
          <Text style={s.title}>{o.title}{o.id === lead.choice ? ' (your choice)' : ''}</Text>
          {o.facts.map((f) => <Say key={f}>{f}</Say>)}
        </Card>
      ))}
      {lead.question ? <CrewLine line={lead.question} /> : null}
      <TextBox label="Your reply (you can leave this empty)" value={reply} onChange={(t) => set({ reply: t })} />
    </Screen>
  );
}
const s = StyleSheet.create({
  reply: { marginLeft: space.l, gap: space.s },
  you: { fontSize: 16, fontWeight: '700', color: color.ink, textAlign: 'right' },
  title: { fontSize: 18, fontWeight: '800', color: color.ink },
});
