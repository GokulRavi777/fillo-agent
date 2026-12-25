// One lesson, one small step per screen.
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BUDDY, newLesson, shownOrder, type Lesson, type LessonAction } from '../core/lesson';
import { SUPPORT } from '../core/safety';
import { lessonById } from '../lessons';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy, Speech } from '../ui/Buddy';
import { Button, Choice, Heading, Say, Screen, Small, TextBox, TopBar, useAnnounce, useYoung } from '../ui/kit';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';
import { speak, useVoice } from '../ui/voice';

const Pic = ({ children }: { children?: string }) => (children ? <Text style={s.pic} maxFontSizeMultiplier={1.2} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{children}</Text> : null);

function Options({ id, options, picked, onPick, numbers }: { id: string; options: string[]; picked: number | null; onPick: (i: number) => void; numbers?: boolean }) {
  const young = useYoung();
  const voice = useVoice();
  const order = numbers ? options.map((_, i) => i) : shownOrder(id, options.length);
  return (
    <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
      {young && voice ? <Button kind="plain" label="🔊 Read the choices" onPress={() => speak(order.map((i) => options[i]).join('. '), voice)} /> : null}
      {order.map((i, k) => (
        <Choice key={i} label={options[i]} selected={picked === i} onPress={() => onPick(i)}
          picture={numbers ? <View style={s.num}><Text style={s.numText} allowFontScaling={false}>{k + 1}</Text></View> : undefined} />
      ))}
    </View>
  );
}

export function LessonView({ id, onBack }: { id: string; onBack: () => void }) {
  const app = useApp();
  const l = lessonById(id)!;
  const st = app.lessons[id] ?? newLesson();
  const [support, setSupport] = useState(false);
  useBack(() => { onBack(); return true; });
  const act = (a: LessonAction) => { if (!app.lessonAct(id, a)) setSupport(true); };
  if (support)
    return (
      <Screen footer={<Button kind="plain" label="Go back to the lesson" onPress={() => setSupport(false)} />}>
        <Heading>Let's stop for a moment</Heading>
        {SUPPORT.lines.map((x) => <Say key={x}>{x}</Say>)}
      </Screen>
    );
  // A new key clears the choice and scrolls to the top when the step changes.
  return <Step key={`${st.stage}-${st.card}-${st.results.length}`} l={l} act={act} onBack={onBack} />;
}

