import { MAP, ROOM, TILE, type MapObject } from '../world/map';
import { BLUE, BONE, GREY, INK, LEAF, PAPER, PINK, RED, SCRUB, STEEL, TEAL, WHITE, WOOD, YELLOW } from './palette';
import { hash, hex, noise, Pix, ramp } from './pix';
import { barbell } from './people';

const FLOOR = ramp('#33505a', '#3b5a63', '#40616a', '#587c84');
const WALL = ramp('#7fa79b', '#a3c6b6', '#c3ddcc', '#dcefe0');
const SKY = ramp('#6fb7dd', '#a2d2ff', '#d4ecff', '#ffffff');
const LINO = ramp('#a97c54', '#bd8f62', '#cda276', '#dab58b');

const FONT: Record<string, string[]> = {
  P: ['###', '#.#', '###', '#..', '#..'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  Y: ['#.#', '#.#', '###', '.#.', '.#.'],
  S: ['###', '#..', '###', '..#', '###'],
  I: ['#', '#', '#', '#', '#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
};
function sign(p: Pix, text: string, x: number, y: number, c: number): void {
  for (const ch of text) {
    const g = FONT[ch];
    g.forEach((row, j) => [...row].forEach((b, i) => b === '#' && p.set(x + i, y + j, c)));
    x += g[0].length + 1;
  }
}

function windowAt(p: Pix, x: number, y: number, w: number, h: number): void {
  p.rect(x - 2, y - 2, w + 4, h + 4, INK);
  p.rect(x - 1, y - 1, w + 2, h + 2, PAPER[3]);
  p.rect(x, y, w, h, (i, j) => p.tone(i, j, 0.15 + (j - y) / h, SKY));
  p.ellipse(x + w * 0.3, y + 5, 6, 2, [SKY[3], SKY[3]]);
  p.rect(x, y, w, h, (i, j) => {
    const top = y + h - 7 - 4 * noise(i / 7, 3, x) - 2 * noise(i / 3, 9);
    return j > top ? p.tone(i, j, 0.75 - (j - top) * 0.07 + hash(i, j) * 0.2, LEAF) : p.get(i, j);
  });
  p.rect(x + (w >> 1), y, 2, h, PAPER[3]);
}

/** Boden, Wände und alles, was immer hinter den Figuren liegt. */
export function drawBackground(): HTMLCanvasElement {
  const p = new Pix(MAP.w * TILE, MAP.h * TILE);
  // Gummiboden mit Sprenkeln
  p.rect(0, 0, p.w, p.h, (x, y) => {
    if (x % 32 === 0 || y % 32 === 0) return FLOOR[0];
    const h = hash(x, y);
    if (h > 0.985) return h > 0.993 ? BLUE[3] : FLOOR[3];
    return FLOOR[hash(x >> 1, y >> 1, 3) > 0.93 ? 1 : 2];
  });
  // Holzboden im Behandlungsraum
  const rx = (ROOM.x0 + 1) * TILE;
  p.rect(rx, 32, p.w - rx - 8, ROOM.y1 * TILE - 32, (x, y) => {
    const row = Math.floor(y / 8);
    if (y % 8 === 7 || (x + row * 37) % 48 === 0) return LINO[0];
    return LINO[1 + Math.floor(hash(Math.floor((x + row * 37) / 48), row) * 2.2) - (hash(x >> 3, y, 4) > 0.86 ? 1 : 0)];
  });
  // Laufbahn mit Linien unten
  p.rect(8, 284, p.w - 16, 20, (x, y) => (y === 284 || y === 303 || y === 293 ? PAPER[2] : p.tone(x, y, 0.45 + hash(x, y) * 0.15, RED)));

  // Rückwand
  p.rect(0, 0, p.w, 32, (x, y) => (y < 5 ? TEAL[3] : y === 5 ? INK : y > 28 ? TEAL[2] : y > 21 && x < ROOM.x0 * TILE ? p.tone(x, y, 0.5, RED, 0.3) : p.tone(x, y, 0.85 - y / 60, WALL)));
  p.rect(0, 32, p.w, 4, (x, y) => (p.get(x, y) === LINO[2] ? LINO[0] : FLOOR[0]));
  windowAt(p, 60, 9, 40, 14);
  windowAt(p, 124, 9, 40, 14);
  // Spiegel hinter der Plattform
  p.rect(186, 7, 92, 22, INK);
  p.rect(187, 8, 90, 20, (x, y) => ((x + y) % 34 < 7 ? PAPER[2] : hex('#8fb8bd')));
  windowAt(p, 400, 9, 34, 14);
  // Anatomieposter
  p.rect(348, 8, 16, 20, INK);
  p.rect(349, 9, 14, 18, PAPER[3]);
  p.ellipse(356, 13, 2, 2, RED);
  p.capsule(356, 17, 3, 356, 20, 2, RED);
  p.rect(354, 21, 1, 5, RED[2]);
  p.rect(357, 21, 1, 5, RED[2]);

  // Seitenwände
  p.rect(0, 0, 8, p.h, (x) => (x === 7 ? INK : TEAL[3]));
  p.rect(p.w - 8, 0, 8, p.h, (x) => (x === p.w - 8 ? INK : TEAL[3]));
  p.rect(0, p.h - 12, p.w, 12, (_, y) => (y === p.h - 12 ? INK : TEAL[3]));
  p.rect(208, p.h - 12, 48, 12, (x, y) => (y < p.h - 9 ? YELLOW[2] : x % 8 < 4 ? GREY[1] : GREY[0]));
  // Wand zwischen Studio und Raum
  const wx = ROOM.x0 * TILE;
  p.rect(wx + 3, 0, 10, ROOM.y1 * TILE + 8, (x) => (x === wx + 3 || x === wx + 12 ? INK : TEAL[3]));

  for (const o of MAP.objects) if (o.flat) drawFlat(p, o);
  return p.toCanvas();
}

function drawFlat(p: Pix, o: MapObject): void {
  const x = o.x * TILE;
  const y = o.y * TILE;
  const w = o.w * TILE;
  const h = o.h * TILE;
  if (o.kind === 'plattform') {
    p.rect(x, y, w, h, INK);
    p.rect(x + 1, y + 1, w - 2, h - 2, (i, j) => {
      const mid = i > x + 18 && i < x + w - 18;
      return mid ? p.tone(i, j, 0.5 + noise(i / 3, j / 20) * 0.35 - (i % 12 === 0 ? 0.3 : 0), WOOD) : p.tone(i, j, 0.25 + hash(i, j) * 0.2, GREY);
    });
  } else {
    for (let k = 0; k < 2; k++) {
      const c = [SCRUB, PINK][k];
      p.rect(x + 2 + k * 32, y + 2, 26, h - 4, INK);
      p.rect(x + 3 + k * 32, y + 3, 24, h - 6, (i, j) => p.tone(i, j, 0.55 + ((j >> 2) & 1) * 0.1, c, 0.4));
    }
  }
}

/** Vordere Wand des Behandlungsraums, wird nach Tiefe sortiert gezeichnet. */
export function drawRoomFront(): Pix {
  const w = (MAP.w - ROOM.x0) * TILE;
  const p = new Pix(w, 28);
  const [d0, d1] = [(ROOM.door[0] - ROOM.x0) * TILE, (ROOM.door[1] - ROOM.x0 + 1) * TILE];
  for (const [a, b] of [[3, d0], [d1, w - 7]]) {
    p.rect(a, 0, b - a, 28, INK);
    p.rect(a + 1, 1, b - a - 2, 6, TEAL[3]);
    p.rect(a + 1, 8, b - a - 2, 19, (x, y) => (y > 24 ? TEAL[2] : p.tone(x, y, 0.95 - y / 50, WALL)));
  }
  // Schild und Glasstreifen
  p.rect(12, 10, 34, 11, INK);
  p.rect(13, 11, 32, 9, RED[2]);
  sign(p, 'PHYSIO', 18, 13, WHITE);
  p.rect(d1 + 8, 10, 60, 12, INK);
  p.rect(d1 + 9, 11, 58, 10, (x, y) => ((x + y) % 22 < 5 ? PAPER[3] : hex('#9cc7c6')));
  return p;
}

/** Gegenstände als eigene Bilder. dy = wie weit sie über ihr Feld ragen. */
export function drawObject(o: MapObject): { pix: Pix; rise: number } {
  const w = o.w * TILE;
  const h = o.h * TILE;
  const make = (rise: number) => new Pix(w, h + rise);
  let rise = 0;
  let p: Pix;
  switch (o.kind) {
    case 'rack': {
      rise = 26;
      p = make(rise);
      for (const x of [4, w - 8]) {
        p.rect(x, 2, 4, h + rise - 6, (i) => (i === x ? STEEL[3] : STEEL[1]));
        for (let y = 6; y < h + rise - 8; y += 4) p.set(x + 2, y, INK);
        p.rect(x - 3, h + rise - 6, 10, 3, STEEL[1]);
      }
      p.rect(4, 2, w - 8, 3, (_, y) => (y === 2 ? RED[3] : RED[2]));
      p.outline(INK);
      break;
    }
    case 'bench': {
      rise = 14;
      p = make(rise);
      for (const x of [6, w - 9]) p.rect(x, 2, 3, 20, STEEL[2]);
      p.rect(w / 2 - 6, 8, 12, h + rise - 14, (x, y) => p.tone(x, y, 0.4 + (x - w / 2 + 6) * -0.02, RED));
      p.rect(w / 2 - 4, h + rise - 6, 2, 4, STEEL[1]);
      p.rect(w / 2 + 2, h + rise - 6, 2, 4, STEEL[1]);
      p.outline(INK);
      break;
    }
    case 'hanteln': {
      rise = 10;
      p = make(rise);
      p.rect(1, 6, w - 2, 5, GREY[1]);
      p.rect(1, 15, w - 2, 6, GREY[1]);
      p.rect(3, 6, 3, 18, STEEL[1]);
      p.rect(w - 6, 6, 3, 18, STEEL[1]);
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < 6; i++) {
          const x = 4 + i * 10;
          const y = 3 + r * 9;
          const s = 2 + (i >> 1);
          p.rect(x, y + 4 - s, 3, s * 2, INK);
          p.rect(x + 5, y + 4 - s, 3, s * 2, INK);
          p.rect(x + 1, y + 4 - s, 1, s * 2 - 1, [BLUE, RED, YELLOW][(i + r) % 3][3]);
          p.rect(x + 3, y + 3, 2, 2, STEEL[4]);
        }
      p.outline(INK);
      break;
    }
    case 'kettlebells': {
      p = make(0);
      [RED, YELLOW, BLUE].forEach((c, i) => {
        p.ellipse(6 + i * 10, 11, 4, 3.6, c);
        p.rect(4 + i * 10, 4, 5, 1, STEEL[2]);
        p.rect(3 + i * 10, 5, 1, 3, STEEL[2]);
        p.rect(9 + i * 10, 5, 1, 3, STEEL[2]);
      });
      p.outline(INK);
      break;
    }
    case 'boxen': {
      rise = 14;
      p = make(rise);
      const box = (x: number, y: number, bw: number, bh: number) => {
        p.rect(x, y, bw, bh, INK);
        p.rect(x + 1, y + 1, bw - 2, 5, WOOD[4]);
        p.rect(x + 1, y + 6, bw - 2, bh - 7, (i, j) => p.tone(i, j, 0.55 + noise(i / 9, j / 2) * 0.2, WOOD));
        p.rect(x + bw / 2 - 3, y + 11, 6, 2, WOOD[0]);
      };
      box(12, 2, 20, 26);
      box(0, 11, 17, 18);
      break;
    }
    case 'laufband': {
      rise = 14;
      p = make(rise);
      p.rect(3, 14, w - 6, h - 4, INK);
      p.rect(4, 15, w - 8, h - 6, GREY[2]);
      p.rect(7, 16, w - 14, h - 8, GREY[0]);
      p.rect(5, 2, 2, 20, STEEL[2]);
      p.rect(w - 7, 2, 2, 20, STEEL[2]);
      p.rect(5, 0, w - 10, 7, INK);
      p.rect(7, 1, w - 14, 4, SCRUB[4]);
      p.rect(9, 2, 5, 1, WHITE);
      break;
    }
    case 'theke': {
      rise = 8;
      p = make(rise);
      p.rect(0, 0, w, h + rise - 1, INK);
      p.rect(1, 1, w - 2, 7, (x, y) => p.tone(x, y, 0.85 - y * 0.04, WOOD));
      p.rect(1, 9, w - 2, h + rise - 11, (x, y) => (x % 12 === 0 ? TEAL[1] : p.tone(x, y, 0.6, SCRUB, 0.3)));
      p.rect(10, 0, 12, 5, INK);
      p.rect(11, 0, 10, 4, BLUE[4]);
      p.ellipse(74, 3, 3, 2.6, LEAF);
      p.rect(60, 1, 4, 4, PAPER[4]);
      break;
    }
    case 'pflanze': {
      rise = 14;
      p = make(rise);
      for (const [x, y] of [[4, 8], [12, 7], [8, 3], [6, 12], [11, 13]]) p.ellipse(x, y, 4, 4.5, LEAF);
      p.rect(3, 18, 10, 3, WOOD[3]);
      p.poly([[4, 21], [12, 21], [11, 29], [5, 29]], (x, y) => p.tone(x, y, 0.75 - (x - 4) * 0.06, WOOD));
      p.outline(INK);
      break;
    }
    case 'spender': {
      rise = 14;
      p = make(rise);
      p.rect(3, 9, 10, 19, PAPER[3]);
      p.rect(11, 9, 2, 19, PAPER[1]);
      p.ellipse(8, 5, 4.5, 5, BLUE, 0.2);
      p.rect(5, 13, 2, 2, RED[2]);
      p.rect(9, 13, 2, 2, BLUE[2]);
      p.outline(INK);
      break;
    }
    case 'liege': {
      rise = 6;
      p = make(rise);
      for (const x of [5, w - 8]) p.rect(x, 12, 3, 9, STEEL[2]);
      p.rect(1, 3, w - 2, 10, (x, y) => p.tone(x, y, y < 9 ? 0.75 : 0.3, SCRUB, 0.4));
      p.rect(3, 4, 9, 5, PAPER[4]);
      p.rect(16, 4, 26, 5, PAPER[3]);
      p.outline(INK);
      break;
    }
    case 'skelett': {
      rise = 22;
      p = make(rise);
      p.rect(8, 6, 1, 28, STEEL[2]);
      p.rect(4, 34, 9, 2, STEEL[1]);
      p.ellipse(8, 5, 3.4, 3.6, BONE, 0.2);
      p.set(7, 5, INK);
      p.set(10, 5, INK);
      for (let i = 0; i < 4; i++) p.rect(5, 11 + i * 2, 7, 1, BONE[3]);
      p.rect(5, 20, 7, 2, BONE[3]);
      p.rect(6, 22, 1, 10, BONE[4]);
      p.rect(10, 22, 1, 10, BONE[4]);
      p.rect(3, 11, 1, 9, BONE[4]);
      p.rect(13, 11, 1, 9, BONE[4]);
      p.outline(INK);
      break;
    }
    case 'tisch': {
      rise = 12;
      p = make(rise);
      p.rect(1, 10, w - 2, 7, (x, y) => p.tone(x, y, 0.7, WOOD));
      p.rect(2, 17, w - 4, 8, WOOD[1]);
      p.rect(8, 1, 14, 10, INK);
      p.rect(9, 2, 12, 7, BLUE[3]);
      p.rect(10, 4, 6, 1, WHITE);
      p.rect(25, 12, 5, 3, PAPER[4]);
      p.outline(INK);
      break;
    }
    case 'regal': {
      rise = 14;
      p = make(rise);
      p.rect(1, 1, w - 2, h + rise - 3, WOOD[1]);
      for (let r = 0; r < 2; r++) {
        p.rect(3, 3 + r * 12, w - 6, 9, WOOD[0]);
        for (let i = 0; i < 8; i++) p.rect(4 + i * 3, 4 + r * 12 + (hash(i, r) > 0.6 ? 1 : 0), 2, 8, [RED, BLUE, YELLOW, SCRUB, PAPER][Math.floor(hash(i, r, 7) * 5)][3]);
      }
      p.outline(INK);
      break;
    }
    default:
      p = make(0);
  }
  return { pix: p, rise };
}

export function drawBarbell(half: number, plate: number): Pix {
  const p = new Pix(half * 2 + 4, plate * 2 + 6);
  barbell(p, half + 2, plate + 1, half, plate);
  return p;
}
