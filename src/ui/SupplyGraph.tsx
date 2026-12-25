// Water from the source each day, against what the village must send out.
import { useState } from 'react';
import { View } from 'react-native';
import Svg, { G, Line, Path, Text as T } from 'react-native-svg';
import { CREW_PLAN, VILLAGE, supply } from '../core/simulation';
import { Small } from './kit';
import { color } from './theme';

const W = 340, H = 220, L = 48, R = 330, TOP = 14, BOTTOM = 178, MAX = 60000;
const x = (day: number) => L + ((day - 1) / (VILLAGE.days - 1)) * (R - L);
const y = (litres: number) => BOTTOM - (litres / MAX) * (BOTTOM - TOP);

export function SupplyGraph({ need = true }: { need?: boolean }) {
  const [wide, setWide] = useState(0);
  const last = supply(VILLAGE.days);
  return (
    <View onLayout={(e) => setWide(e.nativeEvent.layout.width)} accessible accessibilityRole="image"
      accessibilityLabel={`Graph. Water from the source falls in a straight line, from 50,000 litres on day 1 to ${last.toLocaleString('en-US')} litres on day 90.${need ? ' The amount to send out stays flat at 36,000 litres.' : ''}`}>
      {wide ? (
        <Svg viewBox={`0 0 ${W} ${H}`} width={wide} height={(wide * H) / W}>
          {[0, 10000, 20000, 30000, 40000, 50000, 60000].map((v) => (
            <G key={v}><Line x1={L} x2={R} y1={y(v)} y2={y(v)} stroke={color.line} strokeWidth={1} />
              {v % 20000 === 0 ? <T x={L - 6} y={y(v) + 4} fontSize={11.5} fill={color.soft} textAnchor="end">{v ? `${v / 1000},000` : '0'}</T> : null}</G>
          ))}
          {[1, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((d) => (
            <G key={d}><Line x1={x(d)} x2={x(d)} y1={BOTTOM} y2={BOTTOM + 5} stroke={color.soft} /><T x={x(d)} y={BOTTOM + 18} fontSize={11.5} fill={color.soft} textAnchor="middle">{d}</T></G>
          ))}
          <T x={(L + R) / 2} y={H - 6} fontSize={12} fill={color.soft} textAnchor="middle">Day of the dry season</T>
          {need ? <Line x1={L} x2={R} y1={y(CREW_PLAN.sendOut)} y2={y(CREW_PLAN.sendOut)} stroke={color.clay} strokeWidth={3} strokeDasharray="7 4" /> : null}
          <Path d={`M${x(1)} ${y(supply(1))} L${x(90)} ${y(last)}`} stroke={color.water} strokeWidth={3.5} />
        </Svg>
      ) : null}
      <Small><Small style={{ color: color.water, fontWeight: '700' }}>Solid line:</Small> litres the source gives each day.</Small>
      {need ? <Small><Small style={{ color: color.clay, fontWeight: '700' }}>Dashed line:</Small> litres to send out each day.</Small> : null}
    </View>
  );
}
