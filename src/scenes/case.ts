import { play, speak } from '../audio';
import { BONUS, mistakes, topicOf, type Mistake } from '../core/review';
import { recordResult, setOpen, setRun, talerFor, type Place } from '../core/save';
import { createSession } from '../core/session';
import type { CaseDef, Decision, Mood, TestDef } from '../core/types';
import { reduced, type Game, type Scene } from '../game';
import { drawLena, drawRescue } from '../gfx/patient';
import type { Pix } from '../gfx/pix';
import type { Play, View } from '../gfx/scene';
import { ask, button, el } from '../ui/dom';
import { rich } from '../ui/glossary';
import { mark } from '../ui/merkheft';
import { quiz } from '../ui/quiz';
import { Stage } from './stage';
import { runTest, showTest, solution } from './test';

const STEPS = ['Anamnese', 'Hypothese', 'Tests', 'Entscheidung', 'Therapie', 'Auswertung'] as const;
type Step = (typeof STEPS)[number];

export function runCase(host: HTMLElement, c: CaseDef, look: Play, game: Game, onDone: () => void): Scene {
  const run = game.save.runs[c.id];
  const s = createSession(c, run?.session);
  const urgent = c.decision === 'notfall';
  const { zoom, body } = look;
  const first = c.patient.name.split(' ')[0];
  const still = () => reduced(game);
  const stage = new Stage(still);
  const panel = el('div', { class: 'panel-body', tabindex: -1 });
  const steps = el('ol', { class: 'steps', 'aria-label': 'Ablauf' });
  let stopTest: (() => void) | null = null;
  let finished = run?.place === 'auswertung';
  let stopped = false;

  const emergency = button('Notfall', callEmergency, 'small alarm');
  const leave = button('Raum verlassen', () => {
    if (finished) done();
    else onDone();
  }, 'small');
  const frame = el('main', { class: 'case' },
    el('header', { class: 'case-top' }, leave, steps, emergency),
    stage.root,
    el('section', { class: 'panel', 'aria-label': 'Fall' }, panel, !c.reviewed && el('p', { class: 'draft' }, 'Entwurf: Dieser Fall ist noch nicht fachlich geprüft.')),
  );
  host.append(frame);

  /** Merkt sich nach jedem Schritt, wo man steht. */
  function keep(place: Place, phase = 0): void {
    if (s.asked.size || s.firstDecision) game.update(setRun(game.save, c.id, { place, phase, talk, session: s.snapshot() }));
  }
  /** Fall ganz abgeschlossen. */
  function done(): void {
    game.update(setRun(game.save, c.id, null));
    onDone();
  }
  play('tuer');

  function step(now: Step): void {
    steps.replaceChildren(...STEPS.map((n) => el('li', { 'aria-current': n === now ? 'step' : undefined, class: STEPS.indexOf(n) < STEPS.indexOf(now) ? 'past' : '' }, n === 'Therapie' && urgent && s.firstDecision ? 'Einsatz' : n)));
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

  /** Patient auf der Bühne, spricht so lange, wie der Text lang ist. */
  function patient(mood: Mood, text = '', healed = false): void {
    const until = performance.now() + Math.min(3500, text.length * 45);
    if (text) speak(look.voice, text);
    stage.show((p, t) => look.patient(p, mood, t, !still() && performance.now() < until, healed));
  }
  function lena(mood: Mood, text: string): void {
    const until = performance.now() + Math.min(4000, text.length * 45);
    speak(250, text);
    stage.show((p, t) => drawLena(p, mood, t, !still() && performance.now() < until));
  }

  // --- Anamnese ---
  let talk = run?.talk || c.opening;
  function anamnese(mood: Mood = 'sorge'): void {
    step('Anamnese');
    keep('anamnese');
    patient(mood, talk);
    renderQuestions(show);
  }
  function renderQuestions(put: typeof show = fill): void {
    const left = c.maxQuestions - s.asked.size;
    put(
      bubble(c.patient.name, talk),
      el('div', { class: 'patience' }, el('span', {}, left ? `Noch ${left} ${left === 1 ? 'Frage' : 'Fragen'}, dann wird ${first} ungeduldig` : `${first} will jetzt untersucht werden`),
        el('span', { class: 'pips', 'aria-hidden': 'true' }, ...Array.from({ length: c.maxQuestions }, (_, i) => el('i', { class: i < left ? 'on' : '' })))),
      el('div', { class: 'cards' }, ...c.questions.map((q) =>
        button(q.label, () => {
          if (!s.ask(q.id)) return;
          talk = q.answer;
          keep('anamnese');
          patient(q.mood, q.answer);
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
        if (s.firstDecision && urgent) keep('therapie');
        else keep(s.tested.size ? 'entscheidung' : 'hypothese');
        play('tap');
        onPick();
      }, 'choice', { 'aria-pressed': s.hypothesis === h.id })));
  function hypothese(): void {
    step('Hypothese');
    keep('hypothese');
    patient('denkt');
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
    keep('tests');
    stage.show((p) => body.draw(p, body.rest));
    const left = c.maxTests - s.tested.size;
    show(
      el('h2', {}, 'Welche Tests bringen dich weiter?'),
      el('p', {}, left ? `${c.part[0]} ist gereizt. Du hast noch ${left} von ${c.maxTests} Tests.` : `Mehr solltest du ${c.part[1]} heute nicht zumuten.`),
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
    stopTest = runTest(stage, panel, body, t, still, (clean) => {
      stopTest = null;
      const r = s.completeTest(t.id, clean);
      if (r === 'blocked') return tests();
      if (r === 'unklar') {
        play('schlecht');
        patient('sorge');
        show(el('h2', {}, 'Unklar'), el('p', {}, 'So lässt sich nichts beurteilen: Griff, Richtung oder Dosierung passen noch nicht.'), el('p', {}, rich(t.game.hint)),
          el('div', { class: 'row end' }, button('Noch einmal versuchen', () => doTest(t), 'primary')));
        return;
      }
      keep('tests');
      play('gut');
      patient(t.game.type === 'watch' && t.game.reactsAt ? 'schmerz' : 'denkt');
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
    if (urgent) {
      keep('therapie');
      feedback('notfall', melden);
    } else {
      keep(s.tested.size ? 'tests' : 'anamnese');
      feedback('notfall', () => (s.tested.size ? tests() : anamnese('neutral')));
    }
  }
  function feedback(d: Decision, next: () => void, label = 'Weiter'): void {
    const ok = d === c.decision;
    const text = c.decisionFeedback[d];
    if (d === 'notfall') play('notfall');
    else play(ok ? 'gut' : 'schlecht');
    lena(ok ? 'froh' : 'sorge', text);
    emergency.hidden = true;
    show(bubble('Lena, Kollegin', text), el('div', { class: 'row end' }, button(label, next, 'primary')));
  }
  function entscheidung(): void {
    step('Entscheidung');
    keep('entscheidung');
    patient('sorge', c.plea);
    const choose = (d: Decision) => {
      s.decide(d);
      const rescue = urgent && d === 'notfall';
      keep(rescue ? 'therapie' : 'blick');
      if (rescue) return feedback(d, melden);
      feedback(d, blick, d === c.decision ? 'Was steckt dahinter?' : c.correction);
    };
    const draw = () => show(
      bubble(c.patient.name, c.plea),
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

  // --- Blick ins Gewebe ---
  const view: View = { state: zoom.target.state, grow: 1, load: 0, irritation: 0, t: 0 };
  const inner = (p: Pix, t: number) => {
    view.t = t;
    zoom.paint(p, view);
  };
  function label(id: string, text = zoom.names[id], cls = ''): void {
    const at = zoom.anchors[id];
    if (!at) return;
    stage.overlay.querySelector(`[data-id='${id}']`)?.remove();
    const tag = el('span', { class: `tag ${at[0] > 150 ? 'right' : 'left'} ${cls}`, 'data-id': id }, text);
    stage.place(tag, at[0], at[1]);
    // Lange Namen auf schmalen Bildschirmen nicht abschneiden.
    if (tag.getBoundingClientRect().left < stage.root.getBoundingClientRect().left + 4) tag.classList.replace('left', 'right');
    const over = tag.getBoundingClientRect().right - stage.root.getBoundingClientRect().right + 4;
    if (over > 0) tag.style.marginLeft = `${parseFloat(getComputedStyle(tag).marginLeft) - over}px`;
  }
  async function blick(): Promise<void> {
    step(urgent ? 'Therapie' : 'Entscheidung');
    keep('blick');
    stage.show((p) => body.draw(p, body.rest));
    show(el('h2', {}, zoom.title), el('p', {}, 'Zoom läuft.'));
    await new Promise(requestAnimationFrame);
    play('zoom');
    await stage.zoomTo(zoom.at[0], zoom.at[1], inner);
    if (stopped) return;
    stage.canvas.style.cursor = 'crosshair';
    const status = el('p', { class: 'status', 'aria-live': 'polite' }, zoom.hint);
    const abort = new AbortController();
    const found = () => {
      abort.abort();
      stopTest = null;
      stage.canvas.style.cursor = '';
      play('gut');
      stage.overlay.replaceChildren();
      label(zoom.target.id, zoom.target.label, 'hit');
      for (const id of zoom.also) label(id);
      const guess = c.hypotheses.find((h) => h.id === s.hypothesis)?.label ?? 'keine';
      const right = s.hypothesis === c.correctHypothesis;
      show(
        el('h2', {}, right ? 'Deine Hypothese stimmt' : 'Es war etwas anderes'),
        el('dl', { class: 'compare' }, el('dt', {}, 'Deine Hypothese'), el('dd', {}, guess), el('dt', {}, 'Befund'), el('dd', {}, c.hypotheses.find((h) => h.id === c.correctHypothesis)!.label)),
        el('p', {}, rich(zoom.explain)),
        el('div', { class: 'row end' }, button(c.report.button, bericht, 'primary')),
      );
    };
    const probe = (id: string | null) => {
      if (id === zoom.target.id) return found();
      play('tap');
      if (!id) return;
      if (zoom.anchors[id]) label(id);
      status.textContent = zoom.miss(id);
    };
    stage.canvas.addEventListener('pointerdown', (e) => {
      const q = stage.point(e);
      probe(zoom.hit(q.x, q.y));
    }, { signal: abort.signal });
    stopTest = () => abort.abort();
    show(el('h2', {}, zoom.task), el('p', {}, 'Tippe im Bild auf die gesuchte Struktur. Jeder Treffer zeigt dir, was du getroffen hast.'), status,
      el('div', { class: 'row end' }, button('Zeig es mir', found)));
  }
  function bericht(): void {
    step(urgent ? 'Therapie' : 'Entscheidung');
    keep('bericht');
    stage.overlay.replaceChildren();
    play('papier');
    lena('neutral', c.report.text);
    show(el('h2', {}, c.report.title), el('p', {}, rich(c.report.text)), el('div', { class: 'row end' }, urgent ? button('Die Operation ansehen', () => void operation(), 'primary') : button('Rehabilitation starten', () => void rehab(0), 'primary')));
  }

  // --- Therapie ---
  async function timeSkip(text: string, change: (k: number) => void): Promise<void> {
    stage.clock.hidden = false;
    stage.clock.textContent = `▶▶ ${text}`;
    play('zeit');
    if (still()) change(1);
    else await stage.animate(2600, (ms) => change(ms / 2600));
  }
  // --- Notfall: Anruf, Warten, Übergabe ---
  /** Die Leitstelle will wissen, was man vermutet. */
  function melden(): void {
    if (s.hypothesis) return einsatz(0);
    step('Therapie');
    patient('sorge');
    const draw = () => show(
      el('h2', {}, 'Die Leitstelle fragt: Was vermuten Sie?'),
      el('p', {}, 'Ein Satz reicht. Wähle, was am besten zu den Antworten passt.'),
      picker(draw),
      el('div', { class: 'row end' }, button('Weiter', () => einsatz(0), 'primary', { disabled: !s.hypothesis })),
    );
    draw();
  }
  function einsatz(i: number): void {
    step('Therapie');
    keep('therapie', i);
    const ph = c.phases[i];
    const scene = (mood: Mood) => stage.show((p, t) => {
      look.patient(p, mood, t, false);
      drawRescue(p, still() ? 0 : t, i);
    });
    const plan = () => {
      scene('sorge');
      show(el('h2', {}, ph.title), el('p', {}, rich(ph.situation)), el('div', { class: 'cards' }, ...ph.options.map((o) => button(o.label, () => {
        const ok = s.treat(i, o.id, 0).optionOk;
        keep('therapie', i);
        play(ok ? 'gut' : 'schlecht');
        scene(ok ? 'neutral' : 'sorge');
        const last = i === c.phases.length - 1;
        show(
          el('h2', {}, ok ? 'Gute Entscheidung' : 'Noch nicht ganz'),
          el('p', { class: ok ? 'verdict good' : 'verdict bad' }, rich(o.feedback)),
          ok && el('p', {}, rich(ph.outcome)),
          el('div', { class: 'row end' }, ok ? button(last ? 'Was steckt dahinter?' : 'Weiter', () => (last ? void blick() : einsatz(i + 1)), 'primary') : button('Anders machen', plan, 'primary')),
        );
      }, 'choice text'))));
    };
    plan();
  }
  async function operation(): Promise<void> {
    Object.assign(view, { state: zoom.start.state, grow: 0, load: 0, irritation: 0 });
    stage.show(inner);
    show(el('h2', {}, zoom.start.label), el('p', {}, rich(zoom.start.text)));
    await timeSkip(zoom.start.skip ?? 'STUNDEN', (k) => (view.grow = k));
    if (stopped) return;
    label(zoom.target.id, zoom.after[zoom.start.state]);
    panel.append(el('div', { class: 'row end' }, button('Zur Auswertung', auswertung, 'primary')));
  }

  async function rehab(i: number, resumed = false): Promise<void> {
    step('Therapie');
    keep('therapie', i);
    const ph = c.phases[i];
    if (resumed && i > 0) {
      Object.assign(view, { state: c.phases[i - 1].tissue, grow: 1, load: 0, irritation: 0 });
      stage.show(inner);
      label(zoom.target.id, zoom.after[c.phases[i - 1].tissue]);
    }
    if (i === 0) {
      Object.assign(view, { state: zoom.start.state, grow: 1, load: 0, irritation: 0 });
      stage.show(inner);
      label(zoom.target.id, zoom.start.label);
      if (zoom.start.skip) {
        show(el('h2', {}, ph.title), el('p', {}, zoom.start.text));
        await timeSkip(zoom.start.skip, () => {});
        if (stopped) return;
      }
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
      el('label', { for: 'load', class: 'load' }, el('strong', {}, ph.loadLabel ?? ''), el('span', {}, zoom.watch)), slider,
      el('div', { class: 'scale', 'aria-hidden': 'true' }, el('span', {}, 'wenig'), el('span', {}, 'viel')),
      el('div', { class: 'row end' }, go));
    plan();

    function apply(): void {
      const r = s.treat(i, option!, load);
      keep('therapie', i);
      const ok = r.optionOk && r.load === 'ok';
      play(ok ? 'gut' : 'schlecht');
      view.irritation = r.load === 'high' ? 1 : 0;
      const line = (good: boolean, text: string) => el('p', { class: good ? 'verdict good' : 'verdict bad' }, rich(text));
      show(
        el('h2', {}, ok ? 'Gute Entscheidung' : 'Noch nicht ganz'),
        line(r.optionOk, ph.options.find((o) => o.id === option)!.feedback),
        line(r.load === 'ok', ph[r.load] ?? ''),
        el('div', { class: 'row end' }, ok
          ? button('Zeit vorspulen', advance, 'primary')
          : button('Plan anpassen', () => { view.irritation = 0; plan(); }, 'primary')),
      );
    }
    async function advance(): Promise<void> {
      const last = i === c.phases.length - 1;
      if (!last) keep('therapie', i + 1);
      show(el('h2', {}, 'Das Gewebe passt sich an'), el('p', {}, rich(ph.outcome)));
      Object.assign(view, { state: ph.tissue, grow: 0, load: load * 0.6, irritation: 0 });
      await timeSkip(ph.skip, (k) => (view.grow = k));
      if (stopped) return;
      label(zoom.target.id, zoom.after[ph.tissue]);
      panel.append(el('div', { class: 'row end' }, button(last ? 'Zur Auswertung' : 'Nächster Termin', () => (last ? auswertung() : void rehab(i + 1)), 'primary')));
    }
  }

  // --- Auswertung ---
  function auswertung(): void {
    step('Auswertung');
    const r = s.score();
    const overlooked = urgent && s.firstDecision !== 'notfall';
    errors = mistakes(c, s);
    if (!finished) {
      finished = true;
      game.update(setOpen(recordResult(game.save, c.id, r.total), c.id, errors.map((m) => m.topic)));
      keep('auswertung');
      play('geschafft');
    }
    stage.overlay.replaceChildren();
    patient(overlooked ? 'neutral' : 'froh', '', true);
    const rows: [string, number, number][] = [
      ['Anamnese', r.anamnese, 25], ['Red Flags', r.redflags, 20], ['Testauswahl', r.tests, 20], ['Hypothese', r.hypothese, 20], [urgent ? 'Entscheidung und Einsatz' : 'Entscheidung und Therapie', r.behandlung, 15],
    ];
    const good = rows.filter(([, v, max]) => v === max).map(([n]) => n);
    show(
      el('div', { class: 'result' }, el('p', { class: 'total' }, String(r.total)), el('div', {}, el('h2', {}, r.grade[0].toUpperCase() + r.grade.slice(1)), el('p', {}, `von 100 Punkten, +${talerFor(r.total)} Taler`))),
      el('dl', { class: 'bars' }, ...rows.flatMap(([n, v, max]) => [el('dt', {}, n), el('dd', {}, el('meter', { min: 0, max, value: v }), el('span', {}, `${v} / ${max}`))])),
      overlooked && el('p', { class: 'verdict bad' }, 'Das war ein Notfall, und Lena musste ihn erkennen. Darum gibt es höchstens 40 Punkte.'),
      s.early && el('p', { class: 'verdict good' }, 'Du hast früh genug gerufen. Was du danach nicht mehr gefragt oder getestet hast, zählt nicht als Fehler.'),
      !overlooked && r.missedRedflags.length > 0 && el('p', { class: 'verdict bad' }, 'Eine Red Flag hat gefehlt. Darum gibt es höchstens 79 Punkte.'),
      good.length > 0 && el('p', { class: 'verdict good' }, el('strong', {}, 'Das lief gut: '), good.join(', ')),
      errors.length > 0 && el('section', {}, el('h3', {}, 'Das schauen wir uns an'), el('ul', {}, ...errors.map((m) => el('li', {}, el('strong', {}, `${m.area}: `), topicOf(c, m.topic)!.title)))),
      el('div', { class: 'row end' }, button('Zurück ins Studio', done),
        errors.length > 0 ? button('Fehler besprechen', () => besprechung(0), 'primary') : button(`Was du von ${first} lernst`, merksatz, 'primary')),
      el('details', {}, el('summary', {}, 'Quellen'), el('ul', {}, ...c.sources.map((q) => el('li', {}, el('a', { href: q.url, target: '_blank', rel: 'noopener' }, q.text))))),
    );
  }

  // --- Fehlerbesprechung: ein Fehler je Bildschirm, danach eine Prüfungsfrage ---
  let errors: Mistake[] = [];
  let sitzt = 0;

  /** Das passende Bild zum Fehler. */
  function picture(m: Mistake): void {
    stage.overlay.replaceChildren();
    stage.clock.hidden = true;
    const [kind, key] = m.topic.split(':');
    const test = kind === 't' ? c.tests.find((t) => t.id === key) : undefined;
    if (m.quote) return patient(c.questions.find((q) => q.id === key)!.mood, m.quote);
    if (test) return showTest(stage, body, test, still);
    if (kind === 'hyp') {
      Object.assign(view, { state: zoom.target.state, grow: 1, load: 0, irritation: 0 });
      stage.show(inner);
      return label(zoom.target.id, zoom.target.label, 'hit');
    }
    if (kind === 'p' && m.load) {
      const i = Number(key);
      Object.assign(view, { state: i ? c.phases[i - 1].tissue : zoom.start.state, grow: 1, load: m.load.value, irritation: m.load.result === 'high' ? 1 : 0 });
      stage.show(inner);
      return label(zoom.target.id, zoom.start.label);
    }
    if (kind === 'auswahl') return showTest(stage, body, c.tests.find((t) => t.value === 'useful' && !s.tested.has(t.id))!, still);
    lena('neutral', m.why.join(' '));
  }
  function besprechung(i: number): void {
    const m = errors[i];
    const test = c.tests.find((t) => `t:${t.id}` === m.topic && t.value === 'required');
    picture(m);
    show(
      el('p', { class: 'count' }, `Fehler ${i + 1} von ${errors.length}: ${m.area}`),
      el('h2', {}, m.title),
      el('dl', { class: 'versus' }, el('div', {}, el('dt', {}, 'Du'), el('dd', {}, m.yours)), el('div', { class: 'better' }, el('dt', {}, 'Besser'), el('dd', {}, m.better))),
      m.quote ? el('p', { class: 'aside' }, el('strong', {}, `${first} hätte gesagt: `), `„${m.quote}“`) : null,
      m.load ? dose(m.load) : null,
      el('section', {}, el('h3', {}, 'Warum?'), ...m.why.map((w) => el('p', {}, rich(w)))),
      test ? el('p', { class: 'aside' }, el('strong', {}, 'So geht er: '), test.game.type === 'hold' && !test.game.direction ? null : rich(`${test.game.hint} `), solution(test)) : null,
      el('div', { class: 'row end' }, button('Weiß ich jetzt, prüf mich', () => frage(i), 'primary')),
    );
  }
  function dose({ value, range: [a, b], result }: NonNullable<Mistake['load']>): HTMLElement {
    const text = { low: 'zu wenig', ok: 'passend', high: 'zu viel' }[result];
    return el('div', { class: 'dose' }, el('p', {}, el('strong', {}, 'Deine Dosis: '), `${text}. Der grüne Bereich wäre richtig gewesen.`),
      el('div', { class: 'dose-bar', 'aria-hidden': 'true' }, el('i', { style: `left:${a}%;width:${b - a}%` }), el('b', { style: `left:${value}%` })));
  }
  function frage(i: number): void {
    const next = el('div', { class: 'row end' }, button('Erklärung noch mal lesen', () => besprechung(i)));
    show(
      el('p', { class: 'count' }, `Prüfungsfrage ${i + 1} von ${errors.length}`),
      quiz(c.checks[errors[i].topic], (ok) => {
        if (ok) sitzt++;
        mark(game, c, errors[i].topic, ok);
        const last = i === errors.length - 1;
        next.replaceChildren(button(last ? `Was du von ${first} lernst` : 'Nächster Fehler', () => (last ? merksatz() : besprechung(i + 1)), 'primary'));
      }),
      next,
    );
  }
  function merksatz(): void {
    stage.overlay.replaceChildren();
    patient('froh', '', true);
    const end = el('div', { class: 'row end' }, button('Zurück ins Studio', done));
    show(
      errors.length > 0 && el('p', { class: 'count' }, `${sitzt} von ${errors.length} Prüfungsfragen saßen sofort`),
      el('h2', {}, `Das lernst du von ${first}`),
      el('div', { class: 'note-card' }, el('h3', {}, c.takeaway.title), el('p', {}, rich(c.takeaway.text))),
      el('ul', {}, ...c.lessons.map((l) => el('li', {}, rich(l)))),
      el('p', {}, 'Der Merksatz steht jetzt in deinem Merkheft im Studio. Was noch nicht sitzt, kannst du dort weiter üben.'),
      el('section', {}, el('h3', {}, 'Letzte Frage'), quiz(c.checks[BONUS], (ok) => {
        mark(game, c, BONUS, ok);
        end.replaceChildren(button('Zurück ins Studio', done, 'primary'));
      })),
      end,
    );
  }

  const phase = Math.min(run?.phase ?? 0, c.phases.length - 1);
  const resume: Record<Place, () => void> = {
    anamnese: () => anamnese(run ? 'neutral' : 'sorge'),
    hypothese, tests, entscheidung, bericht, auswertung,
    blick: () => void blick(),
    therapie: () => (urgent ? (s.hypothesis ? einsatz(phase) : melden()) : void rehab(phase, true)),
  };
  resume[run?.place ?? 'anamnese']();
  return {
    stop() {
      stopped = true;
      stopTest?.();
      stage.stop();
      host.replaceChildren();
    },
  };
}
