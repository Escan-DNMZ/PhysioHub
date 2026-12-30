import { BLUE, GREY, INK, LEAF, PAPER, PINK, RED, SCRUB, SKIN, STEEL, YELLOW } from './palette';
import { hex, Pix, ramp, type Ramp } from './pix';

export interface Look {
  skin: Ramp;
  hair: Ramp;
  shirt: Ramp;
  pants: Ramp;
  long?: boolean;
  beard?: boolean;
  band?: number;
}
const DARK = ramp('#140f14', '#261c22', '#3d2c30', '#584042');
const BROWN = ramp('#2e1a14', '#4c2c1e', '#70442a', '#99663c');
const BLOND = ramp('#7a5420', '#a87c30', '#d0a548', '#efd07a');

/** 0 = du, 1–5 = Leute im Studio, ab 6 Patienten. */
export const LOOKS: Look[] = [
  { skin: SKIN[2], hair: BROWN, shirt: SCRUB, pants: ramp('#101c26', '#1a2c3a', '#294454', '#3d6072') },
  { skin: SKIN[2], hair: DARK, shirt: GREY, pants: BLUE, beard: true },
  { skin: SKIN[0], hair: BLOND, shirt: PINK, pants: GREY, long: true },
  { skin: SKIN[1], hair: DARK, shirt: YELLOW, pants: GREY },
  { skin: SKIN[2], hair: DARK, shirt: LEAF, pants: PINK, long: true, band: hex('#fbe08e') },
  { skin: SKIN[0], hair: RED, shirt: SCRUB, pants: PAPER, long: true },
  { skin: SKIN[0], hair: DARK, shirt: RED, pants: GREY },
  { skin: SKIN[2], hair: DARK, shirt: BLUE, pants: PAPER, beard: true },
  { skin: SKIN[1], hair: DARK, shirt: LEAF, pants: GREY, long: true },
  { skin: SKIN[0], hair: GREY, shirt: YELLOW, pants: BLUE },
];

export type Dir = 'down' | 'up' | 'left' | 'right';
export interface Pose {
  dir: Dir;
  /** Gangphase in Bildern, 0..3 */
  step: number;
  crouch?: number;
  arms?: 'normal' | 'up' | 'front' | 'low';
  limp?: boolean;
  /** Rechter Arm seitlich angehoben, 0..1 von hängend bis senkrecht. Nur von vorn. */
  raise?: number;
}

export const SPRITE_W = 26;
export const SPRITE_H = 38;

