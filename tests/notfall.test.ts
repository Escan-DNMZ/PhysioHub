import { describe, expect, it } from 'vitest';
import { cauda as c } from '../src/cases/cauda';
import { knieVkb } from '../src/cases/knie-vkb';
import { mistakes } from '../src/core/review';
import { createSession, type Snapshot } from '../src/core/session';

const right = (i: number) => c.phases[i].options.find((o) => o.correct)!.id;
const rescue = (s: ReturnType<typeof createSession>) => {
  s.decide('notfall');
  s.setHypothesis('cauda');
  c.phases.forEach((_, i) => s.treat(i, right(i), 0));
  return s;
};

describe('Notfall', () => {
  it('calling after the first alarm answer is a perfect run', () => {
    const s = createSession(c);
    s.ask('blase');
    rescue(s);
    expect(s.score()).toMatchObject({ total: 100, missedRedflags: [] });
    expect(mistakes(c, s)).toEqual([]);
  });
  it('calling without any alarm answer costs the questions', () => {
    const s = createSession(c);
    s.ask('ziel');
    rescue(s);
    expect(s.early).toBe(false);
    expect(s.score().missedRedflags).toEqual(['blase', 'schritt', 'kraft']);
    expect(s.score().total).toBe(55);
  });
  it('needless tests before the call cost points and get explained', () => {
    const s = createSession(c);
    s.ask('schritt');
    s.completeTest('psf', true);
    s.completeTest('thomas', true);
    rescue(s);
    expect(s.score().total).toBe(96);
    expect(mistakes(c, s).map((m) => m.topic)).toEqual(['t:thomas']);
  });
  it.each(['behandeln', 'abklaeren'] as const)('%s instead: failed, however good the rest was', (d) => {
    const s = createSession(c);
    c.questions.filter((q) => q.kind !== 'neutral').forEach((q) => s.ask(q.id));
    ['psf', 'l5', 'asr', 'sens'].forEach((t) => s.completeTest(t, true));
    s.setHypothesis('cauda');
    s.decide(d);
    expect(s.score()).toMatchObject({ total: 40, grade: 'nicht bestanden' });
    expect(mistakes(c, s).map((m) => m.topic)).toEqual(['dec']);
  });
  it('in other cases the emergency button changes nothing about missed questions', () => {
    const s = createSession(knieVkb);
    s.decide('notfall');
    expect(s.early).toBe(false);
    expect(s.score().missedRedflags.length).toBeGreaterThan(0);
  });
});

describe('Fortsetzen', () => {
  const play = () => {
    const s = createSession(knieVkb);
    knieVkb.questions.slice(0, 4).forEach((q) => s.ask(q.id));
    s.setHypothesis('meniskus');
    s.completeTest('lachman', true);
    s.completeTest('ottawa', false);
    s.decide('behandeln');
    s.treat(0, knieVkb.phases[0].options[0].id, 99);
    return s;
  };
  it('a stored session goes on exactly where it was', () => {
    const a = play();
    const b = createSession(knieVkb, JSON.parse(JSON.stringify(a.snapshot())));
    expect(b.snapshot()).toEqual(a.snapshot());
    expect(b.score()).toEqual(a.score());
    // Der erste Versuch zählt auch nach dem Neuladen.
    b.decide(knieVkb.decision);
    expect(b.firstDecision).toBe('behandeln');
    expect(b.completeTest('ottawa', false)).toBe('klar');
  });
  it('unknown or broken parts are dropped', () => {
    const bad = { asked: ['weg', 5], tested: 'x', hypothesis: 'weg', firstDecision: 'egal', treat: [[9, {}], null] } as unknown as Snapshot;
    expect(createSession(knieVkb, bad).snapshot()).toEqual(createSession(knieVkb).snapshot());
  });
});
