import { BLOOD, BONE, CARTILAGE, FAT, MUSCLE, TENDON, WHITE } from './palette';
import { curve, hash, hex, noise, Pix, ramp, type Pt } from './pix';
import type { View } from './scene';
import { band, bone, flesh, inside, mix, toLine } from './tissue';

/** Frontalschnitt durch die rechte Schulter, von vorn gesehen: lateral ist links. */
type TendonState = 'gereizt' | 'ruhig' | 'kraeftiger' | 'belastbar';

export const SHOULDER_NAMES: Record<string, string> = {
  supra: 'Supraspinatussehne',
  muskel: 'M. supraspinatus',
  akromion: 'Akromion',
  clavicula: 'Clavicula',
  bursa: 'Bursa subacromialis',
  humerus: 'Humeruskopf',
  glenoid: 'Cavitas glenoidalis',
  scapula: 'Scapula',
  deltoid: 'M. deltoideus',
  weich: 'Muskulatur an Brustkorb und Achsel',
  haut: 'Haut und Fettgewebe',
};

const SKIN_LINE = curve([[330, -30], [262, 2], [206, 13], [150, 16], [100, 24], [64, 44], [42, 78], [34, 120], [34, 170], [40, 230], [330, 230]]);
const HEAD: Pt = [132, 114];
const R = 37;
const HUMERUS = curve([[132, 77], [153, 83], [167, 100], [169, 118], [161, 137], [146, 150], [142, 172], [142, 230], [98, 230], [97, 172], [92, 146], [88, 122], [92, 104], [104, 88]]);
const SCAPULA = curve([[177, 88], [186, 84], [206, 88], [246, 96], [300, 104], [340, 108], [340, 124], [292, 128], [250, 138], [222, 156], [200, 150], [181, 142], [177, 128], [174, 114]]);
const AKROMION = curve([[86, 47], [96, 39], [122, 35], [146, 35], [152, 41], [150, 49], [132, 53], [104, 55], [90, 55]]);
const CLAVICULA = curve([[158, 36], [172, 31], [212, 32], [262, 26], [340, 16], [340, 34], [264, 44], [212, 48], [172, 50], [159, 47]]);
const SUPRA_MUSCLE = curve([[194, 62], [222, 57], [262, 56], [340, 54], [340, 96], [292, 94], [246, 86], [212, 80], [194, 76]]);
/** Vom Ansatz am Tuberculum majus bis zum Muskelbauch. */
const CUFF: readonly Pt[] = [[91, 97], [99, 84], [113, 73], [132, 69], [154, 69], [178, 69], [202, 69]];
const CUFF_PATH = curve(CUFF, false, 14);
const BURSA: readonly Pt[] = [[84, 80], [96, 68], [112, 60], [134, 58], [156, 58]];
const BURSA_PATH = curve(BURSA, false, 8);

const nearPath = (path: readonly Pt[], x: number, y: number) => {
  let d = 99;
  for (let i = 1; i < path.length; i++) d = Math.min(d, toLine(x, y, path[i - 1], path[i]));
  return d;
};
const depth = (x: number, y: number) => (inside(SKIN_LINE, x, y) ? nearPath(SKIN_LINE, x, y) : -1);

export function hitShoulder(x: number, y: number): string | null {
  if (x < 0 || y < 0 || x >= 320 || y >= 200) return null;
  const d = depth(x, y);
  if (d < 0) return null;
  const cuff = nearPath(CUFF_PATH, x, y);
  const bursa = nearPath(BURSA_PATH, x, y);
  if (cuff < 8 && cuff <= bursa) return 'supra';
  if (inside(AKROMION, x, y)) return 'akromion';
  if (inside(CLAVICULA, x, y)) return 'clavicula';
  if (bursa < 5) return 'bursa';
  if (inside(HUMERUS, x, y)) return 'humerus';
  if (inside(SCAPULA, x, y)) return x < 184 ? 'glenoid' : 'scapula';
  if (inside(SUPRA_MUSCLE, x, y)) return 'muskel';
  if (d < 15) return 'haut';
  return x < 100 ? 'deltoid' : 'weich';
}

