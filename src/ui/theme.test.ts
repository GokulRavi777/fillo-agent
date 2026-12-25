import { expect, test } from 'vitest';
import { color, CREW_COLOR, SUBJECT_COLOR } from './theme';
const lum = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
test('all text colours are readable', () => {
  const pairs: [string, string][] = [[color.ink, color.ground], [color.soft, color.ground], [color.soft, color.card], [color.white, color.brand], [color.brand, color.ground], [color.white, color.clay], [color.good, color.goodLight], [color.white, color.good], [color.clay, color.clayLight], [color.ink, color.sun], [color.soft, color.brandLight]];
  for (const c of Object.values(SUBJECT_COLOR)) pairs.push([color.white, c.main], [c.main, color.card], [c.main, c.light], [color.ink, c.light]);
  for (const c of Object.values(CREW_COLOR)) pairs.push([c, color.card]);
  for (const [a, b] of pairs) expect(contrast(a, b), `${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
});
