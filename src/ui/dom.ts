type Child = Node | string | null | false | undefined;
type Props = Record<string, unknown>;

/** Mini-Helfer für HTML: el('button', { class: 'x', onclick: f }, 'Text') */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Props = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || (v === false && !k.startsWith('aria-'))) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v as EventListener);
    else n.setAttribute(k, v === true && !k.startsWith('aria-') ? '' : String(v));
  }
  n.append(...kids.filter((c): c is Node | string => !!c));
  return n;
}

export const button = (label: string, onclick: () => void, cls = '', props: Props = {}) =>
  el('button', { type: 'button', class: `btn ${cls}`.trim(), onclick, ...props }, label);

/** Nachfrage, die das Spiel anhält. */
export function ask(title: string, text: string, yes: string, no?: string): Promise<boolean> {
  return new Promise((resolve) => {
    const d = el('dialog', { class: 'card dialog', 'aria-label': title });
    const done = (v: boolean) => {
      d.remove();
      resolve(v);
    };
    d.append(el('h2', {}, title), el('p', {}, text), el('div', { class: 'row' }, no && button(no, () => done(false)), button(yes, () => done(true), 'primary')));
    d.addEventListener('cancel', () => done(false));
    document.body.append(d);
    d.showModal();
  });
}