export const SHOULDER_ANCHORS: Partial<Record<string, Pt>> = {
  supra: [116, 73], muskel: [252, 72], akromion: [116, 45], clavicula: [230, 39], bursa: [103, 64], humerus: [128, 118],
  glenoid: [180, 112], scapula: [246, 114], deltoid: [66, 118],
};

let base: Pix | null = null;
function anatomy(): Pix {
  if (base) return base;
  const p = (base = new Pix(320, 200));
  p.clear(hex('#0e1a22'));
  for (let y = 0; y < 200; y++)
    for (let x = 0; x < 320; x++) {
      const d = depth(x, y);
      if (d >= 0) p.set(x, y, flesh(p, x, y, d, x < 160 ? 1 : 2));
    }
  // Deltoideus: Fasern laufen im Bogen vom Akromion zum Oberarm
  p.poly(curve([[84, 48], [68, 58], [56, 86], [50, 120], [54, 160], [66, 230], [94, 230], [92, 176], [86, 146], [80, 118], [82, 92], [92, 62]]), (x, y) => {
    const f = x - 58 + ((y - 118) ** 2) / 260;
    const inB = ((f % 8) + 8) % 8;
    return inB < 1 ? MUSCLE[0] : p.tone(x, y, 0.5 + 0.35 * Math.sin((inB / 8) * Math.PI) - ((y + Math.floor(f / 8) * 2) % 5 === 0 ? 0.16 : 0), MUSCLE);
  });
  // Fett zwischen den Schichten
  p.poly(curve([[152, 52], [200, 50], [262, 47], [340, 36], [340, 56], [262, 57], [204, 60], [156, 57]]), (x, y) => p.tone(x, y, 0.35 + noise(x / 2.4, y / 2.4, 4) * 0.55, FAT));
  // M. supraspinatus in der Fossa supraspinata, Fasern laufen auf die Sehne zu
  p.poly(SUPRA_MUSCLE, (x, y) => {
    const v = (y - 69) / (6 + (x - 190) * 0.13);
    const inB = (((v * 4) % 1) + 1) % 1;
    const w = Math.max(0, 1 - (x - 194) / 34);
    return hash(x, Math.floor(v * 6)) < w ? p.tone(x, y, 0.6, TENDON) : inB < 0.14 ? MUSCLE[0] : p.tone(x, y, 0.75 - Math.abs(v) * 0.3 - (x % 5 === 0 ? 0.16 : 0), MUSCLE);
  });
  // Gelenkspalt und Kapsel
  p.poly(curve([[150, 80], [178, 82], [180, 112], [180, 146], [160, 152], [150, 148]]), (x, y) => p.tone(x, y, 0.3 + noise(x / 6, y / 6, 2) * 0.4, ramp('#1f1018', '#371620', '#54202a', '#6f2e36')));
  bone(p, HUMERUS, (x, y) => x > 112 && y < 146);
  bone(p, SCAPULA, (x) => x < 182);
  bone(p, AKROMION, () => false);
  bone(p, CLAVICULA, () => false);
  // Schultereckgelenk
  p.rect(152, 38, 6, 11, (x, y) => p.tone(x, y, 0.5, CARTILAGE));
  // Labrum
  p.ellipse(177, 85, 4, 5, CARTILAGE, 0.05);
  p.ellipse(177, 144, 4, 5, CARTILAGE, -0.05);
  for (let a = 0.35; a < 2.5; a += 0.012) if (a > 1.1) p.set(HEAD[0] + Math.sin(a) * R * 0.86, HEAD[1] - Math.cos(a) * R * 0.86, BONE[1]);
  return p;
}

