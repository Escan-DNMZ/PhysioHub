import { play } from '../audio';
import type { GripId, Mood, TestDef } from '../core/types';
import type { Body, BodyState } from '../gfx/scene';
import { axisOf, gradeHold, gradeWatch, type HoldGame, type WatchGame } from '../minigames/drag';
import { button, el } from '../ui/dom';
import { rich } from '../ui/glossary';
import type { Stage } from './stage';

const GRIPS: Record<GripId, string> = {
  femur: 'Distaler Oberschenkel',
  patella: 'Patella',
  tibia: 'Tibiakopf',
  fuss: 'Fuß und Sprunggelenk',
  wade: 'Wade',
  fibula: 'Fibulaköpfchen',
  aussen: 'Knie von lateral',
  innen: 'Knie von medial',
  knie: 'Knie',
  schienbein: 'Distale Tibia',
  achilles: 'Achillessehne',
  ferse: 'Ferse',
  fussrand: 'Lateraler Fußrand',
  grosszeh: 'Großzehe',
  kopf: 'Kopf',
  schulter: 'Schulter',
  ellenbogen: 'Ellenbogen',
  handgelenk: 'Handgelenk',
  hand: 'Hand',
};
const DIRECTION = { up: 'nach oben', down: 'nach unten', left: 'nach links', right: 'nach rechts' } as const;

/** Lösung in Worten, falls es zweimal nicht geklappt hat. */
export function solution(t: TestDef): string {
  const g = t.game;
  if (g.type === 'watch') return g.reactsAt === null ? 'Hier gibt es keine Reaktion: bis zum Ende bewegen.' : `Die Reaktion kommt bei etwa ${g.reactsAt} Grad.`;
  const grips = g.correct.map((c) => GRIPS[c]).join(' und ');
  return g.direction ? `Griff: ${grips}. Bewegung im Bild ${DIRECTION[g.direction]}.` : `${g.action ?? 'Abtasten'}: ${grips}.`;
}

/** Der richtig ausgeführte Test als Dauerschleife, für die Besprechung. */
export function showTest(stage: Stage, body: Body, t: TestDef, still: () => boolean): void {
  const g = t.game;
  stage.show((p, time) => {
    const k = still() ? 1 : (1 - Math.cos(time * 2)) / 2;
    if (g.type === 'watch') return body.draw(p, { pose: g.motion, angle: (g.reactsAt ?? g.range) * k, hands: [body.lead], t: time });
    const st: BodyState = { pose: g.pose, hands: g.correct, t: time };
    if (g.correct.includes('patella') && g.direction === 'down') st.patella = g.give * k;
    else if (g.direction) st.shift = (g.direction === 'left' ? -1 : 1) * g.give * k;
    body.draw(p, st);
  });
}

/**
 * Ein Handgriff auf der Bühne. onResult bekommt, ob er sauber war.
 * Gibt eine Funktion zurück, die alle Zeiger-Ereignisse löst.
 */
