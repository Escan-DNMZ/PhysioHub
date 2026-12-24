import type { GripId, LegPose } from '../core/types';
import { DERMIS, GREY, INK, PAPER, SCRUB, SKIN, TEAL } from './palette';
import { hash, noise, Pix, ramp } from './pix';

export interface LegState {
  pose: LegPose | 'slr' | 'beugen';
  /** Winkel für slr und beugen */
  angle?: number;
  /** Verschiebung des Unterschenkels nach vorn, beim Frontalbild Aufklappen */
  shift?: number;
  patella?: number;
  hands?: GripId[];
}
type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const WALL = ramp('#2a4d57', '#33606a', '#3f737b', '#4d868b');

interface Bones {
  hip: P2;
  knee: P2;
  ankle: P2;
  shin: P2;
  n: P2;
  s: number;
}

function side(st: LegState): Bones {
  const a0 = st.angle ?? 0;
  const [hipAngle, knee, s, hip]: [number, number, number, P2] = {
    flex20: [14, 26, 1.12, [44, 142]] as [number, number, number, P2],
    flex90: [47, 92, 0.98, [54, 158]] as [number, number, number, P2],
    gestreckt: [1, 1, 1.12, [42, 142]] as [number, number, number, P2],
    slr: [a0, 0, 0.74, [92, 158]] as [number, number, number, P2],
    beugen: [12 + a0 * 0.62, 20 + a0 * 0.92, 0.86, [70, 150]] as [number, number, number, P2],
    frontal: [0, 0, 1, [0, 0]] as [number, number, number, P2],
  }[st.pose];
  const t: P2 = [Math.cos(rad(hipAngle)), -Math.sin(rad(hipAngle))];
  const d: P2 = [Math.cos(rad(hipAngle - knee)), -Math.sin(rad(hipAngle - knee))];
  const n: P2 = [d[1], -d[0]];
  const k: P2 = [hip[0] + t[0] * 98 * s, hip[1] + t[1] * 98 * s];
  const sh = st.shift ?? 0;
  const shin: P2 = [k[0] + n[0] * sh, k[1] + n[1] * sh];
  return { hip, knee: k, shin, ankle: [shin[0] + d[0] * 96 * s, shin[1] + d[1] * 96 * s], n, s };
}

/** Wo auf der Bühne die Griffpunkte liegen. */
export function gripPoint(st: LegState, g: GripId): P2 {
  if (st.pose === 'frontal') {
    const sh = st.shift ?? 0;
    return { aussen: [126 + sh, 100], innen: [192 + sh, 104], patella: [160 + sh, 92], fuss: [164 - sh, 172] }[g as 'aussen'] as P2;
  }
  const b = side(st);
  const mix = (a: P2, c: P2, t: number, off: number): P2 => [a[0] + (c[0] - a[0]) * t + b.n[0] * off * b.s, a[1] + (c[1] - a[1]) * t + b.n[1] * off * b.s];
  switch (g) {
    case 'femur': return mix(b.hip, b.knee, 0.68, 4);
    case 'patella': return [b.knee[0] + b.n[0] * 15 * b.s, b.knee[1] + b.n[1] * 15 * b.s];
    case 'tibia': return mix(b.shin, b.ankle, 0.27, 2);
    case 'fibula': return mix(b.shin, b.ankle, 0.17, -5);
    case 'wade': return mix(b.shin, b.ankle, 0.52, -8);
    default: return mix(b.shin, b.ankle, 0.96, 0);
  }
}

let bg: Pix | null = null;
function background(p: Pix): void {
  if (!bg) {
    bg = new Pix(p.w, p.h);
    const b = bg;
    b.rect(0, 0, b.w, 160, (x, y) => b.tone(x, y, 0.8 - Math.hypot(x - 160, y - 60) / 260, WALL));
    b.rect(0, 160, b.w, 40, (x, y) => b.tone(x, y, y < 166 ? 0.9 : 0.5 - (y - 166) / 90, SCRUB, 0.6));
    b.rect(0, 160, b.w, 1, INK);
    b.rect(0, 161, b.w, 5, (x, y) => b.tone(x, y, 0.75 + noise(x / 9, y) * 0.25, PAPER));
  }
  p.data.set(bg.data);
}

function hand(p: Pix, at: P2, from: P2, over: boolean): void {
  const [x, y] = at;
  const len = Math.hypot(x - from[0], y - from[1]) || 1;
  const u: P2 = [(x - from[0]) / len, (y - from[1]) / len];
  p.capsule(from[0], from[1], 11, x - u[0] * 42, y - u[1] * 42, 10, SCRUB);
  p.capsule(x - u[0] * 38, y - u[1] * 38, 8, x - u[0] * 12, y - u[1] * 12, 6.5, SKIN[2]);
  p.ellipse(x - u[0] * 5, y - u[1] * 5, 10, 9, SKIN[2], 0.05);
  const v: P2 = [-u[1], u[0]];
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * 5;
    const reach = over ? 13 : 9;
    const [a, b]: [P2, P2] = [[x + v[0] * o, y + v[1] * o], [x + v[0] * o * 1.1 + u[0] * reach, y + v[1] * o * 1.1 + u[1] * reach]];
    p.capsule(a[0], a[1], 3.6, b[0], b[1], 2.9, [INK, INK]);
    p.capsule(a[0], a[1], 2.8, b[0], b[1], 2.2, SKIN[2], 0.12);
  }
}

