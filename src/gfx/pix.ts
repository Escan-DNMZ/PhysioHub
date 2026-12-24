/** Kleiner Software-Renderer: alles wird Pixel für Pixel in einen Puffer gezeichnet. */
export type Color = number;
/** Farbverlauf von dunkel nach hell. */
export type Ramp = readonly Color[];

export const hex = (s: string): Color => {
  const n = parseInt(s.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
export const ramp = (...s: string[]): Ramp => s.map(hex);

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

export function hash(x: number, y: number, seed = 0): number {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise(x: number, y: number, seed = 0): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const s = (t: number) => t * t * (3 - 2 * t);
  const fx = s(x - xi);
  const fy = s(y - yi);
  const a = hash(xi, yi, seed) * (1 - fx) + hash(xi + 1, yi, seed) * fx;
  const b = hash(xi, yi + 1, seed) * (1 - fx) + hash(xi + 1, yi + 1, seed) * fx;
  return a * (1 - fy) + b * fy;
}

export type Fill = Color | ((x: number, y: number) => Color);
export type Pt = readonly [number, number];

export class Pix {
  readonly data: Uint32Array;
  private img: ImageData;
  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.img = new ImageData(w, h);
    this.data = new Uint32Array(this.img.data.buffer);
  }

  clear(c: Color = 0): void {
    this.data.fill(c);
  }
  get(x: number, y: number): Color {
    return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.data[y * this.w + x];
  }
  set(x: number, y: number, c: Color): void {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.data[y * this.w + x] = c;
  }
  /** Helligkeit 0..1 auf den Verlauf abbilden, mit geordnetem Dithering. */
  tone(x: number, y: number, v: number, r: Ramp, dither = 0.55): Color {
    const i = v * (r.length - 1) + BAYER[(y & 3) * 4 + (x & 3)] * dither;
    return r[Math.max(0, Math.min(r.length - 1, Math.round(i)))];
  }
  rect(x: number, y: number, w: number, h: number, f: Fill): void {
    for (let j = Math.floor(y); j < y + h; j++)
      for (let i = Math.floor(x); i < x + w; i++) this.set(i, j, typeof f === 'function' ? f(i, j) : f);
  }
  line(x0: number, y0: number, x1: number, y1: number, c: Color, width = 1): void {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n);
      const y = Math.round(y0 + ((y1 - y0) * i) / n);
      if (width === 1) this.set(x, y, c);
      else this.rect(x - (width >> 1), y - (width >> 1), width, width, c);
    }
  }
  /** Plastisch schattierter Schlauch mit zwei Radien: Arme, Beine, Sehnen. */
  capsule(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, r: Ramp, lift = 0): void {
    const m = Math.max(r0, r1) + 1;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++)
      for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
        const rad = r0 + (r1 - r0) * t;
        const nx = (x - x0 - dx * t) / rad;
        const ny = (y - y0 - dy * t) / rad;
        const d = nx * nx + ny * ny;
        if (d <= 1) this.set(x, y, this.tone(x, y, light(nx, ny, d) + lift, r));
      }
  }
  ellipse(cx: number, cy: number, rx: number, ry: number, r: Ramp, lift = 0): void {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const d = nx * nx + ny * ny;
        if (d <= 1) this.set(x, y, this.tone(x, y, light(nx, ny, d) + lift, r));
      }
  }
  poly(pts: readonly Pt[], f: Fill): void {
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const p of pts) {
      y0 = Math.min(y0, p[1]);
      y1 = Math.max(y1, p[1]);
    }
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, y1); y++) {
      const xs: number[] = [];
      const yc = y + 0.5;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const b = pts[(i + 1) % pts.length];
        if (a[1] <= yc !== b[1] <= yc) xs.push(a[0] + ((yc - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.5); x < xs[i + 1] - 0.5; x++) this.set(x, y, typeof f === 'function' ? f(x, y) : f);
    }
  }
  /** Dunkle Kontur um alles, was schon gezeichnet ist (für Sprites). */
  outline(c: Color): void {
    const src = this.data.slice();
    const at = (x: number, y: number) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[y * this.w + x] !== 0;
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (!at(x, y) && (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1))) this.set(x, y, c);
  }
  blit(src: Pix, dx: number, dy: number, flip = false): void {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const c = src.data[y * src.w + (flip ? src.w - 1 - x : x)];
        if (c) this.set(dx + x, dy + y, c);
      }
  }
  present(ctx: CanvasRenderingContext2D): void {
    ctx.putImageData(this.img, 0, 0);
  }
  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    c.getContext('2d')!.putImageData(this.img, 0, 0);
    return c;
  }
}

function light(nx: number, ny: number, d: number): number {
  const nz = Math.sqrt(1 - Math.min(1, d));
  return Math.max(0, Math.min(1, 0.2 + 0.75 * Math.max(0, -0.42 * nx - 0.62 * ny + 0.66 * nz)));
}

/** Glatte Kurve durch Stützpunkte (Catmull-Rom), geschlossen oder offen. */
export function curve(pts: readonly Pt[], closed = true, step = 8): Pt[] {
  const out: Pt[] = [];
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < step; k++) {
      const t = k / step;
      const f = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
