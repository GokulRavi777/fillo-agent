// The homework room: a student and a subject agent share one problem.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BUDDY, shownOrder } from '../core/lesson';
import { enoughWords, EXPERT, greeting, lastReply, notebook, openedBy, readNumber, type Before, type Problem, type RoomAction, type RoomState } from '../core/room';
import { SUPPORT } from '../core/safety';
import { problemById } from '../homework/problems';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy, Speech } from '../ui/Buddy';
import { Button, Choice, Heading, Row, Say, Screen, Small, TextBox, TopBar, useAnnounce } from '../ui/kit';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';

/** Homework on the student's main page. Unfinished work comes first. */
export function HomeworkCards({ onRoom }: { onRoom: (id: number) => void }) {
  const app = useApp();
  const list = app.rooms.flatMap((r) => { const p = problemById(r.problem); return p ? [{ r, p }] : []; }).sort((a, b) => Number(a.r.state.stage === 'done') - Number(b.r.state.stage === 'done'));
  if (!list.length) return null;
  return (
    <>
      <Heading style={{ fontSize: 21 }}>Homework</Heading>
      {list.map(({ r, p }) => {
        const c = SUBJECT_COLOR[p.subject];
        const from = app.teachers.find((t) => t.id === r.teacher)?.name ?? 'your teacher';
        const done = r.state.stage === 'done';
        return (
          <View key={r.id} style={[s.card, { borderColor: c.main, backgroundColor: c.light }]}>
            <Row style={{ gap: space.m }}>
              <Buddy subject={p.subject} size={60} />
              <View style={{ flex: 1 }}><Text style={s.cardTitle}>{p.title}</Text><Small style={{ color: color.ink }}>From {from}, with {BUDDY[p.subject]}</Small></View>
            </Row>
            <Button kind={done ? 'plain' : 'main'} tint={c} label={done ? 'Look back' : r.state.stage === 'meet' ? `Meet ${BUDDY[p.subject]}` : 'Carry on'} hint={p.title} onPress={() => onRoom(r.id)} />
          </View>
        );
      })}
    </>
  );
}

