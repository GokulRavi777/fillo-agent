import { View } from 'react-native';
import { SIGN_NAMES } from '../core/agents/mirror';
import { reportText } from '../core/report';
import { shareReport } from '../storage/device';
import { useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Card, Heading, Say, Screen, Small } from '../ui/kit';
import { space } from '../ui/theme';
import { GameBar } from './parts';

export function Report({ onHome }: { onHome: () => void }) {
  const { game, level } = useGame();
  useBack(() => { onHome(); return true; });
  const said = (q: typeof level.opening, a: string) => q.choices?.find((c) => c.id === a)?.label ?? a;
  const signs = game.mirror!.signs.filter((s) => s.before || s.after);
  const chapters = [game.chapters.chapter1!, game.chapters.chapter2!];
  return (
    <Screen top={<GameBar title="Thinking report" onHome={onHome} />}
      footer={<><Button label="Finish" onPress={onHome} />{level.writes ? <Button kind="plain" label="Save or show a teacher" hint="Opens your phone's share menu" onPress={() => shareReport(reportText(game, level))} /> : null}</>}>
      <Heading>{level.writes ? 'How your thinking changed' : 'You did it!'}</Heading>
      <Say>{game.mirror!.text}</Say>
      <Card><Small style={{ fontWeight: '800' }}>First</Small><Say>{level.opening.text}</Say><Say big>{level.writes ? `“${said(level.opening, game.opening)}”` : said(level.opening, game.opening)}</Say></Card>
      <Card><Small style={{ fontWeight: '800' }}>Last</Small><Say>{level.closing.text}</Say><Say big>{level.writes ? `“${said(level.closing, game.closing)}”` : said(level.closing, game.closing)}</Say></Card>
      {signs.length ? (
        <Card>
          <Heading style={{ fontSize: 19 }}>What the Mirror noticed</Heading>
          <Small>The Mirror only looks for simple signs in your words. It can miss things, and it is not a mark.</Small>
          {signs.map((s) => (
            <View key={s.id} style={{ gap: space.xs }}>
              <Say style={{ fontWeight: '700' }}>{SIGN_NAMES[s.id]}</Say>
              <Small>First: {s.before ? `“${s.before}”` : 'not noticed'}</Small>
              <Small>Last: {s.after ? `“${s.after}”` : 'not noticed'}</Small>
            </View>
          ))}
        </Card>
      ) : null}
      {level.writes ? (
        <Card>
          <Heading style={{ fontSize: 19 }}>What you added to the crew</Heading>
          {chapters.map((c) => {
            const last = c.attempts.at(-1)!;
            return <View key={c.seat}><Say style={{ fontWeight: '700' }}>{level.seats[c.seat].title}</Say><Small>{level.seats[c.seat].describe(last.decision)}. {last.daysAdded ? `${last.daysAdded} more days of enough safe water.` : 'This one is still open. You can try it again.'}{c.attempts.length > 1 ? ' You changed your plan after seeing what happened.' : ''}</Small></View>;
          })}
          {game.lead?.choice ? <View><Say style={{ fontWeight: '700' }}>Leading the crew</Say><Small>You chose: {level.lead!.proposals.find((p) => p.id === game.lead!.choice)!.title}. “{game.lead.explanation}”</Small></View> : null}
        </Card>
      ) : null}
    </Screen>
  );
}
