import type { Mood } from '../core/types';
import { BLUE, BONE, DERMIS, GREY, INK, LEAF, PAPER, RED, SCRUB, SKIN, STEEL, TEAL, WHITE, WOOD, YELLOW } from './palette';
import { hash, noise, Pix, ramp, type Ramp } from './pix';

export const STAGE_W = 320;
export const STAGE_H = 200;

const WALL = ramp('#8fb5a7', '#a9cabb', '#c3ddcc', '#d9ecdd');
const JONAS_HAIR = ramp('#140f14', '#261c22', '#3d2c30', '#5c4546');
const LENA_HAIR = ramp('#4f1420', '#7e1f2c', '#b04a33', '#d9743c', '#f0a060');
const SKY = ramp('#6fb7dd', '#a2d2ff', '#d4ecff', '#ffffff');

let room: Pix | null = null;

/** Behandlungsraum aus Augenhöhe. */
export function drawRoom(p: Pix): void {
  if (!room) {
    const r = (room = new Pix(STAGE_W, STAGE_H));
    r.rect(0, 0, 320, 142, (x, y) => r.tone(x, y, 0.95 - Math.hypot(x - 90, y - 40) / 330, WALL));
    r.rect(0, 136, 320, 7, TEAL[3]);
    r.rect(0, 136, 320, 1, INK);
    r.rect(0, 143, 320, 57, (x, y) => {
      const px = (x - 160) / (1 + (y - 143) * 0.02) + 160;
      return Math.floor(px) % 26 === 0 ? WOOD[1] : r.tone(x, y, 0.55 + noise(px / 5, y / 30) * 0.25, WOOD);
    });
    // Fenster ins Grüne
    r.rect(18, 18, 84, 66, INK);
    r.rect(20, 20, 80, 62, PAPER[4]);
    r.rect(23, 23, 74, 56, (x, y) => r.tone(x, y, 0.1 + (y - 23) / 60, SKY));
    r.ellipse(46, 36, 11, 4, [SKY[3], SKY[3]]);
    r.ellipse(76, 44, 8, 3, [SKY[3], SKY[3]]);
    r.rect(23, 23, 74, 56, (x, y) => {
      const top = 58 - 9 * noise(x / 13, 5) - 4 * noise(x / 4, 2);
      return y > top ? r.tone(x, y, 0.85 - (y - top) * 0.025 + hash(x, y) * 0.18 - 0.1, LEAF) : r.get(x, y);
    });
    r.rect(59, 23, 3, 56, PAPER[4]);
    // Regal mit Wirbelsäule und Bällen
    r.rect(232, 52, 74, 5, WOOD[3]);
    r.rect(232, 57, 74, 2, WOOD[0]);
    for (let i = 0; i < 7; i++) {
      const x = 292 + Math.round(Math.sin(i * 0.9) * 3);
      r.rect(x - 4, 10 + i * 6, 9, 4, BONE[3]);
      r.rect(x - 4, 13 + i * 6, 9, 1, BONE[1]);
    }
    r.ellipse(248, 43, 9, 9, BLUE);
    r.ellipse(268, 45, 7, 7, RED);
    // Poster: Bein
    r.rect(244, 70, 46, 60, INK);
    r.rect(246, 72, 42, 56, PAPER[3]);
    r.capsule(264, 78, 8, 267, 98, 6, RED);
    r.capsule(267, 100, 5, 265, 120, 3, RED);
    r.ellipse(267, 99, 4, 4, BONE, 0.2);
    for (let i = 0; i < 4; i++) r.rect(275, 82 + i * 9, 9, 1, TEAL[3]);
  }
  p.data.set(room.data);
}

export interface Face {
  skin: Ramp;
  hair: Ramp;
  long?: boolean;
  glasses?: boolean;
  stubble?: boolean;
  beard?: boolean;
}
const JONAS: Face = { skin: SKIN[0], hair: JONAS_HAIR, stubble: true };
const LENA: Face = { skin: SKIN[0], hair: LENA_HAIR, long: true };

