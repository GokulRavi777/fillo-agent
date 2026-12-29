// Choosing a student, the PIN, and making a new student. Everything stays on the phone.
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Level } from '../core/mission';
import { tidyName } from '../core/pin';
import type { Player } from '../storage/repo';
import { useApp } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Buddy } from '../ui/Buddy';
import { Button, Choice, Heading, Row, Say, Screen, Small, TextBox, TopBar, useAnnounce } from '../ui/kit';
import { Avatar, avatarName, AVATARS } from '../ui/Pictures';
import { color, radius, space } from '../ui/theme';
import { SUBJECTS } from '../core/lesson';
import { LEVELS, levelName } from './levels';

export const shownName = (p: Player): string => p.name || avatarName(p.avatar);

export function Keypad({ onDone, onType }: { onDone: (pin: string) => void; onType?: () => void }) {
  const [pin, setPin] = useState('');
  const press = (k: string) => {
    onType?.();
    if (k === '⌫') return setPin(pin.slice(0, -1));
    const next = pin + k;
    if (next.length < 4) return setPin(next);
    setPin('');
    onDone(next);
  };
  return (
    <View style={s.pad}>
      <View accessible accessibilityLabel={`${pin.length} of 4 numbers entered`} accessibilityLiveRegion="polite" style={s.dots}>
        {[0, 1, 2, 3].map((i) => <View key={i} style={[s.dot, i < pin.length && s.dotOn]} />)}
      </View>
      {[['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '⌫']].map((row, r) => (
        <View key={r} style={s.keys}>
          {row.map((k, i) => k ? (
            <Pressable key={k} accessibilityRole="button" accessibilityLabel={k === '⌫' ? 'Delete one number' : k} onPress={() => press(k)} style={({ pressed }) => [s.key, pressed && s.keyOn]}>
              <Text style={s.keyText} maxFontSizeMultiplier={1.3}>{k}</Text>
            </Pressable>
          ) : <View key={i} style={s.gap} />)}
        </View>
      ))}
    </View>
  );
}

