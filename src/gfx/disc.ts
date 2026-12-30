import { BLOOD, CARTILAGE, FAT, INK, MUSCLE, WHITE, YELLOW } from './palette';
import { curve, hash, hex, noise, Pix, ramp, type Pt } from './pix';
import type { View } from './scene';
import { bone, inside } from './tissue';

/** Querschnitt durch die Bandscheibe L5/S1, von unten gesehen: vorn ist oben, rechts am Körper ist links im Bild. */
export const DISC_NAMES: Record<string, string> = {
  vorfall: 'Bandscheibenvorfall',
  wurzel: 'Nervenwurzel S1',
  gesund: 'Nervenwurzel S1 links',
  sack: 'Duralsack mit Cauda equina',
  nucleus: 'Nucleus pulposus',
  anulus: 'Anulus fibrosus',
  facette: 'Facettengelenk',
  bogen: 'Wirbelbogen mit Dornfortsatz',
  band: 'Ligamentum flavum',
  muskel: 'Rückenstrecker',
  bauch: 'Gewebe vor der Wirbelsäule',
};

export const DISC = curve([[160, 8], [204, 13], [236, 34], [243, 60], [230, 84], [200, 97], [178, 98], [160, 94], [142, 98], [120, 97], [90, 84], [77, 60], [84, 34], [116, 13]]);
export const CORE = curve([[160, 32], [188, 36], [203, 53], [194, 71], [172, 78], [146, 79], [126, 71], [117, 53], [132, 36]]);
const CANAL = curve([[104, 98], [130, 97], [160, 95], [190, 97], [216, 98], [214, 112], [196, 128], [176, 142], [160, 150], [144, 142], [124, 128], [106, 112]]);
export const ARCH = curve([[96, 128], [112, 124], [130, 136], [148, 150], [160, 155], [172, 150], [190, 136], [208, 124], [224, 128], [220, 142], [196, 150], [178, 160], [170, 172], [169, 230], [151, 230], [150, 172], [142, 160], [124, 150], [100, 142]]);
export const FACETS = [-1, 1].map((s) => ({
  outer: curve([[160 + s * 62, 104], [160 + s * 78, 100], [160 + s * 88, 114], [160 + s * 82, 132], [160 + s * 72, 134], [160 + s * 74, 118]]),
  inner: curve([[160 + s * 57, 108], [160 + s * 68, 116], [160 + s * 67, 134], [160 + s * 56, 140], [160 + s * 46, 130], [160 + s * 48, 114]]),
}));
export const FLAVUM = [-1, 1].map((s) => curve([[160 + s * 50, 112], [160 + s * 54, 118], [160 + s * 34, 138], [160 + s * 6, 154], [160 + s * 2, 148], [160 + s * 28, 130]]));

const STATES = ['vorfall', 'abbau', 'kleiner', 'ruhig'];
const SIZE = [1, 0.8, 0.45, 0.16];
/** Ab hier wird es der Nervenwurzel zu viel. Grenzen wie in den Falldaten. */
export const DISC_SAFE = [0.42, 0.66, 0.88, 1];

/** Vorgefallenes Gewebe: k = 1 ganz draußen, 0 = zurückgebildet. */
const bulge = (k: number): Pt[] => curve([[150, 88], [152, 97 + 4 * k], [148, 99 + 13 * k], [138, 99 + 19 * k], [127, 98 + 16 * k], [121, 97 + 7 * k], [124, 90], [136, 82]]);
const root = (k: number): Pt => [121 - 3 * k, 112 + 7 * k];

export function hitDisc(x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= 320 || y >= 200) return null;
  if (Math.hypot(x - root(1)[0], y - root(1)[1]) < 7) return 'wurzel';
  if (y > 86 && inside(bulge(1), x, y)) return 'vorfall';
  if (Math.hypot(x - 199, y - 112) < 8) return 'gesund';
  if (Math.hypot((x - 164) / 21, (y - 121) / 15) < 1) return 'sack';
  if (inside(CORE, x, y)) return 'nucleus';
  if (inside(DISC, x, y)) return 'anulus';
  if (FACETS.some((f) => inside(f.outer, x, y) || inside(f.inner, x, y))) return 'facette';
  if (FLAVUM.some((f) => inside(f, x, y))) return 'band';
  if (inside(ARCH, x, y)) return 'bogen';
  return y > 104 ? 'muskel' : 'bauch';
}