export const ULLA: Face = { skin: SKIN[0], hair: ramp('#4f5a61', '#7c868b', '#a9b1b3', '#d5dadb'), glasses: true };
export const MIRIAM: Face = { skin: SKIN[1], hair: JONAS_HAIR, long: true };
export const KEREM: Face = { skin: SKIN[2], hair: JONAS_HAIR, beard: true };

const LIP = DERMIS[0];

/** Kopf mit Stimmung, etwa 40 Bildpunkte breit. */
export function head(p: Pix, cx: number, cy: number, f: Face, mood: Mood, t: number, talking: boolean): void {
  const blink = t % 3.7 > 3.55 || mood === 'schmerz';
  if (f.long) {
    p.ellipse(cx, cy + 6, 25, 32, f.hair, -0.2);
    p.capsule(cx - 19, cy + 6, 7, cx - 20, cy + 38, 6, f.hair, -0.05);
    p.capsule(cx + 19, cy + 6, 7, cx + 20, cy + 38, 6, f.hair, -0.15);
  }
  p.capsule(cx, cy + 14, 8, cx, cy + (f.glasses ? 24 : 32), 9, f.skin, f.glasses ? -0.14 : -0.25);
  p.ellipse(cx - 19, cy + 2, 4, 6, f.skin, -0.05);
  p.ellipse(cx + 19, cy + 2, 4, 6, f.skin, -0.15);
  p.ellipse(cx, cy - 2, 19, 20, f.skin, 0.12);
  p.capsule(cx, cy + 4, 17, cx, cy + 12, 12, f.skin, 0.12);
  if (f.stubble)
    for (let y = cy + 9; y < cy + 25; y++)
      for (let x = cx - 16; x <= cx + 16; x++) {
        const d = Math.hypot((x - cx) / 16, (y - cy - 6) / 18);
        if (d > 0.62 && d < 1 && (x + y) % 2 === 0) p.set(x, y, f.skin[1]);
      }
  if (f.beard)
    for (let y = cy + 6; y < cy + 26; y++)
      for (let x = cx - 18; x <= cx + 18; x++) {
        const d = Math.hypot((x - cx) / 17, (y - cy - 4) / 20);
        const lip = Math.abs(x - cx) < 7 && y > cy + 11 && y < cy + 19;
        if (d > 0.72 - (y > cy + 17 ? 0.2 : 0) && d < 1.02 && !lip) p.set(x, y, p.tone(x, y, 0.45 - (x - cx) / 70, f.hair));
      }
  // Haare
  if (f.long) {
    p.poly([[cx - 21, cy + 4], [cx - 20, cy - 12], [cx - 9, cy - 24], [cx + 9, cy - 24], [cx + 20, cy - 12], [cx + 21, cy + 4], [cx + 15, cy - 9], [cx + 3, cy - 15], [cx - 9, cy - 10], [cx - 15, cy - 3]], (x, y) => p.tone(x, y, 0.75 - (x - cx) / 70 - ((x * 2 + y) % 9 === 0 ? 0.25 : 0), f.hair));
  } else {
    p.poly([[cx - 20, cy], [cx - 21, cy - 14], [cx - 13, cy - 25], [cx + 4, cy - 28], [cx + 17, cy - 22], [cx + 21, cy - 10], [cx + 20, cy], [cx + 16, cy - 9], [cx + 8, cy - 14], [cx - 6, cy - 12], [cx - 15, cy - 9]], (x, y) => p.tone(x, y, 0.7 - (x - cx) / 60 - ((x - y) % 7 === 0 ? 0.25 : 0), f.hair));
  }
  // Augen
  const look = mood === 'denkt' ? 2 : 0;
  const up = mood === 'denkt' ? -1 : 0;
  for (const s of [-1, 1]) {
    const ex = cx + s * 8;
    const ey = cy + 1;
    if (blink) p.rect(ex - 3, ey + 1, 6, 1, INK);
    else {
      p.rect(ex - 3, ey - 2, 6, 5, WHITE);
      p.rect(ex - 3, ey - 3, 6, 1, INK);
      p.rect(ex - 1 + look, ey - 1 + up, 3, 3, INK);
      p.set(ex - 1 + look, ey - 1 + up, WHITE);
    }
    // Brauen tragen die Stimmung
    const inner = { neutral: 0, froh: -1, denkt: s > 0 ? -2 : 1, sorge: -2, schmerz: 2 }[mood];
    const outer = { neutral: 0, froh: 0, denkt: s > 0 ? -2 : 1, sorge: 1, schmerz: -1 }[mood];
    p.line(ex - s * 4, ey - 6 + inner, ex + s * 4, ey - 6 + outer, f.hair[1], 2);
  }
  if (f.glasses) {
    for (const s of [-1, 1]) {
      const x = cx + s * 8;
      p.rect(x - 6, cy - 4, 12, 1, RED[1]);
      p.rect(x - 6, cy + 5, 12, 1, RED[1]);
      p.rect(x - 6, cy - 4, 1, 10, RED[1]);
      p.rect(x + 5, cy - 4, 1, 10, RED[1]);
    }
    p.rect(cx - 2, cy - 1, 4, 1, RED[1]);
  }
  p.rect(cx - 1, cy + 2, 2, 6, f.skin[2]);
  p.rect(cx - 2, cy + 8, 5, 1, f.skin[1]);
  // Mund
  const my = cy + 14;
  if (talking && Math.floor(t * 9) % 2 === 0) {
    p.rect(cx - 4, my - 1, 8, 5, LIP);
    p.rect(cx - 3, my, 6, 3, INK);
  } else if (mood === 'froh') {
    p.rect(cx - 5, my, 10, 1, INK);
    p.rect(cx - 4, my + 1, 8, 2, WHITE);
    p.rect(cx - 3, my + 3, 6, 1, LIP);
    p.set(cx - 6, my - 1, INK);
    p.set(cx + 5, my - 1, INK);
  } else if (mood === 'schmerz') {
    p.rect(cx - 5, my, 10, 4, INK);
    p.rect(cx - 4, my + 1, 8, 2, WHITE);
    for (let i = -3; i < 4; i += 2) p.set(cx + i, my + 1, GREY[3]);
  } else if (mood === 'sorge') {
    p.rect(cx - 3, my, 6, 1, INK);
    p.set(cx - 4, my + 1, INK);
    p.set(cx + 3, my + 1, INK);
  } else p.rect(cx - 4, my, 8, 1, INK);
  if (mood === 'schmerz') {
    p.rect(cx + 16, cy - 8, 2, 3, BLUE[4]);
    p.set(cx + 16, cy - 9, WHITE);
  }
}

