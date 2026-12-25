// The few building blocks every screen uses.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  AccessibilityInfo, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { speak, useVoice } from './voice';
import { color, radius, space, TOUCH } from './theme';

/** Explorers get larger text and a read-aloud button on every line. */
export const YoungContext = createContext(false);
export const useYoung = () => useContext(YoungContext);

export function Screen({ children, footer, top }: { children: ReactNode; footer?: ReactNode; top?: ReactNode }) {
  const inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={[s.screen, { paddingTop: inset.top }]}>
      {top}
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">{children}</ScrollView>
      <View style={[s.footer, { paddingBottom: Math.max(inset.bottom, space.m) }]}>{footer}</View>
    </KeyboardAvoidingView>
  );
}

export function Heading({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text accessibilityRole="header" style={[s.heading, style]}>{children}</Text>;
}
export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[s.small, style]}>{children}</Text>;
}

/** A line of text. For Explorers it has its own read-aloud button. */
export function Say({ children, style, big }: { children: string; style?: StyleProp<TextStyle>; big?: boolean }) {
  const young = useYoung();
  const voice = useVoice();
  const text = <Text style={[s.body, young && s.young, big && s.big, style]}>{children}</Text>;
  if (!young || !voice) return text;
  return (
    <View style={s.sayRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Read aloud: ${children}`} onPress={() => speak(children, voice)} style={({ pressed }) => [s.speaker, pressed && s.pressed]}>
        <Text style={s.speakerIcon} allowFontScaling={false}>🔊</Text>
      </Pressable>
      <View style={s.flex}>{text}</View>
    </View>
  );
}

export function Button({ label, onPress, kind = 'main', disabled, hint, tint }: {
  label: string; onPress: () => void; kind?: 'main' | 'plain' | 'danger'; disabled?: boolean; hint?: string; tint?: { main: string; edge: string };
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} accessibilityHint={hint} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, kind === 'main' && s.chunky, kind === 'plain' && s.plain, kind === 'danger' && [s.danger, s.chunkyDanger], kind === 'main' && tint && { backgroundColor: tint.main, borderBottomColor: tint.edge }, disabled && s.off, pressed && s.sink]}>
      <Text style={[s.buttonText, kind === 'plain' && s.plainText]}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.row, style]}>{children}</View>;
}
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Choice({ label, detail, picture, selected, onPress }: {
  label: string; detail?: string; picture?: ReactNode; selected: boolean; onPress: () => void;
}) {
  const young = useYoung();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: selected }} accessibilityLabel={detail ? `${label}. ${detail}` : label} onPress={onPress}
      style={({ pressed }) => [s.choice, selected && s.choiceOn, pressed && s.pressed]}>
      {picture}
      <View style={s.flex}>
        <Text style={[s.body, young && s.young, s.choiceText]}>{label}</Text>
        {detail ? <Text style={s.small}>{detail}</Text> : null}
      </View>
      <View style={[s.dot, selected && s.dotOn]} />
    </Pressable>
  );
}

export function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={({ pressed }) => [s.choice, on && s.choiceOn, pressed && s.pressed]}>
      <View style={[s.box, on && s.dotOn]}><Text style={s.tick} allowFontScaling={false}>{on ? '✓' : ''}</Text></View>
      <Text style={[s.body, s.flex, s.choiceText]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  const young = useYoung();
  const btn = (sign: string, name: string, next: number) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${name}. ${label}`} accessibilityState={{ disabled: next < min || next > max }} disabled={next < min || next > max}
      onPress={() => onChange(next)} style={({ pressed }) => [s.step, (next < min || next > max) && s.off, pressed && s.pressed]}>
      <Text style={s.stepText} allowFontScaling={false}>{sign}</Text>
    </Pressable>
  );
  return (
    <View style={s.stepper}>
      <Text style={[s.body, young && s.young, s.flex]}>{label}</Text>
      {btn('−', 'One less', value - 1)}
      <Text accessibilityLiveRegion="polite" accessibilityLabel={`${label}: ${value}`} style={s.stepValue}>{value}</Text>
      {btn('+', 'One more', value + 1)}
    </View>
  );
}

export function TextBox({ value, onChange, label, numeric, line, secret, max, placeholder }: {
  value: string; onChange: (t: string) => void; label: string; numeric?: boolean; line?: boolean; secret?: boolean; max?: number; placeholder?: string;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} multiline={!numeric && !line} secureTextEntry={secret} keyboardType={numeric ? 'number-pad' : 'default'}
        maxLength={max ?? (numeric ? 9 : 1000)} placeholder={placeholder} placeholderTextColor={color.soft} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
        style={[s.input, !numeric && !line && s.inputTall, focus && s.inputOn]} textAlignVertical={numeric || line ? 'center' : 'top'} />
    </View>
  );
}

