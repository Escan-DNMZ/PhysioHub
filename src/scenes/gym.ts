import { play, setSound } from '../audio';
import { knieVkb } from '../cases/knie-vkb';
import { reduced, type Game, type Scene } from '../game';
import { drawBackground, drawBarbell, drawObject, drawRoomFront } from '../gfx/gym';
import { drawBenchPresser, drawPerson, LOOKS, SPRITE_H, SPRITE_W, type Dir, type Pose } from '../gfx/people';
import { button, el } from '../ui/dom';
import { openMerkheft, openTopics } from '../ui/merkheft';
import { MAP, ROOM, TILE, type Athlete } from '../world/map';
import { findPath, type Point } from '../world/path';

interface Actor {
  x: number;
  y: number;
  dir: Dir;
  moving: boolean;
}
type PatientState = 'wartet' | 'folgt' | 'trainiert';
type Target = { kind: 'athlete'; a: Athlete } | { kind: 'patient' } | { kind: 'liege' };

const SPEED = 78;
const center = (p: Point) => ({ x: p.x * TILE + 8, y: p.y * TILE + 13 });
const tileOf = (a: { x: number; y: number }): Point => ({ x: Math.floor(a.x / TILE), y: Math.floor(a.y / TILE) });

let background: HTMLCanvasElement | null = null;

