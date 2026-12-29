// For teachers: log in, put a student and a subject agent in a room, and read how they worked.
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { BUDDY, SUBJECT_NAME, SUBJECTS, type Subject } from '../core/lesson';
import { tidyName } from '../core/pin';
import { EXPERT, shares, type Problem, type RoomEvent, type RoomState } from '../core/room';
import { problemById, PROBLEMS } from '../homework/problems';
import type { Player, Room, Teacher as TeacherRow } from '../storage/repo';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy } from '../ui/Buddy';
import { Button, Card, Choice, Heading, Row, Say, Screen, Small, TextBox, TopBar, useAnnounce } from '../ui/kit';
import { Avatar } from '../ui/Pictures';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';
import { Check } from './GrownUp';
import { levelName } from './levels';
import { Keypad, shownName, Unlock } from './Login';
import { Notebook, Plan } from './RoomView';

export function Teacher({ onBack, onGrownUp }: { onBack: () => void; onGrownUp: () => void }) {
  const app = useApp();
  const [who, setWho] = useState<TeacherRow | null>(null);
  const [adding, setAdding] = useState(false);
  if (app.teacher) return <Desk onBack={() => { app.logOutTeacher(); onBack(); }} />;
  if (who) return <Unlock name={who.name} tryPin={(pin) => app.logInTeacher(who, pin)} onBack={() => setWho(null)} onGrownUp={onGrownUp} />;
  if (adding) return <NewTeacher onBack={() => setAdding(false)} />;
  return <Pick onBack={onBack} onNew={() => setAdding(true)} onPick={(t) => { if (t.hasPin) setWho(t); else app.logInTeacher(t, ''); }} />;
}

function Pick({ onBack, onNew, onPick }: { onBack: () => void; onNew: () => void; onPick: (t: TeacherRow) => void }) {
  const app = useApp();
  useBack(() => { onBack(); return true; });
  return (
    <Screen top={<TopBar title="Teacher login" onBack={onBack} />} footer={<Button kind={app.teachers.length ? 'plain' : 'main'} label="New teacher" onPress={onNew} />}>
      <Heading>{app.teachers.length ? 'Who is teaching?' : 'Welcome, teacher'}</Heading>
      <Say>Give a student a problem and a subject agent to share it with. Neither can finish alone.</Say>
      {app.teachers.map((t) => <Button key={t.id} kind="plain" label={`${t.name}${t.hasPin ? ' 🔒' : ''}`} onPress={() => onPick(t)} />)}
      <Small>Students and teachers use the same phone for now. Nothing is sent anywhere.</Small>
    </Screen>
  );
}

