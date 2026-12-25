// The village: the main picture. Water, tank, queues and people change with the day.
import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect, Text as T } from 'react-native-svg';
import type { Area } from '../core/simulation';
import type { Frame } from '../missions/ninety-dry-days/scene';
import { color } from './theme';

const mix = (a: string, b: string, t: number): string => {
  const p = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16).padStart(2, '0')).join('')}`;
};
const SHIRTS = ['#C4532A', '#7A3B8F', '#17708A', '#3F6B32', '#B8860B'];

function Person({ x, y, i, bucket, sick }: { x: number; y: number; i: number; bucket: 'full' | 'empty'; sick: boolean }) {
  return (
    <G x={x} y={y}>
      <Circle cx={0} cy={-13} r={4.2} fill={sick ? '#9DB36B' : i % 2 ? '#7B4B2A' : '#94603A'} />
      <Path d="M-4.5 -8 h9 l1.5 12 h-12 z" fill={SHIRTS[i % SHIRTS.length]} />
      <Path d="M5.5 -2 h6 l-1 7 h-4 z" fill={bucket === 'full' ? '#2FA0BF' : '#FFFFFF'} stroke={color.ink} strokeWidth={0.8} />
    </G>
  );
}
function House({ x, y, s = 1, roof }: { x: number; y: number; s?: number; roof: string }) {
  return (
    <G x={x} y={y} scale={s}>
      <Rect x={-11} y={-14} width={22} height={14} fill="#F5E3C4" stroke="#8C6B45" strokeWidth={0.8} />
      <Path d="M-14 -13 L0 -25 L14 -13 z" fill={roof} />
      <Rect x={-3} y={-9} width={6} height={9} fill="#6B4423" />
    </G>
  );
}
const PLACE: Record<Area, { x: number; y: number; name: string; people: number }> = {
  hill: { x: 62, y: 112, name: 'Hill', people: 2 },
  middle: { x: 176, y: 160, name: 'Middle', people: 4 },
  lake: { x: 292, y: 190, name: 'Lake', people: 2 },
};

export const Village = memo(function Village({ frame, label, ten }: { frame: Frame; label: string; ten?: boolean }) {
  const dry = 1 - frame.supply;
  const near = mix('#8FB35C', '#D8B878', Math.min(1, dry * 1.5));
  const far = mix('#B4CD86', '#E6CE9A', Math.min(1, dry * 1.5));
  const stream = 2 + 11 * Math.max(0, frame.supply - 0.2);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={{ borderRadius: 16, overflow: 'hidden' }}>
      <Svg viewBox="0 0 360 230" width="100%" style={{ aspectRatio: 360 / 230 }}>
        <Defs><ClipPath id="tank"><Rect x={238} y={62} width={56} height={54} rx={4} /></ClipPath></Defs>
        <Rect width={360} height={230} fill={mix('#CFE8EE', '#F9E3B4', dry)} />
        <Circle cx={318} cy={32} r={16} fill={color.sun} />
        <Path d="M0 104 Q60 40 130 92 T270 84 T360 74 V230 H0 z" fill={far} />
        <Path d="M0 136 Q100 104 190 138 T360 144 V230 H0 z" fill={near} />
        {/* The source, running down to the lake */}
        <Path d="M112 82 Q134 112 120 138 T196 186 T330 220" fill="none" stroke="#C9A96A" strokeWidth={15} strokeLinecap="round" />
        <Path d="M112 82 Q134 112 120 138 T196 186 T330 220" fill="none" stroke="#2FA0BF" strokeWidth={stream} strokeLinecap="round" />
        <Ellipse cx={330} cy={221} rx={16 + 26 * frame.supply} ry={5 + 6 * frame.supply} fill="#2FA0BF" />
        {/* Storage */}
        {frame.tank !== null ? (
          <G>
            {ten ? null : <Path d="M244 116 V134 M288 116 V134 M266 116 V134" stroke="#6B5A3E" strokeWidth={4} />}
            <Rect x={238} y={62} width={56} height={54} rx={4} fill="#FFFFFF" />
            <G clipPath="url(#tank)"><Rect x={238} y={62 + 54 * (1 - frame.tank)} width={56} height={54} fill="#2FA0BF" /></G>
            <Rect x={238} y={62} width={56} height={54} rx={ten ? 14 : 4} fill="none" stroke={color.ink} strokeWidth={2.5} />
          </G>
        ) : (
          <G>
            <Rect x={238} y={62} width={56} height={54} rx={4} fill="none" stroke={color.ink} strokeWidth={1.5} strokeDasharray="5 5" />
            <T x={266} y={94} fontSize={12} fontWeight="700" fill={color.ink} textAnchor="middle">{ten ? 'No jar' : 'No tank'}</T>
          </G>
        )}
        <House x={34} y={106} roof="#A8431B" />
        <House x={132} y={158} roof="#7A3B8F" />
        <House x={158} y={146} s={0.9} roof="#A8431B" />
        <House x={226} y={160} s={0.9} roof="#3F6B32" />
        <House x={258} y={186} roof="#17708A" />
        {frame.newFamilies ? <G><Path d="M326 196 l14 -20 l14 20 z" fill="#F2B632" /><Path d="M304 172 l10 -14 l10 14 z" fill="#F2B632" /></G> : null}
        {(Object.keys(PLACE) as Area[]).map((a) => {
          const p = PLACE[a];
          const queue = frame.queue.includes(a);
          const thirsty = frame.thirsty.includes(a);
          const n = p.people + (queue ? 4 : 0) + (a === 'lake' && frame.newFamilies ? 1 : 0);
          return (
            <G key={a}>
              <Path d={`M${p.x - 14} ${p.y + 6} v-16 h9 v5`} fill="none" stroke={color.ink} strokeWidth={3} />
              {Array.from({ length: n }, (_, i) => (
                <Person key={i} i={i} x={p.x + i * (queue ? 11 : 17)} y={p.y + 4 + (queue && i % 2 ? 5 : 0)} sick={frame.sick} bucket={thirsty || (queue && i >= p.people) ? 'empty' : 'full'} />
              ))}
              <Rect x={p.x - 22} y={p.y + 14} width={50} height={15} rx={7} fill={thirsty || queue ? color.clay : color.ink} />
              <T x={p.x + 3} y={p.y + 25} fontSize={10.5} fontWeight="700" fill="#FFFFFF" textAnchor="middle">{p.name}</T>
            </G>
          );
        })}
      </Svg>
    </View>
  );
});
