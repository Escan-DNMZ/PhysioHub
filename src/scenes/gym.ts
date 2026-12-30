import { play, setAmbience, setSound, speak } from '../audio';
import { CASES, type Case } from '../cases';
import { reduced, type Game, type Scene } from '../game';
import { drawBackground, drawBarbell, drawObject, drawRoomFront } from '../gfx/gym';
import { drawBenchPresser, drawPerson, LOOKS, SPRITE_H, SPRITE_W, type Dir, type Pose } from '../gfx/people';
import { button, el } from '../ui/dom';
import { openMerkheft, openTopics } from '../ui/merkheft';
import { setRun } from '../core/save';
import { openSpielstand } from '../ui/spielstand';
import { MAP, ROOM, TILE, type Athlete } from '../world/map';
import { findPath, type Point } from '../world/path';

interface Actor {
  x: number;
  y: number;
  dir: Dir;
  moving: boolean;
}
type PatientState = 'wartet' | 'folgt' | 'trainiert';
interface Patient extends Actor {
  c: Case;
  name: string;
  state: PatientState;
  /** Rückweg an den eigenen Platz */
  way: Point[];
  pace: number;
}
type Target = { kind: 'athlete'; a: Athlete } | { kind: 'patient'; p: Patient } | { kind: 'liege' };

const SPEED = 78;
const center = (p: Point) => ({ x: p.x * TILE + 8, y: p.y * TILE + 13 });
const tileOf = (a: { x: number; y: number }): Point => ({ x: Math.floor(a.x / TILE), y: Math.floor(a.y / TILE) });

let background: HTMLCanvasElement | null = null;