function couch(p: Pix): void {
  p.rect(66, 128, 206, 4, INK);
  p.rect(66, 129, 206, 18, (x, y) => p.tone(x, y, y < 134 ? 0.85 : 0.45, SCRUB, 0.5));
  p.rect(66, 147, 206, 2, INK);
  for (const x of [82, 246]) {
    p.rect(x, 149, 8, 40, INK);
    p.rect(x + 1, 149, 4, 39, STEEL[3]);
    p.rect(x + 5, 149, 2, 39, STEEL[1]);
  }
  p.rect(66, 186, 206, 4, STEEL[1]);
}

/** Jonas sitzt auf der Liege. Sein rechtes Knie (links im Bild) ist dick. */
export function drawJonas(p: Pix, mood: Mood, t: number, talking: boolean, healed = false): void {
  drawRoom(p);
  const cx = 168;
  const breathe = Math.round(Math.sin(t * 1.8));
  couch(p);
  // Unterschenkel, Füße
  const leg = (s: number, swollen: boolean) => {
    const x = cx + s * 17;
    p.capsule(x, 150, 9, x + s * 2, 186, 6.5, SKIN[0], s > 0 ? -0.08 : 0);
    p.capsule(x + s * 2, 191, 7, x + s * 5, 196, 8, PAPER);
    p.rect(x + s * 2 - 6, 183, 13, 4, PAPER[4]);
    p.capsule(cx + s * 11, 128, 14, x, 142, 13, GREY, 0.05);
    if (swollen) {
      p.ellipse(x, 148, 15, 13.5, SKIN[0], 0.12);
      for (let y = 138; y < 160; y++)
        for (let i = x - 13; i < x + 14; i++)
          if (Math.hypot((i - x) / 13, (y - 148) / 11) < 0.55 + 0.35 * hash(i, y) && (i + y) % 2 === 0) p.set(i, y, DERMIS[2]);
      p.ellipse(x - 3, 143, 4, 3, SKIN[0], 0.35);
    } else {
      p.ellipse(x, 147, 11, 10.5, SKIN[0], 0.1);
      if (healed && s < 0) for (let y = 141; y < 156; y++) p.set(x + (y % 5 === 0 ? 1 : 0), y, DERMIS[1]);
    }
  };
  leg(1, false);
  leg(-1, !healed);
  // Oberkörper
  p.capsule(cx - 19, 84 + breathe, 12, cx - 13, 122, 13, RED);
  p.capsule(cx + 19, 84 + breathe, 12, cx + 13, 122, 13, RED);
  p.capsule(cx, 88 + breathe, 20, cx, 120, 19, RED, 0.04);
  p.ellipse(cx, 72 + breathe, 13, 7, RED, -0.25);
  // Arme: eine Hand am Knie, die andere stützt
  const hold = mood === 'schmerz' || mood === 'sorge';
  p.capsule(cx + 29, 86 + breathe, 8, cx + 37, 108, 7, RED, -0.05);
  p.capsule(cx + 37, 110, 6, cx + 42, 128, 4.5, SKIN[0], -0.05);
  p.ellipse(cx + 43, 130, 6, 4, SKIN[0]);
  p.capsule(cx - 29, 86 + breathe, 8, cx - 37, 107, 7, RED);
  const [hx, hy] = hold ? [cx - 24, 134] : [cx - 34, 128];
  p.capsule(cx - 37, 109, 6, hx, hy, 4.5, SKIN[0], 0.05);
  p.ellipse(hx + 2, hy + 1, 6.5, 4.5, SKIN[0], 0.15);
  for (let i = 0; i < 4; i++) p.set(hx - 2 + i * 3, hy + 4, SKIN[0][1]);
  head(p, cx, 48 + breathe, JONAS, mood, t, talking);
}

