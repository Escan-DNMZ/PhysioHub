import { describe, expect, it } from 'vitest';
import { gradeHold, gradeWatch } from '../src/minigames/drag';
import { knieVkb } from '../src/cases/knie-vkb';

const game = (id: string) => knieVkb.tests.find((t) => t.id === id)!.game;
const lachman = game('lachman') as Parameters<typeof gradeHold>[0];
const ottawa = game('ottawa') as Parameters<typeof gradeHold>[0];
const mcm = game('mcmurray') as Parameters<typeof gradeWatch>[0];
const slr = game('lasegue') as Parameters<typeof gradeWatch>[0];

describe('gradeHold', () => {
  it('right grips and direction, any order', () => {
    expect(gradeHold(lachman, ['femur', 'tibia'], 3, -40)).toBe(true);
    expect(gradeHold(lachman, ['tibia', 'femur'], 0, -20)).toBe(true);
  });
  it('wrong direction, wrong grip, extra grip, tiny movement', () => {
    expect(gradeHold(lachman, ['femur', 'tibia'], 0, 40)).toBe(false);
    expect(gradeHold(lachman, ['femur', 'tibia'], 40, -10)).toBe(false);
    expect(gradeHold(lachman, ['femur', 'fuss'], 0, -40)).toBe(false);
    expect(gradeHold(lachman, ['femur', 'tibia', 'fuss'], 0, -40)).toBe(false);
    expect(gradeHold(lachman, ['femur', 'tibia'], 0, -5)).toBe(false);
  });
  it('palpation needs only the points', () => {
    expect(gradeHold(ottawa, ['fibula', 'patella'], 0, 0)).toBe(true);
    expect(gradeHold(ottawa, ['femur', 'patella'], 0, 0)).toBe(false);
  });
});
describe('gradeWatch', () => {
  it('stop within 10 degrees of the reaction', () => {
    expect(gradeWatch(mcm, 95)).toBe(true);
    expect(gradeWatch(mcm, 105)).toBe(true);
    expect(gradeWatch(mcm, 106)).toBe(false);
    expect(gradeWatch(mcm, 80)).toBe(false);
  });
  it('without a reaction the full range is needed', () => {
    expect(gradeWatch(slr, 80)).toBe(true);
    expect(gradeWatch(slr, 60)).toBe(false);
  });
});