function Step({ l, act, onBack }: { l: Lesson; act: (a: LessonAction) => void; onBack: () => void }) {
  const app = useApp();
  const young = useYoung();
  const st = app.lessons[l.id] ?? newLesson();
  const [pick, setPick] = useState<number | null>(null);
  const [text, setText] = useState('');
  const c = SUBJECT_COLOR[l.subject];
  const buddy = BUDDY[l.subject];
  const q = st.results.length;
  const quiz = l.quiz[q];
  const why = st.stage === 'fix' ? l.spot.fixed : st.stage === 'practise' ? quiz?.why : st.stage === 'teach' ? `${buddy} understands now. Thank you for teaching!` : null;
  useAnnounce(st.right ? `Yes! ${why}` : st.said);

  const place = { learn: st.card, spot: 3, fix: 4, practise: 5 + q, teach: 10, done: 11 }[st.stage];
  const title = { learn: 'Learn', spot: 'Find the mistake', fix: 'Fix it', practise: 'Practise', teach: `Teach ${buddy}`, done: 'Finished' }[st.stage];
  const top = (
    <View>
      <TopBar title={title} onBack={onBack} backLabel="Path" right={<View style={{ width: 64 }} />} />
      <View accessible accessibilityRole="progressbar" accessibilityLabel={`Step ${Math.min(place + 1, 11)} of 11`} style={s.track}><View style={[s.fill, { width: `${(place / 11) * 100}%`, backgroundColor: c.main }]} /></View>
    </View>
  );
  const yes = st.right ? (
    <View style={s.yes}><Text style={s.yesTitle}>{st.stage === 'teach' ? '🎉 You taught it!' : '✅ Yes!'}</Text><Say style={{ color: color.ink }}>{why!}</Say></View>
  ) : null;
  const said = st.said && !st.right ? <Speech subject={l.subject} mood="thinking"><Say>{st.said}</Say></Speech> : null;
  const next = <Button label="Next" tint={c} onPress={() => act({ type: 'next' })} />;
  const sure = (label: string) => <Button label={label} tint={c} disabled={pick === null} onPress={() => { if (pick !== null) { act({ type: 'pick', option: pick }); setPick(null); } }} />;

  if (st.stage === 'learn') {
    const card = l.cards[st.card];
    return (
      <Screen top={top} footer={<Button label={st.card + 1 < l.cards.length ? 'Next' : `Help ${buddy}`} tint={c} onPress={() => act({ type: 'next' })} />}>
        {st.card === 0 ? <View style={{ gap: 2 }}><Heading>{l.emoji} {l.title}</Heading><Small>{l.goal}</Small></View> : null}
        <View style={[s.idea, { backgroundColor: c.light, borderColor: c.main }]}>
          <Text style={[s.ideaTitle, { color: c.main }]} accessibilityRole="header">{card.title}</Text>
          <Pic>{card.pic}</Pic>
          <Say>{card.text}</Say>
        </View>
        <View style={s.corner}><Buddy subject={l.subject} size={84} /></View>
      </Screen>
    );
  }
  if (st.stage === 'spot')
    return (
      <Screen top={top} footer={sure('This step is wrong')}>
        <Speech subject={l.subject} mood={st.tries ? 'thinking' : 'happy'}><Say>{st.said ?? 'I had a go, but I made a mistake somewhere. Can you find it?'}</Say></Speech>
        <Say big>{l.spot.ask}</Say>
        <Options numbers id={`${l.id}-s`} options={l.spot.steps} picked={pick} onPick={setPick} />
      </Screen>
    );
  if (st.stage === 'fix')
    return (
      <Screen top={top} footer={st.right ? next : sure('Fix it')}>
        {st.right ? null : (said ?? <Speech subject={l.subject} mood="oops"><Say>{st.spotFirst ? 'You found it! What should it be?' : 'That is the one. What should it be?'}</Say></Speech>)}
        <View style={s.bad}><Text style={s.badText}>{l.spot.steps[l.spot.wrong]}</Text></View>
        {st.right ? <>{yes}<View style={s.corner}><Buddy subject={l.subject} mood="cheer" size={96} /></View></> : <Options id={`${l.id}-f`} options={l.spot.fix} picked={pick} onPick={setPick} />}
      </Screen>
    );
  if (st.stage === 'practise') {
    const value = Number(text.replace(/,/g, ''));
    const ready = /^-?\d{1,9}(\.\d+)?$/.test(text.replace(/,/g, '').trim());
    return (
      <Screen top={top} footer={st.right ? next : <>
        {quiz.kind === 'number' ? <Button label="Check" tint={c} disabled={!ready} onPress={() => act({ type: 'number', value })} /> : sure('Check')}
        {st.tries >= 2 ? <Button kind="plain" label="Move on for now" onPress={() => act({ type: 'leave' })} /> : null}
      </>}>
        <Small>Question {q + 1} of {l.quiz.length}</Small>
        <Say big>{quiz.ask}</Say>
        <Pic>{quiz.pic}</Pic>
        {said}
        {st.right ? <>{yes}<View style={s.corner}><Buddy subject={l.subject} mood="cheer" size={84} /></View></>
          : quiz.kind === 'choice' ? <Options id={`${l.id}-${q}`} options={quiz.options} picked={pick} onPick={setPick} />
            : <TextBox numeric label={quiz.unit ? `Your answer (${quiz.unit})` : 'Your answer'} value={text} onChange={setText} />}
      </Screen>
    );
  }
  if (st.stage === 'teach') {
    const picks = 'options' in l.teach ? l.teach.options : null;
    return (
      <Screen top={top} footer={st.right ? next : picks ? sure(`Tell ${buddy}`) : <>
        <Button label={st.turns ? 'Send again' : `Send to ${buddy}`} tint={c} disabled={st.draft.trim().length < 3 || (st.turns > 0 && st.draft === st.explanation)} onPress={() => act({ type: 'teach', text: st.draft })} />
        {st.turns ? <Button kind="plain" label="Finish for now" onPress={() => act({ type: 'leave' })} /> : null}
      </>}>
        {said ?? <Speech subject={l.subject} mood={st.right ? 'cheer' : 'happy'}><Say>{st.right ? 'Now I get it!' : young ? 'Teach me!' : 'Now you are the teacher. Use your own words.'}</Say></Speech>}
        <Say big>{l.teach.ask}</Say>
        {yes}
        {st.right ? null : picks ? <Options id={`${l.id}-t`} options={picks} picked={pick} onPick={setPick} />
          : <><TextBox label="Your explanation" value={st.draft} onChange={(t) => act({ type: 'draft', text: t })} /><Small>{buddy} looks for key words, so it can miss a good point. Please do not type personal details.</Small></>}
      </Screen>
    );
  }
  const count = (r: string) => st.results.filter((x) => x === r).length;
  const did = [
    st.spotFirst ? `You found ${buddy}'s mistake at first look.` : `You found ${buddy}'s mistake.`,
    count('first') ? `You worked out ${count('first') === 1 ? 'one question' : `${count('first')} questions`} without a hint.` : 'You kept going, even when it was hard.',
    ...(count('later') ? [`You used hints to work out ${count('later')} more.`] : []),
    ...(count('left') ? [`You left ${count('left')} for another day.`] : []),
  ];
  return (
    <Screen top={top} footer={<>
      <Button label="Back to my path" tint={c} onPress={onBack} />
      <Button kind="plain" label="Practise again" onPress={() => act({ type: 'again' })} />
    </>}>
      <View style={{ alignItems: 'center', gap: space.s }}><Buddy subject={l.subject} mood="cheer" size={130} /><Heading>Lesson finished!</Heading></View>
      <View style={[s.idea, { backgroundColor: c.light, borderColor: c.main }]}>
        <Text style={[s.ideaTitle, { color: c.main }]}>{l.title}</Text>
        {did.map((x) => <Say key={x}>{x}</Say>)}
      </View>
      {st.explanation ? <View style={s.quote}><Small>How you explained it</Small><Text style={s.quoteText}>{st.explanation}</Text></View> : null}
    </Screen>
  );
}

