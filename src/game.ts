import type { Save } from './core/save';

/** Gemeinsamer Zustand, den die Szenen lesen und ändern. */
export interface Game {
  readonly save: Save;
  update(save: Save): void;
  /** false, wenn der Browser das Speichern sperrt. */
  readonly stored: boolean;
}
export interface Scene {
  stop(): void;
}
/** Systemeinstellung und Spieleinstellung zählen beide. */
export const reduced = (g: Game): boolean =>
  g.save.settings.reducedMotion || matchMedia('(prefers-reduced-motion: reduce)').matches;
