export type Mood = 'neutral' | 'schmerz' | 'sorge' | 'froh' | 'denkt';
export type Decision = 'behandeln' | 'abklaeren' | 'notfall';

export interface Question {
  id: string;
  label: string;
  answer: string;
  kind: 'key' | 'redflag' | 'neutral';
  mood: Mood;
  /** Diese Antwort allein reicht, um den Rettungsdienst zu rufen. */
  alarm?: boolean;
  /** Warum die Frage wichtig ist. Erscheint in der Auswertung, wenn sie fehlt. */
  why?: string;
}

export interface Hypothesis {
  id: string;
  label: string;
  /** Was in diesem Fall dafür oder dagegen spricht. */
  why: string;
}

/** Kurze Prüfungsfrage zu einem Lernthema, siehe review.ts. */
export interface Check {
  question: string;
  options: { label: string; correct: boolean; feedback: string }[];
}

export type GripId =
  | 'femur' | 'tibia' | 'patella' | 'fuss' | 'wade' | 'fibula' | 'aussen' | 'innen'
  | 'knie' | 'schienbein' | 'achilles' | 'ferse' | 'fussrand' | 'grosszeh'
  | 'kopf' | 'schulter' | 'ellenbogen' | 'handgelenk' | 'hand';
export type LegPose = 'flex20' | 'flex90' | 'gestreckt' | 'frontal';
export type ArmPose = 'haengt' | 'seite' | 'jobe' | 'hawkins';
export type LyingPose = 'liegt';
export type Motion = 'slr' | 'slrx' | 'hueft' | 'hueftx' | 'beugen' | 'abd' | 'ar';

export type TestGame =
  | {
      /** Griffpunkte wählen, dann in die richtige Richtung ziehen. */
      type: 'hold';
      pose: LegPose | ArmPose | LyingPose;
      grips: GripId[];
      correct: GripId[];
      /** Bildschirmrichtung; null = nur Punkte abtasten. */
      direction: 'up' | 'down' | 'left' | 'right' | null;
      /** Was man ohne Zug an dieser Stelle tut, sonst "Abtasten". */
      action?: string;
      /** Wie weit das Gelenk sichtbar nachgibt (Pixel). */
      give: number;
      hint: string;
    }
  | {
      /** Bewegung führen und bei der Reaktion loslassen. */
      type: 'watch';
      motion: Motion;
      /** Zugrichtung im Bild, sonst nach oben. */
      pull?: 'left';
      range: number;
      /** Winkel, bei dem reagiert wird; null = keine Reaktion. */
      reactsAt: number | null;
      hint: string;
    };

export interface TestDef {
  id: string;
  name: string;
  value: 'required' | 'useful' | 'irrelevant';
  game: TestGame;
  finding: string;
  meaning: string;
}

export interface PhaseOption {
  id: string;
  label: string;
  correct: boolean;
  feedback: string;
}

export interface Phase {
  title: string;
  /** Anzeige beim Zeitsprung. */
  skip: string;
  situation: string;
  options: PhaseOption[];
  /** Dosis. Fehlt beim Notfall, dort zählt nur die Entscheidung. */
  load?: [number, number];
  loadLabel?: string;
  low?: string;
  ok?: string;
  high?: string;
  outcome: string;
  /** Zustand des Gewebes nach dieser Phase, siehe Zoomszene. */
  tissue: string;
}

export interface Source {
  text: string;
  url: string;
}

export interface CaseDef {
  id: string;
  title: string;
  reviewed: boolean;
  patient: { name: string; age: number; job: string };
  /** Körperteil im Nominativ und Dativ. */
  part: [string, string];
  opening: string;
  questions: Question[];
  maxQuestions: number;
  hypotheses: Hypothesis[];
  correctHypothesis: string;
  tests: TestDef[];
  maxTests: number;
  decision: Decision;
  decisionFeedback: Record<Decision, string>;
  /** Was die Patientin oder der Patient vor der Entscheidung fragt. */
  plea: string;
  /** Knopf, wenn die erste Entscheidung falsch war. */
  correction: string;
  report: { button: string; title: string; text: string };
  phases: Phase[];
  /** Der eine Merksatz, den man von diesem Patienten mitnimmt. */
  takeaway: { title: string; text: string };
  testAdvice: string;
  checks: Record<string, Check>;
  lessons: string[];
  sources: Source[];
}