export function runGym(host: HTMLElement, game: Game, onCase: () => void): Scene {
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

  const healed = (game.save.results[knieVkb.id]?.best ?? 0) >= 60;
  const me: Actor = { ...center(MAP.spawn), dir: 'left', moving: false };
  const pat: Actor = { ...center(MAP.patient), dir: 'down', moving: false };
  let patient: PatientState = healed ? 'trainiert' : 'wartet';
  const trail: { x: number; y: number }[] = [];
  let path: Point[] = [];
  let pending: Target | null = null;
  let talking = false;
  let pace = 1;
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
    openMerkheft(game, [knieVkb], heftLabel);
  }, 'small');
  function heftLabel(): void {
    const n = openTopics(game, knieVkb).length;
    heft.textContent = n ? `Merkheft (${n} offen)` : 'Merkheft';
  }
  heftLabel();
  const hud = el('header', { class: 'hud' },
    el('div', { class: 'brand' }, el('h1', {}, 'PhysioHub'), task),
    el('div', { class: 'row' },
      el('span', { class: 'taler' }, `${game.save.taler} Taler`),
      heft,
      toggle('Ton', () => game.save.settings.sound, (v) => { setting({ sound: v }); setSound(v); }),
      toggle('Animation', () => !game.save.settings.reducedMotion, (v) => setting({ reducedMotion: !v })),
    ),
  );
  host.append(canvas, hud, prompt, box, el('p', { class: 'note' }, 'Lernspiel, ersetzt keine medizinische Beratung.'));

  function setTask(): void {
    task.textContent = {
      wartet: 'Bei den Boxen humpelt jemand. Geh hin.',
      folgt: 'Bring Jonas in deinen Raum zur Liege.',
      trainiert: 'Jonas ist zurück im Training. Weitere Fälle folgen.',
    }[patient];
  }
  setTask();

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

  const posOf = (t: Target) => (t.kind === 'athlete' ? center(t.a) : t.kind === 'patient' ? pat : center(MAP.liege));
  const near = (t: Target) => {
    const p = posOf(t);
    const reach = t.kind === 'athlete' && ['bench', 'theke'].includes(t.a.act) ? 50 : 34;
    return Math.hypot(p.x - me.x, p.y - me.y) < reach;
  };
  function targets(): Target[] {
    const list: Target[] = MAP.athletes.map((a) => ({ kind: 'athlete', a }));
    if (patient === 'folgt') list.unshift({ kind: 'liege' });
    else list.unshift({ kind: 'patient' });
    return list;
  }
  const current = () => targets().find(near) ?? null;

  function say(name: string, text: string, actions: [string, () => void, boolean?][]): void {
    talking = true;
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
    play('tap');
    const p = posOf(t);
    me.dir = Math.abs(p.x - me.x) > Math.abs(p.y - me.y) ? (p.x > me.x ? 'right' : 'left') : p.y > me.y ? 'down' : 'up';
    if (t.kind === 'athlete') {
      const i = lineIndex.get(t.a.id) ?? 0;
      lineIndex.set(t.a.id, (i + 1) % t.a.lines.length);
      say(t.a.name, t.a.lines[i], [['Weiter', () => {}, true]]);
    } else if (t.kind === 'liege') onCase();
    else if (patient === 'trainiert') {
      say('Jonas', 'Schau, Landung ganz leise! Willst du den Fall noch mal durchgehen?', [
        ['Später', () => {}],
        ['Fall wiederholen', () => { patient = 'folgt'; setTask(); }, true],
      ]);
    } else {
      pat.dir = 'down';
      say('Jonas', knieVkb.opening, [
        ['Später', () => {}],
        ['Komm mit in meinen Raum', () => { patient = 'folgt'; trail.length = 0; setTask(); }, true],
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
        const to = center(path[0]);
        const [dx, dy] = [to.x - me.x, to.y - me.y];
        const d = Math.hypot(dx, dy);
        const s = SPEED * dt;
        me.moving = true;
        if (d > 0.5) me.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        if (d <= s) {
          me.x = to.x;
          me.y = to.y;
          path.shift();
        } else {
          me.x += (dx / d) * s;
          me.y += (dy / d) * s;
        }
        if (pending && near(pending)) act();
      }
    }
    // Jonas: humpelt auf und ab oder folgt dir.
    pat.moving = false;
    if (patient === 'folgt') {
      const last = trail.at(-1);
      if (!last || Math.hypot(last.x - me.x, last.y - me.y) > 3) trail.push({ x: me.x, y: me.y });
      const gap = Math.hypot(me.x - pat.x, me.y - pat.y);
      if (gap > 24 && trail.length) {
        const to = trail[0];
        const d = Math.hypot(to.x - pat.x, to.y - pat.y);
        const s = SPEED * dt * (gap > 60 ? 1.6 : 1.02);
        if (Math.abs(to.x - pat.x) > Math.abs(to.y - pat.y)) pat.dir = to.x > pat.x ? 'right' : 'left';
        else if (d > 0.5) pat.dir = to.y > pat.y ? 'down' : 'up';
        pat.moving = true;
        if (d <= s) Object.assign(pat, trail.shift());
        else {
          pat.x += ((to.x - pat.x) / d) * s;
          pat.y += ((to.y - pat.y) / d) * s;
        }
      }
    } else if (patient === 'wartet' && !talking && !near({ kind: 'patient' })) {
      const home = center(MAP.patient);
      pat.x += pace * 14 * dt;
      if (Math.abs(pat.x - home.x) > 18) {
        pat.x = home.x + pace * 18;
        pace = -pace;
      }
      pat.dir = pace > 0 ? 'right' : 'left';
      pat.moving = true;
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
    if (patient === 'trainiert') {
      const c = center(MAP.patient);
      const jump = t ? Math.max(0, Math.sin(t * 3)) * 12 : 0;
      pat.x = c.x;
      pat.y = c.y;
      items.push({ y: c.y, f: () => { shadow(c.x, c.y); sprite(person(6, { dir: 'down', step: 0, crouch: jump ? 0 : 3, arms: jump > 4 ? 'up' : 'normal' }), c.x, c.y - jump); } });
    } else
      items.push({ y: pat.y, f: () => {
        shadow(pat.x, pat.y);
        // Humpeln: kurzer Stand auf dem verletzten Bein, der Körper sackt ab.
        const s = walk(pat, 5);
        sprite(person(6, { dir: pat.dir, step: s, limp: true }), pat.x, pat.y + (s === 1 ? 2 : 0));
      } });
    items.sort((a, b) => a.y - b.y).forEach((i) => i.f());

    const hop = Math.round(Math.sin(t * 5) * 2);
    if (patient === 'wartet') marker(pat.x, pat.y - 42 + hop, '!');
    if (patient === 'folgt') marker(center(MAP.liege).x, center(MAP.liege).y - 44 + hop, 'v');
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
    const t = talking ? null : current();
    prompt.hidden = !t;
    const label = !t ? '' : t.kind === 'liege' ? 'Fall starten' : `Mit ${t.kind === 'patient' ? 'Jonas' : t.a.name} reden`;
    if (prompt.textContent !== label) prompt.textContent = label;
    canvas.dataset.state = `${Math.round(me.x)},${Math.round(me.y)},${patient},${cam.x},${cam.y},${scale}`;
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

  return {
    stop() {
      cancelAnimationFrame(raf);
      abort.abort();
      host.replaceChildren();
    },
  };
}

