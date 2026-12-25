import type { Subject } from '../core/lesson';
// Bright and playful on a pale sky. Text pairs meet 4.5:1 contrast, which theme.test.ts checks.
export const color = {
  ground: '#F2F6FF',
  card: '#FFFFFF',
  ink: '#1E2145',
  soft: '#555B7D',
  line: '#D5DDF2',
  brand: '#5B3FD6',
  brandDark: '#3F2A9E',
  brandLight: '#E9E4FF',
  good: '#177245',
  goodLight: '#DCF5E7',
  water: '#17708A',
  waterDark: '#0E4C5F',
  clayDark: '#7A2E10',
  waterLight: '#D9EDF1',
  clay: '#A8431B',
  clayLight: '#F8E1D3',
  leaf: '#3F6B32',
  leafLight: '#E2EDD8',
  sun: '#F2B632',
  white: '#FFFFFF',
} as const;
export const space = { xs: 4, s: 8, m: 14, l: 20, xl: 30 } as const;
export const radius = { s: 12, m: 20, l: 28, pill: 999 } as const;
/** Smallest touch target, in dp. */
export const TOUCH = 52;

export const CREW_COLOR = { Meera: '#7A3B8F', Arun: '#17708A', Zoya: '#A8431B', Dev: '#3F6B32' } as const;

/** main carries white text, light sits behind dark text, edge is the pressed lower edge. */
export const SUBJECT_COLOR: Record<Subject, { main: string; edge: string; light: string }> = {
  maths: { main: '#BE2259', edge: '#8F1943', light: '#FFE4ED' },
  science: { main: '#0C7A5C', edge: '#07543F', light: '#DAF5EA' },
  humanities: { main: '#AD5206', edge: '#7A3803', light: '#FFEBD3' },
  social: { main: '#1C62C4', edge: '#114388', light: '#E0EDFF' },
};
