// The main page: what to learn next, the four subjects, progress, and me.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SUBJECT_NAME, type Subject } from '../core/lesson';
import { dayOf, nextLesson, overview } from '../core/pathway';
import { LESSONS } from '../lessons';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy, Pieces, SubjectIcon } from '../ui/Buddy';
import { Button, Card, Choice, Heading, Row, Say, Screen, Small } from '../ui/kit';
import { Avatar } from '../ui/Pictures';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';
import { LEVELS, levelName } from './levels';
import { shownName } from './Login';
import { HomeworkCards } from './RoomView';
import { ProgressView } from './Progress';

export type Tab = 'learn' | 'progress' | 'me';
const TABS: { id: Tab; label: string; icon: string }[] = [{ id: 'learn', label: 'Learn', icon: '📚' }, { id: 'progress', label: 'Progress', icon: '🌱' }, { id: 'me', label: 'Me', icon: '🙂' }];

export function Home({ tab, setTab, onSubject, onLesson, onRoom, onMission, onGrownUp }: {
  tab: Tab; setTab: (t: Tab) => void; onSubject: (s: Subject) => void; onLesson: (id: string) => void; onRoom: (id: number) => void; onMission: () => void; onGrownUp: () => void;
}) {
  const app = useApp();
  const p = app.player!;
  useBack(() => { if (tab !== 'learn') setTab('learn'); else app.choosePlayer(null); return true; });
  /** A finished lesson opens at the practice questions. */
  const open = (id: string) => { if (app.lessons[id]?.stage === 'done') app.lessonAct(id, { type: 'again' }); onLesson(id); };
  const bar = (
    <View accessibilityRole="tablist" style={s.tabs}>
      {TABS.map((t) => (
        <Pressable key={t.id} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: tab === t.id }} onPress={() => setTab(t.id)} style={[s.tab, tab === t.id && s.tabOn]}>
          <Text style={s.tabIcon} allowFontScaling={false}>{t.icon}</Text><Text style={[s.tabText, tab === t.id && s.tabTextOn]} maxFontSizeMultiplier={1.3} numberOfLines={1}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  );
  return (
    <Screen key={tab} footer={bar}>
      {tab === 'learn' ? <Learn onSubject={onSubject} onLesson={open} onRoom={onRoom} /> : null}
      {tab === 'progress' ? <><Heading>Your progress</Heading><ProgressView level={p.level} lessons={app.lessons} onLesson={open} /></> : null}
      {tab === 'me' ? <Me onMission={onMission} onGrownUp={onGrownUp} /> : null}
    </Screen>
  );
}

function Learn({ onSubject, onLesson, onRoom }: { onSubject: (s: Subject) => void; onLesson: (id: string) => void; onRoom: (id: number) => void }) {
  const { player, lessons } = useApp();
  const all = LESSONS[player!.level];
  const next = nextLesson(all, lessons);
  const view = overview(all, lessons, dayOf(new Date()));
  return (
    <>
      <Row style={{ gap: space.m }}>
        <Avatar id={player!.avatar} size={52} />
        <View style={{ flex: 1 }}><Heading>Hi, {shownName(player!)}!</Heading><Small>{levelName(player!.level)}</Small></View>
      </Row>
      <HomeworkCards onRoom={onRoom} />
      {next ? (
        <View style={[s.next, { backgroundColor: SUBJECT_COLOR[next.lesson.subject].light, borderColor: SUBJECT_COLOR[next.lesson.subject].main }]}>
          <Row style={{ gap: space.m }}>
            <Buddy subject={next.lesson.subject} size={78} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={[s.over, { color: SUBJECT_COLOR[next.lesson.subject].main }]}>NEXT FOR YOU</Text>
              <Text style={s.nextTitle}>{next.lesson.title}</Text>
              <Text style={s.nextWhy}>{next.reason}</Text>
            </View>
          </Row>
          <Button label={lessons[next.lesson.id]?.finished ? 'Practise again' : lessons[next.lesson.id] ? 'Carry on' : 'Start'} hint={`${next.lesson.title}, ${SUBJECT_NAME[next.lesson.subject]}`} tint={SUBJECT_COLOR[next.lesson.subject]} onPress={() => onLesson(next.lesson.id)} />
        </View>
      ) : <Card><Heading style={{ fontSize: 21 }}>You finished every lesson! 🎉</Heading><Say>Open any subject to practise again.</Say></Card>}
      <Heading style={{ fontSize: 21 }}>Subjects</Heading>
      <View style={s.grid}>
        {view.subjects.map((v) => {
          const c = SUBJECT_COLOR[v.subject];
          return (
            <Pressable key={v.subject} accessibilityRole="button" accessibilityLabel={`${SUBJECT_NAME[v.subject]}. ${v.done} of ${v.total} lessons finished`} onPress={() => onSubject(v.subject)}
              style={({ pressed }) => [s.subject, { backgroundColor: c.main, borderBottomColor: c.edge }, pressed && s.sink]}>
              <SubjectIcon subject={v.subject} size={60} />
              <Text style={s.subjectName}>{SUBJECT_NAME[v.subject]}</Text>
              <Pieces done={v.done} total={v.total} on={color.sun} off="#FFFFFF55" />
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

function Me({ onMission, onGrownUp }: { onMission: () => void; onGrownUp: () => void }) {
  const app = useApp();
  const p = app.player!;
  return (
    <>
      <View style={s.me}><Avatar id={p.avatar} size={96} /><Heading>{shownName(p)}</Heading></View>
      <Heading style={{ fontSize: 20 }}>My level</Heading>
      <View accessibilityRole="radiogroup" style={{ gap: space.s }}>
        {LEVELS.map((l) => <Choice key={l.id} label={l.name} detail={l.detail} picture={<Text style={{ fontSize: 28 }} allowFontScaling={false}>{l.emoji}</Text>} selected={p.level === l.id} onPress={() => p.level !== l.id && app.changeLevel(l.id)} />)}
      </View>
      <Small>Each level keeps its own progress.</Small>
      {p.level === 'explorers' ? null : <Button kind="plain" label="Extra: team mission" hint="A longer story about planning water for a village" onPress={onMission} />}
      <Button kind="plain" label="For grown-ups" onPress={onGrownUp} />
      <Button kind="plain" label="Log out" onPress={() => app.choosePlayer(null)} />
    </>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: space.s },
  tab: { flex: 1, minHeight: 60, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: color.brandLight },
  tabIcon: { fontSize: 22 },
  tabText: { fontSize: 14, fontWeight: '800', color: color.soft },
  tabTextOn: { color: color.brandDark },
  next: { borderRadius: radius.l, borderWidth: 2, padding: space.m, gap: space.m },
  over: { fontSize: 13, fontWeight: '900', letterSpacing: 0.8 },
  nextTitle: { fontSize: 22, lineHeight: 27, fontWeight: '900', color: color.ink },
  nextWhy: { fontSize: 15, lineHeight: 21, color: color.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  subject: { flexGrow: 1, flexBasis: '42%', minHeight: 156, borderRadius: radius.l, borderBottomWidth: 6, padding: space.m, justifyContent: 'space-between', gap: space.s },
  sink: { transform: [{ translateY: 3 }] },
  subjectName: { fontSize: 19, lineHeight: 23, fontWeight: '900', color: color.white },
  me: { alignItems: 'center', gap: space.s },
});
