import type { Level } from '../core/mission';
export const LEVELS: { id: Level; name: string; detail: string; emoji: string }[] = [
  { id: 'explorers', name: 'Explorers', detail: 'Ages 6 to 9. Tap and listen.', emoji: '🐣' },
  { id: 'builders', name: 'Builders', detail: 'Ages 10 to 13. Work it out and write a little.', emoji: '🚲' },
  { id: 'leaders', name: 'Leaders', detail: 'Ages 14 to 18. Calculate, explain and defend.', emoji: '🚀' },
];
export const levelName = (id: Level): string => LEVELS.find((l) => l.id === id)!.name;
