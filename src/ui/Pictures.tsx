// Drawings: player pictures, crew faces, and the Explorers' picture answers.
import type { ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as T } from 'react-native-svg';
import type { CrewName } from '../core/mission';
import { color, CREW_COLOR } from './theme';

export const AVATARS = ['owl', 'fox', 'frog', 'cat', 'bear', 'bird'] as const;
const AVATAR: Record<string, { face: string; ear: string; name: string }> = {
  owl: { face: '#9A6B3F', ear: '#6F4A28', name: 'Owl' }, fox: { face: '#D9692B', ear: '#A8431B', name: 'Fox' },
  frog: { face: '#6E9E45', ear: '#4F7A2D', name: 'Frog' }, cat: { face: '#8A8FA0', ear: '#5E6374', name: 'Cat' },
  bear: { face: '#7B5236', ear: '#573722', name: 'Bear' }, bird: { face: '#3E94B5', ear: '#17708A', name: 'Bird' },
};
export const avatarName = (id: string): string => AVATAR[id]?.name ?? 'Player';

export function Avatar({ id, size = 64 }: { id: string; size?: number }) {
  const a = AVATAR[id] ?? AVATAR.owl;
  const pointy = id === 'fox' || id === 'cat' || id === 'owl';
  return (
    <Svg viewBox="0 0 64 64" width={size} height={size}>
      {pointy ? <Path d="M10 30 L12 6 L30 16 z M54 30 L52 6 L34 16 z" fill={a.ear} />
        : <G><Circle cx={15} cy={16} r={9} fill={a.ear} /><Circle cx={49} cy={16} r={9} fill={a.ear} /></G>}
      <Circle cx={32} cy={36} r={24} fill={a.face} />
      <Circle cx={23} cy={32} r={7} fill="#FFF" /><Circle cx={41} cy={32} r={7} fill="#FFF" />
      <Circle cx={24} cy={33} r={3.4} fill={color.ink} /><Circle cx={40} cy={33} r={3.4} fill={color.ink} />
      {id === 'owl' || id === 'bird' ? <Path d="M27 40 h10 l-5 9 z" fill={color.sun} />
        : <Path d="M22 45 Q32 54 42 45" fill="none" stroke={color.ink} strokeWidth={2.5} strokeLinecap="round" />}
    </Svg>
  );
}

export function CrewFace({ name, size = 48 }: { name: CrewName; size?: number }) {
  return (
    <Svg viewBox="0 0 48 48" width={size} height={size}>
      <Rect width={48} height={48} rx={12} fill={CREW_COLOR[name]} />
      <Rect x={9} y={13} width={30} height={23} rx={8} fill="#FFF" />
      <Circle cx={18} cy={24} r={3.4} fill={CREW_COLOR[name]} /><Circle cx={30} cy={24} r={3.4} fill={CREW_COLOR[name]} />
      <Path d="M24 13 V7" stroke="#FFF" strokeWidth={3} /><Circle cx={24} cy={6} r={3} fill={color.sun} />
      <Path d="M19 31 h10" stroke={CREW_COLOR[name]} strokeWidth={2.4} strokeLinecap="round" />
    </Svg>
  );
}

const Pic = ({ label, w, h, children }: { label: string; w: number; h: number; children: ReactNode }) => (
  <View accessible accessibilityRole="image" accessibilityLabel={label}>
    <Svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ aspectRatio: w / h }}>{children}</Svg>
  </View>
);

function Squirrel({ x }: { x: number }) {
  return (
    <G x={x}>
      <Path d="M52 78 Q88 70 78 34 Q72 14 56 24 Q70 40 50 60 z" fill="#A8431B" />
      <Ellipse cx={38} cy={64} rx={17} ry={21} fill="#C96A34" /><Circle cx={32} cy={36} r={14} fill="#C96A34" />
      <Path d="M22 26 l1 -12 l9 8 z M36 23 l8 -9 l1 12 z" fill="#A8431B" />
      <Circle cx={27} cy={35} r={2.6} fill={color.ink} /><Circle cx={18} cy={39} r={2.4} fill={color.ink} />
      <Ellipse cx={32} cy={68} rx={9} ry={13} fill="#F4D9B8" />
    </G>
  );
}
function Child({ x, shirt }: { x: number; shirt: string }) {
  return (
    <G x={x}>
      <Path d="M20 86 V58 Q38 46 56 58 V86 z" fill={shirt} />
      <Circle cx={38} cy={34} r={16} fill="#94603A" /><Path d="M21 34 Q22 14 38 15 Q55 14 55 34 Q46 24 38 25 Q30 24 21 34" fill="#2B1B12" />
      <Circle cx={32} cy={36} r={2.4} fill={color.ink} /><Circle cx={44} cy={36} r={2.4} fill={color.ink} />
      <Path d="M32 43 Q38 47 44 43" stroke={color.ink} strokeWidth={2} fill="none" />
    </G>
  );
}
const Nut = ({ x, y }: { x: number; y: number }) => <G x={x} y={y}><Ellipse cx={0} cy={3} rx={5.5} ry={6.5} fill="#B8792F" /><Path d="M-6.5 0 Q0 -8 6.5 0 z" fill="#6B4423" /></G>;
const Shell = ({ x, y }: { x: number; y: number }) => <Path d={`M${x - 6} ${y} Q${x} ${y + 9} ${x + 6} ${y} L${x + 2} ${y + 3} L${x - 2} ${y} z`} fill="#6B4423" />;
const Sweet = ({ x, y, c }: { x: number; y: number; c: string }) => <G x={x} y={y}><Path d="M-12 -5 L-5 0 L-12 5 z M12 -5 L5 0 L12 5 z" fill={c} /><Circle r={6.5} fill={c} /></G>;
const SWEETS = ['#C4532A', '#7A3B8F', '#17708A', '#3F6B32'];