function NewTeacher({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const [adult, setAdult] = useState(false);
  const [name, setName] = useState('');
  const [named, setNamed] = useState(false);
  const [first, setFirst] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useAnnounce(note);
  const back = () => { if (first) { setFirst(null); setNote(null); } else if (named) setNamed(false); else onBack(); };
  useBack(() => { back(); return true; });
  if (!adult) return <Check why="Only a teacher should do this. To carry on, answer this:" onPass={() => setAdult(true)} onBack={onBack} />;
  if (!named)
    return (
      <Screen top={<TopBar title="New teacher" onBack={back} />} footer={<Button label="Next" disabled={!tidyName(name)} onPress={() => setNamed(true)} />}>
        <Heading>What do students call you?</Heading>
        <TextBox line max={16} label="Name" value={name} onChange={setName} placeholder="For example, Ms Rao" />
      </Screen>
    );
  return (
    <Screen top={<TopBar title="New teacher" onBack={back} />}>
      <View style={s.center}><Heading>{first ? 'Type it again' : 'Choose a PIN'}</Heading>
        <Text style={[s.hint, note && s.bad]}>{note ?? (first ? 'So we know it is right' : '4 numbers. It keeps students out of your page.')}</Text></View>
      <Keypad key={first ? 'b' : 'a'} onType={() => setNote(null)} onDone={(pin) => {
        if (!first) { setFirst(pin); return; }
        if (pin === first) app.createTeacher(tidyName(name), pin); else { setFirst(null); setNote('Those did not match. Start again.'); }
      }} />
    </Screen>
  );
}

const status = (st: RoomState, p: Problem): string => {
  if (st.waiting) return '🙋 Wants your help';
  if (st.stage === 'done') return '✅ Handed in';
  if (st.stage === 'meet') return 'Not started';
  return st.stage === 'explain' ? 'Explaining the idea' : `On step ${st.part + 1} of ${p.parts.length}`;
};

function Desk({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const [page, setPage] = useState<'desk' | 'assign' | number>('desk');
  const desk = () => setPage('desk');
  if (page === 'assign') return <Assign onBack={desk} />;
  if (page !== 'desk') return <Review id={page} onBack={desk} />;
  return <DeskPage onBack={onBack} onAssign={() => setPage('assign')} onRoom={setPage} name={app.teacher!.name} />;
}

function DeskPage({ name, onBack, onAssign, onRoom }: { name: string; onBack: () => void; onAssign: () => void; onRoom: (id: number) => void }) {
  const app = useApp();
  useBack(() => { onBack(); return true; });
  const rows = app.rooms.flatMap((r) => { const p = problemById(r.problem); const who = app.players.find((x) => x.id === r.player); return p && who ? [{ r, p, who }] : []; })
    .sort((a, b) => Number(b.r.state.waiting) - Number(a.r.state.waiting) || b.r.id - a.r.id);
  return (
    <Screen top={<TopBar title="Teacher" onBack={onBack} backLabel="Log out" right={<View style={{ width: 64 }} />} />} footer={<Button label="Give homework" onPress={onAssign} />}>
      <Heading>Hello, {name}</Heading>
      {rows.length ? <Say>Open a room to see how they worked.</Say> : <Say>No homework yet. Choose a student, an agent and a problem.</Say>}
      {rows.map(({ r, p, who }) => (
        <Pressable key={r.id} accessibilityRole="button" accessibilityLabel={`${shownName(who)} with ${BUDDY[p.subject]}: ${p.title}. ${status(r.state, p)}`} onPress={() => onRoom(r.id)}
          style={({ pressed }) => [s.room, { borderColor: SUBJECT_COLOR[p.subject].main }, pressed && { opacity: 0.7 }]}>
          <Avatar id={who.avatar} size={44} /><Buddy subject={p.subject} size={44} />
          <View style={{ flex: 1 }}><Text style={s.name}>{shownName(who)} + {BUDDY[p.subject]}</Text><Small>{p.title}</Small><Text style={s.status}>{status(r.state, p)}</Text></View>
        </Pressable>
      ))}
    </Screen>
  );
}

function Assign({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const [step, setStep] = useState(0);
  const [who, setWho] = useState<Player | null>(null);
  const [subject, setSubject] = useState<Subject | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [note, setNote] = useState('');
  const back = () => (step ? setStep(step - 1) : onBack());
  useBack(() => { back(); return true; });
  const top = <TopBar title={`Give homework, step ${step + 1} of 3`} onBack={back} />;
  if (step === 0) {
    const able = app.players.filter((p) => p.level !== 'explorers');
    return (
      <Screen key={0} top={top} footer={<Button label="Next" disabled={!who} onPress={() => setStep(1)} />}>
        <Heading>Which student?</Heading>
        {able.length ? null : <Say>No students yet. Ask a student to tap “New student” on the first page, then come back.</Say>}
        <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
          {able.map((p) => <Choice key={p.id} label={shownName(p)} detail={levelName(p.level)} picture={<Avatar id={p.avatar} size={44} />} selected={who?.id === p.id} onPress={() => { setWho(p); setProblem(null); }} />)}
        </View>
        <Small>Homework needs typing, so it is for ages 10 and up.</Small>
      </Screen>
    );
  }
  if (step === 1)
    return (
      <Screen key={1} top={top} footer={<Button label="Next" disabled={!subject} onPress={() => setStep(2)} />}>
        <Heading>Which agent for {shownName(who!)}?</Heading>
        <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
          {SUBJECTS.map((x) => <Choice key={x} label={`${BUDDY[x]}, ${EXPERT[x].job}`} detail={`Knows ${EXPERT[x].knows}`} picture={<Buddy subject={x} size={48} />} selected={subject === x} onPress={() => { setSubject(x); setProblem(null); }} />)}
        </View>
        <Small>Every agent asks one question at a time and never gives the answer.</Small>
      </Screen>
    );
  return (
    <Screen key={2} top={top} footer={<Button label={`Put ${shownName(who!)} and ${BUDDY[subject!]} together`} disabled={!problem} onPress={() => { app.assign(who!.id, problem!.id, note); onBack(); }} />}>
      <Heading>Which {SUBJECT_NAME[subject!]} problem?</Heading>
      <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
        {PROBLEMS.filter((p) => p.subject === subject && p.level === who!.level).map((p) => (
          <Choice key={p.id} label={`${p.emoji} ${p.title}`} detail={p.question} selected={problem?.id === p.id} onPress={() => setProblem(p)} />
        ))}
      </View>
      <TextBox label="A note for the student (optional)" max={300} value={note} onChange={setNote} />
    </Screen>
  );
}

function Review({ id, onBack }: { id: number; onBack: () => void }) {
  const app = useApp();
  const [text, setText] = useState('');
  useBack(() => { onBack(); return true; });
  const r: Room | undefined = app.rooms.find((x) => x.id === id);
  const p = r && problemById(r.problem);
  const who = r && app.players.find((x) => x.id === r.player);
  if (!r || !p || !who) return <Screen top={<TopBar title="Homework" onBack={onBack} />}><Say>This homework is no longer here.</Say></Screen>;
  const remove = () => Alert.alert('Delete this homework?', 'The work in it will be removed from this phone. This cannot be undone.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => { app.removeRoom(id); onBack(); } }]);
  const agent = BUDDY[p.subject];
  return (
    <Screen top={<TopBar title={`${shownName(who)} + ${agent}`} onBack={onBack} right={<View style={{ width: 64 }} />} />}>
      <Heading>{p.emoji} {p.title}</Heading>
      <Text style={s.status}>{status(r.state, p)}</Text>
      <Card>{shares(p, r.state).map((x) => <Say key={x}>{x}</Say>)}</Card>
      {r.state.stage === 'work' ? (
        <Card>
          <TextBox label={`Write to ${shownName(who)}`} max={300} value={text} onChange={setText} />
          <Button label="Send" disabled={!text.trim()} onPress={() => { app.replyInRoom(id, text); setText(''); }} />
        </Card>
      ) : null}
      <Plan p={p} state={r.state} student={shownName(who)} />
      <Notebook p={p} state={r.state} title={`What ${agent} learned`} />
      <Heading style={{ fontSize: 20 }}>Everything that happened</Heading>
      {r.state.log.length ? r.state.log.map((e, i) => <Line key={i} e={e} p={p} student={shownName(who)} agent={agent} />) : <Small>Nothing yet.</Small>}
      <Small>Use this to start a conversation. It is not a mark, and it does not prove who typed the words.</Small>
      <Button kind="danger" label="Delete this homework" onPress={remove} />
    </Screen>
  );
}

function Line({ e, p, student, agent }: { e: RoomEvent; p: Problem; student: string; agent: string }) {
  const step = e.part < p.parts.length ? p.parts[e.part].name : 'The whole idea';
  const who = e.type === 'agent' ? agent : e.type === 'teacher' ? 'You' : student;
  const text = e.type === 'stuck' ? 'Asked for your help.' : e.type === 'answer' ? `Answer: ${e.text}${e.held ? ' ✅' : ' (did not hold)'}` : e.type === 'reason' ? `Reason: ${e.text}` : e.type === 'agent' && e.kind === 'refused' ? `${student} asked for the answer. ${agent} said: ${e.text}` : e.text;
  return (
    <View style={[s.line, e.type === 'agent' && { borderLeftColor: SUBJECT_COLOR[p.subject].main }, e.type === 'teacher' && { borderLeftColor: color.sun }]}>
      <Row><Text style={s.lineWho}>{who}</Text><Small style={{ flex: 1, textAlign: 'right' }}>{step}</Small></Row>
      <Text style={s.lineText}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  center: { alignItems: 'center', gap: space.xs },
  hint: { fontSize: 17, lineHeight: 24, color: color.soft, textAlign: 'center' },
  bad: { color: color.clay, fontWeight: '700' },
  room: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 84, padding: space.m, borderRadius: radius.m, borderWidth: 2, backgroundColor: color.card },
  name: { fontSize: 18, lineHeight: 24, fontWeight: '900', color: color.ink },
  status: { fontSize: 15, lineHeight: 21, fontWeight: '800', color: color.brandDark },
  line: { backgroundColor: color.card, borderRadius: radius.s, borderLeftWidth: 5, borderLeftColor: color.brand, padding: space.m, gap: 2 },
  lineWho: { fontSize: 15, fontWeight: '900', color: color.ink },
  lineText: { fontSize: 16, lineHeight: 23, color: color.ink },
});