/** Kerem sitzt auf der Liege und hält sich die rechte Schulter (links im Bild). */
export function drawKerem(p: Pix, mood: Mood, t: number, talking: boolean, healed = false): void {
  drawRoom(p);
  const cx = 168;
  const b = Math.round(Math.sin(t * 1.8));
  const skin = KEREM.skin;
  couch(p);
  for (const s of [1, -1]) {
    const x = cx + s * 17;
    p.capsule(x, 144, 11, x + s * 2, 180, 8.5, PAPER, s > 0 ? -0.2 : -0.1);
    p.capsule(x + s * 2, 191, 7, x + s * 5, 196, 8, WOOD);
    p.capsule(cx + s * 11, 128, 14, x, 143, 13, PAPER, s > 0 ? -0.15 : -0.05);
    for (let i = 0; i < 7; i++) p.rect(x - 8 + hash(i, s + 2) * 14, 136 + hash(i, s + 5) * 38, 2, 2, [BLUE[3], YELLOW[3], RED[3]][i % 3]);
  }
  p.capsule(cx - 19, 84 + b, 13, cx - 13, 122, 13, BLUE);
  p.capsule(cx + 19, 84 + b, 13, cx + 13, 122, 13, BLUE);
  p.capsule(cx, 88 + b, 21, cx, 120, 19, BLUE, 0.04);
  p.ellipse(cx, 72 + b, 13, 7, BLUE, -0.25);
  if (healed) {
    // Rechter Arm hoch, ganz ohne Ausweichen
    p.capsule(cx - 34, 62 + b, 7.5, cx - 38, 40 + b, 6, skin);
    p.capsule(cx - 38, 40 + b, 6, cx - 36, 18 + b, 5, skin);
    p.ellipse(cx - 36, 12 + b, 6, 6.5, skin, 0.12);
    p.capsule(cx - 29, 84 + b, 10, cx - 34, 64 + b, 8.5, BLUE);
  } else {
    p.capsule(cx - 37, 106, 6.5, cx - 34, 128, 5, skin, 0.05);
    p.ellipse(cx - 32, 130, 6.5, 4.5, skin, 0.1);
    p.capsule(cx - 30, 86 + b, 10, cx - 37, 104, 8, BLUE);
  }
  const hold = !healed && (mood === 'schmerz' || mood === 'sorge');
  if (hold) {
    p.capsule(cx + 38, 108, 7, cx - 6, 100 + b, 5.5, skin, 0.05);
    p.capsule(cx - 6, 100 + b, 5.5, cx - 26, 88 + b, 5, skin, 0.08);
    p.ellipse(cx - 31, 85 + b, 6.5, 5, skin, 0.18);
    for (let i = 0; i < 4; i++) p.rect(cx - 37 + i * 3, 82 + i + b, 1, 5, skin[1]);
  } else {
    p.capsule(cx + 37, 108, 6.5, cx + 41, 128, 5, skin, -0.05);
    p.ellipse(cx + 42, 130, 6.5, 4.5, skin);
  }
  p.capsule(cx + 30, 86 + b, 10, cx + 37, 106, 8, BLUE, -0.05);
  for (let i = 0; i < 9; i++) p.rect(cx - 20 + hash(i, 41) * 40, 84 + hash(i, 42) * 34, 2, 1 + (i % 2), i % 3 ? PAPER[4] : YELLOW[3]);
  head(p, cx, 48 + b, KEREM, mood, t, talking);
}

