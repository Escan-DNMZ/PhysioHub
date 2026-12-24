import { STAGE_H, STAGE_W } from '../gfx/patient';
import { Pix } from '../gfx/pix';
import { el } from '../ui/dom';

export type Painter = (p: Pix, t: number) => void;

/** Bildfläche mit eigener Zeichenschleife, Beschriftungen und Zoom-Übergang. */
export class Stage {
  readonly root = el('div', { class: 'stage' });
  readonly canvas = el('canvas', { class: 'pixels', width: STAGE_W, height: STAGE_H });
  readonly overlay = el('div', { class: 'overlay' });
  readonly clock = el('p', { class: 'clock', hidden: true, 'aria-live': 'polite' });
  private ctx = this.canvas.getContext('2d')!;
  private pix = new Pix(STAGE_W, STAGE_H);
  private paint: Painter = () => {};
  private raf = 0;
  private start = performance.now();
  private busy = false;

  constructor(private still: () => boolean) {
    this.root.append(this.canvas, this.overlay, this.clock);
    const loop = (now: number) => {
      if (!this.busy) this.render(now);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private render(now: number): void {
    this.paint(this.pix, this.still() ? 1 : (now - this.start) / 1000);
    this.pix.present(this.ctx);
  }

  show(paint: Painter): void {
    this.paint = paint;
    this.overlay.replaceChildren();
    this.clock.hidden = true;
  }

  /** Mauszeiger oder Finger in Bühnenpixeln. */
  point(e: PointerEvent): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * STAGE_W, y: ((e.clientY - r.top) / r.height) * STAGE_H };
  }

  place(node: HTMLElement, x: number, y: number): void {
    node.style.left = `${(x / STAGE_W) * 100}%`;
    node.style.top = `${(y / STAGE_H) * 100}%`;
    this.overlay.append(node);
  }

  /** Zielklammern rasten ein, dann geht es durch die Haut ins Gewebe. */
  async zoomTo(x: number, y: number, next: Painter): Promise<void> {
    if (this.still()) return this.show(next);
    this.busy = true;
    this.overlay.replaceChildren();
    const from = document.createElement('canvas');
    from.width = STAGE_W;
    from.height = STAGE_H;
    this.pix.present(from.getContext('2d')!);
    const target = new Pix(STAGE_W, STAGE_H);
    next(target, 0);
    const to = target.toCanvas();
    const c = this.ctx;
    c.imageSmoothingEnabled = false;
    await this.animate(1700, (ms) => {
      const lock = Math.min(1, ms / 550);
      const dive = Math.max(0, Math.min(1, (ms - 750) / 650));
      const open = Math.max(0, Math.min(1, (ms - 1150) / 550));
      const z = 1 + dive * dive * 11;
      const [w, h] = [STAGE_W / z, STAGE_H / z];
      const k = Math.min(1, dive * 2);
      const sx = Math.max(0, Math.min(STAGE_W - w, (x - w / 2) * k));
      const sy = Math.max(0, Math.min(STAGE_H - h, (y - h / 2) * k));
      c.drawImage(from, sx, sy, w, h, 0, 0, STAGE_W, STAGE_H);
      if (dive < 0.9) {
        const r = Math.round(70 - 46 * lock);
        c.fillStyle = ms > 550 && Math.floor(ms / 90) % 2 ? '#efc14a' : '#ffffff';
        const [cx, cy] = [Math.round((x - sx) * z), Math.round((y - sy) * z)];
        for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          c.fillRect(a < 0 ? cx - r : cx + r - 10, cy + b * r, 11, 2);
          c.fillRect(cx + a * r, b < 0 ? cy - r : cy + r - 9, 2, 11);
        }
      }
      if (open > 0) {
        // Öffnet sich in groben Blöcken, passend zur Pixelgrafik.
        const s = 10;
        for (let j = 0; j < STAGE_H; j += s)
          for (let i = 0; i < STAGE_W; i += s) if (Math.hypot(i - 155, (j - 100) * 1.3) < open * 230) c.drawImage(to, i, j, s, s, i, j, s, s);
      }
    });
    this.busy = false;
    this.show(next);
  }

  animate(length: number, f: (ms: number) => void): Promise<void> {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = (now: number) => {
        if (!this.raf) return resolve();
        const ms = Math.max(0, now - t0);
        f(Math.min(length, ms));
        if (ms >= length) resolve();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  stop(): void {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }
}
