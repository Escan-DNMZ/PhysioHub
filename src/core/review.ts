import type { Session } from './session';
import type { CaseDef, Check, Decision, PhaseOption } from './types';

/** Die Abschlussfrage, die jeder bekommt, auch ohne Fehler. */
export const BONUS = 'bonus';

export const DECISIONS: Record<Decision, string> = {
  behandeln: 'Selbst behandeln',
  abklaeren: 'Ärztlich abklären lassen',
  notfall: 'Notfall: Rettungsdienst rufen',
};

/** Ein Lernthema des Falls, unabhängig vom Durchlauf. */
export interface Topic {
  id: string;
  title: string;
  why: string;
  check: Check;
}

export interface Mistake {
  topic: string;
  area: string;
  title: string;
  yours: string;
  better: string;
  /** Absätze */
  why: string[];
  /** Was der Patient geantwortet hätte. */
  quote?: string;
  load?: { value: number; range: [number, number]; result: 'low' | 'ok' | 'high' };
}

const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(', ')} oder ${names.at(-1)}` : names.join());
const best = (c: CaseDef) => c.hypotheses.find((h) => h.id === c.correctHypothesis)!;
/** Rückmeldung ohne das Lob am Anfang, für die Erklärung eines Fehlers. */
const plain = (text: string) => text.replace(/^(Richtig|Genau|So geht es)\. /, '');
const correct = (o: PhaseOption[]) => o.find((x) => x.correct)!;

/** Alle Themen, zu denen es im Fall einen Fehler geben kann, plus Abschlussfrage. */
export const topicIds = (c: CaseDef): string[] => [
  ...c.questions.filter((q) => q.kind !== 'neutral').map((q) => `q:${q.id}`),
  'hyp',
  ...c.tests.filter((t) => t.value !== 'useful').map((t) => `t:${t.id}`),
  ...(c.decision === 'notfall' ? [] : ['auswahl']),
  'dec',
  ...c.phases.map((_, i) => `p:${i}`),
  BONUS,
];

/** null, wenn es das Thema (nicht mehr) gibt, etwa aus einem alten Spielstand. */
export function topicOf(c: CaseDef, id: string): Topic | null {
  const check = c.checks[id];
  if (!check || !topicIds(c).includes(id)) return null;
  const [kind, key] = id.split(':');
  const make = (title: string, why: string): Topic => ({ id, title, why, check });
  if (kind === 'q') {
    const q = c.questions.find((x) => x.id === key)!;
    return make(q.label, q.why ?? '');
  }
  if (kind === 't') {
    const t = c.tests.find((x) => x.id === key)!;
    return make(t.name, t.meaning);
  }
  if (kind === 'p') {
    const p = c.phases[Number(key)];
    return make(p.title, plain(correct(p.options).feedback));
  }
  if (id === 'hyp') return make('Die Hypothese', best(c).why);
  if (id === 'auswahl') return make('Tests auswählen', c.testAdvice);
  if (id === 'dec') return make('Die Entscheidung', c.decisionFeedback[c.decision]);
  return make(c.takeaway.title, c.takeaway.text);
}

/** Alle Fehler eines Durchlaufs, das Wichtigste zuerst. */
export function mistakes(c: CaseDef, s: Session): Mistake[] {
  const out: Mistake[] = [];
  const asked = (kind: 'redflag' | 'key') => {
    for (const q of c.questions)
      if (q.kind === kind && !s.asked.has(q.id) && !s.early)
        out.push({
          topic: `q:${q.id}`, area: kind === 'redflag' ? 'Red Flags' : 'Anamnese', title: 'Diese Frage hat gefehlt',
          yours: 'Nicht gefragt', better: q.label, why: [q.why ?? ''], quote: q.answer,
        });
  };
  asked('redflag');

  if (s.hypothesis !== c.correctHypothesis) {
    const mine = c.hypotheses.find((h) => h.id === s.hypothesis);
    out.push({
      topic: 'hyp', area: 'Hypothese', title: 'Die Hypothese war eine andere',
      yours: mine?.label ?? 'Keine', better: best(c).label, why: [mine?.why, best(c).why].filter((x) => !!x) as string[],
    });
  }
  asked('key');

  const open = (v: string) => c.tests.filter((t) => t.value === v && !s.tested.has(t.id));
  const did = c.tests.filter((t) => s.tested.has(t.id));
  const urgent = c.decision === 'notfall';
  for (const t of urgent ? [] : open('required'))
    out.push({
      topic: `t:${t.id}`, area: 'Tests', title: 'Dieser Test hat gefehlt',
      yours: did.length ? did.map((x) => x.name).join(', ') : 'Kein Test', better: t.name, why: [t.meaning],
    });
  const instead = list([...open('required'), ...open('useful')].slice(0, 3).map((t) => t.name));
  for (const t of did.filter((x) => x.value === 'irrelevant'))
    out.push({ topic: `t:${t.id}`, area: 'Tests', title: 'Dieser Test war nicht nötig', yours: t.name, better: urgent ? 'Den Rettungsdienst früher rufen' : instead, why: [t.meaning] });
  if (!urgent && s.score().tests < 20 && !out.some((m) => m.area === 'Tests'))
    out.push({ topic: 'auswahl', area: 'Tests', title: 'Du hattest noch Tests übrig', yours: did.map((t) => t.name).join(', '), better: `Zusätzlich ${instead}`, why: [c.testAdvice] });

  if (s.firstDecision && s.firstDecision !== c.decision)
    out.push({
      topic: 'dec', area: 'Entscheidung', title: 'Deine erste Entscheidung',
      yours: DECISIONS[s.firstDecision], better: DECISIONS[c.decision], why: [c.decisionFeedback[s.firstDecision]],
    });

  s.firstAttempts().forEach((a, i) => {
    const p = c.phases[i];
    if (!a || (a.optionOk && a.load === 'ok')) return;
    const mine = p.options.find((o) => o.id === a.option);
    out.push({
      topic: `p:${i}`, area: 'Therapie', title: p.title,
      yours: mine?.label ?? 'Nichts', better: a.optionOk ? 'Die Maßnahme stimmt, die Dosis nicht' : correct(p.options).label,
      why: [!a.optionOk && mine?.feedback, !a.optionOk && plain(correct(p.options).feedback), a.load !== 'ok' && p[a.load]].filter((x) => !!x) as string[],
      load: p.load && { value: a.value, range: p.load, result: a.load },
    });
  });
  return out;
}
