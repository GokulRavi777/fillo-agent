// Plays the days in about 10 seconds, then lets the student go back to any day.
import { useEffect, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Level } from '../core/mission';
import { dayWords, type Frame } from '../missions/ninety-dry-days/scene';
import { useAnnounce, useReduceMotion } from './kit';
import { color, radius, space, TOUCH } from './theme';
import { Village } from './Village';

export function DayRun({ frames, level, autoPlay, onEnd }: { frames: Frame[]; level: Level; autoPlay: boolean; onEnd?: () => void }) {
  const last = frames.length - 1;
  const firstBad = frames.findIndex((f) => !f.good);
  const [i, setI] = useState(autoPlay ? 0 : firstBad >= 0 ? firstBad : last);
  const [playing, setPlaying] = useState(autoPlay);
  const calm = useReduceMotion();
  const end = useRef(onEnd);
  end.current = onEnd;

  useEffect(() => {
    if (!playing || calm === null) return;
    if (calm) {
      setI(firstBad >= 0 ? firstBad : last);
      setPlaying(false);
      end.current?.();
      return;
    }
    const timer = setInterval(() => setI((n) => Math.min(last, n + 1)), 10_000 / frames.length);
    return () => clearInterval(timer);
  }, [playing, calm, frames.length, firstBad, last]);
  useEffect(() => {
    if (playing && i === last) {
      setPlaying(false);
      end.current?.();
    }
  }, [playing, i, last]);

  const words = dayWords(frames[i], level);
  useAnnounce(playing ? null : words);
  return (
    <View style={{ gap: space.s }}>
      <Village frame={frames[i]} label={words} ten={level === 'explorers'} />
      <Text style={s.words}>{words}</Text>
      {playing ? (
        <View style={s.track}><View style={[s.fill, { width: `${(100 * (i + 1)) / frames.length}%` }]} /></View>
      ) : (
        <DaySlider frames={frames} value={i} onChange={setI} words={words} />
      )}
    </View>
  );
}

function DaySlider({ frames, value, onChange, words }: { frames: Frame[]; value: number; onChange: (i: number) => void; words: string }) {
  const width = useRef(1);
  const last = frames.length - 1;
  const to = useRef(onChange);
  to.current = onChange;
  const at = (x: number) => to.current(Math.max(0, Math.min(last, Math.round((x / width.current) * last))));
  const start = useRef(0);
  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => { start.current = e.nativeEvent.locationX; at(start.current); },
      onPanResponderMove: (_, g) => at(start.current + g.dx),
    }),
  ).current;
  const nudge = (d: number) => onChange(Math.max(0, Math.min(last, value + d)));
  const btn = (label: string, sign: string, d: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => nudge(d)} style={({ pressed }) => [s.nudge, pressed && { opacity: 0.6 }]}>
      <Text style={s.nudgeText} allowFontScaling={false}>{sign}</Text>
    </Pressable>
  );
  return (
    <View style={s.slider}>
      {btn('Day before', '‹', -1)}
      <View style={s.touch} onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }} {...pan.panHandlers}
        accessible accessibilityRole="adjustable" accessibilityLabel="Show each day" accessibilityValue={{ text: words }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment' ? 1 : -1)}>
        <View style={s.track} pointerEvents="none"><DayColours frames={frames} /></View>
        <View pointerEvents="none" style={[s.thumb, { left: `${(100 * value) / last}%` }]} />
      </View>
      {btn('Day after', '›', 1)}
    </View>
  );
}

/** Joins days of the same kind, so 90 days are only a few views. */
function DayColours({ frames }: { frames: Frame[] }) {
  const runs: { good: boolean; n: number }[] = [];
  for (const f of frames) {
    const r = runs.at(-1);
    if (r?.good === f.good) r.n++;
    else runs.push({ good: f.good, n: 1 });
  }
  return <View style={{ flexDirection: 'row', flex: 1 }}>{runs.map((r, i) => <View key={i} style={{ flex: r.n, backgroundColor: r.good ? '#2FA0BF' : color.clay }} />)}</View>;
}

/** The same days with the student and without them. */
export function WithAndWithout({ mine, crew }: { mine: Frame[]; crew: Frame[] }) {
  const line = (name: string, f: Frame[]) => {
    const n = f.filter((x) => x.good).length;
    return (
      <View accessible accessibilityLabel={`${name}: ${n} good days out of ${f.length}`} style={{ gap: space.xs }}>
        <Text style={s.lineText}>{name}: {n} good days</Text>
        <View style={s.track}><DayColours frames={f} /></View>
      </View>
    );
  };
  return <View style={{ gap: space.m }}>{line('With you', mine)}{line('Without you', crew)}</View>;
}

const s = StyleSheet.create({
  words: { fontSize: 17, lineHeight: 24, fontWeight: '700', color: color.ink, minHeight: 48 },
  track: { height: 14, borderRadius: radius.pill, backgroundColor: color.line, overflow: 'hidden', flexDirection: 'row' },
  fill: { backgroundColor: color.water },
  slider: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  touch: { flex: 1, height: TOUCH, justifyContent: 'center' },
  thumb: { position: 'absolute', width: 26, height: 26, marginLeft: -13, borderRadius: 13, backgroundColor: color.white, borderWidth: 4, borderColor: color.ink },
  nudge: { width: 48, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  nudgeText: { fontSize: 34, lineHeight: 38, fontWeight: '700', color: color.water },
  lineText: { fontSize: 16, fontWeight: '600', color: color.ink },
});
