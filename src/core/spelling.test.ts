import { expect, test } from 'vitest';
import { ninetyDryDays } from '../missions/ninety-dry-days';
import { guard } from './guard';
import type { Seat } from './simulation';

test('the answer is blocked however it is written', () => {
  const units = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  const under1000 = (n: number): string => [n >= 100 ? `${units[Math.floor(n / 100)]} hundred` : '', n % 100 ? (n % 100 < 20 ? units[n % 100] : `${tens[Math.floor((n % 100) / 10)]}${n % 10 ? `-${units[n % 10]}` : ''}`) : ''].filter(Boolean).join(' and ');
  const western = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const indian = (n: number) => (n < 100000 ? western(n) : `${Math.floor(n / 100000)},${String(Math.floor((n % 100000) / 1000)).padStart(2, '0')},${String(n % 1000).padStart(3, '0')}`);
  const ways = (n: number) => [
    String(n), western(n), indian(n), western(n).replace(',', ' '), `${n / 1000}k`, `${n / 1000} thousand`, `${n / 100000} lakh`, `${under1000(n / 1000)} thousand`,
    ...(n >= 100000 ? [`${units[Math.floor(n / 100000)]} lakh${(n % 100000) / 1000 ? ` ${under1000((n % 100000) / 1000)} thousand` : ''}`] : []),
    [...String(n)].join(' '), [...String(n)].map((d) => units[Number(d)]).join(' '), [...String(n)].join('\u200b'), [...String(n)].map((d) => String.fromCodePoint(0x966 + Number(d))).join(''),
  ];
  const frames = [(x: string) => `What about ${x}?`, (x: string) => `Maybe ${x} litres`, (x: string) => `I heard it is (${x}).`, (x: string) => `${x}`, (x: string) => `Not 20,000 but ${x}!`];
  const cases: [Seat, number[]][] = [['estimator', [36000]], ['builder', [141000, 145000, 150000, 175000, 200000]]];
  for (const [seat, values] of cases)
    for (const v of values) for (const w of ways(v)) for (const f of frames)
      expect(guard(f(w), { keys: [ninetyDryDays.leaders.seats[seat].key], maxWords: 45, facts: ['20,000'], student: [] }), f(w)).toMatchObject({ ok: false, reason: 'It contains the answer.' });
});
