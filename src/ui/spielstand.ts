import { CASES } from '../cases';
import { fromCode, toCode } from '../core/save';
import type { Game } from '../game';
import { button, el } from './dom';
import { openTopics } from './merkheft';

/** Kurzer Überblick in Worten. */
export function standText(game: Game): string {
  const { save } = game;
  const done = CASES.filter((c) => (save.results[c.def.id]?.best ?? 0) >= 60).length;
  const open = CASES.reduce((n, c) => n + openTopics(game, c.def).length, 0);
  return `${done} von ${CASES.length} Patienten geschafft, ${save.taler} Taler${open ? `, ${open} ${open === 1 ? 'Thema' : 'Themen'} im Merkheft offen` : ''}.`;
}

/** Zeigt, was gespeichert ist, und bringt den Stand auf ein anderes Gerät. */
export function openSpielstand(game: Game, restart: () => void): void {
  const d = el('dialog', { class: 'card dialog', 'aria-label': 'Spielstand' });
  const code = el('textarea', { id: 'code', rows: 4, spellcheck: false, readonly: true }, toCode(game.save));
  const status = el('p', { class: 'status', 'aria-live': 'polite' });
  const other = el('textarea', { id: 'other', rows: 3, spellcheck: false, autocapitalize: 'off', placeholder: 'PHYSIOHUB1. …' });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code.value);
      status.textContent = 'Kopiert. Schick ihn dir selbst, zum Beispiel als Nachricht.';
    } catch {
      code.focus();
      code.select();
      status.textContent = 'Der Code ist markiert. Kopiere ihn von Hand.';
    }
  };
  const load = () => {
    const next = fromCode(other.value);
    if (!next) {
      status.textContent = 'Diesen Code kann ich nicht lesen. Kopiere ihn noch einmal ganz.';
      return;
    }
    game.update(next);
    d.remove();
    restart();
  };
  d.append(
    el('h2', {}, 'Spielstand'),
    el('p', {}, standText(game)),
    el('p', {}, game.stored
      ? 'Das Spiel speichert nach jedem Schritt von selbst, aber nur in diesem Browser. Für ein anderes Gerät oder eine andere App nimmst du den Code mit.'
      : 'Dieser Browser lässt das Speichern nicht zu, vielleicht ist es ein privates Fenster. Kopiere den Code, bevor du die Seite schließt.'),
    el('label', { for: 'code' }, 'Dein Code'), code,
    el('div', { class: 'row' }, button('Code kopieren', () => void copy())),
    status,
    el('details', {}, el('summary', {}, 'Einen Code laden'),
      el('label', { for: 'other' }, 'Er ersetzt den Stand in diesem Browser.'), other,
      el('div', { class: 'row' }, button('Laden', load))),
    el('div', { class: 'row end' }, button('Schließen', () => d.remove(), 'primary')),
  );
  d.addEventListener('cancel', () => d.remove());
  document.body.append(d);
  d.showModal();
}