const STATES: TendonState[] = ['gereizt', 'ruhig', 'kraeftiger', 'belastbar'];
/** Ab hier wird es dem Gewebe zu viel. Grenzen wie in den Falldaten. */
const SAFE = [0.38, 0.64, 0.88, 1];
const SORE = ramp('#7a3d34', '#a8604e', '#c98f74', '#e2bd9c', '#f1dcc0');

export function drawShoulder(p: Pix, v: View): void {
  p.data.set(anatomy().data);
  const stage = Math.max(0, STATES.indexOf(v.state as TendonState));
  const calm = Math.max(0, Math.min(1, stage === 0 ? 0 : stage - 1 + v.grow));
  const strong = Math.max(0, Math.min(1, (stage - 2 + v.grow) / 2 + (stage > 1 ? 0 : -1)));
  const pull = v.load / 100;
  const over = Math.max(0, (pull - SAFE[stage]) / (1.001 - SAFE[stage]));
  const hot = Math.max(1 - calm, v.irritation, over);

  // Bursa: flach und feucht, bei Reizung dicker und gerötet
  band(p, BURSA, 3 + hot * 2.5, hot > 0.5 ? ramp('#6b1f2a', '#a53f4a', '#d8737a', '#f2a9a8') : CARTILAGE, 0.1);
  // Sehne: unter Zug schmaler, bei Überlast zittert sie
  const shake = over > 0.05 ? Math.sin(v.t * 40) * over * 1.3 : 0;
  const path = CUFF.map(([x, y], i): Pt => [x, y + (i > 0 && i < 6 ? shake : 0)]);
  band(p, path, 10.5 + hot * 1.4 + strong * 1.2 - pull * 1.6, calm < 0.5 ? SORE : TENDON, calm < 0.5 ? 0 : -0.06 + strong * 0.1, (1 - calm) * 0.8 * (1 - pull), v.t * 0.4);

  const line = curve(path, false, 16);
  const at = (k: number, o = 0): Pt => {
    const i = Math.max(0, Math.min(line.length - 2, Math.floor(k * (line.length - 1))));
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const c = mix(a, b, 0.5);
    return [c[0] - ((b[1] - a[1]) / l) * o, c[1] + ((b[0] - a[0]) / l) * o];
  };
  // Gereizte Stellen nahe am Ansatz
  if (hot > 0.05)
    for (let i = 0; i < 90; i++) {
      const k = hash(i, 31) * 0.55;
      if (hash(i, 33) < hot * (0.75 + 0.25 * Math.sin(v.t * 4)) * (1 - k * 0.8)) {
        const c = at(k, (hash(i, 32) - 0.5) * 9);
        p.set(c[0], c[1], BLOOD[i % 3 ? 3 : 2]);
      }
    }
  // Zellen, die auf Belastung antworten
  if (stage > 0 && strong < 0.95)
    for (let i = 0; i < 8; i++) {
      const c = at((hash(i, 1) + v.t * 0.015 * (i % 2 ? 1 : -1) + 5) % 1, (hash(i, 2) - 0.5) * 6);
      p.ellipse(c[0], c[1], 2, 1.4, [hex('#5a2450'), hex('#b55a92')]);
    }
  // Zug wandert vom Muskel zum Knochen
  if (pull > 0.08 && over === 0)
    for (let i = 0; i < 3; i++) {
      const c = at(1 - ((v.t * (0.3 + pull * 0.6) + i / 3) % 1));
      p.rect(c[0] - 1, c[1] - 1, 2, 2, WHITE);
    }
  if (v.irritation > 0.05)
    for (let y = 30; y < 150; y++)
      for (let x = 50; x < 220; x++) {
        const d = Math.hypot((x - 116) / 76, (y - 76) / 48);
        if (d < 1 && (x + y) % 2 === 0 && hash(x, y, 3) < v.irritation * (0.55 + 0.25 * Math.sin(v.t * 5)) * (1 - d)) p.set(x, y, BLOOD[3]);
      }
}
