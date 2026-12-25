// Growth in words and pictures: no marks, ranks or streaks. Shown to the student and on the grown-up page.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SUBJECT_NAME, type LessonState } from '../core/lesson';
import type { Level } from '../core/mission';
import { dayOf, overview } from '../core/pathway';
import { LESSONS } from '../lessons';
import { Pieces } from '../ui/Buddy';
import { Small } from '../ui/kit';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function ProgressView({ level, lessons, onLesson }: { level: Level; lessons: Record<string, LessonState>; onLesson?: (id: string) => void }) {
  const all = LESSONS[level];
  const o = overview(all, lessons, dayOf(new Date()));
  const facts: [string, number, string][] = [['📘', o.lessonsDone, 'lessons finished'], ['🔎', o.mistakesFound, 'AI mistakes found'], ['💬', o.taught, 'ideas taught back']];
  return (
    <View style={s.all}>
      <View style={s.facts}>
        {facts.map(([icon, n, label]) => <View key={label} accessible accessibilityLabel={`${n} ${label}`} style={s.fact}><Text style={s.icon} allowFontScaling={false}>{icon}</Text><Text style={s.n}>{n}</Text><Text style={s.label}>{label}</Text></View>)}
      </View>
      <View style={s.card}>
        <Text style={s.title}>This week</Text>
        <View style={s.week}>
          {o.week.map((d) => {
            const name = DAYS[new Date(`${d.day}T12:00:00`).getDay()];
            return <View key={d.day} accessible accessibilityLabel={`${name}: ${d.learned ? 'you learned' : 'rest day'}`} style={s.day}><View style={[s.sun, d.learned && s.sunOn]}><Text style={s.tick} allowFontScaling={false}>{d.learned ? '✓' : ''}</Text></View><Text style={s.dayText} maxFontSizeMultiplier={1.2}>{name}</Text></View>;
          })}
        </View>
      </View>
      {o.subjects.map((v) => {
        const c = SUBJECT_COLOR[v.subject];
        return (
          <View key={v.subject} style={s.card}>
            <View style={s.head}><Text style={[s.title, { color: c.main }]}>{SUBJECT_NAME[v.subject]}</Text><Small>{v.done} of {v.total}</Small></View>
            <Pieces done={v.done} total={v.total} on={c.main} off={color.line} />
            {v.strong.length ? <Text style={s.line}>💪 Strong: {v.strong.join(', ')}</Text> : null}
            {v.again.map((title) => {
              const id = all.find((l) => l.title === title && l.subject === v.subject)!.id;
              return onLesson ? (
                <Pressable key={title} accessibilityRole="button" accessibilityLabel={`Practise ${title} again`} onPress={() => onLesson(id)} style={[s.again, { backgroundColor: c.light }]}>
                  <Text style={s.againText}>🔁 Practise again: {title}</Text>
                </Pressable>
              ) : <Text key={title} style={s.line}>🔁 Needed hints: {title}</Text>;
            })}
            {v.done === 0 ? <Small>{onLesson ? 'Your first lesson is waiting.' : 'No lesson finished yet.'}</Small> : null}
          </View>
        );
      })}
    </View>
  );
}
const s = StyleSheet.create({
  all: { gap: space.m },
  facts: { flexDirection: 'row', gap: space.s },
  fact: { flex: 1, backgroundColor: color.brandLight, borderRadius: radius.m, padding: space.s, alignItems: 'center' },
  icon: { fontSize: 24 },
  n: { fontSize: 28, fontWeight: '900', color: color.brandDark },
  label: { fontSize: 14, lineHeight: 18, textAlign: 'center', color: color.ink },
  card: { backgroundColor: color.card, borderRadius: radius.m, padding: space.m, gap: space.s, borderWidth: 2, borderColor: color.line },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '900', color: color.ink },
  week: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: 2 },
  sun: { width: 34, height: 34, borderRadius: 17, backgroundColor: color.ground, borderWidth: 2, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  sunOn: { backgroundColor: color.sun, borderColor: color.sun },
  tick: { fontSize: 17, fontWeight: '900', color: color.ink },
  dayText: { fontSize: 13, fontWeight: '600', color: color.soft },
  line: { fontSize: 16, lineHeight: 23, color: color.ink },
  again: { minHeight: 48, borderRadius: radius.s, paddingHorizontal: space.m, paddingVertical: space.s, justifyContent: 'center' },
  againText: { fontSize: 16, fontWeight: '700', color: color.ink },
});
