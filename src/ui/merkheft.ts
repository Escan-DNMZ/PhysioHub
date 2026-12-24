import { setOpen, solved } from '../core/save';
import { topicOf } from '../core/review';
import type { CaseDef } from '../core/types';
import type { Game } from '../game';
import { button, el } from './dom';
import { rich } from './glossary';
import { quiz } from './quiz';

/** Themen, die noch nicht sitzen und die es im Fall noch gibt. */
export const openTopics = (game: Game, c: CaseDef) => (game.save.open[c.id] ?? []).flatMap((id) => topicOf(c, id) ?? []);

/** Sitzt beim ersten Versuch: Thema abhaken. Sonst kommt es wieder. */
export function mark(game: Game, c: CaseDef, topic: string, first: boolean): void {
  const rest = solved(game.save, c.id, topic);
  game.update(first ? rest : setOpen(rest, c.id, [...rest.open[c.id], topic]));
}

/** Heft mit einem Merksatz je Patient und den Fragen, die noch offen sind. */
export function openMerkheft(game: Game, cases: CaseDef[], onClose: () => void): void {
  const d = el('dialog', { class: 'card dialog heft', 'aria-label': 'Merkheft' });
  const close = () => {
    d.remove();
    onClose();
  };
  const page = (...nodes: (Node | false)[]) => {
    d.replaceChildren(...nodes.filter((n): n is Node => !!n));
    d.scrollTop = 0;
    d.focus();
  };

  function overview(): void {
    const seen = cases.filter((c) => game.save.results[c.id]);
    page(
      el('h2', {}, 'Merkheft'),
      seen.length === 0 && el('p', {}, 'Noch leer. Von jedem Patienten, den du behandelst, kommt hier ein Merksatz dazu, und die Themen, die noch nicht sitzen.'),
      ...seen.map((c) => {
        const open = openTopics(game, c);
        return el('section', { class: 'note-card' },
          el('p', { class: 'who' }, `${c.patient.name}, ${c.title}`),
          el('h3', {}, c.takeaway.title),
          el('p', {}, rich(c.takeaway.text)),
          el('p', { class: 'status' }, open.length ? `${open.length} ${open.length === 1 ? 'Thema sitzt' : 'Themen sitzen'} noch nicht` : 'Nichts mehr offen'),
          open.length > 0 && el('div', { class: 'cards' }, ...open.map((t) => button(t.title, () => practise(c, t.id), 'small'))),
          el('details', {}, el('summary', {}, 'Mehr zu diesem Fall'), el('ul', {}, ...c.lessons.map((l) => el('li', {}, rich(l))))));
      }),
      el('div', { class: 'row end' }, button('Zuklappen', close, 'primary')),
    );
  }
  function practise(c: CaseDef, id: string): void {
    const t = topicOf(c, id)!;
    const why = el('p', { hidden: true }, rich(t.why));
    const status = el('p', { class: 'status', 'aria-live': 'polite' });
    page(
      el('h2', {}, t.title),
      quiz(t.check, (first) => {
        mark(game, c, id, first);
        why.hidden = false;
        status.textContent = first ? 'Sitzt. Das Thema ist abgehakt.' : 'Noch nicht beim ersten Mal. Das Thema bleibt im Heft.';
      }),
      why, status,
      el('div', { class: 'row end' }, button('Zurück zum Heft', overview, 'primary')),
    );
  }

  d.tabIndex = -1;
  d.addEventListener('cancel', close);
  document.body.append(d);
  d.showModal();
  overview();
}
