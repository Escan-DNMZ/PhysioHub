import { BLOOD, BONE, CARTILAGE, DERMIS, FAT, INK, MUSCLE, TENDON, WHITE } from './palette';
import { curve, hash, hex, noise, Pix, ramp, type Pt, type Ramp } from './pix';

/** Sagittalschnitt durch die Mitte des Knies. Vorn ist links. */
export type KneeState = 'ruptur' | 'op' | 'gefaesse' | 'umbau' | 'reif';
export interface KneeView {
  state: KneeState;
  /** 0..1, wie weit der Übergang zum neuen Zustand ist */
  grow: number;
  /** 0..100, Zug auf dem Transplantat */
  load: number;
  /** 0..1, Reizung */
  irritation: number;
  t: number;
}

export type StructureId =
  | 'vkb' | 'hkb' | 'patella' | 'patellasehne' | 'quadrizeps' | 'meniskus-v' | 'meniskus-h'
  | 'hoffa' | 'femur' | 'tibia' | 'gelenk' | 'muskel' | 'muskel-v' | 'haut';

export const STRUCTURE_NAMES: Record<StructureId, string> = {
  vkb: 'Vorderes Kreuzband',
  hkb: 'Hinteres Kreuzband',
  patella: 'Patella',
  patellasehne: 'Patellasehne',
  quadrizeps: 'Quadrizepssehne',
  'meniskus-v': 'Meniskus, Vorderhorn',
  'meniskus-h': 'Meniskus, Hinterhorn',
  hoffa: 'Hoffa-Fettkörper',
  femur: 'Femur',
  tibia: 'Tibia',
  gelenk: 'Gelenkraum mit Erguss',
  muskel: 'Muskulatur der Beinrückseite',
  'muskel-v': 'Muskulatur der Beinvorderseite',
  haut: 'Haut und Fettgewebe',
};

const FEMUR = curve([[122, -20], [121, 24], [114, 52], [108, 74], [113, 96], [127, 106], [143, 100], [160, 88], [180, 77], [190, 66], [184, 46], [174, 24], [173, -20]]);
const CONDYLE = curve([[150, 40], [186, 44], [206, 66], [206, 94], [188, 116], [158, 122], [130, 112], [124, 84]]);
const TIBIA = curve([[108, 141], [120, 137], [140, 135], [152, 129], [163, 129], [172, 136], [196, 137], [211, 142], [209, 158], [194, 176], [184, 220], [128, 220], [121, 186], [108, 166], [104, 152]]);
const CAVITY = curve([[93, 34], [104, 30], [112, 50], [104, 76], [112, 102], [130, 112], [160, 96], [188, 82], [207, 72], [214, 88], [216, 106], [221, 122], [213, 141], [150, 134], [110, 140], [100, 128], [97, 112], [98, 88], [96, 60]]);
const HOFFA = curve([[92, 106], [101, 104], [114, 112], [121, 128], [116, 136], [108, 140], [101, 134], [95, 120]]);

/** Ursprung hinten oben am Femur, Ansatz vorn mittig an der Tibia. */
const ACL_TOP: Pt = [181, 82];
const ACL_LOW: Pt = [143, 134];
const PCL: readonly Pt[] = [[146, 101], [172, 112], [201, 142]];
const PATELLA = { x: 84, y: 82, rx: 10, ry: 18 };

const BG = hex('#0e1a22');
const SYNOVIA = ramp('#1f1018', '#371620', '#54202a', '#6f2e36');
const RAW = ramp('#5b4a3a', '#8f7a5e', '#bda985', '#d9cba9', '#efe6cd');
const ALIVE = ramp('#6b3030', '#a5604e', '#cf9777', '#e8c3a0', '#f7e3c8');

const front = (y: number) => 74 - 14 * Math.exp(-(((y - 82) / 30) ** 2)) + (y > 100 ? (y - 100) * 0.12 : 0);
const back = (y: number) => 268 - 16 * Math.exp(-(((y - 104) / 26) ** 2)) + 6 / (1 + Math.exp((128 - y) / 7));

function inside(poly: readonly Pt[], x: number, y: number): boolean {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [a, b] = [poly[i], poly[j]];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) r = !r;
  }
  return r;
}
function toLine(x: number, y: number, a: Pt, b: Pt): number {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t);
}

