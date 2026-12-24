import { play } from '../audio';
import type { Check } from '../core/types';
import { button, el } from './dom';
import { rich } from './glossary';

/**
 * Prüfungsfrage zum Antippen. Falsche Antworten erklären sich, danach darf man weiterraten.
 * onDone bekommt, ob schon die erste Antwort saß.
 */
export function quiz(check: Check, onDone: (first: boolean) => void): HTMLElement {
  const tried = new Set<number>();
  const box = el('div', { class: 'quiz' });
  const answer = el('div', { class: 'answers', 'aria-live': 'polite' });
  const buttons = check.options.map((o, i) =>
    button(o.label, () => {
      if (tried.has(i)) return;
      tried.add(i);
      play(o.correct ? 'gut' : 'schlecht');
      answer.replaceChildren(el('p', { class: `verdict ${o.correct ? 'good' : 'bad'}` }, rich(o.feedback)));
      buttons.forEach((b, k) => {
        if (tried.has(k) || o.correct) b.disabled = true;
        if (tried.has(k)) b.classList.add(check.options[k].correct ? 'right' : 'wrong');
      });
      if (o.correct) onDone(tried.size === 1);
    }, 'text'),
  );
  box.append(el('p', { class: 'question' }, rich(check.question)), el('div', { class: 'cards' }, ...buttons), answer);
  return box;
}
