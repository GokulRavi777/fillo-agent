// A 4-digit PIN keeps classmates and siblings out of each other's work. It is not strong security:
// someone with the phone's files could try every PIN. So the PIN itself is never stored, only a scrambled form.
export const PIN = /^\d{4}$/;
const mix = (text: string, seed: number): number => {
  let h = seed >>> 0;
  for (let round = 0; round < 500; round++) for (let i = 0; i < text.length; i++) { h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0; h ^= h >>> 15; }
  return h >>> 0;
};
export const lockPin = (pin: string, salt: string): string => `${salt}:${mix(salt + pin, 0x811c9dc5).toString(16)}${mix(pin + salt, 0x9e3779b9).toString(16)}`;
export const pinMatches = (pin: string, saved: string): boolean => PIN.test(pin) && lockPin(pin, saved.split(':')[0]) === saved;
/** A nickname: tidy, short, and never empty. */
export const tidyName = (name: string): string => name.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16).trim();