/** Shows what each one does early on. It does not show the last day. */
export function ChoicePicture({ id }: { id: string }) {
  const spots = [0, 1, 2, 3];
  switch (id) {
    case 'squirrel-eats': return <Pic label="A squirrel with empty shells all around it" w={180} h={96}><Squirrel x={0} />{spots.map((i) => <Shell key={i} x={98 + i * 20} y={78 - (i % 2) * 10} />)}</Pic>;
    case 'squirrel-stores': return (
      <Pic label="A squirrel putting nuts in a tree hole" w={180} h={96}><Squirrel x={0} />
        <Rect x={112} y={0} width={50} height={96} fill="#8C6B45" /><Ellipse cx={137} cy={48} rx={20} ry={23} fill="#3E2A18" />
        <Nut x={128} y={56} /><Nut x={142} y={58} /><Nut x={135} y={44} /><Nut x={100} y={80} /></Pic>
    );
    case 'child-eats': return <Pic label="A child with empty sweet wrappers" w={180} h={96}><Child x={0} shirt="#C4532A" />{spots.map((i) => <Path key={i} d={`M${88 + i * 23} ${76 - (i % 2) * 14} l7 -6 l3 5 l7 -4 l-3 9 l-10 2 z`} fill={SWEETS[i]} opacity={0.6} />)}</Pic>;
    case 'child-keeps': return (
      <Pic label="A child keeping sweets in a box" w={180} h={96}><Child x={0} shirt="#3F6B32" />
        <Rect x={92} y={46} width={76} height={42} rx={5} fill="#F2B632" stroke="#8C6B45" strokeWidth={2} />
        {spots.map((i) => <Sweet key={i} x={106 + (i % 2) * 42} y={58 + Math.floor(i / 2) * 18} c={SWEETS[i]} />)}</Pic>
    );
    default: return null;
  }
}

const Home = ({ x, y, roof }: { x: number; y: number; roof: string }) => (
  <G x={x} y={y}><Rect x={-20} y={-24} width={40} height={24} fill="#F5E3C4" stroke="#8C6B45" /><Path d="M-25 -23 L0 -44 L25 -23 z" fill={roof} /><Rect x={-5} y={-15} width={10} height={15} fill="#6B4423" /></G>
);
/** Five families. One home is partly behind the tree, which is the point of the job. */
export function Families() {
  return (
    <Pic label="A picture of village homes and a big tree. Look closely for every family, or ask a grown-up to help you look." w={340} h={190}>
      <Rect width={340} height={190} fill="#DDEFD0" />
      <Home x={52} y={78} roof="#A8431B" /><Home x={150} y={62} roof="#7A3B8F" /><Home x={74} y={164} roof="#17708A" /><Home x={188} y={150} roof="#B8860B" />
      <Home x={278} y={112} roof="#3F6B32" />
      <Rect x={286} y={84} width={18} height={56} fill="#7B5236" /><Circle cx={296} cy={58} r={32} fill="#5B8A3C" /><Circle cx={318} cy={78} r={21} fill="#4F7A2D" /><Circle cx={286} cy={80} r={14} fill="#5B8A3C" />
    </Pic>
  );
}
export function Pond({ kind }: { kind: 'clear' | 'cloudy' }) {
  const c = kind === 'clear' ? '#5BC0DE' : '#A9A06B';
  return (
    <View style={{ width: 96 }}>
      <Pic label={kind === 'clear' ? 'A clear blue pond' : 'A cloudy brown pond'} w={96} h={64}>
        <Ellipse cx={48} cy={38} rx={44} ry={22} fill="#C9A96A" /><Ellipse cx={48} cy={37} rx={38} ry={17} fill={c} />
        {kind === 'cloudy' ? [26, 42, 60, 70].map((x, i) => <Circle key={x} cx={x} cy={33 + (i % 2) * 8} r={3} fill="#7D744A" />) : <Path d="M26 36 q6 -4 12 0 M52 42 q6 -4 12 0" stroke="#FFF" strokeWidth={2} fill="none" />}
      </Pic>
    </View>
  );
}
export function Jar({ size }: { size: number }) {
  const h = 18 + size * 4.4;
  return (
    <View style={{ width: 64 }}>
      <Pic label={size ? `A jar that holds ${size} buckets` : 'No jar'} w={64} h={70}>
        {size ? <G><Rect x={16} y={66 - h} width={32} height={h} rx={9} fill="#D9EDF1" stroke={color.ink} strokeWidth={2.5} /><Rect x={20} y={61 - h} width={24} height={6} rx={3} fill="#B8792F" /></G>
          : <Path d="M18 22 L46 54 M46 22 L18 54" stroke={color.clay} strokeWidth={5} strokeLinecap="round" />}
      </Pic>
    </View>
  );
}
export function BucketChart({ buckets }: { buckets: readonly number[] }) {
  return (
    <Pic label={`Buckets of water each day: ${buckets.join(', ')}`} w={340} h={190}>
      {buckets.map((n, d) => (
        <G key={d} x={12 + d * 32.5}>
          {Array.from({ length: n }, (_, i) => <Path key={i} d={`M2 ${146 - i * 17} h20 l-3 14 h-14 z`} fill="#2FA0BF" stroke={color.ink} strokeWidth={0.8} />)}
          <T x={12} y={180} fontSize={15} fontWeight="700" fill={color.ink} textAnchor="middle">{d + 1}</T>
        </G>
      ))}
    </Pic>
  );
}
