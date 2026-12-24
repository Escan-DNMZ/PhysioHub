export interface Result {
  best: number;
  last: number;
  attempts: number;
}
export interface Save {
  version: 1;
  taler: number;
  results: Record<string, Result>;
  /** Merkheft: Themen je Fall, die noch nicht sitzen. */
  open: Record<string, string[]>;
  settings: { reducedMotion: boolean; sound: boolean };
}
type Store = Pick<Storage, 'getItem' | 'setItem'>;

const KEY = 'physiohub';

export const defaults = (): Save => ({
  version: 1,
  taler: 0,
  results: {},
  open: {},
  settings: { reducedMotion: false, sound: true },
});

const count = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const record = (o: unknown): o is Record<string, unknown> => typeof o === 'object' && o !== null && !Array.isArray(o);

/** Ältere Spielstände haben kein Merkheft, und ein kaputtes soll nicht alles kosten. */
function readOpen(o: unknown): Save['open'] {
  if (!record(o)) return {};
  return Object.fromEntries(Object.entries(o).flatMap(([k, v]) => (Array.isArray(v) ? [[k, v.filter((x) => typeof x === 'string')]] : [])));
}

function isSave(s: unknown): s is Omit<Save, 'open'> {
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

export function loadSave(store: Store | null = browserStore()): { save: Save; damaged: boolean } {
  let raw: string | null = null;
  try {
    raw = store?.getItem(KEY) ?? null;
  } catch {
    return { save: defaults(), damaged: false };
  }
  if (raw === null) return { save: defaults(), damaged: false };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (isSave(parsed)) return { save: { ...parsed, open: readOpen((parsed as Partial<Save>).open) }, damaged: false };
  } catch {
    // Fällt unten auf den Standard zurück.
  }
  return { save: defaults(), damaged: true };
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
