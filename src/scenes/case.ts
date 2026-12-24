import { play } from '../audio';
import { recordResult, talerFor } from '../core/save';
import { createSession } from '../core/session';
import type { CaseDef, Decision, Mood, TestDef } from '../core/types';
import { reduced, type Game, type Scene } from '../game';
import { ANCHORS, drawKnee, hitStructure, STRUCTURE_NAMES, type KneeView, type StructureId } from '../gfx/knee';
import { drawLeg } from '../gfx/leg';
import { drawJonas, drawLena } from '../gfx/patient';
import { ask, button, el } from '../ui/dom';
import { rich } from '../ui/glossary';
import { Stage } from './stage';
import { runTest, solution } from './test';

const STEPS = ['Anamnese', 'Hypothese', 'Tests', 'Entscheidung', 'Therapie', 'Auswertung'] as const;
type Step = (typeof STEPS)[number];

export function runCase(host: HTMLElement, c: CaseDef, game: Game, onDone: () => void): Scene {
  const s = createSession(c);
  const still = () => reduced(game);
  const stage = new Stage(still);
  const panel = el('div', { class: 'panel-body', tabindex: -1 });
  const steps = el('ol', { class: 'steps', 'aria-label': 'Ablauf' });
  let stopTest: (() => void) | null = null;
  let finished = false;
  let stopped = false;

  const emergency = button('Notfall', callEmergency, 'small alarm');
  const leave = button('Raum verlassen', async () => {
    if (finished || (await ask('Fall abbrechen?', 'Dein Fortschritt in diesem Fall geht verloren.', 'Abbrechen', 'Weitermachen'))) if (!stopped) onDone();
  }, 'small');
  const frame = el('main', { class: 'case' },
    el('header', { class: 'case-top' }, leave, steps, emergency),
    stage.root,
    el('section', { class: 'panel', 'aria-label': 'Fall' }, panel, !c.reviewed && el('p', { class: 'draft' }, 'Entwurf: Dieser Fall ist noch nicht fachlich geprüft.')),
  );
  host.append(frame);

  function step(now: Step): void {
    steps.replaceChildren(...STEPS.map((n) => el('li', { 'aria-current': n === now ? 'step' : undefined, class: STEPS.indexOf(n) < STEPS.indexOf(now) ? 'past' : '' }, n)));
    emergency.hidden = STEPS.indexOf(now) > 2;
  }
  function fill(...nodes: (Node | false | null)[]): void {
    const hadFocus = panel.contains(document.activeElement);
    panel.replaceChildren(...nodes.filter((n): n is Node => !!n));
    if (hadFocus) panel.focus({ preventScroll: true });
  }
  /** Neuer Schritt: Inhalt tauschen und nach oben springen. */
  function show(...nodes: (Node | false | null)[]): void {
    fill(...nodes);
    toTop();
  }
  function toTop(): void {
    // Hochkant scrollt der ganze Fall, sonst nur die Spalte rechts.
    frame.scrollTop = 0;
    panel.parentElement!.scrollTop = 0;
  }
  const bubble = (who: string, text: string) => el('div', { class: 'bubble', 'aria-live': 'polite' }, el('strong', {}, who), el('p', {}, rich(text)));

  /** Jonas auf der Bühne, spricht so lange, wie der Text lang ist. */
  function jonas(mood: Mood, text = '', healed = false): void {
    const until = performance.now() + Math.min(3500, text.length * 45);
    stage.show((p, t) => drawJonas(p, mood, t, !still() && performance.now() < until, healed));
  }
  function lena(mood: Mood, text: string): void {
    const until = performance.now() + Math.min(4000, text.length * 45);
    stage.show((p, t) => drawLena(p, mood, t, !still() && performance.now() < until));
  }

  // --- Anamnese ---
  let talk = c.opening;
  function anamnese(mood: Mood = 'sorge'): void {
    step('Anamnese');
    jonas(mood, talk);
    renderQuestions(show);
  }
  function renderQuestions(put: typeof show = fill): void {
    const left = c.maxQuestions - s.asked.size;
    put(
      bubble(c.patient.name, talk),
      el('div', { class: 'patience' }, el('span', {}, left ? `Noch ${left} ${left === 1 ? 'Frage' : 'Fragen'}, dann wird Jonas ungeduldig` : 'Jonas will jetzt untersucht werden'),
        el('span', { class: 'pips', 'aria-hidden': 'true' }, ...Array.from({ length: c.maxQuestions }, (_, i) => el('i', { class: i < left ? 'on' : '' })))),
      el('div', { class: 'cards' }, ...c.questions.map((q) =>
        button(q.label, () => {
          if (!s.ask(q.id)) return;
          play('tap');
          talk = q.answer;
          jonas(q.mood, q.answer);
          renderQuestions();
        }, 'small', { disabled: s.asked.has(q.id) || left === 0 }))),
      el('div', { class: 'row end' }, button('Hypothese aufstellen', hypothese, 'primary', { disabled: s.asked.size === 0 })),
    );
  }

  // --- Hypothese ---
  const picker = (onPick: () => void) =>
    el('div', { class: 'cards', role: 'group', 'aria-label': 'Hypothese' }, ...c.hypotheses.map((h) =>
      button(h.label, () => {
        s.setHypothesis(h.id);
        play('tap');
        onPick();
      }, 'choice', { 'aria-pressed': s.hypothesis === h.id })));
  function hypothese(): void {
    step('Hypothese');
    jonas('denkt');
    const draw = () => show(
      el('h2', {}, 'Was vermutest du?'),
      el('p', {}, 'Leg dich vorläufig fest. Nach den Tests darfst du die Hypothese noch ändern.'),
      picker(draw),
      el('div', { class: 'row end' }, button('Zurück zu den Fragen', () => anamnese('neutral')), button('Untersuchen', tests, 'primary', { disabled: !s.hypothesis })),
    );
    draw();
  }

  // --- Tests ---
  function tests(): void {
    step('Tests');
    stage.show((p) => drawLeg(p, { pose: 'flex20' }));
    const left = c.maxTests - s.tested.size;
    show(
      el('h2', {}, 'Welche Tests bringen dich weiter?'),
      el('p', {}, left ? `Das Knie ist gereizt. Du hast noch ${left} von ${c.maxTests} Tests.` : 'Mehr solltest du dem Knie heute nicht zumuten.'),
      el('div', { class: 'cards' }, ...c.tests.map((t) => {
        const b = button(t.name, () => doTest(t), 'small', { disabled: s.tested.has(t.id) || left === 0 });
        return b;
      })),
      s.tested.size > 0 && el('details', { class: 'findings' }, el('summary', {}, `Bisherige Befunde (${s.tested.size})`),
        el('ul', {}, ...c.tests.filter((t) => s.tested.has(t.id)).map((t) => el('li', {}, el('strong', {}, `${t.name}: `), t.finding)))),
      el('div', { class: 'row end' }, button('Zur Entscheidung', entscheidung, 'primary', { disabled: s.tested.size === 0 })),
    );
  }
  function doTest(t: TestDef): void {
    play('tap');
    stopTest?.();
    stopTest = runTest(stage, panel, t, still, (clean) => {
      stopTest = null;
      const r = s.completeTest(t.id, clean);
      if (r === 'blocked') return tests();
      if (r === 'unklar') {
        play('schlecht');
        jonas('sorge');
        show(el('h2', {}, 'Unklar'), el('p', {}, 'So lässt sich nichts beurteilen: Griff, Richtung oder Dosierung passen noch nicht.'), el('p', {}, rich(t.game.hint)),
          el('div', { class: 'row end' }, button('Noch einmal versuchen', () => doTest(t), 'primary')));
        return;
      }
      play('gut');
      jonas(t.game.type === 'watch' && t.game.reactsAt ? 'schmerz' : 'denkt');
      show(el('h2', {}, t.name), el('p', { class: 'finding' }, rich(t.finding)), el('p', {}, rich(t.meaning)),
        !clean && el('p', { class: 'aside' }, solution(t)),
        el('div', { class: 'row end' }, button('Weiter', tests, 'primary')));
    }, () => {
      stopTest = null;
      tests();
    });
    toTop();
  }

  // --- Entscheidung ---
  async function callEmergency(): Promise<void> {
    if (!(await ask('Rettungsdienst rufen?', 'Das ist richtig, wenn Leben, Nerven oder Durchblutung akut bedroht sind.', 'Ja, Notfall', 'Nein')) || stopped) return;
    stopTest?.();
    stopTest = null;
    s.decide('notfall');
    feedback('notfall', () => (s.tested.size ? tests() : anamnese('neutral')));
  }
  function feedback(d: Decision, next: () => void, label = 'Weiter'): void {
    const ok = d === c.decision;
    const text = c.decisionFeedback[d];
    play(ok ? 'gut' : 'schlecht');
    lena(ok ? 'froh' : 'sorge', text);
    emergency.hidden = true;
    show(bubble('Lena, Kollegin', text), el('div', { class: 'row end' }, button(label, next, 'primary')));
  }
  function entscheidung(): void {
    step('Entscheidung');
    jonas('sorge', 'x'.repeat(30));
    const choose = (d: Decision) => {
      s.decide(d);
      feedback(d, blick, d === c.decision ? 'Was steckt dahinter?' : 'Zur Orthopädie schicken');
    };
    const draw = () => show(
      bubble(c.patient.name, 'Und? Kann ich jetzt trainieren?'),
      el('h2', {}, 'Bleibst du bei deiner Hypothese?'),
      picker(draw),
      el('h2', {}, 'Was machst du?'),
      el('div', { class: 'cards decide' },
        button('Selbst behandeln', () => choose('behandeln')),
        button('Ärztlich abklären lassen', () => choose('abklaeren')),
        button('Notfall: Rettungsdienst rufen', () => choose('notfall'))),
    );
    draw();
  }

  // --- Blick ins Knie ---
  const view: KneeView = { state: 'ruptur', grow: 1, load: 0, irritation: 0, t: 0 };
  const kneePainter = (p: Parameters<typeof drawKnee>[0], t: number) => {
    view.t = t;
    drawKnee(p, view);
  };
  function label(id: StructureId, text = STRUCTURE_NAMES[id], cls = ''): void {
    const at = ANCHORS[id];
    if (!at) return;
    stage.overlay.querySelector(`[data-id='${id}']`)?.remove();
    const tag = el('span', { class: `tag ${at[0] > 150 ? 'right' : 'left'} ${cls}`, 'data-id': id }, text);
    stage.place(tag, at[0], at[1]);
    // Lange Namen auf schmalen Bildschirmen nicht abschneiden.
    const over = tag.getBoundingClientRect().right - stage.root.getBoundingClientRect().right + 4;
    if (over > 0) tag.style.marginLeft = `${parseFloat(getComputedStyle(tag).marginLeft) - over}px`;
  }
  async function blick(): Promise<void> {
    step('Entscheidung');
    stage.show((p) => drawLeg(p, { pose: 'flex20' }));
    show(el('h2', {}, 'Blick ins Knie'), el('p', {}, 'Zoom läuft.'));
    await new Promise(requestAnimationFrame);
    play('zoom');
    await stage.zoomTo(148, 112, kneePainter);
    if (stopped) return;
    stage.canvas.style.cursor = 'crosshair';
    const status = el('p', { class: 'status', 'aria-live': 'polite' }, 'Schnitt durch die Mitte des Knies, vorn ist links.');
    const abort = new AbortController();
    const found = () => {
      abort.abort();
      stopTest = null;
      stage.canvas.style.cursor = '';
      play('gut');
      stage.overlay.replaceChildren();
      label('vkb', 'Vorderes Kreuzband, gerissen', 'hit');
      label('hkb');
      label('patella');
      const guess = c.hypotheses.find((h) => h.id === s.hypothesis)?.label ?? 'keine';
      const right = s.hypothesis === c.correctHypothesis;
      show(
        el('h2', {}, right ? 'Deine Hypothese stimmt' : 'Es war etwas anderes'),
        el('dl', { class: 'compare' }, el('dt', {}, 'Deine Hypothese'), el('dd', {}, guess), el('dt', {}, 'Befund'), el('dd', {}, c.hypotheses.find((h) => h.id === c.correctHypothesis)!.label)),
        el('p', {}, 'Die Faserenden sind ausgefranst und hängen in den Gelenkraum. Das Blut im Gelenk erklärt die schnelle Schwellung.'),
        el('div', { class: 'row end' }, button('Bericht der Orthopädie lesen', bericht, 'primary')),
      );
    };
    const probe = (id: StructureId | null) => {
      if (id === 'vkb') return found();
      play('tap');
      if (!id) return;
      if (ANCHORS[id]) label(id);
      status.textContent = id === 'gelenk' ? 'Hier schwimmt Blut im Gelenk. Woher kommt es?' : `${STRUCTURE_NAMES[id]}: unverletzt. Such weiter.`;
    };
    stage.canvas.addEventListener('pointerdown', (e) => {
      const q = stage.point(e);
      probe(hitStructure(q.x, q.y));
    }, { signal: abort.signal });
    stopTest = () => abort.abort();
    show(el('h2', {}, 'Finde die Verletzung'), el('p', {}, 'Tippe im Bild auf die verletzte Struktur. Jeder Treffer zeigt dir, was du getroffen hast.'), status,
      el('div', { class: 'row end' }, button('Zeig es mir', found)));
  }
  function bericht(): void {
    stage.overlay.replaceChildren();
    lena('neutral', c.report);
    show(el('h2', {}, 'Post aus der Orthopädie'), el('p', {}, rich(c.report)), el('div', { class: 'row end' }, button('Rehabilitation starten', () => void rehab(0), 'primary')));
  }

  // --- Therapie ---
  async function timeSkip(text: string, change: (k: number) => void): Promise<void> {
    stage.clock.hidden = false;
    stage.clock.textContent = `▶▶ ${text}`;
    play('zeit');
    if (still()) change(1);
    else await stage.animate(2600, (ms) => change(ms / 2600));
  }
  async function rehab(i: number): Promise<void> {
    step('Therapie');
    const ph = c.phases[i];
    if (i === 0) {
      Object.assign(view, { state: 'op', grow: 1, load: 0, irritation: 0 });
      stage.show(kneePainter);
      label('vkb', 'Transplantat');
      show(el('h2', {}, ph.title), el('p', {}, 'Die Sehne sitzt in zwei Knochenkanälen und ist festgenäht.'));
      await timeSkip('TAGE', () => {});
      if (stopped) return;
    }
    stage.clock.hidden = true;
    let option: string | null = null;
    let load = 0;
    const go = button('So behandeln', () => apply(), 'primary', { disabled: true });
    const slider = el('input', { type: 'range', min: 0, max: 100, value: load, id: 'load' });
    slider.addEventListener('input', () => {
      load = Number(slider.value);
      view.load = load;
    });
    view.load = load;
    const cards = el('div', { class: 'cards' });
    const drawCards = () => cards.replaceChildren(...ph.options.map((o) => button(o.label, () => {
      option = o.id;
      play('tap');
      drawCards();
      go.disabled = false;
    }, 'choice text', { 'aria-pressed': option === o.id })));
    drawCards();
    const plan = () => show(
      el('h2', {}, ph.title), el('p', {}, rich(ph.situation)), cards,
      el('label', { for: 'load', class: 'load' }, el('strong', {}, ph.loadLabel), el('span', {}, 'Beobachte beim Dosieren das Transplantat.')), slider,
      el('div', { class: 'scale', 'aria-hidden': 'true' }, el('span', {}, 'wenig'), el('span', {}, 'viel')),
      el('div', { class: 'row end' }, go));
    plan();

    function apply(): void {
      const r = s.treat(i, option!, load);
      const ok = r.optionOk && r.load === 'ok';
      play(ok ? 'gut' : 'schlecht');
      view.irritation = r.load === 'high' ? 1 : 0;
      const line = (good: boolean, text: string) => el('p', { class: good ? 'verdict good' : 'verdict bad' }, rich(text));
      show(
        el('h2', {}, ok ? 'Gute Entscheidung' : 'Noch nicht ganz'),
        line(r.optionOk, ph.options.find((o) => o.id === option)!.feedback),
        line(r.load === 'ok', ph[r.load]),
        el('div', { class: 'row end' }, ok
          ? button('Zeit vorspulen', advance, 'primary')
          : button('Plan anpassen', () => { view.irritation = 0; plan(); }, 'primary')),
      );
    }
    async function advance(): Promise<void> {
      show(el('h2', {}, 'Das Gewebe passt sich an'), el('p', {}, rich(ph.outcome)));
      Object.assign(view, { state: ph.graft, grow: 0, load: load * 0.6, irritation: 0 });
      await timeSkip(ph.skip, (k) => (view.grow = k));
      if (stopped) return;
      label('vkb', { op: '', gefaesse: 'Gefäße sprossen ein', umbau: 'Kollagen wird umgebaut', reif: 'Ausgereiftes Transplantat' }[ph.graft]);
      const last = i === c.phases.length - 1;
      panel.append(el('div', { class: 'row end' }, button(last ? 'Zur Auswertung' : 'Nächster Termin', () => (last ? auswertung() : void rehab(i + 1)), 'primary')));
    }
  }

  // --- Auswertung ---
  function auswertung(): void {
    step('Auswertung');
    const r = s.score();
    if (!finished) {
      finished = true;
      game.update(recordResult(game.save, c.id, r.total));
      play('muenze');
    }
    jonas('froh', '', true);
    const rows: [string, number, number][] = [
      ['Anamnese', r.anamnese, 25], ['Red Flags', r.redflags, 20], ['Testauswahl', r.tests, 20], ['Hypothese', r.hypothese, 20], ['Entscheidung und Therapie', r.behandlung, 15],
    ];
    const missed = c.questions.filter((q) => q.why && !s.asked.has(q.id)).sort((a, b) => (a.kind === 'redflag' ? 0 : 1) - (b.kind === 'redflag' ? 0 : 1));
    const missedTests = c.tests.filter((t) => t.value === 'required' && !s.tested.has(t.id));
    const useless = c.tests.filter((t) => t.value === 'irrelevant' && s.tested.has(t.id));
    const li = (head: string, text: string) => el('li', {}, el('strong', {}, `${head} `), rich(text));
    const good = rows.filter(([, v, max]) => v === max).map(([n]) => n);
    const wrongTherapy = s.firstAttempts().flatMap((a, i) => {
      const ph = c.phases[i];
      if (!a || (a.optionOk && a.load === 'ok')) return [];
      return [li(`${ph.title}:`, [!a.optionOk && ph.options.find((o) => o.correct)!.feedback, a.load !== 'ok' && ph[a.load]].filter(Boolean).join(' '))];
    });
    const wrong = [
      s.hypothesis !== c.correctHypothesis && li('Deine Hypothese war eine andere:', `Gesucht war: ${c.hypotheses.find((h) => h.id === c.correctHypothesis)!.label}.`),
      s.firstDecision !== null && s.firstDecision !== c.decision && li('Erste Entscheidung:', c.decisionFeedback[s.firstDecision]),
    ].filter((n): n is HTMLLIElement => !!n);
    show(
      el('div', { class: 'result' }, el('p', { class: 'total' }, String(r.total)), el('div', {}, el('h2', {}, r.grade[0].toUpperCase() + r.grade.slice(1)), el('p', {}, `von 100 Punkten, +${talerFor(r.total)} Taler`))),
      el('dl', { class: 'bars' }, ...rows.flatMap(([n, v, max]) => [el('dt', {}, n), el('dd', {}, el('meter', { min: 0, max, value: v }), el('span', {}, `${v} / ${max}`))])),
      r.missedRedflags.length > 0 && el('p', { class: 'verdict bad' }, 'Eine Red Flag hat gefehlt. Darum gibt es höchstens 79 Punkte.'),
      good.length > 0 && el('p', { class: 'verdict good' }, el('strong', {}, 'Das lief gut: '), good.join(', ')),
      missed.length + missedTests.length + useless.length + wrong.length + wrongTherapy.length > 0 && el('section', {}, el('h3', {}, 'Das hat Punkte gekostet'), el('ul', {}, ...wrong,
        ...missed.map((q) => el('li', {}, el('strong', {}, `${q.label} `), rich(q.why!))),
        ...missedTests.map((t) => el('li', {}, el('strong', {}, `${t.name}: `), rich(t.meaning))),
        ...useless.map((t) => el('li', {}, el('strong', {}, `${t.name} war nicht nötig: `), rich(t.meaning))),
        ...wrongTherapy)),
      el('section', {}, el('h3', {}, 'Nimm das mit'), el('ul', {}, ...c.lessons.map((l) => el('li', {}, rich(l))))),
      el('details', {}, el('summary', {}, 'Quellen'), el('ul', {}, ...c.sources.map((q) => el('li', {}, el('a', { href: q.url, target: '_blank', rel: 'noopener' }, q.text))))),
      el('div', { class: 'row end' }, button('Zurück ins Studio', onDone, 'primary')),
    );
  }

  anamnese();
  return {
    stop() {
      stopped = true;
      stopTest?.();
      stage.stop();
      host.replaceChildren();
    },
  };
}
