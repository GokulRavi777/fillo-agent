import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Level } from '../core/mission';
import { LIVE_ADDRESS, useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Choice, Heading, Say, Screen, Small } from '../ui/kit';
import { Avatar, avatarName, AVATARS } from '../ui/Pictures';
import { Seats } from '../ui/Seats';
import { color, radius, space } from '../ui/theme';

export const LEVELS: { id: Level; name: string; detail: string }[] = [
  { id: 'explorers', name: 'Explorers', detail: 'Ages 6 to 9. Tap and listen. About 10 minutes. Best with a grown-up nearby.' },
  { id: 'builders', name: 'Builders', detail: 'Ages 10 to 13. Choose, work it out and write a little. About 20 minutes.' },
  { id: 'leaders', name: 'Leaders', detail: 'Ages 14 to 18. Calculate, write and defend a decision. 20 to 30 minutes.' },
];

export function Players({ onGrownUp }: { onGrownUp: () => void }) {
  const app = useApp();
  const [adding, setAdding] = useState(app.players.length === 0);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const first = app.players.length === 0;
  const picking = adding || first;
  const back = () => {
    if (level && avatar) { setLevel(null); return true; }
    if (avatar) { setAvatar(null); return true; }
    if (adding && !first) { setAdding(false); return true; }
    return false;
  };
  useBack(back);

  if (picking && avatar)
    return (
      <Screen footer={<><Button label="Start" disabled={!level} onPress={() => level && app.createPlayer(avatar, level)} /><Button kind="plain" label="Back" onPress={() => setAvatar(null)} /></>}>
        <Heading>How old is the player?</Heading>
        <Small>You can change this at any time.</Small>
        <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
          {LEVELS.map((l) => <Choice key={l.id} label={l.name} detail={l.detail} selected={level === l.id} onPress={() => setLevel(l.id)} />)}
        </View>
      </Screen>
    );
  return (
    <Screen footer={<>
      {picking ? (first ? null : <Button kind="plain" label="Back" onPress={() => setAdding(false)} />) : <Button kind="plain" label="Add a player" onPress={() => setAdding(true)} />}
      <Button kind="plain" label="For grown-ups" onPress={onGrownUp} />
    </>}>
      <View style={s.brand}>
        <Text accessibilityRole="header" style={s.name}>Fillo Agent</Text>
        <Text style={s.tag}>The crew cannot finish without you.</Text>
        <Seats onDark />
      </View>
      <Heading style={{ fontSize: 21 }}>{picking ? 'Pick your picture' : 'Who is playing?'}</Heading>
      <View style={s.grid}>
        {picking
          ? AVATARS.map((id) => (
              <Pressable key={id} accessibilityRole="button" accessibilityLabel={avatarName(id)} onPress={() => setAvatar(id)} style={({ pressed }) => [s.tile, pressed && s.pressed]}>
                <Avatar id={id} /><Text style={s.tileText}>{avatarName(id)}</Text>
              </Pressable>
            ))
          : app.players.map((p) => {
              const name = LEVELS.find((l) => l.id === p.level)!.name;
              return (
                <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${avatarName(p.avatar)}, ${name}`} onPress={() => app.choosePlayer(p)} style={({ pressed }) => [s.tile, pressed && s.pressed]}>
                  <Avatar id={p.avatar} /><Text style={s.tileText}>{avatarName(p.avatar)}</Text><Small>{name}</Small>
                </Pressable>
              );
            })}
      </View>
      {picking ? <Say>{LIVE_ADDRESS ? 'We never ask for your name.' : 'We never ask for your name. Everything stays on this phone.'}</Say> : null}
    </Screen>
  );
}
const s = StyleSheet.create({
  brand: { backgroundColor: color.water, borderRadius: radius.m, padding: space.l, gap: space.xs },
  name: { fontSize: 32, fontWeight: '900', color: color.white },
  tag: { fontSize: 17, lineHeight: 24, color: color.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  tile: { flexGrow: 1, flexBasis: '28%', minHeight: 120, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.m, borderRadius: radius.m, backgroundColor: color.card, borderWidth: 1, borderColor: color.line },
  tileText: { fontSize: 17, fontWeight: '700', color: color.ink },
  pressed: { opacity: 0.6 },
});
