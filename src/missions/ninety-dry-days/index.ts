import type { Level, LevelDef } from '../../core/mission';
import { builders } from './builders';
import { explorers } from './explorers';
import { leaders } from './leaders';

export const ninetyDryDays: Record<Level, LevelDef> = { explorers, builders, leaders };
