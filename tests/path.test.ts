import { expect, it } from 'vitest';
import { findPath } from '../src/world/path';
import { CASES } from '../src/cases';
import { MAP } from '../src/world/map';

const grid = (rows: string[]) => ({ s: (x: number, y: number) => rows[y]?.[x] !== '.', w: rows[0].length, h: rows.length });
const run = (rows: string[], a: number[], b: number[]) => {
  const g = grid(rows);
  return findPath(g.s, g.w, g.h, { x: a[0], y: a[1] }, { x: b[0], y: b[1] });
};

it('goes around a wall without cutting corners', () => {
  const p = run(['.#.', '.#.', '...'], [0, 0], [2, 0]);
  expect(p.at(-1)).toEqual({ x: 2, y: 0 });
  expect(p).toHaveLength(6);
  let prev = { x: 0, y: 0 };
  for (const q of p) {
    expect(Math.abs(q.x - prev.x) + Math.abs(q.y - prev.y)).toBe(1);
    prev = q;
  }
});
it('solid target: nearest reachable tile', () => expect(run(['...#'], [0, 0], [3, 0]).at(-1)).toEqual({ x: 2, y: 0 }));
it('enclosed target: nearest reachable tile', () =>
  expect(run(['...#.'], [0, 0], [4, 0]).at(-1)).toEqual({ x: 2, y: 0 }));
it('target outside does not throw', () => expect(run(['...'], [0, 0], [99, -5]).at(-1)).toEqual({ x: 2, y: 0 }));
it('already there: empty path', () => expect(run(['..'], [0, 0], [0, 0])).toEqual([]));

it('real map: patient and Liege can be reached', () => {
  const reach = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const end = findPath(MAP.solid, MAP.w, MAP.h, from, to).at(-1)!;
    return Math.abs(end.x - to.x) + Math.abs(end.y - to.y);
  };
  expect(MAP.solid(MAP.spawn.x, MAP.spawn.y)).toBe(false);
  for (const { play } of CASES) {
    expect(MAP.solid(play.gym.spot.x, play.gym.spot.y)).toBe(false);
    expect(reach(MAP.spawn, play.gym.spot)).toBeLessThanOrEqual(1);
    expect(reach(play.gym.spot, MAP.liege)).toBeLessThanOrEqual(1);
  }
  expect(reach(MAP.spawn, MAP.liege)).toBeLessThanOrEqual(1);
});
