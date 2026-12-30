import type { GripId, Mood } from '../core/types';
import { background, hand } from './leg';
import { BLUE, DERMIS, GREY, INK, LEAF, PAPER, SCRUB, TEAL, YELLOW } from './palette';
import { MIRIAM, ULLA, head, type Face } from './patient';
import { hash, Pix, type Pt, type Ramp } from './pix';
import type { BodyState } from './scene';

/** Rückenlage von der Seite, Kopf links. Das rechte Bein liegt vorn. */
const HIP: Pt = [124, 145];
const rad = (d: number) => (d * Math.PI) / 180;

interface Limb {
  hip: Pt;
  knee: Pt;
  ankle: Pt;
  /** Richtung des Unterschenkels und des Fußes */
  d: Pt;
  f: Pt;
}
function limb(st: BodyState, near: boolean): Limb {
  const a = st.angle ?? 0;
  const mine = near ? ['slr', 'hueft'] : ['slrx', 'hueftx'];
  const hipAngle = mine.includes(st.pose) ? a : 0;
  const knee = mine[1] === st.pose ? a : 0;
  const hip: Pt = near ? HIP : [HIP[0] + 3, HIP[1] - 5];
  const t = rad(hipAngle);
  const s = rad(hipAngle - knee);
  const k: Pt = [hip[0] + Math.cos(t) * 62, hip[1] - Math.sin(t) * 62];
  const d: Pt = [Math.cos(s), -Math.sin(s)];
  const pushed = near && st.hands?.some((h) => h === 'fuss' || h === 'grosszeh') ? (st.shift ?? 0) : 0;
  const up = s + Math.PI / 2 - 0.12 - pushed * 0.035;
  const pull = near && st.hands?.includes('ferse') ? (st.shift ?? 0) : 0;
  const ankle: Pt = [k[0] + d[0] * 60, k[1] + d[1] * 60 - pull];
  return { hip, knee: k, ankle, d, f: [Math.cos(up), -Math.sin(up)] };
}

export function lyingGrip(st: BodyState, g: GripId): Pt {
  const l = limb(st, true);
  const far = limb(st, false);
  const on = (a: Pt, b: Pt, k: number, dy = 0): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + dy];
  switch (g) {
    case 'knie': return on(l.hip, l.knee, 1, -9);
    case 'wade': return on(l.knee, l.ankle, 0.42);
    case 'schienbein': return on(l.knee, l.ankle, 0.78, -5);
    case 'achilles': return on(l.knee, l.ankle, 0.96, 8);
    case 'ferse': return [l.ankle[0] + 7, l.ankle[1] + 4];
    case 'fussrand': return [l.ankle[0] + l.f[0] * 13 + 3, l.ankle[1] + l.f[1] * 13];
    case 'grosszeh': return [l.ankle[0] + l.f[0] * 31, l.ankle[1] + l.f[1] * 31];
    case 'fuss': return ['slrx', 'hueftx'].includes(st.pose) ? far.ankle : st.pose === 'liegt' ? [l.ankle[0] + l.f[0] * 24 + 4, l.ankle[1] + l.f[1] * 24] : l.ankle;
    default: return HIP;
  }
}

