import { useState } from 'react';
import { Alert, View } from 'react-native';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { framesFor } from '../missions/ninety-dry-days/scene';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Choice, Heading, Row, Say, Screen, TopBar } from '../ui/kit';
import { Avatar } from '../ui/Pictures';
import { space } from '../ui/theme';
import { Village } from '../ui/Village';
import { LEVELS } from './levels';

/** Only the first day is shown, before anything goes wrong. */
const FIRST_DAY = framesFor('leaders', 'builder', { tank: 150000 })[0];

export function PlayerHome({ onBack, onPlay, onLearned, onQuick }: { onBack: () => void; onPlay: () => void; onLearned: () => void; onQuick: () => void }) {
  const app = useApp();
  const [levels, setLevels] = useState(false);
  const back = () => { if (levels) setLevels(false); else onBack(); return true; };
  useBack(back);
  const p = app.player!;
  const def = ninetyDryDays[p.level];
  const game = app.progress!.game;
  // Quick jobs open after the first mission, or for anyone who has already made a few decisions.
  const quick = game?.stage === 'report' || app.progress!.model.history.length >= 4;
  const begin = () => { app.startMission(); onPlay(); };
  const again = () => {
    if (!game) return begin();
    Alert.alert('Start again?', 'This clears the answers from your last mission. Your crew keeps what it has learned about you.', [
      { text: 'Cancel', style: 'cancel' }, { text: 'Start again', onPress: begin },
    ]);
  };
  if (levels)
    return (
      <Screen top={<TopBar title="Change level" onBack={back} />}>
        <Heading>Pick a level</Heading>
        <Say>Each level is saved on its own, so you can come back.</Say>
        <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
          {LEVELS.map((l) => <Choice key={l.id} label={l.name} detail={l.detail} selected={p.level === l.id} onPress={() => { app.changeLevel(l.id); setLevels(false); }} />)}
        </View>
      </Screen>
    );
  return (
    <Screen top={<TopBar title={LEVELS.find((l) => l.id === p.level)!.name} onBack={back} backLabel="Home" />}
      footer={<>
        {game ? <Button label={game.stage === 'report' ? 'See my report' : 'Carry on'} onPress={onPlay} /> : null}
        {quick && game ? (
          <Row>
            <View style={{ flex: 1 }}><Button kind="plain" label="Quick jobs" hint="Two-minute jobs with new numbers" onPress={onQuick} /></View>
            <View style={{ flex: 1 }}><Button kind="plain" label="Start again" onPress={again} /></View>
          </Row>
        ) : <Button kind={game ? 'plain' : 'main'} label={game ? 'Start again' : 'Start the mission'} onPress={again} />}
        <Row>
          <View style={{ flex: 1 }}><Button kind="plain" label="Change level" onPress={() => setLevels(true)} /></View>
          {p.level === 'explorers' ? null : <View style={{ flex: 1 }}><Button kind="plain" label="My crew" hint="What my crew has learned about me" onPress={onLearned} /></View>}
        </Row>
      </>}>
      <Village frame={FIRST_DAY} label="The village on the first day. There is plenty of water." ten={p.level === 'explorers'} />
      <Row style={{ gap: space.m }}><Avatar id={p.avatar} size={52} /><Heading style={{ flex: 1 }}>{def.title}</Heading></Row>
      {def.intro.map((l) => <Say key={l}>{l}</Say>)}
    </Screen>
  );
}
