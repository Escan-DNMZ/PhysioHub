import type { ArmPose, GripId, LegPose, LyingPose, Mood, Motion } from '../core/types';
import type { Pix, Pt } from './pix';

/** Was am Körper beim Testen gerade zu sehen ist. */
export interface BodyState {
  pose: LegPose | ArmPose | LyingPose | Motion;
  /** Winkel bei geführten Bewegungen */
  angle?: number;
  /** Sichtbares Nachgeben in Bildpunkten, nach links negativ */
  shift?: number;
  patella?: number;
  hands?: GripId[];
  mood?: Mood;
  t?: number;
}

export interface Body {
  draw(p: Pix, st: BodyState): void;
  grip(st: BodyState, id: GripId): Pt;
  /** Bild neben der Testauswahl */
  rest: BodyState;
  /** Wo die Hand bei geführten Bewegungen liegt */
  lead: GripId;
  /** Kleines Gesicht in der Ecke, falls der Kopf nicht im Bild ist */
  face?(p: Pix, mood: Mood, t: number): void;
}

/** Zustand des Schnittbilds. */
export interface View {
  state: string;
  /** 0..1, wie weit der Übergang zum neuen Zustand ist */
  grow: number;
  /** 0..100, Zug auf dem Gewebe */
  load: number;
  /** 0..1, Reizung */
  irritation: number;
  t: number;
}

export interface Zoom {
  title: string;
  /** Stelle auf dem Körperbild, in die hineingezoomt wird */
  at: Pt;
  paint(p: Pix, v: View): void;
  hit(x: number, y: number): string | null;
  names: Record<string, string>;
  anchors: Partial<Record<string, Pt>>;
  task: string;
  hint: string;
  /** Gesuchte Struktur mit ihrem Zustand am Anfang */
  target: { id: string; label: string; state: string };
  /** Weitere Beschriftungen in der Auflösung */
  also: string[];
  explain: string;
  miss(id: string): string;
  /** Gewebe zu Beginn der Therapie; skip = vorher Zeitsprung */
  start: { state: string; label: string; text: string; skip?: string };
  /** Beschriftung nach jedem Zustand */
  after: Record<string, string>;
  watch: string;
}

export interface GymRole {
  spot: { x: number; y: number };
  look: number;
  /** Was man schon von weitem sieht */
  sign: 'humpelt' | 'arm' | 'ruecken' | 'beine';
  task: string;
  /** Begrüßung nach der Genesung */
  back: string;
}

export interface Play {
  /** Stimmlage in Hertz */
  voice: number;
  zoom: Zoom;
  body: Body;
  patient(p: Pix, mood: Mood, t: number, talking: boolean, healed?: boolean): void;
  gym: GymRole;
}
