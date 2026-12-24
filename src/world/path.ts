export interface Point {
  x: number;
  y: number;
}

/**
 * Breitensuche in vier Richtungen. Ist das Ziel nicht erreichbar, endet der Weg
 * auf dem erreichbaren Feld, das dem Ziel am nächsten liegt.
 */
export function findPath(
  solid: (x: number, y: number) => boolean,
  w: number,
  h: number,
  from: Point,
  to: Point,
): Point[] {
  const key = (p: Point) => p.y * w + p.x;
  const prev = new Map<number, Point | null>([[key(from), null]]);
  const queue: Point[] = [from];
  const dist = (p: Point) => Math.abs(p.x - to.x) + Math.abs(p.y - to.y);
  let best = from;
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    if (dist(p) < dist(best)) best = p;
    if (dist(p) === 0) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: p.x + dx, y: p.y + dy };
      if (n.x < 0 || n.y < 0 || n.x >= w || n.y >= h || solid(n.x, n.y) || prev.has(key(n))) continue;
      prev.set(key(n), p);
      queue.push(n);
    }
  }
  const path: Point[] = [];
  for (let p: Point | null = best; p && key(p) !== key(from); p = prev.get(key(p)) ?? null) path.unshift(p);
  return path;
}
