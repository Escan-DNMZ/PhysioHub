/** Alle Geräusche. Quellen und Lizenzen: docs/klaenge.md */
const FILES = import.meta.glob<string>('./sounds/*.mp3', { eager: true, query: '?url', import: 'default' });

/** Lautstärke je Geräusch. Mehrere Dateien: Es wird abgewechselt. */
const SOUNDS = {
  tap: [0.22, 'tap'],
  griff: [0.4, 'griff'],
  gut: [0.3, 'gut'],
  schlecht: [0.4, 'schlecht'],
  reaktion: [0.4, 'reaktion'],
  zoom: [0.45, 'zoom'],
  zeit: [0.2, 'zeit'],
  geschafft: [0.4, 'geschafft'],
  buch: [0.35, 'buch'],
  papier: [0.4, 'papier'],
  tuer: [0.35, 'tuer'],
  notfall: [0.2, 'notfall'],
  schritt: [0.12, 'schritt1', 'schritt2'],
  holz: [0.2, 'holz1', 'holz2'],
  hantel: [0.3, 'hantel1', 'hantel2'],
  ablegen: [0.35, 'hantel3'],
} satisfies Record<string, [number, ...string[]]>;
export type Sound = keyof typeof SOUNDS;

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let enabled = true;
let ready: Promise<unknown> | null = null;
const buffers = new Map<string, AudioBuffer>();
const turn = new Map<Sound, number>();
let wantAmbience = false;
let ambience: AudioBufferSourceNode | null = null;

async function bytes(url: string): Promise<ArrayBuffer> {
  // In der Ein-Datei-Fassung stecken die Töne direkt im Code.
  if (url.startsWith('data:')) return Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), (c) => c.charCodeAt(0)).buffer;
  return (await fetch(url)).arrayBuffer();
}

/** Browser erlauben Ton erst nach der ersten Berührung. */
function unlock(): void {
  if (!enabled) return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.connect(ctx.destination);
      const c = ctx;
      ready = Promise.all(Object.entries(FILES).map(async ([path, url]) => {
        try {
          buffers.set(path.slice(9, -4), await c.decodeAudioData(await bytes(url)));
        } catch {
          // Fehlt ein Geräusch, bleibt es still.
        }
      })).then(startAmbience);
    }
    if (ctx.state !== 'running' && !document.hidden) void ctx.resume();
  } catch {
    // Ohne Ton geht das Spiel genauso.
  }
}
for (const type of ['pointerup', 'click', 'keydown']) document.addEventListener(type, unlock, true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) void ctx?.suspend();
  else if (enabled) void ctx?.resume();
});

export function setSound(on: boolean): void {
  enabled = on;
  if (out) out.gain.value = on ? 1 : 0;
  if (on) startAmbience();
  else stopAmbience();
}

/** near: 0 bis 1, je weiter weg, desto leiser. */
export function play(name: Sound, near = 1): void {
  if (!enabled || !ctx || near <= 0) return;
  const asked = performance.now();
  const start = () => {
    if (!enabled || !ctx || !out || performance.now() - asked > 400) return;
    const [volume, ...files] = SOUNDS[name] as [number, ...string[]];
    const n = turn.get(name) ?? 0;
    turn.set(name, n + 1);
    const buffer = buffers.get(files[n % files.length]);
    if (!buffer) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    // Kleine Unterschiede, damit Schritte und Hanteln nicht wie eine Maschine klingen.
    if (files.length > 1) source.playbackRate.value = 0.94 + Math.random() * 0.12;
    gain.gain.value = volume * near;
    source.connect(gain).connect(out);
    source.start();
  };
  if (buffers.size) start();
  else void ready?.then(start);
}

/** Plappern wie in alten Rollenspielen: kurze Töne in der Stimmlage der Figur. */
export function speak(voice: number, text: string): void {
  if (!enabled || !ctx || !out) return;
  const n = Math.max(2, Math.min(9, Math.round(text.length / 9)));
  for (let i = 0; i < n; i++) {
    const at = ctx.currentTime + i * 0.075;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = voice * [1, 1.12, 0.94, 1.19, 1.06][(i * 3 + text.length) % 5];
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.09, at + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + 0.07);
  }
}

/** Leises Brummen der Lüftung und Laufbänder im Studio. */
export function setAmbience(on: boolean): void {
  wantAmbience = on;
  if (on) startAmbience();
  else stopAmbience();
}
function startAmbience(): void {
  const buffer = buffers.get('studio');
  if (!wantAmbience || !enabled || ambience || !ctx || !out || !buffer) return;
  ambience = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = 0.1;
  ambience.buffer = buffer;
  ambience.loop = true;
  ambience.connect(gain).connect(out);
  ambience.start();
}
function stopAmbience(): void {
  ambience?.stop();
  ambience = null;
}
