// The plan runs, and the student sees what happened.
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { canFinish, currentChapter } from '../core/engine';
import { framesFor, framesWithout } from '../missions/ninety-dry-days/scene';
import { useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { CrewLine } from '../ui/CrewLine';
import { DayRun, WithAndWithout } from '../ui/DayRun';
import { Button, Card, Heading, Say, Screen, Small } from '../ui/kit';
import { space } from '../ui/theme';
import { Err, GameBar } from './parts';

export function Result({ onHome }: { onHome: () => void }) {
  const { game, level, act } = useGame();
  const [ended, setEnded] = useState(false);
  const c = currentChapter(game)!;
  const last = c.attempts.at(-1)!;
  const crew = useMemo(() => framesWithout(level.level, c.seat), [level.level, c.seat]);
  // A plan the village cannot pay for is never built, so the crew's own plan runs.
  const mine = useMemo(() => (last.cause === 'over-budget' ? crew : framesFor(level.level, c.seat, last.decision)), [level.level, c.seat, last, crew]);
  useBack(() => { onHome(); return true; });

  if (c.phase === 'running')
    return (
      <Screen top={<GameBar title="The plan runs" onHome={onHome} />} footer={<Button kind={ended ? 'main' : 'plain'} label={ended ? 'What happened?' : 'Skip to the end'} onPress={() => act({ type: 'show_result' })} />}>
        <Say big>{level.writes ? `${mine.length} dry days begin.` : 'Ten dry days begin.'}</Say>
        {last.cause === 'over-budget' ? <Say>The village cannot pay for this tank, so it was not built.</Say> : null}
        <DayRun key={c.attempts.length} frames={mine} level={level.level} autoPlay onEnd={() => setEnded(true)} />
      </Screen>
    );
  return (
    <Screen top={<GameBar title={level.seats[c.seat].title} onHome={onHome} />}
      footer={<>
        <Err />
        {last.held ? <Button label="Carry on" onPress={() => act({ type: 'finish_chapter' })} /> : (
          <>
            <Button label={level.writes ? 'Change my plan' : 'Try again'} onPress={() => act({ type: 'revise' })} />
            {canFinish(c) ? <Button kind="plain" label="Leave it for now and carry on" onPress={() => act({ type: 'finish_chapter' })} /> : null}
          </>
        )}
      </>}>
      <Heading>{last.contribution}</Heading>
      {c.question && !last.held ? <CrewLine line={c.question} /> : null}
      <DayRun key={c.attempts.length} frames={mine} level={level.level} autoPlay={false} />
      <Card>{last.facts.map((f) => <Say key={f}>{f}</Say>)}</Card>
      {level.writes ? (
        <View style={{ gap: space.s }}>
          <WithAndWithout mine={mine} crew={crew} />
          <Small>Blue days: everyone had enough safe water. Red days: someone did not.</Small>
        </View>
      ) : null}
    </Screen>
  );
}