export const lying = (who: Face, shirt: Ramp, pants: Ramp) => (p: Pix, st: BodyState): void => {
  const skin = who.skin;
  background(p);
  const b = new Pix(p.w, p.h);
  const leg = (l: Limb, lift: number) => {
    const foot: Pt = [l.ankle[0] + l.d[0] * 3 + l.f[0] * 27, l.ankle[1] + l.d[1] * 3 + l.f[1] * 27];
    b.ellipse(l.ankle[0] + l.d[0] * 6, l.ankle[1] + l.d[1] * 6 + 2, 7.5, 7, skin, lift);
    b.capsule(l.ankle[0] + l.d[0] * 4, l.ankle[1] + l.d[1] * 4, 7.5, foot[0], foot[1], 4.5, skin, lift);
    b.capsule(l.knee[0], l.knee[1], 11, l.ankle[0], l.ankle[1], 7, skin, lift);
    b.capsule(l.hip[0], l.hip[1], 18, l.knee[0], l.knee[1], 12.5, pants, lift);
    b.capsule(l.knee[0], l.knee[1], 12, l.knee[0] + l.d[0] * 30, l.knee[1] + l.d[1] * 30, 10, pants, lift);
  };
  // Kissen und Kopf im Profil, Blick zur Decke
  b.capsule(12, 152, 9, 38, 153, 8, PAPER, 0);
  b.ellipse(22, 143, 15, 14, who.hair, 0.05);
  b.capsule(44, 146, 7, 32, 143, 8, skin, -0.05);
  b.ellipse(28, 138, 12, 12.5, skin, 0.1);
  b.ellipse(29, 126, 3, 3.5, skin, 0.2);
  b.capsule(14, 134, 6, 22, 128, 4.5, who.hair, 0.15);
  b.set(23, 129, INK);
  b.rect(35, 128, 2, 2, DERMIS[0]);
  leg(limb(st, false), -0.2);
  // Rumpf im grünen Shirt
  b.capsule(58, 143, 16, 108, 144, 16, shirt, 0.08);
  b.ellipse(62, 137, 14, 12, shirt, 0.18);
  leg(limb(st, true), 0.06);
  b.capsule(100, 144, 17, 124, 145, 17.5, pants, 0.04);
  b.capsule(58, 146, 7, 92, 152, 5.5, skin, 0.12);
  b.capsule(56, 144, 8.5, 70, 148, 7.5, shirt, 0.2);
  b.ellipse(97, 152, 6, 4.5, skin, 0.2);
  b.outline(INK);
  for (let y = 158; y < 166; y++) for (let x = 0; x < p.w; x++) if (b.get(x, y - 6) && (x + y) % 2) p.set(x, y, TEAL[2]);
  p.blit(b, 0, 0);

  // Ausstrahlung: von der Hüfte über die Rückseite bis zum Fuß
  const pain = st.mood === 'schmerz' && st.pose === 'slr';
  if (pain) {
    const l = limb(st, true);
    const n: Pt = [-l.d[1], l.d[0]];
    for (let i = 0; i < 170; i++) {
      const k = i / 170;
      const c: Pt = [l.hip[0] + (l.ankle[0] - l.hip[0]) * k, l.hip[1] + (l.ankle[1] - l.hip[1]) * k];
      const o = (15 - k * 9) * (0.35 + hash(i, 4) * 0.6);
      if (Math.sin(k * 14 - (st.t ?? 0) * 7) > -0.3) p.rect(c[0] + n[0] * o, c[1] + n[1] * o, 2, 2, i % 3 ? DERMIS[2] : DERMIS[4]);
    }
  }
  for (const g of st.hands ?? []) {
    const at = lyingGrip(st, g);
    const from: Pt = g === 'knie' ? [at[0] - 30, -20] : g === 'wade' ? [at[0] - 6, 222] : g === 'achilles' ? [at[0] + 60, 222] : g === 'schienbein' ? [at[0] - 26, 10]
      : g === 'ferse' ? [334, at[1] + 46] : g === 'grosszeh' ? [at[0] - 60, 30] : st.pose === 'liegt' ? [334, at[1] - 34] : [Math.min(334, at[0] + 90), at[1] + 70];
    hand(p, [at[0], at[1]], [from[0], from[1]], true);
  }
};
export const drawLying = lying(MIRIAM, LEAF, GREY);
export const ullaLying = lying(ULLA, YELLOW, BLUE);

/** Gesicht in der Ecke, damit man die Reaktion sieht. */
const inset = (who: Face, shirt: Ramp) => (p: Pix, mood: Mood, t: number): void => {
  const f = new Pix(60, 60);
  f.rect(0, 0, 60, 60, SCRUB[1]);
  f.capsule(30, 66, 22, 30, 70, 22, shirt);
  head(f, 30, 30, who, mood, t, false);
  p.rect(4, 4, 62, 62, INK);
  p.blit(f, 5, 5);
};
export const miriamInset = inset(MIRIAM, LEAF);
export const ullaInset = inset(ULLA, YELLOW);
