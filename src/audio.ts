type Sound = 'tap' | 'gut' | 'schlecht' | 'zoom' | 'zeit' | 'muenze' | 'knall';

const NOTES: Record<Sound, [freq: number, at: number, len: number][]> = {
  tap: [[520, 0, 0.04]],
  gut: [[523, 0, 0.08], [659, 0.08, 0.08], [784, 0.16, 0.14]],
  schlecht: [[220, 0, 0.12], [165, 0.12, 0.2]],
  zoom: [[180, 0, 0.1], [260, 0.09, 0.1], [380, 0.18, 0.1], [560, 0.27, 0.16]],
  zeit: [[440, 0, 0.05], [440, 0.12, 0.05], [440, 0.24, 0.05], [660, 0.36, 0.12]],
  muenze: [[988, 0, 0.07], [1319, 0.07, 0.22]],
  knall: [[90, 0, 0.12]],
};

let ctx: AudioContext | null = null;
let enabled = true;

export const setSound = (on: boolean) => void (enabled = on);

export function play(name: Sound): void {
  if (!enabled) return;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    for (const [f, at, len] of NOTES[name]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + at;
      o.type = 'square';
      o.frequency.value = f;
      g.gain.setValueAtTime(0.035, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + len);
    }
  } catch {
    // Ohne Ton geht das Spiel genauso.
  }
}
