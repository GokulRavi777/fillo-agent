import { StyleSheet, Text, View } from 'react-native';
import { behindTheCrew } from '../core/behind';
import { useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Heading, Say, Screen, TopBar } from '../ui/kit';
import { color, radius, space } from '../ui/theme';

const TONE = { agent: color.clay, code: color.leaf, student: color.water };
export function Behind({ onBack }: { onBack: () => void }) {
  const { game, level } = useGame();
  useBack(() => { onBack(); return true; });
  const lines = behindTheCrew(game, level).reverse();
  return (
    <Screen top={<TopBar title="Behind the crew" onBack={onBack} />}>
      <Heading>Every step, newest first</Heading>
      <Say>This is the built-in crew. It follows written rules and runs on your phone. The Guard and the village simulation are ordinary code.</Say>
      {lines.length ? lines.map((l) => (
        <View key={l.id} accessible style={[s.line, { borderLeftColor: TONE[l.tone] }]}>
          <Text style={[s.who, { color: TONE[l.tone] }]}>{l.who}</Text>
          <Text style={s.text}>{l.text}</Text>
        </View>
      )) : <Say>Nothing has happened yet.</Say>}
    </Screen>
  );
}
const s = StyleSheet.create({
  line: { borderLeftWidth: 5, backgroundColor: color.card, borderRadius: radius.s, padding: space.m, gap: 2 },
  who: { fontSize: 14, fontWeight: '800' },
  text: { fontSize: 16, lineHeight: 23, color: color.ink },
});
