import type { Level } from '../mission';
import type { Weights } from './network';
import builders from './starter-builders.json';
import explorers from './starter-explorers.json';
import leaders from './starter-leaders.json';

export const STARTERS: Record<Level, Weights> = { explorers, builders, leaders };
