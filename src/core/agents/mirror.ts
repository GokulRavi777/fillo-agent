// The Mirror looks for four signs of reasoning. The built-in version matches simple wording,
// so it says "I noticed" and never judges. It always quotes the student exactly.
import type { Sign, SignId } from './types';

const PATTERNS: Record<SignId, RegExp> = {
  fact: /\d|\b(?:last week|last month|whole (?:term|year)|(?:in|by|until|before|after|during) (?:january|february|march|april|may|june|july|august|september|october|november|december)|per ?cent|half|average|total|more than|less than)\b/i,
  link: /\b(?:because|so that|so|therefore|which means|that means|leads? to|as a result|that is why|that's why|if|causes?|caused|due to)\b/i,
  limits: /\b(?:early|earlier|late|later|first|last|before|after|when|during|until|by the time|at the (?:start|end|beginning)|timing|limit|enough|store[ds]?|stor(?:ing|age)|sav(?:e|ed|ing|ings)|people|famil(?:y|ies)|students?|everyone|customers?)\b/i,
  check: /\b(?:check|measure|test|record|track|find out|look at|compare|count|ask|would show|change my mind|to be sure|evidence|prove)\b/i,
};
export const SIGN_NAMES: Record<SignId, string> = {
  fact: 'Used a fact or a number',
  link: 'Explained how one thing leads to another',
  limits: 'Thought about timing, limits or people',
  check: 'Said how to check',
};

/** The sentence or clause that shows the sign, exactly as the student wrote it. */
function quote(text: string, pattern: RegExp): string | null {
  const part = text.split(/(?<=[.!?\n])\s+/).find((s) => pattern.test(s));
  return part ? part.trim() : null;
}

export function readSigns(before: string, after: string): Sign[] {
  return (Object.keys(PATTERNS) as SignId[]).map((id) => ({
    id, before: quote(before, PATTERNS[id]), after: quote(after, PATTERNS[id]),
  }));
}

export function mirrorText(signs: Sign[]): string {
  const added = signs.filter((s) => s.after && !s.before);
  const kept = signs.filter((s) => s.after && s.before);
  const name = (s: Sign) =>
    ({ fact: 'a fact or a number', link: 'how one thing leads to another', limits: 'timing, limits or people', check: 'how you would check' })[s.id];
  if (added.length) return `I noticed something new in your second explanation: ${added.map(name).join(', and ')}. Read both and see what else changed.`;
  if (kept.length) return `I noticed that both explanations talk about ${name(kept[0])}. Read them side by side. What would you add now?`;
  return 'Here are your two explanations, side by side. Read both. What would you add now?';
}