/** Who does what. The agent's parts stay locked until the student opens them. */
export function Plan({ p, state, student = 'You' }: { p: Problem; state: RoomState; student?: string }) {
  const c = SUBJECT_COLOR[p.subject];
  return (
    <View style={s.plan}>
      {p.parts.map((x, i) => {
        const done = i < state.part || (i === state.part && state.right);
        const now = !done && i === state.part && state.stage === 'work';
        const who = x.by === 'student' ? student : BUDDY[p.subject];
        const status = done ? 'done' : now ? 'now' : x.by === 'agent' ? 'locked until the step before is done' : 'to do';
        return (
          <View key={x.name} accessible accessibilityLabel={`${who}: ${x.name}, ${status}`} style={[s.part, now && { backgroundColor: c.light }]}>
            <Text style={s.mark} allowFontScaling={false}>{done ? '✅' : now ? '👉' : x.by === 'agent' ? '🔒' : '▫️'}</Text>
            <Text style={[s.partName, !done && !now && { color: color.soft }]}>{x.name}</Text>
            <Text style={[s.who, { color: x.by === 'agent' ? c.main : color.brandDark }]}>{who}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function Notebook({ p, state, title }: { p: Problem; state: RoomState; title: string }) {
  const learned = notebook(p, state);
  return learned.length ? (
    <View style={s.book}>
      <Text accessibilityRole="header" style={s.bookTitle}>📓 {title}</Text>
      {learned.map((x) => <View key={x.name}><Small>{x.name}</Small><Text style={s.words}>“{x.words}”</Text></View>)}
    </View>
  ) : null;
}

export function RoomView({ id, onBack }: { id: number; onBack: () => void }) {
  const app = useApp();
  const [support, setSupport] = useState(false);
  useBack(() => { onBack(); return true; });
  const room = app.rooms.find((r) => r.id === id);
  const p = room && problemById(room.problem);
  if (!room || !p) return <Screen top={<TopBar title="Homework" onBack={onBack} />}><Say>This homework is no longer here.</Say></Screen>;
  if (support)
    return (
      <Screen footer={<Button kind="plain" label="Go back to the homework" onPress={() => setSupport(false)} />}>
        <Heading>Let's stop for a moment</Heading>
        {SUPPORT.lines.map((x) => <Say key={x}>{x}</Say>)}
      </Screen>
    );
  const act = (a: RoomAction) => { if (!app.roomAct(id, a)) setSupport(true); };
  const before = app.rooms.filter((r) => r.id < id).flatMap((r): Before[] => { const problem = problemById(r.problem); return problem ? [{ problem, state: r.state }] : []; });
  // A new key scrolls to the top when anything new happens, so the agent's reply is always in sight.
  return <Stage key={`${room.state.stage}-${room.state.part}-${room.state.log.length}`} p={p} st={room.state} note={room.note} before={before} act={act} onBack={onBack} />;
}

/** Sits right under a writing box, and changes as soon as there are enough words. */
function WordNote({ text }: { text: string }) {
  const ok = enoughWords(text);
  return <Text style={[s.words3, ok && { color: color.good }]}>{ok ? '✓ Enough words to share' : '⚠️ Type at least 3 words'}</Text>;
}

function Stage({ p, st, note, before, act, onBack }: { p: Problem; st: RoomState; note: string; before: Before[]; act: (a: RoomAction) => void; onBack: () => void }) {
  const c = SUBJECT_COLOR[p.subject];
  const agent = BUDDY[p.subject];
  const [plan, setPlan] = useState(false);
  /** What is still missing. The button always works, so nobody has to guess why nothing happens. */
  const [missing, setMissing] = useState<string | null>(null);
  useAnnounce(missing);
  const change = (a: { answer?: string; reason?: string }) => { setMissing(null); act({ type: 'draft', ...a }); };
  const send = (need: string | null) => (need ? setMissing(need) : act({ type: 'submit' }));
  const moreWords = 'Write a little more. Your reason needs at least 3 words.';
  const warn = missing ? <Text style={s.missing}>{missing}</Text> : null;
  useAnnounce(st.said);
  const top = <TopBar title={p.title} onBack={onBack} backLabel="Home" right={<View style={{ width: 64 }} />} />;
  const question = <View style={[s.question, { borderColor: c.main }]}><Text style={s.body}>{p.emoji} {p.question}</Text></View>;

  if (st.stage === 'meet')
    return (
      <Screen top={top} footer={<Button label={`Start with ${agent}`} tint={c} onPress={() => act({ type: 'begin' })} />}>
        <View style={{ alignItems: 'center', gap: space.xs }}><Buddy subject={p.subject} size={104} /><Heading>{agent}, {EXPERT[p.subject].job}</Heading><Small style={{ textAlign: 'center' }}>Knows {EXPERT[p.subject].knows}.</Small></View>
        <Speech subject={p.subject}><Say>{greeting(p, before)}</Say></Speech>
        {note ? <View style={s.note}><Small>From your teacher</Small><Text style={s.body}>{note}</Text></View> : null}
        <Heading style={{ fontSize: 20 }}>The problem</Heading>
        {question}
        <Heading style={{ fontSize: 20 }}>Who does what</Heading>
        <Plan p={p} state={st} />
        <Small>{agent} is a computer program, not a person. Your teacher can read this homework. Please do not type personal details.</Small>
      </Screen>
    );

  const seePlan = <Button kind="plain" label={plan ? 'Hide the plan' : 'See the problem and plan'} onPress={() => setPlan(!plan)} />;
  const open = plan ? <>{question}<Plan p={p} state={st} /></> : null;

  if (st.stage === 'work') {
    const x = p.parts[st.part];
    const place = <Small>Step {st.part + 1} of {p.parts.length}: {x.name}</Small>;
    if (x.by === 'agent') {
      const by = openedBy(st);
      const did = p.parts[st.part - 1];
      const unit = did?.by === 'student' && did.answer.kind === 'number' ? ` ${did.answer.unit}` : '';
      return (
        <Screen top={top} footer={<Button label="Next" tint={c} onPress={() => act({ type: 'next' })} />}>
          {by ? <View style={s.yes}><Text style={s.yesTitle}>✅ That holds: {by.answer}{unit}</Text><Text style={s.words}>“{by.reason}”</Text><Small>{agent} wrote down your reason.</Small></View> : null}
          {place}
          <View style={[s.unlocked, { backgroundColor: c.light, borderColor: c.main }]}><Text style={[s.cardTitle, { color: c.main }]}>🔓 You unlocked {agent}'s part</Text></View>
          <Speech subject={p.subject} mood="cheer"><Say>{st.said ?? ''}</Say></Speech>
          <Plan p={p} state={st} />
        </Screen>
      );
    }
    const choice = x.answer.kind === 'choice' ? x.answer.options : null;
    const answered = choice ? st.answer !== '' : readNumber(st.answer) !== null;
    const reply = lastReply(st);
    if (st.right)
      return (
        <Screen top={top} footer={<Button label="Next" tint={c} onPress={() => act({ type: 'next' })} />}>
          {place}
          <View style={s.yes}><Text style={s.yesTitle}>✅ That holds</Text><Text style={s.body}>{choice ? choice[Number(st.answer)] : `${st.answer} ${x.answer.kind === 'number' ? x.answer.unit : ''}`}</Text></View>
          <View style={s.book}><Text style={s.bookTitle}>📓 {agent} wrote down your reason</Text><Text style={s.words}>“{st.reason}”</Text></View>
        </Screen>
      );
    return (
      <Screen top={top} footer={<>{warn}<Button label={`Share with ${agent}`} tint={c} onPress={() => send(!answered ? (choice ? 'Choose an answer first.' : 'Type your answer as a number first.') : enoughWords(st.reason) ? null : moreWords)} /></>}>
        {place}
        {st.said ? <Speech subject={p.subject} mood="thinking"><Say>{st.said}</Say></Speech> : null}
        {reply ? <View style={s.note}><Small>From your teacher</Small><Text style={s.body}>{reply}</Text></View> : null}
        <Say big>{x.ask}</Say>
        {choice ? (
          <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
            {shownOrder(`${p.id}-${st.part}`, choice.length).map((i) => <Choice key={i} label={choice[i]} selected={st.answer === String(i)} onPress={() => change({ answer: String(i) })} />)}
          </View>
        ) : <TextBox line max={12} label={`Your answer (${x.answer.kind === 'number' ? x.answer.unit : ''})`} value={st.answer} onChange={(answer) => change({ answer })} />}
        <TextBox label="How do you know?" value={st.reason} onChange={(reason) => change({ reason })} placeholder="Type at least 3 words" />
        <WordNote text={st.reason} />
        <Small>{agent} needs your answer and your reason. {agent} looks for key words, so a good reason can be missed.</Small>
        <Heading style={{ fontSize: 18 }}>Ask {agent}</Heading>
        <Button kind="plain" label="Where do I start?" onPress={() => act({ type: 'ask', what: 'start' })} />
        <Button kind="plain" label="Show me something similar" onPress={() => act({ type: 'ask', what: 'example' })} />
        <Button kind="plain" label="Just tell me the answer" onPress={() => act({ type: 'ask', what: 'answer' })} />
        {st.tries >= 2 ? (st.waiting ? <Small>Your teacher will see that you want help. You can keep trying.</Small> : <Button kind="plain" label="Ask my teacher for help" onPress={() => act({ type: 'stuck' })} />) : null}
        {seePlan}{open}
      </Screen>
    );
  }

  if (st.stage === 'explain')
    return (
      <Screen top={top} footer={<>
        {st.right ? null : <Button label={st.asked ? 'Send again' : `Teach ${agent}`} tint={c} onPress={() => send(enoughWords(st.reason) ? null : 'Write a little more, at least 3 words.')} />}
        {warn}
        {st.right || st.asked ? <Button kind={st.right ? 'main' : 'plain'} tint={st.right ? c : undefined} label="Hand in" onPress={() => act({ type: 'finish' })} /> : null}
      </>}>
        <Speech subject={p.subject} mood={st.right ? 'cheer' : 'happy'}><Say>{st.right ? 'Now I understand how you think about it. Thank you!' : (st.said ?? 'We solved it together. Now teach me the whole idea.')}</Say></Speech>
        <Say big>{p.explain.ask}</Say>
        {st.right ? <View style={s.book}><Text style={s.words}>“{st.reason}”</Text></View> : <TextBox label="Your explanation" value={st.reason} onChange={(reason) => change({ reason })} placeholder="Type at least 3 words" />}
        {st.right ? null : <WordNote text={st.reason} />}
        {seePlan}{open}
      </Screen>
    );

  return (
    <Screen top={top} footer={<Button label="Back to my page" tint={c} onPress={onBack} />}>
      <View style={{ alignItems: 'center', gap: space.s }}><Buddy subject={p.subject} mood="cheer" size={110} /><Heading>Handed in!</Heading><Small style={{ textAlign: 'center' }}>Neither of you did it alone.</Small></View>
      <Plan p={p} state={st} />
      <Notebook p={p} state={st} title={`What ${agent} learned from you`} />
      <Small>{agent} will use this next time you work together. It stays on this phone.</Small>
    </Screen>
  );
}

const s = StyleSheet.create({
  body: { fontSize: 17, lineHeight: 25, color: color.ink },
  card: { borderRadius: radius.l, borderWidth: 2, padding: space.m, gap: space.m },
  cardTitle: { fontSize: 19, lineHeight: 25, fontWeight: '900', color: color.ink },
  question: { backgroundColor: color.card, borderRadius: radius.m, borderWidth: 2, padding: space.m },
  plan: { backgroundColor: color.card, borderRadius: radius.m, borderWidth: 1, borderColor: color.line, padding: space.xs },
  part: { flexDirection: 'row', alignItems: 'center', gap: space.s, minHeight: 42, paddingHorizontal: space.s, borderRadius: radius.s },
  mark: { fontSize: 18, width: 26, textAlign: 'center' },
  partName: { flex: 1, fontSize: 16, lineHeight: 22, fontWeight: '600', color: color.ink },
  who: { fontSize: 14, fontWeight: '900' },
  note: { backgroundColor: color.brandLight, borderRadius: radius.m, padding: space.m, gap: space.xs },
  unlocked: { borderRadius: radius.m, borderWidth: 2, padding: space.m, alignItems: 'center' },
  book: { backgroundColor: color.card, borderRadius: radius.m, borderLeftWidth: 6, borderLeftColor: color.sun, padding: space.m, gap: space.s },
  bookTitle: { fontSize: 18, lineHeight: 24, fontWeight: '900', color: color.ink },
  words: { fontSize: 17, lineHeight: 25, color: color.ink, fontStyle: 'italic' },
  words3: { fontSize: 15, lineHeight: 21, fontWeight: '800', color: color.clay, marginTop: -space.s },
  missing: { fontSize: 16, lineHeight: 23, fontWeight: '800', color: color.clay, textAlign: 'center' },
  yes: { backgroundColor: color.goodLight, borderRadius: radius.m, borderWidth: 2, borderColor: color.good, padding: space.m, gap: space.xs },
  yesTitle: { fontSize: 20, fontWeight: '900', color: color.good },
});