/** Miriam sitzt schief auf der Liege, das Gewicht auf der linken Seite. */
export function drawMiriam(p: Pix, mood: Mood, t: number, talking: boolean, healed = false): void {
  drawRoom(p);
  const cx = 168;
  const b = Math.round(Math.sin(t * 1.8));
  const lean = healed ? 0 : 7;
  const skin = MIRIAM.skin;
  couch(p);
  for (const s of [1, -1]) {
    // Das rechte Bein (links im Bild) streckt sie von sich, um den Nerv zu entlasten.
    const x = cx + s * 16 - (s < 0 && !healed ? 8 : 0);
    p.capsule(x, 144, 11, x + s * 2, 182, 8, GREY, s > 0 ? -0.1 : 0);
    p.capsule(x + s * 2, 191, 7, x + s * 6, 196, 7.5, YELLOW);
    p.capsule(cx + s * 11, 128, 14, x, 143, 12.5, GREY, s > 0 ? -0.05 : 0.05);
  }
  p.capsule(cx - 16 + lean, 84 + b, 12, cx - 11, 122, 13, LEAF);
  p.capsule(cx + 16 + lean, 84 + b, 12, cx + 11, 122, 13, LEAF);
  p.capsule(cx + lean, 88 + b, 18, cx, 120, 18, LEAF, 0.05);
  p.ellipse(cx + lean, 72 + b, 12, 7, LEAF, -0.25);
  if (healed) {
    // Beide Fäuste hoch: Kreuzheben klappt wieder
    for (const s of [1, -1]) {
      p.capsule(cx + s * 38, 96 + b, 6, cx + s * 40, 70 + b, 5, skin, s > 0 ? -0.05 : 0.05);
      p.ellipse(cx + s * 40, 64 + b, 6, 6.5, skin, 0.12);
      p.capsule(cx + s * 27, 84 + b, 9, cx + s * 37, 96 + b, 7.5, LEAF, s > 0 ? -0.05 : 0.05);
    }
  } else {
    const hold = mood === 'schmerz' || mood === 'sorge';
    // Rechte Hand am unteren Rücken oder am Oberschenkel, links stützt sie sich ab
    if (hold) p.capsule(cx - 31, 104, 6, cx - 18, 118, 5.5, skin, 0.02);
    else {
      p.capsule(cx - 30, 106, 6, cx - 22, 128, 5, skin, 0.05);
      p.ellipse(cx - 21, 131, 6.5, 4.5, skin, 0.12);
    }
    p.capsule(cx - 24 + lean, 86 + b, 9, cx - 31, 104, 7.5, LEAF);
    p.capsule(cx + 40, 108, 6, cx + 47, 127, 5, skin, -0.05);
    p.ellipse(cx + 48, 130, 6.5, 4.5, skin);
    p.capsule(cx + 27 + lean, 86 + b, 9, cx + 40, 106, 7.5, LEAF, -0.05);
  }
  head(p, cx + lean * 1.4, 48 + b, MIRIAM, mood, t, talking);
}

