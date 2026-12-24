// Hilfsskript: Bildschirmfotos während der Entwicklung.
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
export async function open(size = 'desk', scale = 1) {
  const b = await chromium.launch();
  const p = await b.newPage(size === 'desk' ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: scale } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
  await p.goto('http://localhost:5199/');
  return { b, p };
}
