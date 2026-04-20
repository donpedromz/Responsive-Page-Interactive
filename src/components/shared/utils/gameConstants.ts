import type { SpawnConfig } from '../../../types/fruitNinja';

export const DEFAULT_SPAWN_CONFIG: SpawnConfig = {
  baseIntervalMs: 1400,
  minIntervalMs: 350,
  reductionPerSecond: 18,
  maxFruitsOnScreen: 8,
};

export const GRAVITY = 0.28;

export const FRUIT_POOL = [
  { emoji: '🍎', points: 10 },
  { emoji: '🍊', points: 10 },
  { emoji: '🍋', points: 10 },
  { emoji: '🍇', points: 15 },
  { emoji: '🍉', points: 20 },
  { emoji: '🍓', points: 15 },
  { emoji: '🍑', points: 15 },
  { emoji: '🍍', points: 25 },
  { emoji: '🥝', points: 20 },
  { emoji: '🫐', points: 30 },
];

export const SLICE_HIT_RADIUS = 38;
export const MAX_TRAIL_AGE = 12;
export const MAX_PARTICLES = 80;