export function TopBar({ title, onBack, backLabel = 'Back', right }: { title: string; onBack?: () => void; backLabel?: string; right?: ReactNode }) {
  return (
    <View style={s.top}>
      {onBack ? (
        <Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={onBack} style={({ pressed }) => [s.topBtn, pressed && s.pressed]}>
          <Text style={s.topBtnText} numberOfLines={1}>‹ {backLabel}</Text>
        </Pressable>
      ) : null}
      <Text style={s.topTitle} numberOfLines={2}>{title}</Text>
      {right}
    </View>
  );
}
export function TopLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.topBtn, s.topLink, pressed && s.pressed]}>
      <Text style={[s.topBtnText, s.topLinkText]}>{label}</Text>
    </Pressable>
  );
}

export function useReduceMotion(): boolean | null {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled().then((v) => live && setOn(v), () => live && setOn(false));
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setOn);
    return () => { live = false; sub.remove(); };
  }, []);
  return on;
}
/** Tells TalkBack when something important appears. */
export function useAnnounce(text: string | null) {
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (text && text !== last.current) AccessibilityInfo.announceForAccessibility(text);
    last.current = text;
  }, [text]);
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.ground },
  scroll: { padding: space.l, gap: space.m, flexGrow: 1 },
  footer: { paddingHorizontal: space.l, paddingTop: space.s, gap: space.s, backgroundColor: color.ground },
  flex: { flex: 1 },
  heading: { fontSize: 25, lineHeight: 32, fontWeight: '900', color: color.ink },
  body: { fontSize: 17, lineHeight: 25, color: color.ink },
  young: { fontSize: 21, lineHeight: 29, fontWeight: '600' },
  big: { fontSize: 21, lineHeight: 30, fontWeight: '700' },
  small: { fontSize: 15, lineHeight: 21, color: color.soft },
  sayRow: { flexDirection: 'row', gap: space.m, alignItems: 'center' },
  speaker: { width: TOUCH, height: TOUCH, borderRadius: TOUCH / 2, backgroundColor: color.sun, alignItems: 'center', justifyContent: 'center' },
  speakerIcon: { fontSize: 24 },
  button: { minHeight: TOUCH, borderRadius: radius.m, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.l, paddingVertical: space.s },
  // A solid lower edge makes buttons look like something to press.
  chunky: { borderBottomWidth: 5, borderBottomColor: color.brandDark },
  chunkyDanger: { borderBottomWidth: 5, borderBottomColor: color.clayDark },
  sink: { transform: [{ translateY: 2 }] },
  buttonText: { color: color.white, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  plain: { backgroundColor: color.card, borderWidth: 2, borderColor: color.brand },
  plainText: { color: color.brand },
  danger: { backgroundColor: color.clay },
  off: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', gap: space.s, alignItems: 'center' },
  card: { backgroundColor: color.card, borderRadius: radius.m, padding: space.l, gap: space.s, borderWidth: 1, borderColor: color.line },
  choice: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.m, borderRadius: radius.m, backgroundColor: color.card, borderWidth: 2, borderColor: color.line },
  choiceOn: { borderColor: color.brand, backgroundColor: color.brandLight },
  choiceText: { fontWeight: '600' },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: color.soft },
  dotOn: { backgroundColor: color.brand, borderColor: color.brand },
  box: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: color.soft, alignItems: 'center', justifyContent: 'center' },
  tick: { color: color.white, fontWeight: '900', fontSize: 16, lineHeight: 20 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: color.card, borderRadius: radius.m, padding: space.s, paddingLeft: space.m, borderWidth: 1, borderColor: color.line },
  step: { width: TOUCH, height: TOUCH, borderRadius: radius.s, backgroundColor: color.brand, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: color.white, fontSize: 28, fontWeight: '700', lineHeight: 32 },
  stepValue: { minWidth: 40, textAlign: 'center', fontSize: 26, fontWeight: '800', color: color.ink },
  label: { fontSize: 16, fontWeight: '700', color: color.ink, marginBottom: space.xs },
  input: { minHeight: TOUCH, borderWidth: 2, borderColor: color.soft, borderRadius: radius.s, backgroundColor: color.card, paddingHorizontal: space.m, paddingVertical: space.s, fontSize: 18, color: color.ink },
  inputTall: { minHeight: 120 },
  inputOn: { borderColor: color.brand },
  top: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.s, gap: space.s, borderBottomWidth: 1, borderBottomColor: color.line },
  topTitle: { flex: 1, fontSize: 16, fontWeight: '700', color: color.soft, textAlign: 'center' },
  topBtn: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: space.s },
  // On narrow screens or with large text this wraps, so the page title stays readable.
  topLink: { flexShrink: 1, maxWidth: '40%' },
  topLinkText: { textAlign: 'right' },
  topBtnText: { fontSize: 16, fontWeight: '700', color: color.brand },
});
