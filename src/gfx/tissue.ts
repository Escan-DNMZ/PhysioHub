import { BONE, CARTILAGE, DERMIS, FAT, INK, MUSCLE } from './palette';
import { curve, hash, noise, Pix, type Pt, type Ramp } from './pix';

/** Bausteine für die Schnittbilder: Haut, Fett, Muskel, Knochen, Faserbänder. */

export function inside(poly: readonly Pt[], x: number, y: number): boolean {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = [poly[i], poly[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}

export function toLine(x: number, y: number, a: Pt, b: Pt): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
}


/** Spongiosa mit heller Rinde. */
export function bone(p: Pix, poly: readonly Pt[], cartilage: (x: number, y: number) => boolean, dim = 0): void {
  p.poly(poly, (x, y) => {
    const edge = [[-2, 0], [2, 0], [0, -2], [0, 2]].some(([a, b]) => !inside(poly, x + a, y + b));
    if (edge) return cartilage(x, y) ? p.tone(x, y, 0.75 - dim, CARTILAGE) : p.tone(x, y, 0.95 - dim, BONE);
    const web = noise(x / 3.2, y / 3.2, 5);
    const net = Math.abs(web - 0.5) < 0.09;
    return p.tone(x, y, (net ? 0.42 : 0.72) + noise(x / 20, y / 20) * 0.14 - dim, BONE, 0.7);
  });
}


/** Faserband entlang einer Linie, mit Längsfasern und Kontur. */
export function band(p: Pix, pts: readonly Pt[], width: number, r: Ramp, lift = 0, wave = 0, t = 0): void {
  const path = pts.length > 2 ? curve(pts, false, 40) : Array.from({ length: 81 }, (_, i): Pt => [pts[0][0] + ((pts[1][0] - pts[0][0]) * i) / 80, pts[0][1] + ((pts[1][1] - pts[0][1]) * i) / 80]);
  for (const pass of [0, 1])
    for (let i = 0; i < path.length; i++) {
      const [a, b] = [path[Math.max(0, i - 1)], path[Math.min(path.length - 1, i + 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
      const w = width / 2 + (pass ? 0 : 1);
      for (let o = -w; o <= w; o += 0.5) {
        const k = o + Math.sin(i / 7 + t * 2) * wave;
        const [x, y] = [path[i][0] + n[0] * k, path[i][1] + n[1] * k];
        if (!pass) p.set(x, y, INK);
        else {
          const fibre = Math.round(o + w) % 3 === 0 ? -0.22 : 0;
          p.set(x, y, p.tone(Math.floor(x), Math.floor(y), 0.72 - Math.abs(o / w) * 0.25 + (n[0] < 0 ? -1 : 1) * (o / w) * -0.12 + fibre + lift, r, 0.35));
        }
      }
    }
}


export const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** Haut, Fett und Muskel, je nach Abstand d zur Oberfläche. */
export function flesh(p: Pix, x: number, y: number, d: number, side: number): number {
  let c: number;
  if (d < 1) c = INK;
  else if (d < 3) c = p.tone(x, y, 0.8, DERMIS);
  else if (d < 6.5 + noise(y / 4, side) * 1.6) c = p.tone(x, y, 0.4 + noise(x / 2, y / 2) * 0.25, DERMIS);
  else if (d < 14 + noise(y / 7, side + 2) * 3) {
    // Fettläppchen: Zellgrenzen dunkel, Glanzpunkt oben links
    const cell = 5;
    const gx = Math.floor(x / cell);
    const gy = Math.floor(y / cell);
    let near = 99;
    let nx = 0;
    for (let i = -1; i < 2; i++)
      for (let j = -1; j < 2; j++) {
        const px = (gx + i + 0.2 + hash(gx + i, gy + j) * 0.6) * cell;
        const py = (gy + j + 0.2 + hash(gx + i, gy + j, 9) * 0.6) * cell;
        const e = Math.hypot(x - px, y - py);
        if (e < near) { near = e; nx = x - px + (y - py); }
      }
    c = p.tone(x, y, 0.92 - near * 0.2 - nx * 0.05, FAT, 0.3);
  } else {
    // Quergestreifte Muskulatur in Faserrichtung
    const lean = x + Math.sin(y / 34) * 7;
    const bundle = Math.floor(lean / 7);
    const inB = lean - bundle * 7;
    c = inB < 1 ? MUSCLE[0] : p.tone(x, y, 0.36 + 0.4 * Math.sin((inB / 7) * Math.PI) - (Math.floor(y + bundle * 2) % 5 === 0 ? 0.18 : 0) + noise(x / 9, y / 9) * 0.1, MUSCLE);
  }
  return c;
}
