// Evidence cards: swipe sideways, or use Next and Back.
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import type { Card as CardDef, Level } from '../core/mission';
import { AREAS, BUCKETS, LIMITS, SOURCES, type Source } from '../core/simulation';
import { AREA_NAMES, SOURCE_NAMES } from '../missions/ninety-dry-days/shared';
import { Button, Card, Heading, Row, Say, Small } from './kit';
import { BucketChart, Families, Pond } from './Pictures';
import { SupplyGraph } from './SupplyGraph';
import { color, space } from './theme';

function Tests({ level }: { level: Level }) {
  const marks = level === 'builders';
  const cell = (text: string, over: boolean) => (
    <Text style={[s.cell, marks && over && { color: color.clay, fontWeight: '800' }]}>{text}{marks ? (over ? '\nover' : '\nunder') : ''}</Text>
  );
  const names = Object.keys(SOURCES) as Source[];
  const row = (label: string, f: (n: Source) => [string, boolean]) => (
    <View style={s.tr}><Text style={[s.cell, s.th]}>{label}</Text>{names.map((n) => <View key={n} style={s.flex}>{cell(...f(n))}</View>)}</View>
  );
  return (
    <View>
      <View style={s.tr}><Text style={[s.cell, s.th]} />{names.map((n) => <Text key={n} style={[s.cell, s.flex, s.head]}>{SOURCE_NAMES[n]}</Text>)}</View>
      <View style={s.tr}><Text style={[s.cell, s.th]}>Looks</Text>{names.map((n) => <Text key={n} style={[s.cell, s.flex]}>{SOURCES[n].looks}</Text>)}</View>
      {row(marks ? 'Cloudiness' : 'Turbidity', (n) => [String(SOURCES[n].turbidity), SOURCES[n].turbidity > LIMITS.turbidity])}
      {row('E. coli', (n) => [SOURCES[n].ecoli ? 'found' : 'none', SOURCES[n].ecoli])}
      {row('Nitrate', (n) => [String(SOURCES[n].nitrate), SOURCES[n].nitrate > LIMITS.nitrate])}
      {row('Fluoride', (n) => [SOURCES[n].fluoride.toFixed(1), SOURCES[n].fluoride > LIMITS.fluoride])}
    </View>
  );
}
function People({ lines, level }: { lines: string[]; level: Level }) {
  const heads = level === 'explorers' ? [1, 3, 1] : [3, 9, 4];
  return (
    <View style={{ gap: space.m }}>
      {lines.map((l, i) => (
        <View key={l} style={{ gap: space.xs }}>
          <Say>{l}</Say>
          <Text allowFontScaling={false} accessible={false} importantForAccessibility="no" style={{ fontSize: level === 'explorers' ? 34 : 22 }}>{(level === 'explorers' ? '🏠' : '🧍').repeat(heads[i])}</Text>
        </View>
      ))}
      {level === 'explorers' ? null : <Small>One figure is 30 people. {AREAS.map((a) => AREA_NAMES[a]).join(', ')} all share the same 6 taps.</Small>}
    </View>
  );
}

export function EvidenceBody({ card, level }: { card: CardDef; level: Level }) {
  const lines = card.lines.map((l) => <Say key={l}>{l}</Say>);
  switch (card.visual) {
    case 'supply-graph': return <View style={{ gap: space.m }}><SupplyGraph />{lines}</View>;
    case 'tests': return <Tests level={level} />;
    case 'areas': return <People lines={card.lines} level={level} />;
    case 'families': return <View style={{ gap: space.m }}><Families />{lines}</View>;
    case 'buckets': return <View style={{ gap: space.m }}><BucketChart buckets={BUCKETS} />{lines}</View>;
    case 'ponds': return (
      <View style={{ gap: space.l }}>
        {(['clear', 'cloudy'] as const).map((k, i) => <View key={k} style={{ gap: space.s, alignItems: 'flex-start' }}><Pond kind={k} /><Say>{card.lines[i]}</Say></View>)}
      </View>
    );
    default: return <>{lines}</>;
  }
}

export function Evidence({ cards, level, index, onIndex }: { cards: CardDef[]; level: Level; index: number; onIndex: (i: number) => void }) {
  const [wide, setWide] = useState(0);
  const ref = useRef<ScrollViewInstance>(null);
  const go = (i: number) => {
    ref.current?.scrollTo({ x: i * wide, animated: true });
    onIndex(i);
  };
  return (
    <View onLayout={(e) => setWide(e.nativeEvent.layout.width)} style={{ gap: space.m }}>
      {wide ? (
        <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} contentOffset={{ x: index * wide, y: 0 }}
          onMomentumScrollEnd={(e) => onIndex(Math.max(0, Math.min(cards.length - 1, Math.round(e.nativeEvent.contentOffset.x / wide))))}>
          {cards.map((c, i) => (
            // Cards off screen are hidden from TalkBack, so it reads only what is showing.
            <View key={c.id} style={{ width: wide }} importantForAccessibility={i === index ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={i !== index}>
              <Card><Heading style={{ fontSize: 20 }}>{c.title}</Heading><EvidenceBody card={c} level={level} /></Card>
            </View>
          ))}
        </ScrollView>
      ) : null}
      {cards.length > 1 ? (
        <Row>
          <View style={s.flex}><Button kind="plain" label="Back" disabled={index === 0} onPress={() => go(index - 1)} /></View>
          <Text style={s.count}>{index + 1} of {cards.length}</Text>
          <View style={s.flex}><Button kind="plain" label="Next" disabled={index === cards.length - 1} onPress={() => go(index + 1)} /></View>
        </Row>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: color.line, paddingVertical: space.s },
  th: { width: 82, fontWeight: '700' },
  head: { fontWeight: '800' },
  cell: { fontSize: 15, lineHeight: 20, color: color.ink },
  count: { fontSize: 16, fontWeight: '700', color: color.soft },
});