/** Welche Struktur liegt an dieser Stelle? null = außerhalb des Beins. */
export function hitStructure(x: number, y: number): StructureId | null {
  if (x < 0 || y < 0 || x >= 320 || y >= 200 || x < front(y) || x > back(y)) return null;
  if (Math.hypot((x - PATELLA.x) / PATELLA.rx, (y - PATELLA.y) / PATELLA.ry) < 1.1) return 'patella';
  if (toLine(x, y, [86, 100], [109, 162]) < 6) return 'patellasehne';
  if (y < 68 && toLine(x, y, [92, 0], [87, 66]) < 7) return 'quadrizeps';
  const vkb = toLine(x, y, ACL_TOP, ACL_LOW);
  const hkb = Math.min(toLine(x, y, PCL[0], PCL[1]), toLine(x, y, PCL[1], PCL[2]));
  if (Math.min(vkb, hkb) < 9) return vkb <= hkb ? 'vkb' : 'hkb';
  if (Math.hypot(x - 122, y - 130) < 8) return 'meniskus-v';
  if (Math.hypot(x - 203, y - 131) < 9) return 'meniskus-h';
  if (inside(HOFFA, x, y)) return 'hoffa';
  if (inside(FEMUR, x, y)) return 'femur';
  if (inside(TIBIA, x, y)) return 'tibia';
  if (inside(CAVITY, x, y)) return 'gelenk';
  if (x < front(y) + 17 || x > back(y) - 15) return 'haut';
  return x < 140 ? 'muskel-v' : 'muskel';
}

/** Anker für Beschriftungen in Bühnenkoordinaten. */
export const ANCHORS: Partial<Record<StructureId, Pt>> = {
  vkb: [164, 106], hkb: [191, 131], patella: [84, 78], patellasehne: [97, 130], quadrizeps: [91, 26],
  femur: [148, 40], tibia: [158, 172], 'meniskus-h': [204, 131], 'meniskus-v': [121, 130], hoffa: [106, 122],
};

/** Spongiosa mit heller Rinde. */
function bone(p: Pix, poly: readonly Pt[], cartilage: (x: number, y: number) => boolean, dim = 0): void {
  p.poly(poly, (x, y) => {
    const edge = [[-2, 0], [2, 0], [0, -2], [0, 2]].some(([a, b]) => !inside(poly, x + a, y + b));
    if (edge) return cartilage(x, y) ? p.tone(x, y, 0.75 - dim, CARTILAGE) : p.tone(x, y, 0.95 - dim, BONE);
    const web = noise(x / 3.2, y / 3.2, 5);
    const net = Math.abs(web - 0.5) < 0.09;
    return p.tone(x, y, (net ? 0.42 : 0.72) + noise(x / 20, y / 20) * 0.14 - dim, BONE, 0.7);
  });
}

