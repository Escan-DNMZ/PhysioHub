import { ARCH, anatomy, CORE, DISC, FACETS, FLAVUM, GEL, NERVE, SORE } from './disc';
import { BLOOD, INK } from './palette';
import { curve, hash, noise, ramp, type Pix, type Pt } from './pix';
import type { View } from './scene';
import { inside } from './tissue';

/** Derselbe Querschnitt wie in disc.ts, aber der Vorfall füllt den Wirbelkanal. */
export const CAUDA_NAMES: Record<string, string> = {
  masse: 'Großer Bandscheibenvorfall',
  sack: 'Cauda equina, zusammengedrückt',
  wurzel: 'Nervenwurzel S1',
  nucleus: 'Nucleus pulposus',
  anulus: 'Anulus fibrosus',
  facette: 'Facettengelenk',
  bogen: 'Wirbelbogen mit Dornfortsatz',
  band: 'Ligamentum flavum',
  muskel: 'Rückenstrecker',
  bauch: 'Gewebe vor der Wirbelsäule',
};
export const CAUDA_ANCHORS: Partial<Record<string, Pt>> = {
  masse: [172, 108], sack: [146, 137], wurzel: [208, 112], nucleus: [160, 52], anulus: [222, 58], facette: [236, 118], bogen: [160, 172], band: [190, 134], muskel: [70, 164], bauch: [44, 50],
};
/** k = 1 füllt den Kanal, 0 = ausgeräumt. */
const mass = (k: number): Pt[] => curve([[136, 86], [133, 97 + 4 * k], [138, 98 + 18 * k], [148, 98 + 30 * k], [162, 98 + 33 * k], [177, 98 + 28 * k], [186, 98 + 16 * k], [188, 97 + 4 * k], [184, 86], [160, 80]]);

export function hitCauda(x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= 320 || y >= 200) return null;
  if (Math.hypot((x - 160) / 21, (y - 138) / 6.5) < 1) return 'sack';
  if (y > 86 && inside(mass(1), x, y)) return 'masse';
  if (Math.hypot(Math.abs(x - 160) - 44, y - 113) < 7) return 'wurzel';
  if (inside(CORE, x, y)) return 'nucleus';
  if (inside(DISC, x, y)) return 'anulus';
  if (FACETS.some((f) => inside(f.outer, x, y) || inside(f.inner, x, y))) return 'facette';
  if (FLAVUM.some((f) => inside(f, x, y))) return 'band';
  if (inside(ARCH, x, y)) return 'bogen';
  return y > 104 ? 'muskel' : 'bauch';
}

export function drawCauda(p: Pix, v: View): void {
  p.data.set(anatomy().data);
  const k = v.state === 'entlastet' ? 1 - v.grow : 1;
  p.poly(CORE, (x, y) => p.tone(x, y, 0.62 + noise(x / 7, y / 7, 8) * 0.35 - Math.hypot((x - 160) / 60, (y - 54) / 36) * 0.2, GEL));
  // Der Weg nach hinten: nach der Operation bleibt nur ein schmaler Riss im Ring.
  if (k > 0.12) p.poly(curve([[146, 74], [174, 74], [182, 88], [178, 94], [142, 94], [138, 88]]), (x, y) => p.tone(x, y, 0.3 + 0.4 * k + noise(x / 4, y / 4, 8) * 0.3, GEL));

  // Duralsack: an die Rückwand gepresst, nach der Operation wieder rund
  const [cy, rx, ry] = [121 + 17 * k, 21 - 1 * k, 15 - 8.5 * k];
  p.ellipse(160, cy, rx, ry, [INK, INK]);
  p.ellipse(160, cy, rx - 1.5, ry - 1.5, ramp('#4f7f92', '#7fb0bd', '#aed4d8', '#d8eeee'), 0.1);
  const pulse = 0.5 + 0.5 * Math.sin(v.t * 4);
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4;
    const r = Math.sqrt(i / 15);
    p.ellipse(160 + Math.cos(a) * r * (rx - 5), cy + Math.sin(a) * r * (ry - 3.5), 2.4, 2 - 0.5 * k, k > 0.5 ? SORE : NERVE, k > 0.5 ? pulse * 0.2 : 0.05);
  }
  for (const s of [-1, 1]) {
    p.ellipse(160 + s * 44, 113, 7.2, 6.2, [INK, INK]);
    p.ellipse(160 + s * 44, 113, 6, 5, k > 0.5 ? SORE : NERVE, 0.05);
  }
  if (k <= 0.12) {
    for (let y = 74; y < 97; y++) for (let x = 159; x < 162; x++) p.tone(x, y, x === 160 ? 0.35 : 0.6, GEL);
    return;
  }
  const shape = mass(k);
  p.poly(shape, (x, y) => {
    const edge = y > 95 && [[-1, 0], [1, 0], [0, 1]].some(([a, b]) => !inside(shape, x + a, y + b));
    return edge ? INK : p.tone(x, y, 0.55 + noise(x / 5, y / 5, 8) * 0.4, GEL);
  });
  for (let y = 96; y < 152; y++)
    for (let x = 112; x < 208; x++) {
      const d = Math.hypot((x - 160) / 46, (y - 134) / 20);
      if (d < 1 && (x + y) % 2 === 0 && hash(x, y, 3) < k * (0.35 + 0.2 * pulse) * (1 - d)) p.set(x, y, BLOOD[3]);
    }
}
