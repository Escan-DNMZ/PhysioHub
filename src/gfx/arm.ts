import type { GripId } from '../core/types';
import { background, hand } from './leg';
import { BLUE, DERMIS, INK, PAPER, YELLOW } from './palette';
import { KEREM, head } from './patient';
import { curve, hash, Pix, type Pt } from './pix';
import type { BodyState } from './scene';

/** Oberkörper von vorn. Der rechte Arm liegt links im Bild. */
const CX = 200;
const HEAD: Pt = [CX, 44];
const skin = KEREM.skin;
const rad = (d: number) => (d * Math.PI) / 180;

interface Joints {
  s: Pt;
  e: Pt;
  w: Pt;
  h: Pt;
}
function joints(st: BodyState): Joints {
  const k = st.shift ?? 0;
  const a = rad(st.angle ?? 0);
  const s: Pt = [153, 92];
  switch (st.pose) {
    case 'abd': {
      const up: Pt = [s[0], s[1] - ((st.angle ?? 0) / 180) * 6];
      const d: Pt = [-Math.sin(a), Math.cos(a)];
      const at = (n: number): Pt => [up[0] + d[0] * n, up[1] + d[1] * n];
      return { s: up, e: at(37), w: at(64), h: at(72) };
    }
    case 'ar': {
      const [x, y] = [-Math.sin(a), Math.cos(a)];
      return { s, e: [145, 134], w: [145 + x * 44, 138 + y * 20], h: [145 + x * 56, 138 + y * 28] };
    }
    case 'jobe': return { s, e: [112, 95 + k * 0.5], w: [78, 99 + k], h: [66, 101 + k * 1.1] };
    case 'hawkins': return { s, e: [140, 101], w: [184, 100 + k], h: [196, 101 + k * 1.25] };
    case 'seite': {
      // Beim Druck gegen die Hand gibt nur das Handgelenk nach.
      const wrist = st.hands?.includes('hand');
      const [x, y] = wrist ? [0, k] : [k, 0];
      return { s, e: [145, 134], w: [113 + x, 150], h: [101 + x * 1.2, 154 + y] };
    }
    default: {
      const pull = st.hands?.includes('ellenbogen') ? k : 0;
      return { s, e: [141, 133 + pull], w: [136, 168 + pull], h: [135, 178 + pull] };
    }
  }
}

export function armGrip(st: BodyState, g: GripId): Pt {
  const j = joints(st);
  switch (g) {
    case 'kopf': return [HEAD[0] + (st.shift ?? 0), 26];
    case 'schulter': return [j.s[0] - 2, j.s[1] - 6];
    case 'ellenbogen': return j.e;
    case 'handgelenk': return j.w;
    default: return j.h;
  }
}

export function drawArm(p: Pix, st: BodyState): void {
  background(p);
  const b = new Pix(p.w, p.h);
  const j = joints(st);
  const tilt = st.hands?.includes('kopf') ? (st.shift ?? 0) : 0;
  // Rumpf im T-Shirt, anderer Arm hängt
  b.capsule(238, 96, 14, 250, 134, 10, skin, -0.08);
  b.capsule(250, 134, 10, 254, 172, 7, skin, -0.08);
  b.capsule(237, 94, 16, 244, 114, 14, BLUE, -0.1);
  const chest = curve([[172, 80], [CX, 78], [228, 80], [246, 90], [246, 116], [241, 150], [242, 190], [158, 190], [159, 150], [154, 116], [154, 90]]);
  b.poly(chest, (x, y) => b.tone(x, y, 0.72 - Math.abs(x - 188) / 105 - Math.max(0, y - 120) / 300 - (Math.hypot(x - CX, (y - 112) * 2.2) < 34 && y > 112 ? 0.05 : 0), BLUE));
  b.ellipse(CX, 82, 17, 9, BLUE, -0.25);
  b.capsule(170, 176, 22, 150, 206, 24, PAPER, -0.15);
  b.capsule(230, 176, 22, 250, 206, 24, PAPER, -0.2);
  b.outline(INK);
  p.blit(b, 0, 0);
  // Farbspritzer vom Malern
  for (let i = 0; i < 16; i++) p.rect(162 + hash(i, 1) * 76, 104 + hash(i, 2) * 60, 2, 1 + (i % 2), i % 3 ? PAPER[4] : YELLOW[3]);
  head(p, HEAD[0] + tilt, HEAD[1], KEREM, st.mood ?? 'neutral', st.t ?? 0, false);

  // Untersuchter Arm, bei Hawkins und Außenrotation vor dem Körper
  const a = new Pix(p.w, p.h);
  a.capsule(j.s[0], j.s[1], 13, j.e[0], j.e[1], 10.5, skin, 0.03);
  a.capsule(j.e[0], j.e[1], 10.5, j.w[0], j.w[1], 7, skin, 0.05);
  a.ellipse(j.h[0], j.h[1], 8.5, 7.5, skin, 0.12);
  const l = Math.hypot(j.h[0] - j.w[0], j.h[1] - j.w[1]) || 1;
  const u: Pt = [(j.h[0] - j.w[0]) / l, (j.h[1] - j.w[1]) / l];
  for (let i = 0; i < 4; i++) {
    const o = (i - 1.5) * 3.6;
    a.capsule(j.h[0] - u[1] * o + u[0] * 4, j.h[1] + u[0] * o + u[1] * 4, 2.3, j.h[0] - u[1] * o + u[0] * 13, j.h[1] + u[0] * o + u[1] * 13, 1.9, skin, 0.1);
  }
  if (st.pose === 'jobe') a.capsule(j.h[0] + 2, j.h[1] + 4, 2.8, j.h[0] + 1, j.h[1] + 14, 2.2, skin, 0.1);
  const cuff: Pt = [j.s[0] + (j.e[0] - j.s[0]) * 0.55, j.s[1] + (j.e[1] - j.s[1]) * 0.55];
  a.capsule(j.s[0] + 3, j.s[1] + 1, 17, cuff[0], cuff[1], 14.5, BLUE, 0.05);
  a.outline(INK);
  p.blit(a, 0, 0);
  // Schmerz außen am Oberarm
  if (st.mood === 'schmerz')
    for (let y = -16; y < 17; y++)
      for (let x = -16; x < 17; x++) {
        const d = Math.hypot(x, y) / 16;
        const [q, r] = [Math.round(j.s[0] + (cuff[0] - j.s[0]) * 0.5 + x), Math.round(j.s[1] + (cuff[1] - j.s[1]) * 0.5 + y)];
        if (hash(x, y) > d + 0.25 && (x + y) % 2 === 0 && a.get(q, r)) p.set(q, r, DERMIS[2]);
      }

  for (const g of st.hands ?? []) {
    const at = armGrip(st, g);
    const from: Pt = g === 'kopf' ? [at[0] - 80, -30] : g === 'schulter' ? [at[0] - 190, at[1] - 97]
      : g === 'ellenbogen' ? [at[0] - 60, 216] : st.pose === 'hawkins' ? [334, 176] : st.pose === 'abd' ? [at[0] - 80, at[1] + 60]
      : g === 'hand' ? [-10, at[1] - 60] : [-14, at[1] - 20];
    hand(p, [at[0], at[1]], [from[0], from[1]], true);
  }
}
