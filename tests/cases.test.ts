import { expect, it } from 'vitest';
import { validateCase } from '../src/core/validate';
import { knieVkb } from '../src/cases/knie-vkb';

it('VKB case is valid', () => expect(validateCase(knieVkb)).toEqual([]));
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
  for (const p of knieVkb.phases) expect(p.load[0]).toBeGreaterThan(0);
});
it('patient answers never name the diagnosis', () => {
  for (const q of knieVkb.questions) expect(q.answer).not.toMatch(/kreuzband|VKB|meniskus/i);
});
