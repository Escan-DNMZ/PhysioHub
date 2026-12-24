export type Mood = 'neutral' | 'schmerz' | 'sorge' | 'froh' | 'denkt';
export type Decision = 'behandeln' | 'abklaeren' | 'notfall';

export interface Question {
  id: string;
  label: string;
  answer: string;
  kind: 'key' | 'redflag' | 'neutral';
  mood: Mood;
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

export type GripId = 'femur' | 'tibia' | 'patella' | 'fuss' | 'wade' | 'fibula' | 'aussen' | 'innen';
export type LegPose = 'flex20' | 'flex90' | 'gestreckt' | 'frontal';

export type TestGame =
  | {
      /** Griffpunkte wählen, dann in die richtige Richtung ziehen. */
      type: 'hold';
      pose: LegPose;
      grips: GripId[];
      correct: GripId[];
      /** Bildschirmrichtung; null = nur Punkte abtasten. */
      direction: 'up' | 'down' | 'left' | 'right' | null;
      /** Wie weit das Gelenk sichtbar nachgibt (Pixel). */
      give: number;
      hint: string;
    }
  | {
      /** Bewegung führen und bei der Reaktion loslassen. */
      type: 'watch';
      motion: 'slr' | 'beugen';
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
  load: [number, number];
  loadLabel: string;
  low: string;
  ok: string;
  high: string;
  outcome: string;
  graft: 'op' | 'gefaesse' | 'umbau' | 'reif';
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
  opening: string;
  questions: Question[];
  maxQuestions: number;
  hypotheses: Hypothesis[];
  correctHypothesis: string;
  tests: TestDef[];
  maxTests: number;
  decision: Decision;
  decisionFeedback: Record<Decision, string>;
  report: string;
  phases: Phase[];
  /** Der eine Merksatz, den man von diesem Patienten mitnimmt. */
  takeaway: { title: string; text: string };
  testAdvice: string;
  checks: Record<string, Check>;
  lessons: string[];
  sources: Source[];
}
