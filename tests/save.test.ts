import { expect, it } from 'vitest';
import { defaults, fromCode, loadSave, recordResult, setOpen, setRun, solved, toCode, writeSave, type Run } from '../src/core/save';

const mem = (init?: string) => {
  let v: string | null = init ?? null;
  return { getItem: () => v, setItem: (_: string, x: string) => void (v = x) };
};
const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

it('round trip', () => {
  const m = mem();
  const s = recordResult(defaults(), 'knie-vkb', 88);
  expect(writeSave(s, m)).toBe(true);
  expect(loadSave(m)).toEqual({ save: s, damaged: false });
});
it('no save yet is not damage', () => expect(loadSave(mem())).toEqual({ save: defaults(), damaged: false }));
it.each(['{', 'null', '[]', '5', '{"version":2}', '{"version":1,"taler":"viel","results":{},"settings":{}}', '{"version":1,"taler":-3,"results":{},"settings":{"reducedMotion":true,"sound":true}}', '{"version":1,"taler":1,"results":{"x":{"best":"a"}},"settings":{"reducedMotion":true,"sound":true}}'])(
  'damaged save %s gives defaults',
  (raw) => expect(loadSave(mem(raw))).toEqual({ save: defaults(), damaged: true }),
);
it('blocked storage does not throw', () => {
  expect(loadSave(broken).save).toEqual(defaults());
  expect(writeSave(defaults(), broken)).toBe(false);
});
it('records best, last, attempts and Taler', () => {
  let s = recordResult(defaults(), 'a', 85);
  s = recordResult(s, 'a', 40);
  expect(s.results.a).toEqual({ best: 85, last: 40, attempts: 2 });
  expect(s.taler).toBe(25);
});
it('a save from before the Merkheft keeps Taler and results', () => {
  const old = { version: 1, taler: 45, results: { 'knie-vkb': { best: 71, last: 71, attempts: 1 } }, settings: { reducedMotion: false, sound: true } };
  expect(loadSave(mem(JSON.stringify(old)))).toEqual({ save: { ...old, open: {}, runs: {}, at: null }, damaged: false });
});
it('a broken Merkheft does not cost the rest of the save', () => {
  const bad = { ...recordResult(defaults(), 'a', 85), open: { a: [1, 'hyp'], b: 'x' } };
  const { save, damaged } = loadSave(mem(JSON.stringify(bad)));
  expect(damaged).toBe(false);
  expect(save.taler).toBe(20);
  expect(save.open).toEqual({ a: ['hyp'] });
});
it('open topics are replaced by the newest run and leave when solved', () => {
  let s = setOpen(defaults(), 'a', ['hyp', 'dec']);
  s = setOpen(s, 'a', ['hyp', 'p:0']);
  expect(s.open.a).toEqual(['hyp', 'p:0']);
  expect(solved(s, 'a', 'hyp').open.a).toEqual(['p:0']);
  expect(solved(s, 'b', 'hyp').open).toEqual({ a: ['hyp', 'p:0'], b: [] });
});

const run: Run = { place: 'tests', phase: 0, talk: 'Äh, „nein“.', session: { asked: ['a'], tested: [], unclear: [], hypothesis: null, firstDecision: null, treat: [] } };
it('a started case survives, a broken one is dropped, the newest is last', () => {
  let s = setRun(setRun({ ...defaults(), at: { x: 10, y: 20 } }, 'a', run), 'b', run);
  s = setRun(s, 'a', run);
  expect(Object.keys(s.runs)).toEqual(['b', 'a']);
  const m = mem();
  writeSave(s, m);
  expect(loadSave(m).save).toEqual(s);
  expect(setRun(s, 'a', null).runs).toEqual({ b: run });
  const bad = JSON.stringify({ ...s, runs: { a: { place: 'mond', session: {} }, b: 4, c: { place: 'tests' } }, at: { x: 'x' } });
  expect(loadSave(mem(bad))).toEqual({ save: { ...s, runs: {}, at: null }, damaged: false });
});
it('the code carries everything, with umlauts and stray line breaks', () => {
  const s = setRun(recordResult(defaults(), 'a', 85), 'b', run);
  const code = toCode(s);
  expect(fromCode(` ${code.slice(0, 40)}\n${code.slice(40)} `)).toEqual(s);
  for (const x of ['', 'abc', code.slice(0, -9), 'PHYSIOHUB1.%%%', `PHYSIOHUB1.${btoa('{}')}`]) expect(fromCode(x), x).toBeNull();
});
