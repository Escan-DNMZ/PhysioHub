import { expect, it } from 'vitest';
import { defaults, loadSave, recordResult, writeSave } from '../src/core/save';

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
