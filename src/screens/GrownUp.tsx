import { useState } from 'react';
import { Alert, View } from 'react-native';
import { exportPlayer, importPlayer } from '../storage/save-file';
import { pickSave, shareSave } from '../storage/device';
import { inWords } from '../core/model/personal';
import { STARTERS } from '../core/model/starters';
import { SEATS } from '../core/simulation';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { allProgress } from '../storage/repo';
import { LIVE_ADDRESS, useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Card, Heading, Row, Say, Screen, Small, TextBox, TopBar } from '../ui/kit';
import { Avatar, avatarName } from '../ui/Pictures';
import { LiveCrew } from './LiveCrew';
import { LEVELS } from './Players';

/** A quick sum keeps young children away from deleting and sharing. It is not a security lock. */
function Check({ onPass, onBack }: { onPass: () => void; onBack: () => void }) {
  const [sum] = useState(() => [12 + Math.floor(Math.random() * 7), 6 + Math.floor(Math.random() * 3)]);
  const [text, setText] = useState('');
  const right = Number(text) === sum[0] * sum[1];
  useBack(() => { onBack(); return true; });
  return (
    <Screen top={<TopBar title="For grown-ups" onBack={onBack} />} footer={<Button label="Continue" disabled={!right} onPress={onPass} />}>
      <Heading>Please ask a grown-up</Heading>
      <Say>This page can delete work and share files. To open it, answer this:</Say>
      <TextBox numeric label={`What is ${sum[0]} × ${sum[1]}?`} value={text} onChange={setText} />
    </Screen>
  );
}

export function GrownUp({ onBack }: { onBack: () => void }) {
  const [passed, setPassed] = useState(false);
  return passed ? <GrownUpPage onBack={onBack} /> : <Check onPass={() => setPassed(true)} onBack={onBack} />;
}

function GrownUpPage({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const [message, setMessage] = useState<string | null>(null);
  useBack(() => { onBack(); return true; });
  const sure = (title: string, text: string, go: () => void) =>
    Alert.alert(title, text, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: go }]);
  const load = async () => {
    const text = await pickSave();
    if (text === null) return;
    const p = importPlayer(app.db, text);
    app.refresh();
    setMessage(p ? `${avatarName(p.avatar)} is now on this phone.` : 'That file is not a Fillo Agent save file, or it is damaged. Nothing was changed.');
  };
  return (
    <Screen top={<TopBar title="For grown-ups" onBack={onBack} />}>
      <Heading>What this app does</Heading>
      <Say>A crew of computer characters plans water for a made-up village. One job is left empty, and the plan fails until the student works it out. The crew asks questions and never gives the answer.</Say>
      <Say>{`The characters are not people. ${LIVE_ADDRESS ? 'They follow written rules, unless you turn on the live AI crew below.' : 'In this version they follow written rules and do not use an online AI service.'}`}</Say>
      <Heading style={{ fontSize: 21 }}>Privacy</Heading>
      <Say>Answers, progress and the learning model stay on this phone. There are no accounts, adverts or tracking.</Say>
      <Say>{LIVE_ADDRESS ? 'This version can use the internet, only for the live AI crew. That is off until you turn it on. Android backup is turned off.' : 'The release version of this app has no internet permission, and Android backup is turned off.'}</Say>
      {LIVE_ADDRESS ? <LiveCrew /> : null}
      <Say>Something leaves the app only if you tap “Save file” or “Save or show a teacher”, and then choose where to send it. Those files contain what the student wrote.</Say>
      <Say>If a student writes something that sounds like distress, the app stops and suggests talking to a trusted adult. It is a simple word check. It can miss things, and it cannot tell you.</Say>
      <Heading style={{ fontSize: 21 }}>What it has learned</Heading>
      <Small>The app guesses which jobs will be hard but possible. It has been tested only on simulated students, so please do not use it to judge a child.</Small>
      {app.players.map((p) => (
        <Card key={p.id}>
          <Row><Avatar id={p.avatar} size={44} /><Heading style={{ fontSize: 19, flex: 1 }}>{avatarName(p.avatar)}, {LEVELS.find((l) => l.id === p.level)!.name}</Heading></Row>
          {allProgress(app.db, p.id).map((g) => (
            <View key={g.level}>
              <Small>{LEVELS.find((l) => l.id === g.level)!.name}: {g.model.history.length} decisions seen.</Small>
              {SEATS.map((s) => <Small key={s}>{ninetyDryDays[g.level].seats[s].title}: {inWords(STARTERS[g.level], g.model, s)}</Small>)}
            </View>
          ))}
          <Button kind="plain" label="Save file" hint="Makes a file you can move to another phone" onPress={() => shareSave(exportPlayer(app.db, p))} />
          <Button kind="danger" label={`Delete ${avatarName(p.avatar)}`} onPress={() => sure('Delete this player?', 'Their answers, progress and learning model will be removed from this phone. This cannot be undone.', () => { app.removePlayer(p); setMessage('Deleted.'); })} />
        </Card>
      ))}
      <Button kind="plain" label="Load a save file" onPress={load} />
      {message ? <Say>{message}</Say> : null}
      {app.players.length ? <Button kind="danger" label="Delete everything" onPress={() => sure('Delete everything?', 'Every player on this phone will be removed. This cannot be undone.', () => { app.removeAll(); setMessage('Everything was deleted.'); })} /> : null}
      <Small>Tested with software and simulated students. It has not been shown to improve learning.</Small>
    </Screen>
  );
}