export function drawLeg(p: Pix, st: LegState): void {
  background(p);
  if (st.pose === 'frontal') return frontal(p, st);
  const b = side(st);
  const { s, n } = b;
  const body = new Pix(p.w, p.h);
  // Becken mit Shorts und Bauch
  body.capsule(-30, b.hip[1] - 2, 34 * s, b.hip[0] - 14, b.hip[1] - 2, 29 * s, GREY, 0.05);
  // Oberschenkel: vorn Quadrizeps, hinten Hamstrings
  const seg = (a: P2, c: P2, t0: number, t1: number, o0: number, o1: number, r0: number, r1: number, r = SKIN[0], lift = 0) => {
    const q = (t: number, o: number): P2 => [a[0] + (c[0] - a[0]) * t + n[0] * o * s, a[1] + (c[1] - a[1]) * t + n[1] * o * s];
    const [u, v] = [q(t0, o0), q(t1, o1)];
    body.capsule(u[0], u[1], r0 * s, v[0], v[1], r1 * s, r, lift);
  };
  // Fuß
  const foot: P2 = [b.ankle[0] + n[0] * 26 * s, b.ankle[1] + n[1] * 26 * s];
  const d: P2 = [(b.ankle[0] - b.shin[0]) / (96 * s), (b.ankle[1] - b.shin[1]) / (96 * s)];
  body.capsule(b.ankle[0] + d[0] * 5 - n[0] * 4, b.ankle[1] + d[1] * 5 - n[1] * 4, 9 * s, foot[0] + d[0] * 6, foot[1] + d[1] * 6, 5.5 * s, SKIN[0]);
  seg(b.shin, b.ankle, 0.12, 0.62, -8, -4, 12, 8, SKIN[0], 0.04);
  seg(b.shin, b.ankle, 0.0, 1, -2, 0, 14, 7.5);
  seg(b.hip, b.knee, 0, 1, 0, 0, 25, 15.5);
  // Knie: Schwellung und Kniescheibe
  body.ellipse(b.knee[0] + n[0] * 3, b.knee[1] + n[1] * 3, 18.5 * s, 17.5 * s, SKIN[0], 0.06);
  const rec: P2 = [b.knee[0] - (b.knee[0] - b.hip[0]) * 0.18 + n[0] * 8, b.knee[1] - (b.knee[1] - b.hip[1]) * 0.18 + n[1] * 8];
  body.ellipse(rec[0], rec[1], 14 * s, 12 * s, SKIN[0], 0.1);
  for (let y = b.knee[1] - 26; y < b.knee[1] + 26; y++)
    for (let x = b.knee[0] - 34; x < b.knee[0] + 24; x++) {
      const k = Math.hypot((x - b.knee[0] + 4) / 27, (y - b.knee[1]) / 21);
      if (k < 0.5 + 0.45 * hash(x, y) && (Math.floor(x) + Math.floor(y)) % 2 === 0 && body.get(Math.floor(x), Math.floor(y))) body.set(x, y, DERMIS[2]);
    }
  const pat = 13.5 - (st.patella ?? 0);
  body.ellipse(b.knee[0] + n[0] * pat * s, b.knee[1] + n[1] * pat * s, 8.5 * s, 7.5 * s, SKIN[0], 0.2);
  // Hosenbein
  const cuff = 0.36;
  seg(b.hip, b.knee, 0, cuff, 0, 0, 28, 25, GREY, 0.08);
  body.outline(INK);
  // Schatten auf der Liege
  for (let y = 158; y < 166; y++) for (let x = 0; x < p.w; x++) if (body.get(x, y - 6) && (x + y) % 2) p.set(x, y, TEAL[2]);
  p.blit(body, 0, 0);

  const hands = st.hands ?? [];
  for (const g of hands) {
    const at = gripPoint(st, g);
    const from: P2 = g === 'fuss' ? [330, at[1] - 60] : g === 'wade' ? [at[0] + 50, 215] : g === 'fibula' ? [at[0] + 40, 214] : g === 'femur' ? [at[0] - 46, -12] : g === 'patella' ? [at[0] - 6, -16] : [at[0] + 58, -12];
    hand(p, at, from, true);
  }
}

function frontal(p: Pix, st: LegState): void {
  const sh = st.shift ?? 0;
  const b = new Pix(p.w, p.h);
  b.capsule(150, -6, 34, 158 + sh, 78, 23, SKIN[0]);
  b.capsule(151 + sh, 118, 13, 156, 140, 9, SKIN[0], 0.02);
  b.capsule(159 + sh, 100, 21, 164 - sh, 172, 11, SKIN[0]);
  b.ellipse(159 + sh, 91, 25, 23, SKIN[0], 0.08);
  for (let y = 66; y < 118; y++)
    for (let x = 130; x < 192; x++)
      if (Math.hypot((x - 160 - sh) / 27, (y - 90) / 25) < 0.5 + 0.45 * hash(x, y) && (x + y) % 2 === 0) b.set(x, y, DERMIS[2]);
  b.ellipse(160 + sh, 91, 11, 12, SKIN[0], 0.22);
  b.capsule(165 - sh, 180, 13, 164 - sh, 192, 15, SKIN[0]);
  for (let i = 0; i < 5; i++) b.ellipse(152 - sh + i * 6, 196, 3.4, 4, SKIN[0], 0.1);
  b.capsule(150, -10, 40, 153, 26, 32, GREY, 0.05);
  b.outline(INK);
  p.blit(b, 0, 0);
  for (const g of st.hands ?? []) {
    const at = gripPoint(st, g);
    hand(p, at, g === 'aussen' ? [-14, 60] : g === 'innen' ? [334, 70] : g === 'fuss' ? [334, 200] : [150, -20], true);
  }
}
