import { describe, expect, it } from 'vitest';
import { knieVkb as c } from '../src/cases/knie-vkb';
import { BONUS, mistakes, topicIds, topicOf } from '../src/core/review';
import { createSession } from '../src/core/session';

const mid = (i: number) => (c.phases[i].load![0] + c.phases[i].load![1]) / 2;
const right = (i: number) => c.phases[i].options.find((o) => o.correct)!.id;
const wrong = (i: number) => c.phases[i].options.find((o) => !o.correct)!;
const ids = (m: { topic: string }[]) => m.map((x) => x.topic);

function perfect(change: { skip?: string[]; tests?: string[]; hyp?: string } = {}) {
  const s = createSession(c);
  c.questions.filter((q) => q.kind !== 'neutral' && !change.skip?.includes(q.id)).forEach((q) => s.ask(q.id));
  s.setHypothesis(change.hyp ?? c.correctHypothesis);
  (change.tests ?? ['lachman', 'ottawa', 'erguss']).forEach((t) => s.completeTest(t, true));
  return s;
}
function finish(s: ReturnType<typeof createSession>) {
  s.decide(c.decision);
  c.phases.forEach((_, i) => s.treat(i, right(i), mid(i)));
  return s;
}

describe('Fehlerbesprechung', () => {
  it('a perfect run has no mistakes', () => {
    const s = finish(perfect());
    expect(s.score().total).toBe(100);
    expect(mistakes(c, s)).toEqual([]);
  });
  it('puts a missed red flag first and shows what the patient would have said', () => {
    const s = finish(perfect({ skip: ['mechanismus', 'gefuehl'], hyp: 'meniskus' }));
    const m = mistakes(c, s);
    expect(ids(m)).toEqual(['q:gefuehl', 'hyp', 'q:mechanismus']);
    expect(m[0].quote).toBe(c.questions.find((q) => q.id === 'gefuehl')!.answer);
  });
  it('says what speaks against the hypothesis the player chose', () => {
    const m = mistakes(c, finish(perfect({ hyp: 'patella' })))[0];
    expect(m.yours).toBe('Patellaluxation');
    expect(m.better).toBe('Ruptur des vorderen Kreuzbands');
    expect(m.why).toContain(c.hypotheses.find((h) => h.id === 'patella')!.why);
  });
  it('covers missing, needless and too few tests', () => {
    expect(ids(mistakes(c, finish(perfect({ tests: ['ottawa', 'lasegue'] }))))).toEqual(['t:lachman', 't:lasegue']);
    expect(ids(mistakes(c, finish(perfect({ tests: ['lachman', 'ottawa'] }))))).toEqual(['auswahl']);
  });
  it('keeps the first attempt in therapy, with load', () => {
    const s = perfect();
    s.decide('behandeln');
    s.decide(c.decision);
    s.treat(0, wrong(0).id, 100);
    s.treat(0, right(0), mid(0));
    s.treat(1, right(1), 0);
    s.treat(2, right(2), mid(2));
    const m = mistakes(c, s);
    expect(ids(m)).toEqual(['dec', 'p:0', 'p:1']);
    expect(m[1].yours).toBe(wrong(0).label);
    expect(m[1].why).toContain(wrong(0).feedback);
    // Lob für die richtige Option gehört nicht in die Erklärung eines Fehlers.
    expect(m[1].why.join(' ')).not.toMatch(/Richtig\.|Genau\.|So geht es\./);
    expect(m[1].load).toEqual({ value: 100, range: c.phases[0].load, result: 'high' });
    expect(m[2].load?.result).toBe('low');
  });
  it('every area that lost points has a mistake to look at', () => {
    const areas = { anamnese: 25, redflags: 20, tests: 20, hypothese: 20, behandlung: 15 } as const;
    const area = (t: string) =>
      t === 'hyp' ? 'hypothese' : t === 'dec' || t.startsWith('p:') ? 'behandlung' : t === 'auswahl' || t.startsWith('t:') ? 'tests'
        : c.questions.find((q) => `q:${q.id}` === t)!.kind === 'redflag' ? 'redflags' : 'anamnese';
    const pick = c.tests.map((t) => t.id);
    for (let bits = 0; bits < 1 << pick.length; bits++) {
      const tests = pick.filter((_, i) => bits & (1 << i));
      if (tests.length > c.maxTests) continue;
      const skip = c.questions.filter((_, i) => bits & (1 << i)).map((q) => q.id);
      const s = perfect({ tests, skip, hyp: c.hypotheses[bits % c.hypotheses.length].id });
      s.decide((['behandeln', 'abklaeren', 'notfall'] as const)[bits % 3]);
      c.phases.forEach((p, i) => s.treat(i, p.options[(bits + i) % 3].id, (bits * 7) % 101));
      const score = s.score();
      const seen = new Set(mistakes(c, s).map((m) => area(m.topic)));
      for (const [k, max] of Object.entries(areas)) if (score[k as keyof typeof areas] < max) expect(seen, `${tests} ${k}`).toContain(k);
    }
  });
});

describe('Testfragen', () => {
  it('every topic has a question with one right answer and feedback for each', () => {
    for (const id of topicIds(c)) {
      const t = topicOf(c, id)!;
      expect(t.check.options.filter((o) => o.correct), id).toHaveLength(1);
      expect(t.check.options.length).toBeGreaterThanOrEqual(3);
      expect(t.check.options.every((o) => o.feedback), id).toBe(true);
    }
    expect(topicIds(c)).toContain(BONUS);
  });
  it('the right answer is not always in the same place', () => {
    const at = topicIds(c).map((id) => topicOf(c, id)!.check.options.findIndex((o) => o.correct));
    for (const i of [0, 1, 2]) expect(at.filter((x) => x === i).length).toBeLessThanOrEqual(at.length / 2);
  });
  it('unknown topics from an old save are ignored', () => expect(topicOf(c, 'q:gibtsnicht')).toBeNull());
});