const s = StyleSheet.create({
  track: { height: 12, borderRadius: 6, backgroundColor: color.line, marginHorizontal: space.l, marginTop: space.s, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6 },
  idea: { borderRadius: radius.l, borderWidth: 2, padding: space.l, gap: space.m },
  ideaTitle: { fontSize: 22, lineHeight: 28, fontWeight: '900' },
  pic: { fontSize: 25, lineHeight: 36, fontWeight: '800', textAlign: 'center', color: color.ink, backgroundColor: color.card, borderRadius: radius.m, paddingVertical: space.m, paddingHorizontal: space.s, overflow: 'hidden' },
  corner: { alignItems: 'center' },
  num: { width: 34, height: 34, borderRadius: 17, backgroundColor: color.brandLight, alignItems: 'center', justifyContent: 'center' },
  numText: { fontSize: 17, fontWeight: '900', color: color.brandDark },
  bad: { backgroundColor: color.clayLight, borderRadius: radius.m, padding: space.m },
  badText: { fontSize: 18, lineHeight: 26, fontWeight: '700', color: color.clay, textDecorationLine: 'line-through' },
  yes: { backgroundColor: color.goodLight, borderRadius: radius.m, borderWidth: 2, borderColor: color.good, padding: space.m, gap: space.xs },
  yesTitle: { fontSize: 20, fontWeight: '900', color: color.good },
  quote: { backgroundColor: color.card, borderRadius: radius.m, borderLeftWidth: 6, borderLeftColor: color.sun, padding: space.m, gap: space.xs },
  quoteText: { fontSize: 17, lineHeight: 25, color: color.ink },
});