export function Login({ onGrownUp, onTeacher }: { onGrownUp: () => void; onTeacher: () => void }) {
  const app = useApp();
  const [adding, setAdding] = useState(false);
  const [who, setWho] = useState<Player | null>(null);
  if (who) return <Unlock name={shownName(who)} picture={<Avatar id={who.avatar} size={84} />} tryPin={(pin) => app.logIn(who, pin)} onBack={() => setWho(null)} onGrownUp={onGrownUp} />;
  if (adding) return <SignUp onBack={() => setAdding(false)} />;
  const none = app.players.length === 0;
  return (
    <Screen footer={<>
      <Button kind={none ? 'main' : 'plain'} label={none ? 'Get started' : 'New student'} onPress={() => setAdding(true)} />
      <Button kind="plain" label="I am a teacher" onPress={onTeacher} />
      <Button kind="plain" label="For grown-ups" onPress={onGrownUp} />
    </>}>
      <View style={s.hero}>
        <Text accessibilityRole="header" style={s.brand}>Fillo Agent</Text>
        <Text style={s.tag}>Your AI buddies make mistakes. You help them learn.</Text>
        <View style={s.crew}>{SUBJECTS.map((x) => <Buddy key={x} subject={x} size={58} />)}</View>
      </View>
      {none ? <>
        <Heading>Learn by teaching an AI</Heading>
        <Say>Short lessons in maths, science, humanities and social sciences.</Say>
        <Say>No internet needed. Your work stays on this phone.</Say>
      </> : <>
        <Heading>Who is learning?</Heading>
        <View style={s.grid}>
          {app.players.map((p) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${shownName(p)}, ${levelName(p.level)}`} onPress={() => (p.hasPin ? setWho(p) : app.logIn(p, ''))} style={({ pressed }) => [s.tile, pressed && s.pressed]}>
              <Avatar id={p.avatar} /><Text style={s.tileText} numberOfLines={1}>{shownName(p)}</Text><Small>{levelName(p.level)}{p.hasPin ? ' 🔒' : ''}</Small>
            </Pressable>
          ))}
        </View>
      </>}
    </Screen>
  );
}

export function Unlock({ name, picture, tryPin, onBack, onGrownUp }: { name: string; picture?: ReactNode; tryPin: (pin: string) => boolean; onBack: () => void; onGrownUp: () => void }) {
  const [wrong, setWrong] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  useAnnounce(note);
  useBack(() => { onBack(); return true; });
  const stuck = wrong >= 5;
  return (
    <Screen top={<TopBar title="Log in" onBack={onBack} />} footer={stuck ? <Button label="For grown-ups" onPress={onGrownUp} /> : null}>
      <View style={s.center}>{picture}<Heading>Hi, {name}!</Heading>
        <Text style={[s.note, note && s.noteBad]}>{stuck ? 'Ask a grown-up to remove the PIN on their page.' : (note ?? 'Type your 4-number PIN')}</Text></View>
      {stuck ? null : <Keypad onType={() => setNote(null)} onDone={(pin) => { if (!tryPin(pin)) { setWrong(wrong + 1); setNote('That is not it. Try again.'); } }} />}
    </Screen>
  );
}

function SignUp({ onBack }: { onBack: () => void }) {
  const app = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>('owl');
  const [level, setLevel] = useState<Level | null>(null);
  const [first, setFirst] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  useAnnounce(note);
  const back = () => { if (first) { setFirst(null); setNote(null); } else if (step === 0) onBack(); else setStep(step - 1); };
  useBack(() => { back(); return true; });
  const top = <TopBar title={`Step ${step + 1} of 3`} onBack={back} />;
  const make = (pin: string | null) => level && app.createPlayer(tidyName(name), avatar, level, pin);
  if (step === 0)
    return (
      <Screen top={top} footer={<Button label="Next" disabled={!tidyName(name)} onPress={() => setStep(1)} />}>
        <Heading>What should we call you?</Heading>
        <TextBox line max={16} label="Nickname" value={name} onChange={setName} placeholder="A nickname, not your full name" />
        <Heading style={{ fontSize: 20 }}>Pick your picture</Heading>
        <View style={s.grid} accessibilityRole="radiogroup">
          {AVATARS.map((id) => (
            <Pressable key={id} accessibilityRole="radio" accessibilityState={{ checked: avatar === id }} accessibilityLabel={avatarName(id)} onPress={() => setAvatar(id)} style={({ pressed }) => [s.tile, avatar === id && s.tileOn, pressed && s.pressed]}>
              <Avatar id={id} size={56} />
            </Pressable>
          ))}
        </View>
      </Screen>
    );
  if (step === 1)
    return (
      <Screen top={top} footer={<Button label="Next" disabled={!level} onPress={() => setStep(2)} />}>
        <Heading>How old are you?</Heading>
        <Small>You can change this later.</Small>
        <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
          {LEVELS.map((l) => <Choice key={l.id} label={l.name} detail={l.detail} picture={<Text style={s.emoji} allowFontScaling={false}>{l.emoji}</Text>} selected={level === l.id} onPress={() => setLevel(l.id)} />)}
        </View>
      </Screen>
    );
  return (
    <Screen top={top} footer={<Button kind="plain" label="No PIN, thanks" onPress={() => make(null)} />}>
      <View style={s.center}><Heading>{first ? 'Type it again' : 'Make a secret PIN'}</Heading>
        <Text style={[s.note, note && s.noteBad]}>{note ?? (first ? 'So we know it is right' : '4 numbers. It keeps others out of your lessons.')}</Text></View>
      <Keypad key={first ? 'b' : 'a'} onType={() => setNote(null)} onDone={(pin) => {
        if (!first) { setFirst(pin); return; }
        if (pin === first) make(pin); else { setFirst(null); setNote('Those did not match. Start again.'); }
      }} />
      <Row><Small style={{ flex: 1, textAlign: 'center' }}>Forgot it later? A grown-up can remove it.</Small></Row>
    </Screen>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: color.brand, borderRadius: radius.l, padding: space.l, gap: space.xs, borderBottomWidth: 6, borderBottomColor: color.brandDark },
  brand: { fontSize: 34, fontWeight: '900', color: color.white },
  tag: { fontSize: 17, lineHeight: 24, fontWeight: '600', color: color.white },
  crew: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: color.white, borderRadius: radius.m, padding: space.s, marginTop: space.s },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.m },
  tile: { flexGrow: 1, flexBasis: '28%', minHeight: 92, alignItems: 'center', justifyContent: 'center', gap: space.xs, padding: space.s, borderRadius: radius.m, backgroundColor: color.card, borderWidth: 2, borderBottomWidth: 5, borderColor: color.line },
  tileOn: { borderColor: color.brand, backgroundColor: color.brandLight },
  tileText: { fontSize: 17, fontWeight: '800', color: color.ink },
  pressed: { opacity: 0.7 },
  center: { alignItems: 'center', gap: space.xs },
  note: { fontSize: 17, lineHeight: 24, color: color.soft, textAlign: 'center' },
  noteBad: { color: color.clay, fontWeight: '700' },
  emoji: { fontSize: 32 },
  pad: { gap: space.s, alignItems: 'center' },
  dots: { flexDirection: 'row', gap: space.m, paddingVertical: space.s },
  dot: { width: 20, height: 20, borderRadius: 10, borderWidth: 3, borderColor: color.brand },
  dotOn: { backgroundColor: color.brand },
  keys: { flexDirection: 'row', gap: space.m },
  key: { width: 78, height: 60, borderRadius: radius.m, backgroundColor: color.card, borderWidth: 2, borderBottomWidth: 5, borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  keyOn: { backgroundColor: color.brandLight },
  keyText: { fontSize: 26, fontWeight: '800', color: color.ink },
  gap: { width: 78, height: 60 },
});
