import type { GripId, TestGame } from '../core/types';

export type HoldGame = Extract<TestGame, { type: 'hold' }>;
export type WatchGame = Extract<TestGame, { type: 'watch' }>;

/** Mindestweg in Bühnenpixeln, damit ein Zug zählt. */
const MIN_PULL = 14;
const WINDOW = 10;

const AXIS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] } as const;
export const axisOf = (g: HoldGame): readonly [number, number] => (g.direction ? AXIS[g.direction] : [0, 0]);

export function gradeHold(g: HoldGame, grips: readonly GripId[], dx: number, dy: number): boolean {
  if (grips.length !== g.correct.length || !g.correct.every((c) => grips.includes(c))) return false;
  if (!g.direction) return true;
  const [ax, ay] = axisOf(g);
  const along = dx * ax + dy * ay;
  const len = Math.hypot(dx, dy);
  return along >= MIN_PULL && along >= len * Math.cos((45 * Math.PI) / 180);
}

export function gradeWatch(g: WatchGame, stoppedAt: number): boolean {
  return g.reactsAt === null ? stoppedAt >= g.range - 5 : Math.abs(stoppedAt - g.reactsAt) <= WINDOW;
}
