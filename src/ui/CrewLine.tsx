import { StyleSheet, Text, View } from 'react-native';
import type { Line } from '../core/mission';
import { Say } from './kit';
import { CrewFace } from './Pictures';
import { color, CREW_COLOR, radius, space } from './theme';

export function CrewLine({ line }: { line: Line }) {
  return (
    <View style={s.row}>
      <CrewFace name={line.speaker} />
      <View style={[s.bubble, { borderLeftColor: CREW_COLOR[line.speaker] }]}>
        <Text style={[s.name, { color: CREW_COLOR[line.speaker] }]}>{line.speaker}</Text>
        <Say>{line.text}</Say>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  bubble: { flex: 1, backgroundColor: color.card, borderRadius: radius.m, padding: space.m, gap: space.xs, borderLeftWidth: 5 },
  name: { fontSize: 15, fontWeight: '800' },
});
