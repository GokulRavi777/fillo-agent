// The AI buddies and the small pictures around them.
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import type { Subject } from '../core/lesson';
import { BUDDY } from '../core/lesson';
import { useReduceMotion } from './kit';
import { color, radius, space, SUBJECT_COLOR } from './theme';

export type Mood = 'happy' | 'thinking' | 'oops' | 'cheer';
export function Buddy({ subject, mood = 'happy', size = 96 }: { subject: Subject; mood?: Mood; size?: number }) {
  const c = SUBJECT_COLOR[subject];
  const still = useReduceMotion();
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still !== false) return;
    const step = (toValue: number) => Animated.timing(y, { toValue, duration: mood === 'cheer' ? 280 : 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const move = Animated.sequence([step(mood === 'cheer' ? -8 : -3), step(0)]);
    const loop = Animated.loop(move, { iterations: mood === 'cheer' ? 3 : -1 });
    loop.start();
    return () => { loop.stop(); y.setValue(0); };
  }, [mood, still, y]);
  const mouth = { happy: 'M38 58 Q50 67 62 58', thinking: 'M42 61 H58', oops: 'M40 64 Q50 55 60 64', cheer: 'M37 56 Q50 74 63 56 Z' }[mood];
  return (
    <Animated.View accessible accessibilityRole="image" accessibilityLabel={`${BUDDY[subject]}, your AI buddy`} style={{ transform: [{ translateY: y }] }}>
      <Svg viewBox="0 0 100 110" width={size} height={size * 1.1}>
        <Ellipse cx={50} cy={106} rx={26} ry={3.5} fill="#1E2145" opacity={0.12} />
        <Path d="M50 20 V9" stroke={c.edge} strokeWidth={4} strokeLinecap="round" /><Circle cx={50} cy={8} r={6} fill={color.sun} />
        <Path d={mood === 'cheer' ? 'M22 84 Q8 70 12 56 M78 84 Q92 70 88 56' : 'M22 82 Q10 88 13 97 M78 82 Q90 88 87 97'} stroke={c.edge} strokeWidth={7} strokeLinecap="round" fill="none" />
        <Rect x={27} y={72} width={46} height={32} rx={14} fill={c.edge} />
        <Circle cx={50} cy={88} r={6} fill={color.sun} />
        <Rect x={12} y={20} width={76} height={58} rx={24} fill={c.main} />
        <Rect x={21} y={29} width={58} height={41} rx={17} fill="#FFF" />
        {mood === 'cheer' ? <Path d="M33 48 Q38 41 43 48 M57 48 Q62 41 67 48" stroke={color.ink} strokeWidth={4} strokeLinecap="round" fill="none" />
          : <G><Circle cx={38} cy={46} r={5.5} fill={color.ink} /><Circle cx={62} cy={46} r={5.5} fill={color.ink} /><Circle cx={mood === 'thinking' ? 40 : 36.5} cy={44} r={1.9} fill="#FFF" /><Circle cx={mood === 'thinking' ? 64 : 60.5} cy={44} r={1.9} fill="#FFF" /></G>}
        <Path d={mouth} stroke={color.ink} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill={mood === 'cheer' ? c.main : 'none'} />
        <Circle cx={28} cy={57} r={4} fill="#FF9BB3" opacity={0.6} /><Circle cx={72} cy={57} r={4} fill="#FF9BB3" opacity={0.6} />
      </Svg>
    </Animated.View>
  );
}

/** A buddy with a speech bubble. */
export function Speech({ subject, mood, children }: { subject: Subject; mood?: Mood; children: ReactNode }) {
  return (
    <View style={s.row}>
      <Buddy subject={subject} mood={mood} size={74} />
      <View style={s.bubble}>
        <View style={s.tail} />
        <Text style={[s.name, { color: SUBJECT_COLOR[subject].main }]}>{BUDDY[subject]}</Text>
        {children}
      </View>
    </View>
  );
}

export function SubjectIcon({ subject, size = 64 }: { subject: Subject; size?: number }) {
  const w = '#FFF', y = color.sun;
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size}>
      {subject === 'maths' ? <G><Rect x={8} y={8} width={22} height={22} rx={6} fill={w} /><Rect x={34} y={8} width={22} height={22} rx={6} fill={y} /><Rect x={8} y={34} width={22} height={22} rx={6} fill={y} /><Rect x={34} y={34} width={22} height={22} rx={6} fill={w} />
        <Path d="M19 13 V25 M13 19 H25 M39 19 H51 M14 40 L24 50 M24 40 L14 50 M39 42 H51 M39 48 H51" stroke={SUBJECT_COLOR.maths.edge} strokeWidth={3.4} strokeLinecap="round" /></G> : null}
      {subject === 'science' ? <G><Path d="M25 8 H39 V24 L54 50 Q57 57 49 57 H15 Q7 57 10 50 L25 24 Z" fill={w} /><Path d="M19 38 H45 L52 51 Q53 54 49 54 H15 Q11 54 12 51 Z" fill={y} /><Circle cx={27} cy={46} r={3.4} fill={w} /><Circle cx={38} cy={43} r={2.4} fill={w} /><Path d="M22 8 H42" stroke={w} strokeWidth={5} strokeLinecap="round" /></G> : null}
      {subject === 'humanities' ? <G><Path d="M32 16 Q20 7 6 12 V50 Q20 45 32 54 Q44 45 58 50 V12 Q44 7 32 16 Z" fill={w} /><Path d="M32 16 V54" stroke={SUBJECT_COLOR.humanities.edge} strokeWidth={2.6} /><Path d="M13 22 Q20 20 26 24 M13 31 Q20 29 26 33 M38 24 Q44 20 51 22 M38 33 Q44 29 51 31" stroke={y} strokeWidth={3.6} strokeLinecap="round" fill="none" /></G> : null}
      {subject === 'social' ? <G><Circle cx={32} cy={32} r={25} fill={w} /><Path d="M14 26 Q20 13 31 14 Q34 21 27 24 Q28 32 20 33 Q15 32 14 26 Z M36 32 Q46 27 51 34 Q49 46 40 50 Q34 44 36 32 Z" fill={y} /><Circle cx={32} cy={32} r={25} fill="none" stroke={SUBJECT_COLOR.social.edge} strokeWidth={2.4} /></G> : null}
    </Svg>
  );
}

/** Filled pieces for finished lessons. */
export function Pieces({ done, total, on, off }: { done: number; total: number; on: string; off: string }) {
  return <View style={s.pieces}>{Array.from({ length: total }, (_, i) => <View key={i} style={[s.piece, { backgroundColor: i < done ? on : off }]} />)}</View>;
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  bubble: { flex: 1, backgroundColor: color.card, borderRadius: radius.m, padding: space.m, gap: space.xs, borderWidth: 2, borderColor: color.line, minHeight: 74, justifyContent: 'center' },
  tail: { position: 'absolute', left: -9, top: 26, width: 16, height: 16, backgroundColor: color.card, borderLeftWidth: 2, borderBottomWidth: 2, borderColor: color.line, transform: [{ rotate: '45deg' }] },
  name: { fontSize: 15, fontWeight: '900' },
  pieces: { flexDirection: 'row', gap: 5 },
  piece: { flex: 1, height: 9, borderRadius: 5 },
});
