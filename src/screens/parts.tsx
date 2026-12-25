// Small pieces shared by the mission screens.
import { createContext, useContext } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../ui/app-state';
import { TopBar, TopLink, useAnnounce, useYoung } from '../ui/kit';
import { color, radius, space } from '../ui/theme';

export const BehindContext = createContext<() => void>(() => {});

export function GameBar({ title, onHome, onBack }: { title: string; onHome: () => void; onBack?: () => void }) {
  const behind = useContext(BehindContext);
  const young = useYoung();
  return <TopBar title={title} onBack={onBack ?? onHome} backLabel={onBack ? 'Back' : 'Home'} right={young ? undefined : <TopLink label="Behind the crew" onPress={behind} />} />;
}
export function Err() {
  const { error } = useApp();
  useAnnounce(error);
  return error ? <Text style={s.err}>{error}</Text> : null;
}
/** Sentence starters for Builders. */
export function Starters({ items, value, onPick }: { items: readonly string[]; value: string; onPick: (t: string) => void }) {
  return (
    <View style={s.wrap}>
      {items.map((t) => (
        <Pressable key={t} accessibilityRole="button" accessibilityLabel={`Add: ${t}`} onPress={() => onPick(value.trim() ? `${value.trimEnd()} ${t}` : t)} style={({ pressed }) => [s.chip, pressed && { opacity: 0.6 }]}>
          <Text style={s.chipText}>{t.trim()}…</Text>
        </Pressable>
      ))}
    </View>
  );
}
const s = StyleSheet.create({
  err: { color: color.clay, fontSize: 16, fontWeight: '700' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  chip: { minHeight: 48, justifyContent: 'center', paddingHorizontal: space.m, borderRadius: radius.pill, backgroundColor: color.waterLight },
  chipText: { fontSize: 16, fontWeight: '600', color: color.water },
});