/** Ulla sitzt auf der Kante, beide Beine taub und schwer. */
export function drawUlla(p: Pix, mood: Mood, t: number, talking: boolean, healed = false): void {
  drawRoom(p);
  const cx = 168;
  const b = Math.round(Math.sin(t * 1.8));
  couch(p);
  for (const s of [1, -1]) {
    const x = cx + s * 17;
    p.capsule(x, 144, 11, x + s * 2, 182, 8.5, BLUE, s > 0 ? -0.1 : 0);
    p.capsule(x + s * 2, 191, 7, x + s * 5, 196, 8, GREY);
    p.capsule(cx + s * 11, 128, 14, x, 143, 13, BLUE, s > 0 ? -0.05 : 0.05);
  }
  p.capsule(cx - 18, 85 + b, 13, cx - 13, 122, 14, YELLOW);
  p.capsule(cx + 18, 85 + b, 13, cx + 13, 122, 14, YELLOW);
  p.capsule(cx, 88 + b, 20, cx, 120, 20, YELLOW, 0.04);
  p.ellipse(cx, 72 + b, 13, 7, YELLOW, -0.25);
  // Posthorn auf der Brust
  p.ellipse(cx + 12, 94 + b, 4, 3.5, GREY);
  p.ellipse(cx + 12, 94 + b, 1.8, 1.5, YELLOW);
  p.rect(cx + 15, 91 + b, 4, 2, GREY[1]);
  const rub = !healed && mood !== 'froh' ? Math.round(Math.sin(t * 2.4) * 3) : 0;
  for (const s of [1, -1]) {
    const wave = healed && s > 0;
    const [ex, ey, hx, hy] = wave ? [cx + 38, 96, cx + 44 + Math.round(Math.sin(t * 6) * 3), 66] : [cx + s * 37, 108, cx + s * 22, 134 + rub];
    p.capsule(ex, ey, 6.5, hx, hy, 5, SKIN[0], s > 0 ? -0.05 : 0.05);
    p.ellipse(hx, hy + (wave ? -5 : 1), 6.5, wave ? 6.5 : 4.5, SKIN[0], 0.12);
    p.capsule(cx + s * 29, 86 + b, 9.5, ex, ey, 7.5, YELLOW, s > 0 ? -0.05 : 0.05);
  }
  head(p, cx, 48 + b, ULLA, mood, t, talking);
}

