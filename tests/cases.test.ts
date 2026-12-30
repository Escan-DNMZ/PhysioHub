import { expect, it } from 'vitest';
import { validateCase } from '../src/core/validate';
import { cauda } from '../src/cases/cauda';
import { knieVkb } from '../src/cases/knie-vkb';
import { lwsBandscheibe } from '../src/cases/lws-bandscheibe';
import { schulterRm } from '../src/cases/schulter-rm';

const all = [knieVkb, schulterRm, lwsBandscheibe, cauda];

it.each(all)('$id is valid', (c) => expect(validateCase(c)).toEqual([]));
it('the right answer is not always at the same place', () => {
  for (const c of all) {
    const at = Object.values(c.checks).map((k) => k.options.findIndex((o) => o.correct));
    for (const i of [0, 1, 2]) expect(at.filter((x) => x === i).length).toBeGreaterThan(3);
  }
});
it('reports problems instead of throwing', () => {
  expect(validateCase(null)).not.toEqual([]);
  expect(validateCase({})).not.toEqual([]);
  expect(validateCase({ ...knieVkb, sources: [] }).join()).toMatch(/Quellen/);
  expect(validateCase({ ...knieVkb, questions: knieVkb.questions.slice(1) }).join()).toMatch(/12/);
  expect(validateCase({ ...knieVkb, correctHypothesis: 'x' }).join()).toMatch(/Hypothese/);
  expect(validateCase({ ...knieVkb, checks: {} }).join()).toMatch(/Testfrage/);
  expect(validateCase({ ...knieVkb, maxQuestions: 3 }).join()).toMatch(/passen/);
});
it('the load slider never starts inside a correct range', () => {
  for (const p of all.flatMap((c) => c.phases)) if (p.load) expect(p.load[0]).toBeGreaterThan(0);
});
it('patient answers never name the diagnosis', () => {
  for (const q of all.flatMap((c) => c.questions)) expect(q.answer).not.toMatch(/kreuzband|VKB|meniskus|rotator|manschette|supraspinatus|frozen|bandscheibe|vorfall|nervenwurzel|ischias|cauda|notfall/i);
});
