// The learning path of one subject: a winding line of lessons.
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SUBJECT_NAME, type Subject } from '../core/lesson';
import { GROWTH, growth } from '../core/pathway';
import { LESSONS } from '../lessons';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy } from '../ui/Buddy';
import { Screen, TopBar } from '../ui/kit';
import { color, radius, space, SUBJECT_COLOR } from '../ui/theme';

export function PathMap({ subject, onBack, onLesson }: { subject: Subject; onBack: () => void; onLesson: (id: string) => void }) {
  const { player, lessons } = useApp();
  useBack(() => { onBack(); return true; });
  const c = SUBJECT_COLOR[subject];
  const list = LESSONS[player!.level].filter((l) => l.subject === subject);
  const now = list.find((l) => !lessons[l.id]?.finished)?.id;
  return (
    <Screen top={<TopBar title="Learning path" onBack={onBack} backLabel="Home" />}>
      <View style={[s.banner, { backgroundColor: c.main, borderBottomColor: c.edge }]}>
        <View style={{ flex: 1, gap: 4 }}><Text accessibilityRole="header" style={s.name}>{SUBJECT_NAME[subject]}</Text><Text style={s.sub}>Follow the path, or open any lesson.</Text></View>
        <View style={s.face}><Buddy subject={subject} size={62} /></View>
      </View>
      {list.map((l, i) => {
        const g = growth(l, lessons[l.id]);
        const done = g === 'strong' || g === 'growing';
        const right = i % 2 === 1;
        return (
          <View key={l.id}>
            {i ? <View style={[s.trail, { alignSelf: 'center' }]}>{[0, 1, 2].map((d) => <View key={d} style={[s.step, { backgroundColor: c.main, opacity: 0.35, transform: [{ translateX: (right ? 1 : -1) * (d - 1) * 16 }] }]} />)}</View> : null}
            <Pressable accessibilityRole="button" accessibilityLabel={`${l.title}. ${GROWTH[g]}. ${l.goal}`} onPress={() => onLesson(l.id)} style={({ pressed }) => [s.stop, right && s.flip, pressed && { opacity: 0.75 }]}>
              <View style={[s.node, { borderColor: c.main, backgroundColor: done ? c.main : l.id === now ? color.sun : c.light, borderBottomColor: c.edge }]}>
                <Text style={s.emoji} allowFontScaling={false}>{l.emoji}</Text>
                {done ? <View style={s.badge}><Text style={s.badgeText} allowFontScaling={false}>✓</Text></View> : null}
              </View>
              <View style={[s.card, l.id === now && { borderColor: c.main }]}>
                <Text style={s.title}>{l.title}</Text>
                <Text style={s.goal}>{l.goal}</Text>
                <Text style={[s.state, { color: c.main }]}>{l.id === now && g === 'new' ? 'Start here' : GROWTH[g]}</Text>
              </View>
            </Pressable>
          </View>
        );
      })}
    </Screen>
  );
}
const s = StyleSheet.create({
  banner: { flexDirection: 'row', alignItems: 'center', gap: space.m, borderRadius: radius.l, borderBottomWidth: 6, padding: space.m },
  name: { fontSize: 25, fontWeight: '900', color: color.white },
  sub: { fontSize: 16, lineHeight: 22, color: color.white },
  face: { backgroundColor: color.white, borderRadius: radius.m, padding: 6 },
  stop: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flip: { flexDirection: 'row-reverse' },
  node: { width: 84, height: 84, borderRadius: 42, borderWidth: 4, borderBottomWidth: 9, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 34 },
  badge: { position: 'absolute', right: -6, top: -6, width: 30, height: 30, borderRadius: 15, backgroundColor: color.good, borderWidth: 3, borderColor: color.white, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: color.white, fontSize: 14, fontWeight: '900' },
  card: { flex: 1, backgroundColor: color.card, borderRadius: radius.m, borderWidth: 2, borderColor: color.line, padding: space.m, gap: 2 },
  title: { fontSize: 18, lineHeight: 23, fontWeight: '900', color: color.ink },
  goal: { fontSize: 15, lineHeight: 21, color: color.soft },
  state: { fontSize: 14, fontWeight: '900' },
  trail: { alignItems: 'center', gap: 7, paddingBottom: space.m },
  step: { width: 11, height: 11, borderRadius: 6 },
});
