// The opening and closing questions, and the Scout's warm-up.
import { View } from 'react-native';
import { SEATS, type Seat } from '../core/simulation';
import { textOf, useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Choice, Heading, Say, Screen, Small, TextBox } from '../ui/kit';
import { ChoicePicture } from '../ui/Pictures';
import { space } from '../ui/theme';
import { Err, GameBar, Starters } from './parts';

export function BigQuestion({ which, onHome }: { which: 'opening' | 'closing'; onHome: () => void }) {
  const { level, draft, set, act } = useGame();
  useBack(() => { onHome(); return true; });
  const q = level[which];
  const text = textOf(draft, 'text');
  return (
    <Screen top={<GameBar title={which === 'opening' ? 'First, a puzzle' : 'One last puzzle'} onHome={onHome} />}
      footer={<><Err /><Button label="Done" disabled={!text.trim()} onPress={() => act({ type: which === 'opening' ? 'answer_opening' : 'answer_closing', text })} /></>}>
      <Say big>{q.text}</Say>
      {q.choices ? (
        <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
          {q.choices.map((c) => (
            <View key={c.id} style={{ gap: space.s }}><ChoicePicture id={c.picture} /><Choice label={c.label} selected={text === c.id} onPress={() => set({ text: c.id })} /></View>
          ))}
        </View>
      ) : (
        <>
          <TextBox label="Your explanation" value={text} onChange={(t) => set({ text: t })} />
          {level.level === 'builders' ? <Starters items={['It might be because ', 'First ', 'I would check ']} value={text} onPick={(t) => set({ text: t })} /> : null}
          <Small>{which === 'opening' ? 'Write what you think now. There is no mark, and you will see it again at the end.' : 'Explain it your own way. There is no mark.'} Please do not write names or personal details.</Small>
        </>
      )}
    </Screen>
  );
}

export function Warmup({ onHome }: { onHome: () => void }) {
  const { level, game, draft, set, act } = useGame();
  const n = game.warmup.length;
  const item = level.warmup[n];
  const choice = SEATS.includes(draft.choice as Seat) ? (draft.choice as Seat) : null;
  useBack(() => { onHome(); return true; });
  return (
    <Screen top={<GameBar title={`Meet the Scout: ${n + 1} of ${level.warmup.length}`} onHome={onHome} />}
      footer={<><Err /><Button label="Next" disabled={!choice} onPress={() => choice && act({ type: 'answer_warmup', choice, why: textOf(draft, 'why') })} /></>}>
      <Say big>{item.situation}</Say>
      {level.writes ? <Heading style={{ fontSize: 19 }}>What would you look at first, and why?</Heading> : null}
      <View accessibilityRole="radiogroup" style={{ gap: space.m }}>
        {SEATS.map((s) => <Choice key={s} label={item.options[s]} selected={choice === s} onPress={() => set({ choice: s })} />)}
      </View>
      {level.writes && choice ? <TextBox label="Why? (You can leave this empty)" value={textOf(draft, 'why')} onChange={(why) => set({ why })} /> : null}
      <Say>There is no wrong choice.</Say>
    </Screen>
  );
}
