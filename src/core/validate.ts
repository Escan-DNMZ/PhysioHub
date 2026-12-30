import { topicIds } from './review';
import type { CaseDef } from './types';

/** Prüft Falldaten. Leere Liste = in Ordnung. */
export function validateCase(input: unknown): string[] {
  const c = input as Partial<CaseDef> | null;
  if (!c || typeof c !== 'object') return ['Kein Fall-Objekt'];
  const out: string[] = [];
  const need = (ok: unknown, msg: string) => {
    if (!ok) out.push(msg);
  };
  const { questions = [], tests = [], hypotheses = [], phases = [], sources = [] } = c;
  const unique = (list: { id: string }[]) => new Set(list.map((x) => x.id)).size === list.length;

  need(c.id && c.title && c.opening && c.patient?.name && c.part && c.plea && c.correction && c.report?.text, 'Kopfdaten fehlen');
  need(questions.length === 12, `Es müssen 12 Fragen sein, sind ${questions.length}`);
  need(tests.length >= 7 && tests.length <= 9, `Es müssen 7 bis 9 Tests sein, sind ${tests.length}`);
  need(hypotheses.length >= 4 && hypotheses.length <= 5, '4 bis 5 Hypothesen nötig');
  need(unique(questions) && unique(tests) && unique(hypotheses), 'Doppelte ids');
  need(hypotheses.some((h) => h.id === c.correctHypothesis), 'Richtige Hypothese fehlt in der Liste');
  need(sources.length >= 2 && sources.every((s) => s.text && s.url.startsWith('https://')), 'Mindestens 2 Quellen nötig');
  const flags = questions.filter((q) => q.kind === 'redflag');
  const key = questions.filter((q) => q.kind === 'key');
  need(flags.length > 0 && key.length > 0, 'Red-Flag- und Kernfragen nötig');
  need(flags.length + key.length <= (c.maxQuestions ?? 0), 'Pflichtfragen passen nicht in die erlaubte Anzahl');
  need([...flags, ...key].every((q) => q.why), 'Pflichtfragen brauchen eine Begründung');
  need(tests.filter((t) => t.value === 'required').length <= (c.maxTests ?? 0), 'Zu viele Pflichttests');
  for (const t of tests) {
    if (t.game.type === 'hold') {
      const { grips, correct } = t.game;
      need(correct.length > 0 && correct.every((g) => grips.includes(g)), `${t.id}: Griffe falsch`);
    }
  }
  for (const p of phases) {
    need(p.options.filter((o) => o.correct).length === 1, `${p.title}: genau eine richtige Option nötig`);
    if (c.decision === 'notfall') need(!p.load, `${p.title}: Beim Notfall gibt es keine Last`);
    else need(p.load && p.load[0] < p.load[1] && p.load[0] > 0 && p.load[1] < 100 && p.loadLabel && p.low && p.ok && p.high, `${p.title}: Lastbereich falsch`);
  }
  need((c.decision === 'notfall') === questions.some((q) => q.alarm), 'Warnzeichen (alarm) gehören genau zu Notfällen');
  need(c.takeaway?.title && c.takeaway.text && c.testAdvice, 'Merksatz oder Testhinweis fehlt');
  need(hypotheses.every((h) => h.why), 'Hypothesen brauchen eine Begründung');
  for (const id of topicIds({ ...c, questions, tests, phases } as CaseDef)) {
    const options = c.checks?.[id]?.options ?? [];
    need(options.length >= 3 && options.filter((o) => o.correct).length === 1 && options.every((o) => o.feedback), `${id}: Testfrage fehlt oder ist unvollständig`);
  }
  return out;
}
