import { useState } from 'react';
import { View } from 'react-native';
import { currentChapter, swapOptions } from '../core/engine';
import type { Seat } from '../core/simulation';
import { useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { CrewLine } from '../ui/CrewLine';
import { Button, Card, Choice, Heading, Say, Screen, Small } from '../ui/kit';
import { Seats } from '../ui/Seats';
import { space } from '../ui/theme';
import { Err, GameBar } from './parts';

export function SeatOffer({ onHome }: { onHome: () => void }) {
  const { game, level, act } = useGame();
  const [swapping, setSwapping] = useState(false);
  const c = currentChapter(game)!;
  const def = level.seats[c.seat];
  useBack(() => { if (swapping) setSwapping(false); else onHome(); return true; });
  if (swapping) return <SwapSeat onBack={() => setSwapping(false)} />;
  return (
    <Screen top={<GameBar title={game.stage === 'chapter1' ? 'Job 1' : 'Job 2'} onHome={onHome} />}
      footer={<><Err /><Button label={level.writes ? 'Take this seat' : 'Yes!'} onPress={() => act({ type: 'take_seat' })} /><Button kind="plain" label={level.writes ? 'Choose another seat' : 'Pick another job'} onPress={() => setSwapping(true)} /></>}>
      <Seats away={def.owner} />
      {game.stage === 'chapter1' && game.scout ? <Card><Small style={{ fontWeight: '800' }}>Scout</Small><Say>{game.scout}</Say></Card> : null}
      <Card>
        <Small style={{ fontWeight: '800' }}>Director</Small>
        <Say>{c.offer}</Say>
      </Card>
      <Heading>{def.title}</Heading>
      <Say big>{def.job}</Say>
      {level.writes ? <Small>{def.owner} usually does this job. Today {def.owner} has lost this skill, so here is the crew's plan without it:</Small> : null}
      <CrewLine line={c.without} />
    </Screen>
  );
}

export function SwapSeat({ onBack }: { onBack: () => void }) {
  const { game, level, act } = useGame();
  const [pick, setPick] = useState<Seat | null>(null);
  const open = swapOptions(game);
  const hidden = game.revealed.filter((s) => s !== currentChapter(game)?.seat);
  return (
    <Screen top={<GameBar title="Choose a seat" onHome={onBack} onBack={onBack} />}
      footer={<><Err /><Button label="Choose this one" disabled={!pick} onPress={async () => { if (pick && (await act({ type: 'swap_seat', seat: pick }))) onBack(); }} /></>}>
      <Heading>Which seat would you like?</Heading>
      <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
        {open.map((s) => <Choice key={s} label={level.seats[s].title} detail={level.seats[s].job} selected={pick === s} onPress={() => setPick(s)} />)}
      </View>
      {hidden.length ? <Say>{`${hidden.map((s) => level.seats[s].title).join(' and ')} is closed, because the cards you have seen show its answer.`}</Say> : null}
    </Screen>
  );
}
