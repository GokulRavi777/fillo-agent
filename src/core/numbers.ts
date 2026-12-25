// Finds every number in a message, however it is written: 36,000 · 1,45,000 · 36k · 36 thousand ·
// 1.5 lakh · thirty-six thousand · one lakh forty five thousand · digits in Indian scripts.

export interface Found {
  value: number;
  /** True when written in words, such as "two". */
  words: boolean;
}

const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
  eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fourty: 40, fifty: 50, sixty: 60,
  seventy: 70, eighty: 80, ninety: 90,
};
const SCALES: Record<string, number> = {
  hundred: 100, thousand: 1000, k: 1000, lakh: 100000, lakhs: 100000, lac: 100000, lacs: 100000,
  million: 1000000, crore: 10000000,
};
// First digit of each script: Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam, Arabic.
const ZEROS = [0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0x660, 0x6f0];

export function normalise(text: string): string {
  return [...text.normalize('NFKC')]
    .map((ch) => {
      const c = ch.codePointAt(0)!;
      if ((c >= 0x200b && c <= 0x200f) || c === 0x2060 || c === 0xfeff || c === 0xad) return '';
      const zero = ZEROS.find((z) => c >= z && c <= z + 9);
      return zero === undefined ? ch : String(c - zero);
    })
    .join('')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[‐-―−]/g, '-');
}

export function findNumbers(raw: string): Found[] {
  const text = normalise(raw)
    // 36,000 · 1,45,000 · 36_000 · 36'000
    .replace(/(\d)[,_'](?=\d)/g, '$1')
    // 36 000
    .replace(/(\d) (?=\d{3}(?!\d))/g, '$1')
    // 3 6 0 0 0 and 3-6-0-0-0 and 3.6.0.0.0
    .replace(/\b\d(?:[ .\-*]\d){3,}\b/g, (m) => m.replace(/\D/g, ''))
    // 36.000 used as a thousands mark
    .replace(/\b(\d{1,3})\.(\d{3})\b(?!\d)/g, '$1$2')
    .replace(/(\d)([a-z])/g, '$1 $2');
  const tokens = text.match(/\d+(?:\.\d+)?|[a-z]+/g) ?? [];
  const out: Found[] = [];

  let total = 0; // finished groups, such as "one lakh"
  let group: number | null = null;
  let words = true;
  let spoken: number[] = []; // digits said one at a time: "three six zero zero zero"
  const flushSpoken = () => {
    if (spoken.length >= 3) out.push({ value: Number(spoken.join('')), words: true });
    spoken = [];
  };
  const flush = () => {
    if (group !== null || total > 0) out.push({ value: total + (group ?? 0), words });
    total = 0;
    group = null;
    words = true;
  };

  for (const t of tokens) {
    if (/^\d/.test(t)) {
      flush();
      flushSpoken();
      group = Number(t);
      words = false;
    } else if (t in UNITS) {
      const u = UNITS[t];
      if (u < 10) spoken.push(u);
      else flushSpoken();
      const joins =
        group === null || (words && ((group % 100 >= 20 && group % 10 === 0 && u < 10) || (group >= 100 && group % 100 === 0)));
      if (!joins) flush();
      group = (group ?? 0) + u;
    } else if (t in SCALES && (group !== null || total > 0)) {
      flushSpoken();
      const s = SCALES[t];
      if (s === 100) group = (group ?? 1) * 100;
      else {
        total += (group ?? 1) * s;
        group = null;
      }
    } else if (t === 'and' && (total > 0 || (group !== null && group >= 100))) {
      continue;
    } else {
      flush();
      flushSpoken();
    }
  }
  flush();
  flushSpoken();
  return out;
}
