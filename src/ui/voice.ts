// Read aloud with the phone's own voice, and only one that works offline.
import * as Speech from 'expo-speech';
import { useEffect, useState } from 'react';

let found: Promise<string | null> | null = null;

/** Android names voices that need internet "…-network". Those are never used. */
export function pickOffline(voices: { identifier: string; language: string }[]): string | null {
  const usable = voices.filter((v) => /^en\b/i.test(v.language.replace('_', '-')) && !/network/i.test(v.identifier));
  const best = usable.find((v) => /^en[-_]IN/i.test(v.language)) ?? usable.find((v) => /^en[-_](GB|US)/i.test(v.language)) ?? usable[0];
  return best?.identifier ?? null;
}
export function useVoice(): string | null {
  const [voice, setVoice] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    found ??= Speech.getAvailableVoicesAsync().then(pickOffline, () => null);
    found.then((v) => live && setVoice(v));
    return () => { live = false; };
  }, []);
  return voice;
}
export function speak(text: string, voice: string): void {
  void Speech.stop();
  Speech.speak(text, { voice, rate: 0.9 });
}
export const hush = (): void => void Speech.stop();
