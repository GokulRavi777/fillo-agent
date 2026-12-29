import { useState } from 'react';
import { Alert, View } from 'react-native';
import { exportPlayer, importPlayer } from '../storage/save-file';
import { pickSave, shareSave } from '../storage/device';
import { inWords } from '../core/model/personal';
import { STARTERS } from '../core/model/starters';
import { SEATS } from '../core/simulation';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { allProgress, loadLessons } from '../storage/repo';
import { LIVE_ADDRESS, useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Card, Heading, Row, Say, Screen, Small, TextBox, TopBar } from '../ui/kit';
import { Avatar } from '../ui/Pictures';
import { LiveCrew } from './LiveCrew';
import { LEVELS } from './levels';
import { shownName } from './Login';
import { ProgressView } from './Progress';

/** A quick sum keeps young children away from deleting and sharing. It is not a security lock. */
export function Check({ onPass, onBack, why = 'This page can delete work and share files. To open it, answer this:' }: { onPass: () => void; onBack: () => void; why?: string }) {
  const [sum] = useState(() => [12 + Math.floor(Math.random() * 7), 6 + Math.floor(Math.random() * 3)]);
  const [text, setText] = useState('');
  const right = Number(text) === sum[0] * sum[1];
  useBack(() => { onBack(); return true; });
  return (
    <Screen top={<TopBar title="For grown-ups" onBack={onBack} />} footer={<Button label="Continue" disabled={!right} onPress={onPass} />}>
      <Heading>Please ask a grown-up</Heading>
      <Say>{why}</Say>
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
    setMessage(p ? `${shownName(p)} is now on this phone.` : 'That file is not a Fillo Agent save file, or it is damaged. Nothing was changed.');
  };
  return (
    <Screen top={<TopBar title="For grown-ups" onBack={onBack} />}>
      <Heading>What this app does</Heading>
      <Say>Short lessons in maths, science, humanities and social sciences. In each one an AI buddy makes a mistake. The student finds it, practises, and teaches the idea back. The buddy asks questions and never gives the answer.</Say>
      <Say>{`The characters are not people. ${LIVE_ADDRESS ? 'They follow written rules, unless you turn on the live AI crew below.' : 'In this version they follow written rules and do not use an online AI service.'}`}</Say>
      <Say>In homework, a teacher gives a student a problem to share with a subject agent. The agent does its part only after the student has answered and given a reason. A teacher who logs in on this phone can read that homework.</Say>
      <Heading style={{ fontSize: 21 }}>Privacy</Heading>
      <Say>Nicknames, answers and progress stay on this phone. There are no online accounts, adverts or tracking. The PIN only keeps other children out. It is not strong security.</Say>
      <Say>{LIVE_ADDRESS ? 'This version can use the internet, only for the live AI crew. That is off until you turn it on. Android backup is turned off.' : 'The release version of this app has no internet permission, and Android backup is turned off.'}</Say>
      {LIVE_ADDRESS ? <LiveCrew /> : null}
      <Say>Something leaves the app only if you tap “Save file” or “Save or show a teacher”, and then choose where to send it. Those files contain what the student wrote. Homework is not included.</Say>
      <Say>If a student writes something that sounds like distress, the app stops and suggests talking to a trusted adult. It is a simple word check. It can miss things, and it cannot tell you.</Say>
      <Heading style={{ fontSize: 21 }}>Students and progress</Heading>
      <Small>“Strong” means nearly every practice question was right without a hint. It is a guide for what to do next, not a mark, so please do not use it to judge a child.</Small>
      {app.players.map((p) => (
        <Card key={p.id}>
          <Row><Avatar id={p.avatar} size={44} /><Heading style={{ fontSize: 19, flex: 1 }}>{shownName(p)}, {LEVELS.find((l) => l.id === p.level)!.name}</Heading></Row>
          <ProgressView level={p.level} lessons={loadLessons(app.db, p.id)} />
          {allProgress(app.db, p.id).filter((g) => g.model.history.length).map((g) => (
            <View key={g.level}>
              <Small>Team mission, {LEVELS.find((l) => l.id === g.level)!.name}: {g.model.history.length} decisions seen.</Small>
              {SEATS.map((s) => <Small key={s}>{ninetyDryDays[g.level].seats[s].title}: {inWords(STARTERS[g.level], g.model, s)}</Small>)}
            </View>
          ))}
          {p.hasPin ? <Button kind="plain" label="Remove the PIN" onPress={() => { app.clearPin(p); setMessage(`${shownName(p)} can now log in without a PIN.`); }} /> : null}
          <Button kind="plain" label="Save file" hint="Makes a file you can move to another phone" onPress={() => shareSave(exportPlayer(app.db, p))} />
          <Button kind="danger" label={`Delete ${shownName(p)}`} onPress={() => sure('Delete this student?', 'Their answers, progress and learning model will be removed from this phone. This cannot be undone.', () => { app.removePlayer(p); setMessage('Deleted.'); })} />
        </Card>
      ))}
      {app.teachers.map((t) => (
        <Card key={`t${t.id}`}>
          <Heading style={{ fontSize: 19 }}>{t.name}, teacher</Heading>
          {t.hasPin ? <Button kind="plain" label="Remove the PIN" onPress={() => { app.clearTeacherPin(t); setMessage(`${t.name} can now log in without a PIN.`); }} /> : null}
          <Button kind="danger" label={`Delete ${t.name}`} onPress={() => sure('Delete this teacher?', 'All homework from this teacher, with the work of the students in it, will be removed from this phone. This cannot be undone.', () => { app.removeTeacher(t); setMessage('Deleted.'); })} />
        </Card>
      ))}
      <Button kind="plain" label="Load a save file" onPress={load} />
      {message ? <Say>{message}</Say> : null}
      {app.players.length || app.teachers.length ? <Button kind="danger" label="Delete everything" onPress={() => sure('Delete everything?', 'Every student and teacher on this phone will be removed. This cannot be undone.', () => { app.removeAll(); setMessage('Everything was deleted.'); })} /> : null}
      <Small>Tested with software and simulated students. It has not been shown to improve learning.</Small>
    </Screen>
  );
}
