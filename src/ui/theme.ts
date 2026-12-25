// Colours of a dry season: sun-baked clay, stored water, shade. Text pairs meet 4.5:1 contrast.
export const color = {
  ground: '#FBF4E6',
  card: '#FFFFFF',
  ink: '#17302F',
  soft: '#4C5F5C',
  line: '#D9CDB4',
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
export const radius = { s: 10, m: 16, pill: 999 } as const;
/** Smallest touch target, in dp. */
export const TOUCH = 52;

export const CREW_COLOR = { Meera: '#7A3B8F', Arun: '#17708A', Zoya: '#A8431B', Dev: '#3F6B32' } as const;
