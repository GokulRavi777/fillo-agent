import { SUPPORT } from '../core/safety';
import { useGame } from '../ui/app-state';
import { useBack } from '../ui/back';
import { Button, Heading, Say, Screen, useAnnounce } from '../ui/kit';

export function Support({ onHome }: { onHome: () => void }) {
  const { act } = useGame();
  useBack(() => { onHome(); return true; });
  useAnnounce(SUPPORT.title);
  return (
    <Screen footer={<Button kind="plain" label={SUPPORT.resume} onPress={() => act({ type: 'resume' })} />}>
      <Heading>{SUPPORT.title}</Heading>
      {SUPPORT.lines.map((l) => <Say key={l}>{l}</Say>)}
    </Screen>
  );
}