export function runGym(host: HTMLElement, game: Game, onCase: (c: Case) => void, restart: () => void): Scene {
  background ??= drawBackground();
  const objects = MAP.objects
    .filter((o) => !o.flat)
    .map((o) => {
      const { pix, rise } = drawObject(o);
      return { img: pix.toCanvas(), x: o.x * TILE, y: o.y * TILE - rise, base: (o.y + o.h) * TILE };
    });
  objects.push({ img: drawRoomFront().toCanvas(), x: ROOM.x0 * TILE, y: ROOM.y1 * TILE - 12, base: (ROOM.y1 + 1) * TILE });
  const bar = drawBarbell(20, 7).toCanvas();

  const cache = new Map<string, HTMLCanvasElement>();
  const person = (look: number, pose: Pose) => {
    const key = `${look}${JSON.stringify(pose)}`;
    let c = cache.get(key);
    if (!c) cache.set(key, (c = drawPerson(LOOKS[look], pose).toCanvas()));
    return c;
  };
  const presser = [0, 3, 6, 9].map((push) => drawBenchPresser(LOOKS[2], push).toCanvas());

  const old = game.save.at;
  const me: Actor = { ...(old && !MAP.solid(tileOf(old).x, tileOf(old).y) ? old : center(MAP.spawn)), dir: 'left', moving: false };
  const begun = (c: Case) => game.save.runs[c.def.id];
  const settled = (c: Case): PatientState => ((game.save.results[c.def.id]?.best ?? 0) >= 60 ? 'trainiert' : 'wartet');
  const patients: Patient[] = CASES.map((c) => ({ ...center(c.play.gym.spot), dir: 'down', moving: false, c, name: c.def.patient.name.split(' ')[0], state: settled(c), way: [], pace: 1 }));
  const guest = () => patients.find((p) => p.state === 'folgt');
  const trail: { x: number; y: number }[] = [];
  let path: Point[] = [];
  let pending: Target | null = null;
  let talking = false;
  const lineIndex = new Map<string, number>();
  const keys = new Set<string>();

  // Oberfläche
  const canvas = el('canvas', { class: 'pixels world', 'aria-label': 'Fitnessstudio. Laufen mit Pfeiltasten, WASD oder Tippen.', tabindex: 0 });
  const ctx = canvas.getContext('2d')!;
  const prompt = button('', () => act(), 'primary prompt');
  prompt.hidden = true;
  const box = el('div', { class: 'talk', hidden: true });
  const task = el('p', { class: 'task' });
  const toggle = (name: string, get: () => boolean, set: (v: boolean) => void) => {
    const b = button('', () => {
      set(!get());
      b.textContent = `${name} ${get() ? 'an' : 'aus'}`;
      b.setAttribute('aria-pressed', String(get()));
    }, 'small');
    b.textContent = `${name} ${get() ? 'an' : 'aus'}`;
    b.setAttribute('aria-pressed', String(get()));
    return b;
  };
  const setting = (patch: Partial<Game['save']['settings']>) =>
    game.update({ ...game.save, settings: { ...game.save.settings, ...patch } });
  const heft = button('', () => {
    keys.clear();
    play('buch');
    openMerkheft(game, CASES.map((c) => c.def), heftLabel);
  }, 'small');
  function heftLabel(): void {
    const n = CASES.reduce((sum, c) => sum + openTopics(game, c.def).length, 0);
    heft.textContent = n ? `Merkheft (${n} offen)` : 'Merkheft';
  }
  heftLabel();
  const hud = el('header', { class: 'hud' },
    el('div', { class: 'brand' }, el('h1', {}, 'PhysioHub'), task),
    el('div', { class: 'row' },
      el('span', { class: 'taler' }, `${game.save.taler} Taler`),
      heft,
      button('Spielstand', () => { keys.clear(); openSpielstand(game, restart); }, 'small'),
      toggle('Ton', () => game.save.settings.sound, (v) => { setting({ sound: v }); setSound(v); }),
      toggle('Animation', () => !game.save.settings.reducedMotion, (v) => setting({ reducedMotion: !v })),
    ),
  );
  host.append(canvas, hud, prompt, box, el('p', { class: 'note' }, 'Lernspiel, ersetzt keine medizinische Beratung.'));

  function setTask(): void {
    const g = guest();
    const half = patients.filter((p) => begun(p.c)).at(-1);
    const waiting = patients.filter((p) => p.state === 'wartet');
    task.textContent = g ? `Bring ${g.name} in deinen Raum zur Liege.`
      : half ? `Du warst mitten im Fall von ${half.name}. Geh hin, um weiterzumachen.`
      : waiting.length ? `${waiting[0].c.play.gym.task}${waiting.length > 1 ? ` ${waiting.length} Leute warten auf dich.` : ''}`
      : 'Alle sind zurück im Training. Weitere Fälle folgen.';
  }
  setTask();
  /** Nimmt jemanden mit. Wer vorher mitkam, geht an den eigenen Platz zurück. */
  function invite(p: Patient): void {
    const old = guest();
    if (old && old !== p) {
      old.state = settled(old.c);
      old.way = findPath(MAP.solid, MAP.w, MAP.h, tileOf(old), old.c.play.gym.spot);
    }
    p.state = 'folgt';
    p.way = [];
    trail.length = 0;
    setTask();
  }

  // Größe: ganze Vielfache der Gerätepixel, damit nichts verschmiert.
  let scale = 4;
  let vw = 320;
  let vh = 200;
  let cam = { x: 0, y: 0 };
  function resize(): void {
    const dpr = devicePixelRatio || 1;
    const [w, h] = [innerWidth * dpr, innerHeight * dpr];
    scale = Math.max(1, Math.round(Math.min(w, h) / (w > h ? 240 : 190)));
    vw = Math.ceil(w / scale);
    vh = Math.ceil(h / scale);
    canvas.width = vw;
    canvas.height = vh;
    canvas.style.width = `${(vw * scale) / dpr}px`;
    canvas.style.height = `${(vh * scale) / dpr}px`;
  }
  resize();

  const posOf = (t: Target) => (t.kind === 'athlete' ? center(t.a) : t.kind === 'patient' ? t.p : center(MAP.liege));
  const near = (t: Target) => {
    const p = posOf(t);
    const reach = t.kind === 'athlete' && ['bench', 'theke'].includes(t.a.act) ? 50 : 34;
    return Math.hypot(p.x - me.x, p.y - me.y) < reach;
  };
  function targets(): Target[] {
    const list: Target[] = MAP.athletes.map((a) => ({ kind: 'athlete', a }));
    for (const p of patients) if (p.state !== 'folgt') list.unshift({ kind: 'patient', p });
    if (guest()) list.unshift({ kind: 'liege' });
    return list;
  }
  const current = () => targets().find(near) ?? null;

  function say(name: string, voice: number, text: string, actions: [string, () => void, boolean?][]): void {
    talking = true;
    speak(voice, text);
    path = [];
    box.hidden = false;
    prompt.hidden = true;
    const btns = actions.map(([label, fn, main]) =>
      button(label, () => {
        talking = false;
        box.hidden = true;
        play('tap');
        canvas.focus({ preventScroll: true });
        fn();
      }, main ? 'primary' : ''),
    );
    box.replaceChildren(el('strong', {}, name), el('p', {}, text), el('div', { class: 'row' }, ...btns));
    btns.at(-1)?.focus({ preventScroll: true });
  }

  function act(): void {
    const t = current();
    if (!t || talking) return;
    pending = null;
    path = [];
    const p = posOf(t);
    me.dir = Math.abs(p.x - me.x) > Math.abs(p.y - me.y) ? (p.x > me.x ? 'right' : 'left') : p.y > me.y ? 'down' : 'up';
    if (t.kind === 'athlete') {
      const i = lineIndex.get(t.a.id) ?? 0;
      lineIndex.set(t.a.id, (i + 1) % t.a.lines.length);
      say(t.a.name, t.a.voice, t.a.lines[i], [['Weiter', () => {}, true]]);
    } else if (t.kind === 'liege') onCase(guest()!.c);
    else if (begun(t.p.c)) {
      say(t.p.name, t.p.c.play.voice, 'Machen wir da weiter, wo wir waren?', [
        ['Später', () => {}],
        ['Von vorn anfangen', () => { game.update(setRun(game.save, t.p.c.def.id, null)); invite(t.p); }],
        ['Weitermachen', () => onCase(t.p.c), true],
      ]);
    } else if (t.p.state === 'trainiert') {
      say(t.p.name, t.p.c.play.voice, `${t.p.c.play.gym.back} Willst du den Fall noch mal durchgehen?`, [
        ['Später', () => {}],
        ['Fall wiederholen', () => invite(t.p), true],
      ]);
    } else {
      t.p.dir = 'down';
      say(t.p.name, t.p.c.play.voice, t.p.c.def.opening, [
        ['Später', () => {}],
        ['Komm mit in meinen Raum', () => invite(t.p), true],
      ]);
    }
  }

  function goTo(px: number, py: number): void {
    if (talking) return;
    const hit = targets().find((t) => {
      const p = posOf(t);
      const wide = t.kind === 'liege' ? 28 : 13;
      return Math.abs(px - p.x) < wide && py < p.y + 6 && py > p.y - 34;
    });
    if (hit && near(hit)) return act();
    pending = hit ?? null;
    const to = hit ? tileOf(posOf(hit)) : { x: Math.floor(px / TILE), y: Math.floor(py / TILE) };
    path = findPath(MAP.solid, MAP.w, MAP.h, tileOf(me), to);
  }

  const DIRS: Record<string, [number, number, Dir]> = {
    ArrowUp: [0, -1, 'up'], KeyW: [0, -1, 'up'], ArrowDown: [0, 1, 'down'], KeyS: [0, 1, 'down'],
    ArrowLeft: [-1, 0, 'left'], KeyA: [-1, 0, 'left'], ArrowRight: [1, 0, 'right'], KeyD: [1, 0, 'right'],
  };
  const free = (x: number, y: number) =>
    [[-5, -3], [5, -3], [-5, 2], [5, 2]].every(([dx, dy]) => !MAP.solid(Math.floor((x + dx) / TILE), Math.floor((y + dy) / TILE)));

  function step(dt: number): void {
    me.moving = false;
    if (!talking) {
      const held = [...keys].filter((k) => DIRS[k]);
      if (held.length) {
        path = [];
        pending = null;
        let [dx, dy] = [0, 0];
        for (const k of held) {
          dx += DIRS[k][0];
          dy += DIRS[k][1];
        }
        const len = Math.hypot(dx, dy);
        if (len) {
          me.dir = DIRS[held[held.length - 1]][2];
          const [sx, sy] = [(dx / len) * SPEED * dt, (dy / len) * SPEED * dt];
          if (free(me.x + sx, me.y)) { me.x += sx; me.moving ||= sx !== 0; }
          if (free(me.x, me.y + sy)) { me.y += sy; me.moving ||= sy !== 0; }
        }
      } else if (path.length) {
        advance(me, path, SPEED * dt);
        if (pending && near(pending)) act();
      }
    }
    for (const p of patients) {
      p.moving = false;
      if (p.state === 'folgt') follow(p, dt);
      else if (p.way.length) advance(p, p.way, SPEED * dt);
      else if (p.state === 'wartet' && p.c.play.gym.sign === 'humpelt' && !talking && !near({ kind: 'patient', p })) {
        const home = center(p.c.play.gym.spot);
        p.x += p.pace * 14 * dt;
        if (Math.abs(p.x - home.x) > 18) {
          p.x = home.x + p.pace * 18;
          p.pace = -p.pace;
        }
        p.dir = p.pace > 0 ? 'right' : 'left';
        p.moving = true;
      }
    }
  }
  function advance(a: Actor, way: Point[], s: number): void {
    const to = center(way[0]);
    const [dx, dy] = [to.x - a.x, to.y - a.y];
    const d = Math.hypot(dx, dy);
    a.moving = true;
    if (d > 0.5) a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
    if (d <= s) {
      a.x = to.x;
      a.y = to.y;
      way.shift();
    } else {
      a.x += (dx / d) * s;
      a.y += (dy / d) * s;
    }
  }
  function follow(p: Patient, dt: number): void {
    const last = trail.at(-1);
    if (!last || Math.hypot(last.x - me.x, last.y - me.y) > 3) trail.push({ x: me.x, y: me.y });
    const gap = Math.hypot(me.x - p.x, me.y - p.y);
    if (gap <= 24 || !trail.length) return;
    const to = trail[0];
    const d = Math.hypot(to.x - p.x, to.y - p.y);
    const s = SPEED * dt * (gap > 60 ? 1.6 : 1.02);
    if (Math.abs(to.x - p.x) > Math.abs(to.y - p.y)) p.dir = to.x > p.x ? 'right' : 'left';
    else if (d > 0.5) p.dir = to.y > p.y ? 'down' : 'up';
    p.moving = true;
    if (d <= s) Object.assign(p, trail.shift());
    else {
      p.x += ((to.x - p.x) / d) * s;
      p.y += ((to.y - p.y) / d) * s;
    }
  }

  /** Wie nah ein Geräusch ist: 1 direkt daneben, 0 außer Hörweite. */
  const nearness = (p: { x: number; y: number }, reach: number) => Math.max(0, 1 - Math.hypot(p.x - me.x, p.y - me.y) / reach);
  let foot = 0;
  const reps = new Map<string, number>();
  function sounds(time: number): void {
    const beat = me.moving ? Math.floor(time / 250) : 0;
    if (beat && beat !== foot) {
      const t = tileOf(me);
      play(t.x > ROOM.x0 && t.y <= ROOM.y1 ? 'holz' : 'schritt');
    }
    foot = beat;
    if (reduced(game)) return;
    for (const a of MAP.athletes) {
      if (a.act === 'theke') continue;
      // Dieselbe Bewegung wie in draw(): eine Wiederholung dauert 2π / 2,4 Sekunden.
      const rep = a.act === 'run' ? Math.floor(time / 222) : Math.floor(((time / 1000) * 2.4 + a.look - Math.PI * (a.act === 'deadlift' ? 0.5 : 1.5)) / (2 * Math.PI));
      const old = reps.get(a.id);
      reps.set(a.id, rep);
      if (old === undefined || old === rep) continue;
      if (a.act === 'run') play('schritt', nearness(center(a), 110) * 0.7);
      else play(a.act === 'deadlift' ? 'ablegen' : 'hantel', nearness(center(a), 170) ** 1.5 * 0.7);
    }
  }

  const sprite = (img: HTMLCanvasElement, x: number, y: number) =>
    ctx.drawImage(img, Math.round(x - SPRITE_W / 2), Math.round(y - SPRITE_H + 2));
  const shadow = (x: number, y: number, r = 7) => {
    ctx.fillStyle = 'rgba(10,20,28,.35)';
    ctx.fillRect(Math.round(x - r), Math.round(y - 2), r * 2, 3);
    ctx.fillRect(Math.round(x - r + 2), Math.round(y - 3), r * 2 - 4, 5);
  };

  function draw(time: number): void {
    const t = reduced(game) ? 0 : time / 1000;
    const world = { w: MAP.w * TILE, h: MAP.h * TILE };
    const clamp = (v: number, view: number, size: number) => (view >= size ? (size - view) / 2 : Math.max(0, Math.min(size - view, v)));
    cam = { x: Math.round(clamp(me.x - vw / 2, vw, world.w)), y: Math.round(clamp(me.y - 14 - vh / 2, vh, world.h)) };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#12212b';
    ctx.fillRect(0, 0, vw, vh);
    ctx.translate(-cam.x, -cam.y);
    ctx.drawImage(background!, 0, 0);

    const items: { y: number; f: () => void }[] = objects.map((o) => ({ y: o.base, f: () => ctx.drawImage(o.img, o.x, o.y) }));
    for (const a of MAP.athletes) {
      const c = center(a);
      const wave = (Math.sin(t * 2.4 + a.look) + 1) / 2;
      if (a.act === 'squat') {
        const crouch = Math.round(wave * 6);
        items.push({ y: c.y + 14, f: () => {
          shadow(c.x, c.y + 4, 9);
          sprite(person(a.look, { dir: 'down', step: 0, crouch, arms: 'front' }), c.x, c.y + 4);
          ctx.drawImage(bar, c.x - 22, c.y - 22 + crouch);
        } });
      } else if (a.act === 'deadlift') {
        const crouch = Math.round(wave * 5);
        items.push({ y: c.y, f: () => {
          shadow(c.x, c.y, 9);
          sprite(person(a.look, { dir: 'down', step: 0, crouch, arms: 'low' }), c.x, c.y);
          ctx.drawImage(bar, c.x - 22, c.y - 17 + crouch);
        } });
      } else if (a.act === 'bench') items.push({ y: c.y + 18, f: () => ctx.drawImage(presser[Math.min(3, Math.floor(wave * 4))], c.x - 24, c.y - 26) });
      else if (a.act === 'run')
        items.push({ y: c.y + 20, f: () => sprite(person(a.look, { dir: 'up', step: Math.floor(t * 9) & 3 }), c.x + 8, c.y + 10) });
      else items.push({ y: c.y, f: () => sprite(person(a.look, { dir: 'down', step: 0 }), c.x, c.y) });
    }
    const walk = (a: Actor, rate: number) => (a.moving ? Math.floor((time / 1000) * rate) & 3 : 0);
    items.push({ y: me.y, f: () => { shadow(me.x, me.y); sprite(person(0, { dir: me.dir, step: walk(me, 8) }), me.x, me.y); } });
    for (const p of patients) items.push({ y: p.y, f: () => drawPatient(p, t, walk(p, 5)) });
    items.sort((a, b) => a.y - b.y).forEach((i) => i.f());

    const hop = Math.round(Math.sin(t * 5) * 2);
    for (const p of patients) if (p.state === 'wartet') marker(p.x, p.y - 42 + hop, '!');
    if (guest()) marker(center(MAP.liege).x, center(MAP.liege).y - 44 + hop, 'v');
  }

  function drawPatient(p: Patient, t: number, step: number): void {
    const { look, sign } = p.c.play.gym;
    const hurt = p.state !== 'trainiert';
    const pose: Pose = { dir: p.dir, step };
    let lift = 0;
    shadow(p.x, p.y);
    if (hurt && sign === 'humpelt') {
      // Kurzer Stand auf dem verletzten Bein, der Körper sackt ab.
      pose.limp = true;
      lift = step === 1 ? -2 : 0;
    } else if (!p.moving) {
      pose.dir = 'down';
      if (sign === 'ruecken') {
        // Vorher: vorgebeugt, richtet sich mühsam ein Stück auf. Nachher: Kreuzheben mit der Stange.
        const wave = (Math.sin(t * (hurt ? 0.9 : 2)) + 1) / 2;
        pose.crouch = hurt ? 3 + Math.round(wave * 2) : Math.round(wave * 5);
        pose.arms = 'low';
      } else if (sign === 'beine') {
        // Vorher: steht unsicher und tritt auf der Stelle. Nachher: marschiert wieder.
        pose.step = Math.floor(t * (hurt ? 1.4 : 5)) & 3;
        if (hurt) pose.crouch = 1 + (Math.floor(t * 0.7) & 1);
      } else if (hurt) {
        // Hebt den Arm, kommt nicht weit und lässt ihn schnell wieder sinken.
        const k = (t % 3) / 3;
        if (p.state === 'wartet') pose.raise = Math.round((k < 0.6 ? k / 0.6 : k < 0.7 ? 1 : Math.max(0, 1 - (k - 0.7) * 8)) * 4) / 10;
      } else if (sign === 'humpelt') {
        lift = t ? Math.max(0, Math.sin(t * 3)) * 12 : 0;
        pose.crouch = lift ? 0 : 3;
        pose.arms = lift > 4 ? 'up' : 'normal';
      } else pose.arms = Math.sin(t * 2.2) > 0 ? 'up' : 'front';
    }
    sprite(person(look, pose), p.x, p.y - lift);
    if (!hurt && sign === 'ruecken' && !p.moving) ctx.drawImage(bar, Math.round(p.x) - 22, Math.round(p.y) - 17 + (pose.crouch ?? 0));
  }

  function marker(x: number, y: number, kind: '!' | 'v'): void {
    x = Math.round(x);
    ctx.fillStyle = '#12212b';
    ctx.fillRect(x - 5, y - 1, 11, 13);
    ctx.fillStyle = '#efc14a';
    ctx.fillRect(x - 4, y, 9, 11);
    ctx.fillStyle = '#12212b';
    if (kind === '!') {
      ctx.fillRect(x - 1, y + 2, 3, 4);
      ctx.fillRect(x - 1, y + 7, 3, 2);
    } else for (let i = 0; i < 4; i++) ctx.fillRect(x - 3 + i, y + 3 + i, 7 - i * 2, 1);
  }

  let raf = 0;
  let last = performance.now();
  function frame(now: number): void {
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw(now);
    sounds(now);
    const t = talking ? null : current();
    prompt.hidden = !t;
    const label = !t ? '' : t.kind === 'liege' ? 'Fall starten' : `Mit ${t.kind === 'patient' ? t.p.name : t.a.name} reden`;
    if (prompt.textContent !== label) prompt.textContent = label;
    canvas.dataset.state = `${Math.round(me.x)},${Math.round(me.y)},${patients.map((p) => p.state).join('/')},${cam.x},${cam.y},${scale}`;
    raf = requestAnimationFrame(frame);
  }

  const abort = new AbortController();
  const on = { signal: abort.signal };
  addEventListener('resize', resize, on);
  addEventListener('blur', () => keys.clear(), on);
  addEventListener('keyup', (e) => keys.delete(e.code), on);
  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (DIRS[e.code]) {
      keys.delete(e.code);
      keys.add(e.code);
      e.preventDefault();
    } else if (e.code === 'KeyE' && !e.repeat) act();
  }, on);
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    goTo(((e.clientX - r.left) / r.width) * vw + cam.x, ((e.clientY - r.top) / r.height) * vh + cam.y);
  }, on);
  raf = requestAnimationFrame(frame);
  setAmbience(true);
  const here = () => {
    const at = { x: Math.round(me.x), y: Math.round(me.y) };
    if (at.x !== game.save.at?.x || at.y !== game.save.at?.y) game.update({ ...game.save, at });
  };
  const saver = setInterval(here, 2000);
  addEventListener('pagehide', here, on);
  document.addEventListener('visibilitychange', here, on);

  return {
    stop() {
      here();
      clearInterval(saver);
      setAmbience(false);
      cancelAnimationFrame(raf);
      abort.abort();
      host.replaceChildren();
    },
  };
}

