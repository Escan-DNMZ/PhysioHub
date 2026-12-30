import { describe, expect, it } from 'vitest';
import { createSession } from '../src/core/session';
import { knieVkb as c } from '../src/cases/knie-vkb';

const byKind = (k: string) => c.questions.filter((q) => q.kind === k).map((q) => q.id);
const ids = (v: string) => c.tests.filter((t) => t.value === v).map((t) => t.id);
const mid = (i: number) => (c.phases[i].load![0] + c.phases[i].load![1]) / 2;
const right = (i: number) => c.phases[i].options.find((o) => o.correct)!.id;
const wrong = (i: number) => c.phases[i].options.find((o) => !o.correct)!.id;

function play(skip: { redflag?: number } = {}) {
  const s = createSession(c);
  byKind('key').forEach((q) => s.ask(q));
  byKind('redflag').slice(skip.redflag ?? 0).forEach((q) => s.ask(q));
  s.setHypothesis(c.correctHypothesis);
  [...ids('required'), ...ids('useful')].slice(0, c.maxTests).forEach((t) => s.completeTest(t, true));
  s.decide(c.decision);
  c.phases.forEach((_, i) => s.treat(i, right(i), mid(i)));
  return s;
}

describe('Anamnese', () => {
  it('refuses the 8th question', () => {
    const s = createSession(c);
    const r = c.questions.map((q) => s.ask(q.id));
    expect(r.filter(Boolean)).toHaveLength(7);
    expect(r[7]).toBe(false);
  });
  it('counts a double tap once', () => {
    const s = createSession(c);
    expect(s.ask(c.questions[0].id)).toBe(true);
    expect(s.ask(c.questions[0].id)).toBe(false);
    expect(s.asked.size).toBe(1);
  });
  it('ignores unknown ids', () => {
    expect(createSession(c).ask('gibtsnicht')).toBe(false);
  });
});

describe('Tests', () => {
  it('refuses the 5th test and repeats', () => {
    const s = createSession(c);
    const r = c.tests.slice(0, 5).map((t) => s.completeTest(t.id, true));
    expect(r).toEqual(['klar', 'klar', 'klar', 'klar', 'blocked']);
    expect(s.completeTest(c.tests[0].id, true)).toBe('blocked');
  });
  it('gives one retry, then the finding', () => {
    const s = createSession(c);
    expect(s.completeTest(c.tests[0].id, false)).toBe('unklar');
    expect(s.tested.size).toBe(0);
    expect(s.completeTest(c.tests[0].id, false)).toBe('klar');
  });
});

describe('Punkte', () => {
  it('perfect run is 100, sehr gut', () => {
    const p = play().score();
    expect(p).toMatchObject({ anamnese: 25, redflags: 20, tests: 20, hypothese: 20, behandlung: 15, total: 100, grade: 'sehr gut' });
  });
  it('a missed red flag caps at 79', () => {
    const p = play({ redflag: 1 }).score();
    expect(p.redflags).toBe(10);
    expect(p.total).toBe(79);
    expect(p.grade).toBe('bestanden');
    expect(p.missedRedflags).toHaveLength(1);
  });
  it('motor skill does not change the score', () => {
    const a = createSession(c);
    const b = createSession(c);
    const t = ids('required')[0];
    a.completeTest(t, true);
    b.completeTest(t, false);
    b.completeTest(t, false);
    expect(b.score().tests).toBe(a.score().tests);
  });
  it('changing the hypothesis costs nothing', () => {
    const s = createSession(c);
    s.setHypothesis(c.hypotheses.find((h) => h.id !== c.correctHypothesis)!.id);
    s.setHypothesis(c.correctHypothesis);
    expect(s.score().hypothese).toBe(20);
  });
  it('only the first decision counts, worth 6', () => {
    const s = createSession(c);
    expect(s.decide('behandeln')).toBe(false);
    expect(s.decide('abklaeren')).toBe(true);
    expect(s.score().behandlung).toBe(0);
    const g = createSession(c);
    g.decide('abklaeren');
    expect(g.score().behandlung).toBe(6);
  });
  it('phase: 2 for option, 1 for load, first attempt only', () => {
    const s = createSession(c);
    expect(s.treat(0, wrong(0), mid(0))).toEqual({ optionOk: false, load: 'ok' });
    s.treat(0, right(0), mid(0));
    expect(s.score().behandlung).toBe(1);
    expect(s.treat(1, right(1), 100).load).toBe('high');
    expect(s.treat(2, right(2), 0).load).toBe('low');
    expect(s.score().behandlung).toBe(5);
  });
  it('irrelevant tests cost 4 but never go below 0', () => {
    const s = createSession(c);
    ids('irrelevant').forEach((t) => s.completeTest(t, true));
    expect(s.score().tests).toBe(0);
    const g = createSession(c);
    ids('required').forEach((t) => g.completeTest(t, true));
    g.completeTest(ids('irrelevant')[0], true);
    expect(g.score().tests).toBe(12);
  });
  it('reports what the first attempt per phase was', () => {
    const s = createSession(c);
    s.treat(0, wrong(0), 100);
    s.treat(0, right(0), mid(0));
    s.treat(1, right(1), mid(1));
    expect(s.firstAttempts()).toEqual([{ optionOk: false, load: 'high', option: wrong(0), value: 100 }, { optionOk: true, load: 'ok', option: right(1), value: mid(1) }, null]);
  });
  it('an empty run fails', () => {
    expect(createSession(c).score()).toMatchObject({ total: 0, grade: 'nicht bestanden' });
  });
});
