// The app's signature picture: a crew at the table, and one empty seat that glows until someone takes it.
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import type { CrewName } from '../core/mission';
import { useReduceMotion } from './kit';
import { CrewFace } from './Pictures';
import { color, space } from './theme';

const SIZE = 54;
export function Seats({ away, onDark }: { away?: CrewName; onDark?: boolean }) {
  const still = useReduceMotion();
  const glow = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still !== false) return;
    const step = (toValue: number) => Animated.timing(glow, { toValue, duration: 1100, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [glow, still]);
  const crew = (['Meera', 'Arun', 'Zoya', 'Dev'] as const).filter((n) => n !== (away ?? 'Dev'));
  const ink = onDark ? color.white : color.ink;
  const you = (
    <View key="you" style={s.seat}>
      <Animated.View style={{ transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.1] }) }] }}>
        <View style={s.empty}><Text style={s.plus} allowFontScaling={false}>?</Text></View>
      </Animated.View>
      <Text style={[s.name, { color: ink }]} numberOfLines={1}>You</Text>
    </View>
  );
  const seats = crew.map((n) => <View key={n} style={s.seat}><View style={onDark && s.ring}><CrewFace name={n} size={onDark ? SIZE - 6 : SIZE} /></View><Text style={[s.name, { color: ink }]} numberOfLines={1}>{n}</Text></View>);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`Three of the crew, ${crew.join(', ')}, and one empty seat for you.`} style={s.row}>
      {seats[0]}{seats[1]}{you}{seats[2]}
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: space.s },
  seat: { alignItems: 'center', gap: space.xs, flex: 1 },
  ring: { borderWidth: 3, borderColor: color.white, borderRadius: 16, overflow: 'hidden' },
  empty: { width: SIZE, height: SIZE, borderRadius: 14, borderWidth: 3, borderStyle: 'dashed', borderColor: color.sun, backgroundColor: '#F2B63233', alignItems: 'center', justifyContent: 'center' },
  plus: { fontSize: 28, fontWeight: '900', color: color.sun },
  name: { fontSize: 14, fontWeight: '700' },
});
