import { Alert, View } from 'react-native';
import { correct, ENOUGH_DECISIONS, inWords, newModel } from '../core/model/personal';
import { STARTERS } from '../core/model/starters';
import { SEATS } from '../core/simulation';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Card, Heading, Row, Say, Screen, Small, TopBar } from '../ui/kit';

export function Learned({ onBack }: { onBack: () => void }) {
  const app = useApp();
  useBack(() => { onBack(); return true; });
  const { model, level } = app.progress!;
  const net = STARTERS[level];
  const reset = () =>
    Alert.alert('Reset what the crew has learned?', 'The crew will start getting to know you again. Your mission is not changed.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: () => app.setModel(newModel) },
    ]);
  const said = (n: number) => (n > 0 ? 'You told us this feels easier.' : n < 0 ? 'You told us this feels harder.' : null);
  return (
    <Screen top={<TopBar title="My crew" onBack={onBack} />} footer={<Button kind="danger" label="Reset what it has learned" onPress={reset} />}>
      <Heading>What my crew has learned about me</Heading>
      <Say>A small model on this phone guesses which job will be hard but possible for you. It is only a guess, and you can correct it.</Say>
      {model.history.length < ENOUGH_DECISIONS ? <Say>{`It has seen ${model.history.length} of your decisions so far, so it is still getting to know you.`}</Say> : null}
      {SEATS.map((s) => (
        <Card key={s}>
          <Heading style={{ fontSize: 19 }}>{ninetyDryDays[level].seats[s].title}</Heading>
          <Say>{inWords(net, model, s)}</Say>
          {said(model.corrections[s]) ? <Small>{said(model.corrections[s])}</Small> : null}
          <Row>
            <View style={{ flex: 1 }}><Button kind="plain" label="It feels easier" onPress={() => app.setModel((m) => correct(net, m, s, 1))} /></View>
            <View style={{ flex: 1 }}><Button kind="plain" label="It feels harder" onPress={() => app.setModel((m) => correct(net, m, s, -1))} /></View>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