export const DISC_ANCHORS: Partial<Record<string, Pt>> = {
  vorfall: [138, 106], wurzel: [118, 119], gesund: [199, 112], sack: [166, 122], nucleus: [170, 52], anulus: [222, 58],
  facette: [236, 118], bogen: [160, 172], band: [186, 136], muskel: [70, 164], bauch: [44, 50],
};

export const GEL = ramp('#5d7f8c', '#83a9ae', '#aecdc9', '#d5e8df', '#f4fbf4');
const RING = ramp('#75654d', '#9d8c6b', '#c4b48f', '#e0d4b3', '#f3ecd6');
export const NERVE = ramp('#a07a1c', '#cda136', '#ecc963', '#f8e39a', '#fff7d6');
export const SORE = ramp('#6b1a22', '#a5323a', '#d8625a', '#f09a7e', '#ffd0ae');

let base: Pix | null = null;
export function anatomy(): Pix {
  if (base) return base;
  const p = (base = new Pix(320, 200));
  for (let y = 0; y < 200; y++)
    for (let x = 0; x < 320; x++) {
      if (y < 104 - Math.abs(x - 160) * 0.06) {
        // Vor und neben der Wirbelsäule: Fett mit Bindegewebe
        const cell = noise(x / 4, y / 4, 6);
        p.set(x, y, Math.abs(cell - 0.5) < 0.05 ? FAT[0] : p.tone(x, y, 0.35 + cell * 0.45, FAT));
      } else {
        // Rückenstrecker: Bündel quer angeschnitten
        const gx = Math.floor(x / 11 + (Math.floor(y / 9) % 2) * 0.5);
        const gy = Math.floor(y / 9);
        let near = 9;
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
          const cx = (gx + i + 0.5 + (hash(gx + i, gy + j) - 0.5) * 0.5 - ((gy + j) % 2) * 0.5) * 11;
          const cy = (gy + j + 0.5 + (hash(gx + i, gy + j, 4) - 0.5) * 0.4) * 9;
          near = Math.min(near, Math.hypot((x - cx) / 6, (y - cy) / 5));
        }
        p.set(x, y, near > 0.98 ? MUSCLE[0] : p.tone(x, y, 0.75 - near * 0.35 - (hash(x, y) > 0.86 ? 0.2 : 0), MUSCLE));
      }
    }
  // Große Gefäße vor der Wirbelsäule
  for (const [x, c] of [[46, ramp('#26365c', '#3c5488', '#5b79b0', '#8aa6d0')], [274, BLOOD]] as const) {
    p.ellipse(x, 44, 17, 13, [INK, INK]);
    p.ellipse(x, 44, 15, 11, c, 0.15);
  }
  // Wirbelkanal: Fett und Venen
  p.poly(CANAL, (x, y) => p.tone(x, y, 0.45 + noise(x / 3, y / 3, 3) * 0.45, FAT));
  // Bandscheibe: Faserringe
  p.poly(DISC, (x, y) => {
    const edge = [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([a, b]) => !inside(DISC, x + a, y + b));
    if (edge) return INK;
    const r = Math.hypot((x - 160) / 83, (y - 54) / 45);
    const lam = (r * 13) % 1;
    const cross = Math.floor(r * 13) % 2 ? x + y : x - y;
    return p.tone(x, y, lam < 0.18 ? 0.12 : 0.62 + (cross % 4 === 0 ? -0.14 : 0) - r * 0.12, RING);
  });
  for (const f of FLAVUM) p.poly(f, (x, y) => p.tone(x, y, 0.65 - ((x + y) % 3 === 0 ? 0.25 : 0), YELLOW));
  bone(p, ARCH, () => false);
  for (const f of FACETS) {
    bone(p, f.outer, () => false);
    bone(p, f.inner, () => false);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) p.rect(160 + s * (69 + Math.sin(i / 9) * 3) - 1, 107 + i, 2, 1, CARTILAGE[2 + (i % 2)]);
  return p;
}