/** Blaulicht vor dem Fenster. level 0: nichts, 1: weit weg, 2: der Wagen steht da. */
export function drawRescue(p: Pix, t: number, level: number): void {
  const flash = Math.floor(t * 5) % 2 === 0;
  if (level === 0) {
    // Hörer in der Ecke: Es klingelt noch.
    p.rect(304, 2, 4, 9, INK);
    p.rect(286, 10, 24, 38, INK);
    if (flash) for (const r of [8, 13]) for (let a = -0.7; a <= 0.7; a += 0.06) p.set(Math.round(284 - Math.cos(a) * r), Math.round(24 + Math.sin(a) * r), INK);
    p.rect(288, 12, 20, 34, flash ? LEAF[4] : LEAF[3]);
    for (let i = 0; i < 9; i++) p.rect(291 + (i % 3) * 5, 26 + Math.floor(i / 3) * 5, 3, 3, INK);
    p.rect(291, 15, 13, 6, PAPER[4]);
    return;
  }
  if (level > 1) {
    p.rect(27, 50, 58, 24, INK);
    p.rect(28, 51, 56, 21, PAPER[4]);
    p.rect(28, 62, 56, 4, RED[3]);
    p.rect(68, 54, 13, 7, SKY[0]);
    p.rect(40, 52, 3, 9, RED[2]);
    p.rect(37, 55, 9, 3, RED[2]);
    for (const x of [39, 73]) {
      p.ellipse(x, 74, 5, 4.5, [INK, INK]);
      p.ellipse(x, 74, 2, 2, STEEL);
    }
    p.rect(58, 47, 10, 4, flash ? BLUE[4] : BLUE[1]);
    p.rect(59, 23, 3, 56, PAPER[4]);
  }
  if (flash) for (let y = 23; y < 79; y++) for (let x = 23; x < 97; x++) if ((x + y) % 2 === 0) p.set(x, y, BLUE[level > 1 ? 4 : 3]);
}

/** Kollegin Lena steht im Türrahmen. */
export function drawLena(p: Pix, mood: Mood, t: number, talking: boolean): void {
  drawRoom(p);
  const cx = 160;
  const b = Math.round(Math.sin(t * 1.6));
  p.capsule(cx - 26, 122 + b, 16, cx - 22, 200, 20, SCRUB);
  p.capsule(cx + 26, 122 + b, 16, cx + 22, 200, 20, SCRUB, -0.08);
  p.capsule(cx, 122 + b, 22, cx, 200, 26, SCRUB, 0.05);
  p.capsule(cx - 40, 128 + b, 12, cx - 50, 214, 11, SCRUB);
  p.capsule(cx + 40, 128 + b, 12, cx + 48, 176, 11, SCRUB, -0.1);
  head(p, cx, 72 + b, LENA, mood, t, talking);
  p.poly([[cx - 11, 104 + b], [cx, 120 + b], [cx + 11, 104 + b], [cx + 15, 106 + b], [cx, 126 + b], [cx - 15, 106 + b]], SCRUB[4]);
  // Klemmbrett
  p.rect(cx + 14, 142, 36, 46, INK);
  p.rect(cx + 16, 144, 32, 42, WOOD[3]);
  p.rect(cx + 18, 150, 28, 34, PAPER[4]);
  p.rect(cx + 26, 141, 12, 6, STEEL[3]);
  for (let i = 0; i < 5; i++) p.rect(cx + 21, 155 + i * 5, 20 - (i % 3) * 4, 1, TEAL[3]);
  p.capsule(cx + 46, 178, 7, cx + 20, 182, 5, SKIN[0]);
}

/** Jonas klein in der Ecke, damit man die Reaktion beim Testen sieht. */
export function drawFaceInset(p: Pix, mood: Mood, t: number): void {
  const f = new Pix(60, 60);
  f.rect(0, 0, 60, 60, SCRUB[1]);
  f.capsule(30, 66, 22, 30, 70, 22, RED);
  head(f, 30, 30, JONAS, mood, t, false);
  p.rect(STAGE_W - 66, 4, 62, 62, INK);
  p.blit(f, STAGE_W - 65, 5);
}
