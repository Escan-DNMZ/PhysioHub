import type { Point } from './path';

export type ObjectKind =
  | 'rack' | 'bench' | 'plattform' | 'boxen' | 'laufband' | 'theke' | 'hanteln' | 'pflanze'
  | 'liege' | 'skelett' | 'tisch' | 'matte' | 'kettlebells' | 'spender' | 'regal';

export interface MapObject extends Point {
  kind: ObjectKind;
  w: number;
  h: number;
  /** Begehbar, wird nur auf den Boden gezeichnet. */
  flat?: boolean;
}

export interface Athlete extends Point {
  id: string;
  name: string;
  act: 'squat' | 'bench' | 'deadlift' | 'run' | 'theke';
  look: number;
  /** Stimmlage in Hertz */
  voice: number;
  lines: string[];
}

const W = 30;
const H = 20;
export const TILE = 16;

/** Behandlungsraum: oben rechts, Tür in der unteren Wand. */
export const ROOM = { x0: 19, y0: 0, x1: 29, y1: 8, door: [23, 24] };

const objects: MapObject[] = [
  { kind: 'rack', x: 2, y: 3, w: 3, h: 2 },
  { kind: 'bench', x: 7, y: 3, w: 3, h: 2 },
  { kind: 'plattform', x: 12, y: 3, w: 5, h: 3, flat: true },
  { kind: 'hanteln', x: 2, y: 8, w: 4, h: 1 },
  { kind: 'kettlebells', x: 7, y: 8, w: 2, h: 1 },
  { kind: 'matte', x: 10, y: 9, w: 4, h: 3, flat: true },
  { kind: 'boxen', x: 15, y: 9, w: 2, h: 1 },
  { kind: 'laufband', x: 2, y: 14, w: 2, h: 3 },
  { kind: 'laufband', x: 5, y: 14, w: 2, h: 3 },
  { kind: 'laufband', x: 8, y: 14, w: 2, h: 3 },
  { kind: 'theke', x: 21, y: 14, w: 6, h: 1 },
  { kind: 'spender', x: 18, y: 10, w: 1, h: 1 },
  { kind: 'pflanze', x: 28, y: 10, w: 1, h: 1 },
  { kind: 'pflanze', x: 12, y: 17, w: 1, h: 1 },
  { kind: 'pflanze', x: 28, y: 18, w: 1, h: 1 },
  { kind: 'liege', x: 24, y: 4, w: 3, h: 1 },
  { kind: 'skelett', x: 28, y: 3, w: 1, h: 1 },
  { kind: 'tisch', x: 20, y: 3, w: 2, h: 1 },
  { kind: 'regal', x: 23, y: 2, w: 2, h: 1 },
];

const athletes: Athlete[] = [
  { id: 'mert', name: 'Mert', act: 'squat', look: 1, voice: 150, x: 3, y: 4, lines: ['Letzter Satz. Sagte ich vor drei Sätzen auch.', 'Knie dürfen über die Zehen, oder? Frage für einen Freund.', 'Ich hab gestern den Knall gehört. Dachte, mir ist die Hose gerissen.'] },
  { id: 'sofia', name: 'Sofia', act: 'bench', look: 2, voice: 290, x: 8, y: 4, lines: ['Kannst du kurz sichern? Also, seelisch.', 'Montag ist Brusttag. Gesetz.', 'Schultern hinten unten, ich weiß, ich weiß.'] },
  { id: 'bruno', name: 'Bruno', act: 'deadlift', look: 3, voice: 115, x: 14, y: 4, lines: ['Der Rücken ist gerade. Der Rest auch.', 'Atmen, anspannen, ziehen. Hast du mir beigebracht.'] },
  { id: 'ayla', name: 'Ayla', act: 'run', look: 4, voice: 310, x: 5, y: 15, lines: ['Noch zwei Minuten! Seit zehn Minuten!', 'Mein Physio sagt, Laufen ist gut fürs Knie. Moment, das bist ja du.'] },
  { id: 'lena', name: 'Lena', act: 'theke', look: 5, voice: 250, x: 24, y: 13, lines: ['Wenn du unsicher bist, frag nach Red Flags. Immer.', 'Ich bin im Nebenraum, falls du bei einem Fall eine zweite Meinung brauchst.', 'Kaffee ist fertig. Der Patient hoffentlich nicht.'] },
];

const blocked = new Uint8Array(W * H);
const block = (x: number, y: number) => (blocked[y * W + x] = 1);
for (let x = 0; x < W; x++) {
  block(x, 0);
  block(x, 1);
  block(x, H - 1);
}
for (let y = 0; y < H; y++) {
  block(0, y);
  block(W - 1, y);
}
for (let y = ROOM.y0; y <= ROOM.y1; y++) block(ROOM.x0, y);
for (let x = ROOM.x0; x <= ROOM.x1; x++) if (!ROOM.door.includes(x)) block(x, ROOM.y1);
for (const o of objects) {
  if (o.flat) continue;
  for (let y = o.y; y < o.y + o.h; y++) for (let x = o.x; x < o.x + o.w; x++) block(x, y);
}
for (const a of athletes) block(a.x, a.y);

export const MAP = {
  w: W,
  h: H,
  solid: (x: number, y: number) => x < 0 || y < 0 || x >= W || y >= H || blocked[y * W + x] === 1,
  objects,
  athletes,
  spawn: { x: 23, y: 10 } as Point,
  liege: { x: 25, y: 5 } as Point,
};