export function drawDisc(p: Pix, v: View): void {
  p.data.set(anatomy().data);
  const stage = Math.max(0, STATES.indexOf(v.state));
  const before = Math.max(0, stage - 1);
  const k = SIZE[before] + (SIZE[stage] - SIZE[before]) * v.grow;
  const calm = stage === 0 ? 0 : (before + v.grow) / 3;
  const pull = v.load / 100;
  const over = Math.max(0, (pull - DISC_SAFE[stage]) / (1.001 - DISC_SAFE[stage]));
  const hot = Math.max(1 - calm, v.irritation, over);

  // Kern, mit Spur zum Riss im Faserring
  p.poly(CORE, (x, y) => p.tone(x, y, 0.62 + noise(x / 7, y / 7, 8) * 0.35 - Math.hypot((x - 160) / 60, (y - 54) / 36) * 0.2, GEL));
  const tear = curve([[142, 72], [152, 74], [150, 90], [142, 92], [134, 88]]);
  p.poly(tear, (x, y) => p.tone(x, y, 0.3 + 0.35 * k + noise(x / 4, y / 4, 8) * 0.3, GEL));

  // Duralsack mit den Fasern der Cauda equina, vom Vorfall leicht eingedellt
  const push = 3 * k;
  p.ellipse(164 + push * 0.3, 121, 21, 15, [INK, INK]);
  p.ellipse(164 + push * 0.3, 121, 19.5, 13.5, ramp('#4f7f92', '#7fb0bd', '#aed4d8', '#d8eeee'), 0.1);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4;
    const r = Math.sqrt(i / 15);
    p.ellipse(165 + Math.cos(a) * r * 15, 123 + Math.sin(a) * r * 8, 2.4, 2, NERVE, 0.05);
  }

  const nerve = (x: number, y: number, heat: number) => {
    const swell = heat * 1.3;
    p.ellipse(x, y, 7.6 + swell, 6.6 + swell, [INK, INK]);
    p.ellipse(x, y, 6.4 + swell, 5.4 + swell, heat > 0.5 ? SORE : NERVE, 0.05);
    for (const [a, b] of [[-3, -1], [1, -2], [3, 1], [-1, 2]]) p.ellipse(x + a, y + b, 1.6, 1.4, heat > 0.5 ? SORE : NERVE, 0.4);
  };
  nerve(199, 112, 0);

  // Vorfall
  const shape = bulge(k);
  const drag = over * Math.sin(v.t * 30) * 1.2;
  p.poly(shape.map(([x, y]): Pt => [x + drag, y]), (x, y) => {
    const edge = y > 95 && [[-1, 0], [1, 0], [0, 1]].some(([a, b]) => !inside(shape, x - drag + a, y + b));
    return edge ? INK : p.tone(x, y, 0.55 + noise(x / 4, y / 4, 8) * 0.4, GEL);
  });
  const [rx, ry] = root(k);
  nerve(rx + drag, ry, Math.min(1, hot));

  // Entzündung um Vorfall und Wurzel
  for (let y = 84; y < 142; y++)
    for (let x = 96; x < 164; x++) {
      const d = Math.hypot((x - 130) / 32, (y - 110) / 25);
      if (d < 1 && (x + y) % 2 === 0 && hash(x, y, 3) < hot * (0.42 + 0.14 * Math.sin(v.t * 4)) * (1 - d)) p.set(x, y, BLOOD[3]);
    }
  // Abbau: neue Gefäße wachsen ein, Fresszellen tragen Material ab
  const busy = stage === 1 ? v.grow : stage === 2 ? 1 : stage === 3 ? Math.max(0, 1 - v.grow * 1.4) : 0;
  if (busy > 0.05) {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 15 * busy; i++) p.rect(112 + j * 12 + Math.sin(i / 2 + j) * 2.4 + (138 - 112 - j * 9) * (i / 22), 128 - i, 1, 1, BLOOD[i % 3 ? 2 : 3]);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.8 + v.t * 0.12 * (i % 2 ? 1 : -1);
      const [x, y] = [138 + Math.cos(a) * (13 * k + 6), 101 + Math.abs(Math.sin(a)) * (15 * k + 4)];
      if (hash(i, 7) > busy) continue;
      p.ellipse(x, y, 4, 3.4, [INK, INK]);
      p.ellipse(x, y, 3, 2.5, ramp('#5a2450', '#a5528a', '#dc9fc6', '#f6d8ea'), 0.1);
      p.set(x, y, hex('#5a2450'));
      if (Math.sin(v.t * 3 + i) > 0.5) p.set(x + 1, y - 1, GEL[4]);
    }
  }
  // Belastung: der Druck verteilt sich in der Scheibe
  if (pull > 0.08)
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = ((v.t * (0.25 + pull * 0.4) + (i % 2) / 2) % 1) * 0.75 + 0.2;
      p.rect(160 + Math.cos(a) * r * 74, 54 + Math.sin(a) * r * 38, 2, 2, over ? BLOOD[3] : WHITE);
    }
}
