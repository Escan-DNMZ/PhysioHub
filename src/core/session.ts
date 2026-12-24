import type { CaseDef, Decision } from './types';

export type Grade = 'nicht bestanden' | 'bestanden' | 'gut' | 'sehr gut';
export type LoadResult = 'low' | 'ok' | 'high';

export interface Attempt {
  optionOk: boolean;
  load: LoadResult;
}

/** Erster Versuch einer Phase, mit dem, was gewählt wurde. */
export interface FirstAttempt extends Attempt {
  option: string;
  value: number;
}

export interface Score {
  anamnese: number;
  redflags: number;
  tests: number;
  hypothese: number;
  behandlung: number;
  total: number;
  grade: Grade;
  missedRedflags: string[];
}

const DECISION_POINTS = 6;
const OPTION_POINTS = 2;
const LOAD_POINTS = 1;
const REDFLAG_CAP = 79;

export function gradeOf(total: number): Grade {
  if (total >= 92) return 'sehr gut';
  if (total >= 80) return 'gut';
  if (total >= 60) return 'bestanden';
  return 'nicht bestanden';
}

export function createSession(c: CaseDef) {
  const asked = new Set<string>();
  const tested = new Set<string>();
  const unclear = new Set<string>();
  const firstTreat = new Map<number, FirstAttempt>();
  let hypothesis: string | null = null;
  let firstDecision: Decision | null = null;

  return {
    asked,
    tested,
    get hypothesis() {
      return hypothesis;
    },
    get firstDecision() {
      return firstDecision;
    },

    ask(id: string): boolean {
      if (asked.has(id) || asked.size >= c.maxQuestions) return false;
      if (!c.questions.some((q) => q.id === id)) return false;
      asked.add(id);
      return true;
    },

    setHypothesis(id: string): void {
      if (c.hypotheses.some((h) => h.id === id)) hypothesis = id;
    },

    /** Unsauber ausgeführt: einmal "unklar", beim zweiten Mal gibt es den Befund. */
    completeTest(id: string, clean: boolean): 'klar' | 'unklar' | 'blocked' {
      if (tested.has(id) || tested.size >= c.maxTests) return 'blocked';
      if (!c.tests.some((t) => t.id === id)) return 'blocked';
      if (!clean && !unclear.has(id)) {
        unclear.add(id);
        return 'unklar';
      }
      tested.add(id);
      return 'klar';
    },

    decide(d: Decision): boolean {
      firstDecision ??= d;
      return d === c.decision;
    },

    /** Punkte zählen nur beim ersten Versuch, korrigieren darf man immer. */
    treat(phase: number, option: string, load: number): Attempt {
      const p = c.phases[phase];
      const optionOk = !!p.options.find((o) => o.id === option)?.correct;
      const result: LoadResult = load < p.load[0] ? 'low' : load > p.load[1] ? 'high' : 'ok';
      const attempt = { optionOk, load: result };
      if (!firstTreat.has(phase)) firstTreat.set(phase, { ...attempt, option, value: load });
      return attempt;
    },

    /** Erster Versuch je Phase, null = nicht gespielt. */
    firstAttempts: (): (FirstAttempt | null)[] => c.phases.map((_, i) => firstTreat.get(i) ?? null),

    score(): Score {
      const key = c.questions.filter((q) => q.kind === 'key');
      const flags = c.questions.filter((q) => q.kind === 'redflag');
      const missedRedflags = flags.filter((q) => !asked.has(q.id)).map((q) => q.id);
      const anamnese = Math.round((25 * key.filter((q) => asked.has(q.id)).length) / key.length);
      const redflags = Math.round((20 * (flags.length - missedRedflags.length)) / flags.length);
      const value = { required: 8, useful: 4, irrelevant: -4 };
      const raw = c.tests.filter((t) => tested.has(t.id)).reduce((n, t) => n + value[t.value], 0);
      const tests = Math.min(20, Math.max(0, raw));
      const hypothese = hypothesis === c.correctHypothesis ? 20 : 0;
      const behandlung =
        (firstDecision === c.decision ? DECISION_POINTS : 0) + [...firstTreat.values()].reduce((n, a) => n + (a.optionOk ? OPTION_POINTS : 0) + (a.load === 'ok' ? LOAD_POINTS : 0), 0);
      const sum = anamnese + redflags + tests + hypothese + behandlung;
      const total = missedRedflags.length ? Math.min(REDFLAG_CAP, sum) : sum;
      return { anamnese, redflags, tests, hypothese, behandlung, total, grade: gradeOf(total), missedRedflags };
    },
  };
}

export type Session = ReturnType<typeof createSession>;