export function runTest(stage: Stage, panel: HTMLElement, body: Body, t: TestDef, still: () => boolean, onResult: (clean: boolean) => void, onBack: () => void): () => void {
  const abort = new AbortController();
  const on = { signal: abort.signal };
  let done = false;
  /** Während der Vorführung zählen eigene Bewegungen nicht. */
  let showing = false;
  const finish = (clean: boolean) => {
    if (done) return;
    done = true;
    abort.abort();
    stage.canvas.style.cursor = '';
    onResult(clean);
  };
  const back = () => button('Anderer Test', () => {
    if (done || showing) return;
    done = true;
    abort.abort();
    stage.canvas.style.cursor = '';
    onBack();
  });
  stage.canvas.style.cursor = 'grab';
  if (t.game.type === 'hold') hold(t.game);
  else watch(t.game);
  return () => {
    done = true;
    abort.abort();
    stage.canvas.style.cursor = '';
  };

  function hold(g: HoldGame): void {
    const chosen: GripId[] = [];
    const st: BodyState = { pose: g.pose, shift: 0, patella: 0, hands: chosen };
    const onPatella = g.correct.includes('patella') && g.direction === 'down';
    let mood: Mood = 'neutral';
    stage.show((p, time) => {
      body.draw(p, { ...st, mood, t: time });
      body.face?.(p, mood, time);
    });

    const status = el('p', { class: 'status', 'aria-live': 'polite' });
    const need = g.correct.length;
    const marks = new Map<GripId, HTMLButtonElement[]>();
    const go = button(g.direction ? 'Griff sitzt' : (g.action ?? 'Abtasten'), () => (g.direction ? startPull() : finish(gradeHold(g, chosen, 0, 0))), 'primary');
    const auto = button('Einfach ausführen', demo);
    const list = el('div', { class: 'grips' });

    const refresh = () => {
      for (const [id, nodes] of marks)
        for (const n of nodes) n.setAttribute('aria-pressed', String(chosen.includes(id)));
      go.disabled = chosen.length !== need;
      status.textContent = chosen.length < need ? `Wähle ${need === 1 ? 'einen Griffpunkt' : `${need} Griffpunkte`}. Gewählt: ${chosen.length}` : 'Bereit.';
    };
    const toggle = (id: GripId) => {
      const i = chosen.indexOf(id);
      if (i >= 0) chosen.splice(i, 1);
      else {
        if (chosen.length >= need) chosen.shift();
        chosen.push(id);
      }
      play('griff');
      refresh();
    };
    for (const id of g.grips) {
      const [x, y] = body.grip({ pose: g.pose }, id);
      const mark = el('button', { type: 'button', class: 'mark', 'aria-label': GRIPS[id], onclick: () => toggle(id) });
      stage.place(mark, x, y);
      const b = button(GRIPS[id], () => toggle(id), 'grip small');
      list.append(b);
      marks.set(id, [mark, b]);
    }
    panel.replaceChildren(el('h2', {}, t.name), el('p', {}, rich(g.hint)), list, status, el('div', { class: 'row' }, go, auto, back()));
    refresh();

    function startPull(): void {
      stage.overlay.replaceChildren();
      const [ax, ay] = axisOf(g);
      status.textContent = 'Jetzt im Bild ziehen und loslassen.';
      panel.replaceChildren(el('h2', {}, t.name), el('p', {}, rich(g.hint)), status, el('div', { class: 'row' }, button('Griff ändern', () => { stage.canvas.style.cursor = 'grab'; abortPull.abort(); stage.overlay.replaceChildren(); hold(g); }), auto, back()));
      let from: { x: number; y: number } | null = null;
      let [dx, dy] = [0, 0];
      const abortPull = new AbortController();
      abort.signal.addEventListener('abort', () => abortPull.abort());
      const o = { signal: abortPull.signal };
      const reset = () => {
        from = null;
        if (showing) return;
        st.shift = 0;
        st.patella = 0;
        mood = 'neutral';
      };
      const right = gradeHold(g, chosen, ax * 40, ay * 40);
      stage.canvas.addEventListener('pointerdown', (e) => {
        from = stage.point(e);
        dx = dy = 0;
        try { stage.canvas.setPointerCapture(e.pointerId); } catch { /* Zeiger ist schon weg */ }
      }, o);
      stage.canvas.addEventListener('pointermove', (e) => {
        if (!from || showing) return;
        const q = stage.point(e);
        dx = q.x - from.x;
        dy = q.y - from.y;
        // Das Gelenk gibt erst leicht, dann immer schwerer nach.
        const along = (dx * ax + dy * ay) / 40;
        const give = right ? g.give : 2;
        const v = give * Math.tanh(along * 1.4);
        if (onPatella) st.patella = Math.max(0, v);
        else st.shift = g.direction === 'left' ? -v : v;
        mood = Math.abs(along) > 0.6 ? 'sorge' : 'denkt';
      }, o);
      stage.canvas.addEventListener('pointerup', () => {
        if (!from || showing) return;
        const [a, b] = [dx, dy];
        reset();
        if (Math.hypot(a, b) >= 6) finish(gradeHold(g, chosen, a, b));
      }, o);
      stage.canvas.addEventListener('pointercancel', reset, o);
    }

    async function demo(): Promise<void> {
      showing = true;
      chosen.splice(0, chosen.length, ...g.correct);
      stage.overlay.replaceChildren();
      panel.querySelectorAll('button').forEach((b) => (b.disabled = true));
      if (!still())
        await stage.animate(1300, (ms) => {
          const v = g.give * Math.sin((ms / 1300) * Math.PI);
          if (onPatella) st.patella = v;
          else if (g.direction) st.shift = g.direction === 'left' ? -v : v;
          mood = 'denkt';
        });
      finish(true);
    }
  }

  function watch(g: WatchGame): void {
    const st: BodyState = { pose: g.motion, angle: 0, hands: [body.lead] };
    let peak = 0;
    let hurt = false;
    const reacts = () => g.reactsAt !== null && (st.angle ?? 0) >= g.reactsAt;
    const gauge = el('p', { class: 'status', 'aria-live': 'off' }, '0 Grad');
    stage.show((p, time) => {
      if (reacts() !== hurt) {
        hurt = !hurt;
        if (hurt) play('reaktion');
      }
      const mood: Mood = reacts() ? 'schmerz' : (st.angle ?? 0) > 20 ? 'denkt' : 'neutral';
      body.draw(p, { ...st, mood, t: time });
      body.face?.(p, mood, time);
      gauge.textContent = `${Math.round(st.angle ?? 0)} Grad`;
    });
    const auto = button('Einfach ausführen', async () => {
      showing = true;
      auto.disabled = true;
      const end = g.reactsAt ?? g.range;
      if (!still()) await stage.animate(1600, (ms) => (st.angle = (end * ms) / 1600));
      finish(true);
    });
    panel.replaceChildren(el('h2', {}, t.name), el('p', {}, rich(g.hint)), el('p', {}, `Im Bild gedrückt halten und ${DIRECTION[g.pull ?? 'up']} ziehen. Achte auf das Gesicht.`), gauge, el('div', { class: 'row' }, auto, back()));
    let from: { x: number; y: number } | null = null;
    const reset = () => {
      from = null;
      if (showing) return;
      st.angle = 0;
      peak = 0;
    };
    stage.canvas.addEventListener('pointerdown', (e) => {
      from = stage.point(e);
      peak = 0;
      try { stage.canvas.setPointerCapture(e.pointerId); } catch { /* Zeiger ist schon weg */ }
    }, on);
    stage.canvas.addEventListener('pointermove', (e) => {
      if (!from || showing) return;
      const q = stage.point(e);
      st.angle = Math.max(0, Math.min(g.range, ((g.pull === 'left' ? from.x - q.x : from.y - q.y) / 105) * g.range));
      peak = Math.max(peak, st.angle);
    }, on);
    stage.canvas.addEventListener('pointerup', () => {
      if (!from || showing) return;
      const reached = peak;
      reset();
      if (reached >= 6) finish(gradeWatch(g, reached));
    }, on);
    stage.canvas.addEventListener('pointercancel', reset, on);
  }
}