let base: Pix | null = null;
/** Alles, was sich nicht bewegt. Einmal gezeichnet, dann kopiert. */
function anatomy(): Pix {
  if (base) return base;
  const p = (base = new Pix(320, 200));
  p.clear(BG);
  for (let y = 0; y < 200; y++) {
    const [a, b] = [front(y), back(y)];
    for (let x = Math.floor(a); x <= b; x++) {
      const d = Math.min(x - a, b - x);
      let c: number;
      if (d < 1) c = INK;
      else if (d < 3) c = p.tone(x, y, 0.8, DERMIS);
      else if (d < 6.5 + noise(y / 4, x < 160 ? 1 : 2) * 1.6) c = p.tone(x, y, 0.4 + noise(x / 2, y / 2) * 0.25, DERMIS);
      else if (d < 14 + noise(y / 7, x < 160 ? 3 : 4) * 3) {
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
      p.set(x, y, c);
    }
  }
  // Gelenkraum
  p.poly(CAVITY, (x, y) => p.tone(x, y, 0.35 + noise(x / 7, y / 7, 2) * 0.5, SYNOVIA));
  // Gegenüberliegende Kondyle, abgedunkelt im Hintergrund
  bone(p, CONDYLE, () => true, 0.58);
  bone(p, FEMUR, (x, y) => x < 128 && y > 46);
  bone(p, TIBIA, (_, y) => y < 146);
  // Wachstumsfuge als feine Linie
  for (let x = 112; x < 186; x++) if (inside(FEMUR, x, 56 + Math.sin(x / 7) * 2)) p.set(x, 56 + Math.sin(x / 7) * 2, BONE[1]);
  for (let x = 112; x < 206; x++) if (inside(TIBIA, x, 160 + Math.sin(x / 8) * 1.6)) p.set(x, 160 + Math.sin(x / 8) * 1.6, BONE[1]);
  // Hoffa-Fettkörper
  p.poly(HOFFA, (x, y) => p.tone(x, y, 0.45 + noise(x / 2.3, y / 2.3, 8) * 0.6, FAT));
  // Sehnen und Patella
  band(p, [[93, -4], [90, 30], [86, 68]], 8, TENDON);
  band(p, [[85, 96], [94, 128], [110, 164]], 8, TENDON);
  p.ellipse(PATELLA.x, PATELLA.y, PATELLA.rx + 1, PATELLA.ry + 1, [INK, INK]);
  for (let y = 62; y < 104; y++)
    for (let x = 70; x < 98; x++) {
      const d = Math.hypot((x - PATELLA.x) / PATELLA.rx, (y - PATELLA.y) / PATELLA.ry);
      if (d < 1) p.set(x, y, d > 0.78 ? (x > PATELLA.x ? CARTILAGE[2] : BONE[4]) : p.tone(x, y, Math.abs(noise(x / 3, y / 3, 6) - 0.5) < 0.1 ? 0.45 : 0.75, BONE));
    }
  // Menisken als Keile
  p.poly([[112, 138], [114, 124], [120, 125], [131, 135]], (x, y) => p.tone(x, y, 0.5 + noise(x / 2, y / 2) * 0.4, CARTILAGE));
  p.poly([[212, 141], [212, 121], [205, 122], [190, 137]], (x, y) => p.tone(x, y, 0.5 + noise(x / 2, y / 2) * 0.4, CARTILAGE));
  p.line(114, 124, 131, 135, INK);
  p.line(205, 122, 190, 137, INK);
  // Hinteres Kreuzband
  band(p, PCL, 11, TENDON, -0.12);
  return p;
}

/** Faserband entlang einer Linie, mit Längsfasern und Kontur. */
function band(p: Pix, pts: readonly Pt[], width: number, r: Ramp, lift = 0, wave = 0, t = 0): void {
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

const mix = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function stumps(p: Pix, t: number): void {
  const frayed = (from: Pt, to: Pt, seed: number, droop: number) => {
    band(p, [from, mix(from, to, 0.62)], 9, TENDON, -0.08);
    const root = mix(from, to, 0.55);
    for (let i = 0; i < 9; i++) {
      const o = (i - 4) * 1.1;
      const len = 0.5 + hash(i, seed) * 0.55;
      const sway = Math.sin(t * 1.7 + i * 1.3) * 1.6;
      const end = mix(root, to, len);
      const mid: Pt = [(root[0] + end[0]) / 2 + o * 1.3, (root[1] + end[1]) / 2 + o * 0.5];
      const pts = curve([[root[0] + o, root[1] + o * 0.7], mid, [end[0] + o * 2.4 + sway, end[1] + o * 0.6 + droop * hash(i, 3)]], false, 8);
      pts.forEach((q, j) => {
        p.set(q[0] + 1, q[1], INK);
        p.set(q[0], q[1], j > 12 ? BLOOD[3] : TENDON[2 + (i % 3)]);
      });
    }
  };
  frayed(ACL_TOP, [164, 103], 1, 5);
  frayed(ACL_LOW, [153, 116], 2, 3);
}

function graft(p: Pix, v: KneeView): void {
  const order: KneeState[] = ['op', 'gefaesse', 'umbau', 'reif'];
  const stage = Math.max(0, order.indexOf(v.state));
  const k = stage - 1 + v.grow;
  // Bohrkanäle in Femur und Tibia
  const topOut: Pt = [167, 36];
  const lowOut: Pt = [120, 166];
  const tunnel = (a: Pt, b: Pt) => {
    band(p, [a, b], 11, k > 1.4 ? BONE : ramp('#2a2018', '#4a3a28', '#6d583e'), k > 1.4 ? -0.1 : 0);
    band(p, [a, b], 6, k > 1.4 ? TENDON : RAW);
  };
  tunnel(ACL_TOP, topOut);
  tunnel(ACL_LOW, lowOut);
  // Zug: das Band wird schmaler, zittert und färbt sich. Grenzen wie in den Falldaten.
  const pull = v.load / 100;
  const safe = [0.4, 0.64, 0.9, 1][stage];
  const over = Math.max(0, (pull - safe) / (1.001 - safe));
  const shake = over > 0.05 ? Math.sin(v.t * 40) * over * 1.4 : 0;
  const a: Pt = [ACL_TOP[0] + shake, ACL_TOP[1]];
  const b: Pt = [ACL_LOW[0] + shake, ACL_LOW[1]];
  const tissue = k < 0.5 ? RAW : k < 1.7 ? ALIVE : TENDON;
  band(p, [a, b], 11 - pull * 2.4, tissue, 0, k < 1.5 ? 0.7 * (1 - pull) : 0);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  if (k < 1.2) for (const s of [0.06, 0.12, 0.88, 0.94]) {
    // Nähte
    const c = mix(a, b, s);
    p.line(c[0] - n[0] * 5, c[1] - n[1] * 5, c[0] + n[0] * 5, c[1] + n[1] * 5, hex('#4d8ec4'));
  }
  // Einsprossende Gefäße von beiden Enden, später zurückgebildet
  const vessel = k <= 1 ? Math.max(0, k) : Math.max(0, 1 - (k - 1) * 0.75);
  if (vessel > 0.03)
    for (let i = 0; i < 6; i++) {
      const start = i % 2 ? 0 : 1;
      const dir = start ? -1 : 1;
      let o = (i - 2.5) * 1.5;
      const steps = Math.floor(vessel * 42);
      for (let j = 0; j < steps; j++) {
        o += (hash(i, j) - 0.5) * 1.1;
        o = Math.max(-4, Math.min(4, o));
        const c = mix(a, b, start + (dir * j) / 64);
        const flow = (j - Math.floor(v.t * 14) + i * 5) % 9 === 0;
        p.set(c[0] + n[0] * o, c[1] + n[1] * o, flow ? hex('#ff9a8a') : BLOOD[k > 1 ? 1 : 2]);
      }
    }
  // Zellen, die das Gewebe umbauen
  if (k > 0.8 && k < 2.6)
    for (let i = 0; i < 9; i++) {
      const c = mix(a, b, (hash(i, 1) + v.t * 0.02 * (i % 2 ? 1 : -1) + 5) % 1);
      const o = (hash(i, 2) - 0.5) * 7;
      p.ellipse(c[0] + n[0] * o, c[1] + n[1] * o, 2, 1.4, [hex('#5a2450'), hex('#b55a92')]);
    }
  // Reiz wandert bei Belastung sichtbar über das Band
  if (pull > 0.08 && over === 0)
    for (let i = 0; i < 3; i++) {
      const c = mix(a, b, (v.t * (0.4 + pull) + i / 3) % 1);
      p.rect(c[0] - 1, c[1] - 1, 2, 2, WHITE);
    }
  if (over > 0.05)
    for (let i = 0; i < 80; i++) {
      const s = hash(i, 11);
      const o = (hash(i, 12) - 0.5) * 9;
      const c = mix(a, b, s);
      if (hash(i, 13) < over + 0.15) p.set(c[0] + n[0] * o, c[1] + n[1] * o, BLOOD[3]);
    }
}

/** Blutkörperchen, die durch den Gelenkraum treiben. */
function effusion(p: Pix, amount: number, t: number, blood: boolean): void {
  const n = Math.round(amount * 260);
  for (let i = 0; i < n; i++) {
    const x = 92 + ((hash(i, 21) * 126 + Math.sin(t * 0.5 + i) * 4 + t * 1.5 * (i % 2 ? 1 : -1) + 1260) % 126);
    const y = 28 + hash(i, 22) * 114 + Math.sin(t * 0.8 + i * 2) * 3;
    if (hitStructure(x, y) !== 'gelenk') continue;
    if (blood) {
      p.ellipse(x, y, 3, 2.2, BLOOD, 0.05);
      p.set(x, y, BLOOD[1]);
    } else if (i % 2) p.rect(x, y, 2, 1, i % 4 === 1 ? FAT[3] : DERMIS[3]);
  }
}

export function drawKnee(p: Pix, v: KneeView): void {
  p.data.set(anatomy().data);
  if (v.state === 'ruptur') {
    effusion(p, 1, v.t, true);
    stumps(p, v.t);
  } else {
    const rest = { op: 0.8, gefaesse: 0.35, umbau: 0.12, reif: 0 }[v.state];
    effusion(p, Math.min(1, rest + v.irritation), v.t, v.irritation > 0.3);
    graft(p, v);
  }
  if (v.irritation > 0.05) {
    // Rötung pulsiert vom Gelenk nach außen
    const pulse = v.irritation * (0.6 + 0.25 * Math.sin(v.t * 5));
    for (let y = 30; y < 150; y++)
      for (let x = 60; x < 256; x++) {
        const d = Math.hypot((x - 158) / 100, (y - 92) / 62);
        if (d < 1 && (x + y) % 2 === 0 && hash(x, y, 3) < pulse * (1 - d)) p.set(x, y, BLOOD[3]);
      }
  }
}