/** Figur von schräg oben. Füße stehen mittig auf der Unterkante. */
export function drawPerson(look: Look, pose: Pose): Pix {
  const p = new Pix(SPRITE_W, SPRITE_H);
  const cx = 13;
  const floor = SPRITE_H - 3;
  const side = pose.dir === 'left' || pose.dir === 'right';
  const back = pose.dir === 'up';
  const crouch = pose.crouch ?? 0;
  const swing = [0, 1, 0, -1][pose.step & 3];
  const bob = pose.step & 1 ? 1 : 0;
  const hip = floor - 9 + crouch - bob;
  const chest = hip - 7;
  const head = chest - 9;
  const shoe = ramp('#1a1f28', '#e8eeee', '#ffffff');
  const lift = pose.limp ? 1 : 2;

  if (look.long && !back) p.ellipse(cx - (side ? 2 : 0), head + 4, side ? 4.6 : 6.4, 7.4, look.hair, -0.18);

  // Beine
  const leg = (x: number, dx: number, up: number) => {
    p.capsule(x, hip, 2.6, x + dx, floor - 2 - up, 2, look.pants);
    p.rect(x + dx - 2, floor - 1 - up, side ? 5 : 4, 2, shoe[1]);
  };
  const spread = crouch ? 2 : 0;
  if (side) {
    leg(cx, -swing * 3, swing < 0 ? lift : 0);
    leg(cx, swing * 3, swing > 0 ? lift : 0);
  } else {
    leg(cx - 3 - spread, 0, swing > 0 ? lift : 0);
    leg(cx + 3 + spread, 0, swing < 0 ? lift : 0);
  }

  // Hinterer Arm in der Seitenansicht
  const hand = (x: number, y: number) => p.ellipse(x, y, 1.7, 1.7, look.skin, 0.1);
  if (side && (pose.arms ?? 'normal') === 'normal') {
    p.capsule(cx + 1, chest, 1.8, cx - swing * -3, hip - 1, 1.6, look.shirt, -0.2);
    hand(cx + swing * 3, hip);
  }

  // Rumpf
  if (side) p.capsule(cx, chest, 4.4, cx, hip - 1, 3.6, look.shirt);
  else {
    p.capsule(cx - 2.2, chest, 4, cx - 1.4, hip - 1, 3.4, look.shirt);
    p.capsule(cx + 2.2, chest, 4, cx + 1.4, hip - 1, 3.4, look.shirt);
  }

  // Arme
  const arms = pose.arms ?? 'normal';
  if (arms === 'normal') {
    if (side) {
      p.capsule(cx, chest, 2, cx - swing * 3, hip - 1, 1.6, look.shirt, 0.1);
      hand(cx - swing * 3, hip);
    } else {
      const a = (pose.raise ?? 0) * Math.PI;
      const tip = [cx - 6.5 - Math.sin(a) * 9, chest + Math.cos(a) * (hip - 2 - chest + (a ? 3 : 0))];
      p.capsule(cx - 6, chest, 2, tip[0], tip[1], 1.6, look.shirt);
      p.capsule(cx + 6, chest, 2, cx + 6.5, hip - 2, 1.6, look.shirt);
      hand(tip[0] - (a ? 1 : 0), a ? tip[1] : hip - 1 + swing);
      hand(cx + 6.5, hip - 1 - swing);
    }
  } else {
    const dy = arms === 'up' ? -5 : arms === 'front' ? 2 : 8;
    const dx = arms === 'low' ? 5 : 7;
    p.capsule(cx - 6, chest, 2, cx - dx, chest + dy, 1.6, look.skin);
    p.capsule(cx + 6, chest, 2, cx + dx, chest + dy, 1.6, look.skin);
  }

  // Kopf
  p.ellipse(cx, head + 1, 5, 5.2, back ? look.hair : look.skin, side ? 0.28 : 0.12);
  if (!back) {
    if (side) {
      p.rect(cx + 2, head + 1, 1, 2, INK);
      p.ellipse(cx - 2, head - 1, 4, 4.4, look.hair);
      p.rect(cx - 1, head - 4, 5, 2, look.hair[2]);
      if (look.beard) p.rect(cx, head + 4, 4, 2, look.hair[1]);
    } else {
      p.rect(cx - 3, head + 1, 1, 2, INK);
      p.rect(cx + 2, head + 1, 1, 2, INK);
      p.rect(cx - 5, head - 3, 10, 3, (x, y) => p.tone(x, y, 0.7 - (y - head + 3) * 0.12, look.hair));
      p.rect(cx - 5, head - 1, 1, 3, look.hair[1]);
      p.rect(cx + 4, head - 1, 1, 3, look.hair[1]);
      p.ellipse(cx, head - 3, 4.6, 2.4, look.hair, 0.15);
      if (look.beard) p.rect(cx - 3, head + 4, 6, 2, look.hair[1]);
      else p.rect(cx - 1, head + 4, 2, 1, look.skin[1]);
    }
  } else if (look.long) p.ellipse(cx, head + 6, 2.6, 5, look.hair, -0.05);
  if (look.band) p.rect(cx - 5, head - 2, 10, 1, look.band);
  p.outline(INK);
  if (pose.dir !== 'left') return p;
  const f = new Pix(SPRITE_W, SPRITE_H);
  f.blit(p, 0, 0, true);
  return f;
}

/** Liegende Figur beim Bankdrücken, Kopf oben. */
export function drawBenchPresser(look: Look, push: number): Pix {
  const p = new Pix(48, 44);
  const cx = 24;
  p.capsule(cx - 3, 28, 2.6, cx - 6, 38, 2.2, look.pants);
  p.capsule(cx + 3, 28, 2.6, cx + 6, 38, 2.2, look.pants);
  p.capsule(cx, 18, 5, cx, 27, 4, look.shirt);
  p.ellipse(cx, 9, 5, 5, look.hair, -0.1);
  p.ellipse(cx, 11, 4, 4, look.skin);
  p.rect(cx - 2, 11, 1, 1, INK);
  p.rect(cx + 2, 11, 1, 1, INK);
  const y = 18 - push;
  p.capsule(cx - 5, 18, 2, cx - 8, y, 1.7, look.skin);
  p.capsule(cx + 5, 18, 2, cx + 8, y, 1.7, look.skin);
  p.outline(INK);
  barbell(p, cx, y, 20, 5);
  return p;
}

export function barbell(p: Pix, cx: number, y: number, half: number, plate: number): void {
  p.rect(cx - half, y, half * 2, 2, (x, yy) => (yy === Math.floor(y) ? STEEL[4] : STEEL[2]) + 0 * x);
  for (const s of [-1, 1]) {
    const x = cx + s * (half - 4);
    p.rect(x - 1, y - plate, 3, plate * 2 + 2, INK);
    p.rect(x, y - plate + 1, 1, plate * 2, RED[2]);
    p.rect(x + s * 3 - 1, y - plate + 2, 2, plate * 2 - 2, INK);
  }
}
