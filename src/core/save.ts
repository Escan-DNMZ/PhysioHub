import type { Snapshot } from './session';

export interface Result {
  best: number;
  last: number;
  attempts: number;
}
/** Wo man in einem Fall steht. Neue Schritte nur anhängen. */
export const PLACES = ['anamnese', 'hypothese', 'tests', 'entscheidung', 'blick', 'bericht', 'therapie', 'auswertung'] as const;
export type Place = (typeof PLACES)[number];
/** Angefangener Fall. */
export interface Run {
  place: Place;
  /** Termin in der Therapie */
  phase: number;
  /** Letzte Antwort in der Anamnese */
  talk: string;
  session: Snapshot;
}
export interface Save {
  version: 1;
  taler: number;
  results: Record<string, Result>;
  /** Merkheft: Themen je Fall, die noch nicht sitzen. */
  open: Record<string, string[]>;
  /** Angefangene Fälle, der letzte zuletzt. */
  runs: Record<string, Run>;
  /** Wo man im Studio stand. */
  at: { x: number; y: number } | null;
  settings: { reducedMotion: boolean; sound: boolean };
}
type Store = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'physiohub';

export const defaults = (): Save => ({
  version: 1,
  taler: 0,
  results: {},
  open: {},
  runs: {},
  at: null,
  settings: { reducedMotion: false, sound: true },
});

const count = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const record = (o: unknown): o is Record<string, unknown> => typeof o === 'object' && o !== null && !Array.isArray(o);

/** Ältere Spielstände haben kein Merkheft, und ein kaputtes soll nicht alles kosten. */
function readOpen(o: unknown): Save['open'] {
  if (!record(o)) return {};
  return Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (Array.isArray(v) ? [[k, v.filter((x) => typeof x === 'string')]] : [])));
}

function readRuns(o: unknown): Save['runs'] {
  if (!record(o)) return {};
  return Object.fromEntries(
    Object.entries(o).flatMap(([k, v]) =>
      record(v) && PLACES.includes(v.place as Place) && record(v.session)
        ? [[k, { place: v.place as Place, phase: count(v.phase) ? v.phase : 0, talk: typeof v.talk === 'string' ? v.talk : '', session: v.session as unknown as Snapshot }]]
        : [],
    ),
  );
}

function isSave(s: unknown): s is Pick<Save, 'version' | 'taler' | 'results' | 'settings'> {
  return (
    record(s) &&
    s.version === 1 &&
    count(s.taler) &&
    record(s.results) &&
    Object.values(s.results).every((r) => record(r) && count(r.best) && count(r.last) && count(r.attempts)) &&
    record(s.settings) &&
    typeof s.settings.reducedMotion === 'boolean' &&
    typeof s.settings.sound === 'boolean'
  );
}

/** Schon der Zugriff auf localStorage kann werfen, wenn der Browser ihn sperrt. */
function browserStore(): Store | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

/** Liest einen Spielstand aus Text. null = unlesbar. */
function parse(raw: string): Save | null {
  try {
    const s: unknown = JSON.parse(raw);
    if (!isSave(s)) return null;
    const { open, runs, at } = s as Partial<Save>;
    return { ...s, open: readOpen(open), runs: readRuns(runs), at: record(at) && count(at.x) && count(at.y) ? { x: at.x, y: at.y } : null };
  } catch {
    return null;
  }
}

/** Spielstand als Code zum Kopieren, für ein anderes Gerät oder einen anderen Browser. */
const PREFIX = 'PHYSIOHUB1.';
export const toCode = (s: Save): string => PREFIX + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(s))));
export function fromCode(code: string): Save | null {
  const text = code.replace(/\s/g, '');
  if (!text.startsWith(PREFIX)) return null;
  try {
    return parse(new TextDecoder().decode(Uint8Array.from(atob(text.slice(PREFIX.length)), (c) => c.charCodeAt(0))));
  } catch {
    return null;
  }
}

export function loadSave(store: Store | null = browserStore()): { save: Save; damaged: boolean } {
  let raw: string | null = null;
  try {
    raw = store?.getItem(KEY) ?? null;
  } catch {
    return { save: defaults(), damaged: false };
  }
  if (raw === null) return { save: defaults(), damaged: false };
  const save = parse(raw);
  return save ? { save, damaged: false } : { save: defaults(), damaged: true };
}

export function writeSave(save: Save, store: Store | null = browserStore()): boolean {
  try {
    if (!store) return false;
    store.setItem(KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}

export const talerFor = (total: number): number => (total >= 60 ? 20 : 5);

export function recordResult(save: Save, caseId: string, total: number): Save {
  const old = save.results[caseId];
  return {
    ...save,
    taler: save.taler + talerFor(total),
    results: {
      ...save.results,
      [caseId]: { best: Math.max(old?.best ?? 0, total), last: total, attempts: (old?.attempts ?? 0) + 1 },
    },
  };
}

export const setOpen = (save: Save, caseId: string, topics: string[]): Save => ({ ...save, open: { ...save.open, [caseId]: topics } });
export const solved = (save: Save, caseId: string, topic: string): Save => setOpen(save, caseId, (save.open[caseId] ?? []).filter((t) => t !== topic));

/** Merkt sich, wo man im Fall steht. Der jüngste Fall steht am Ende. */
export function setRun(save: Save, caseId: string, run: Run | null): Save {
  const { [caseId]: _, ...rest } = save.runs;
  return { ...save, runs: run ? { ...rest, [caseId]: run } : rest };
}
