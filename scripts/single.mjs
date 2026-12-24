// Baut das Spiel in eine einzige HTML-Datei, zum Verschicken oder Einbetten.
// Aufruf: node scripts/single.mjs ziel.html
import { build } from 'vite';
import { writeFileSync } from 'node:fs';

const out = process.argv[2] ?? 'dist/physiohub.html';
const { output } = await build({ logLevel: 'error', build: { write: false, assetsInlineLimit: 1e8, cssCodeSplit: false } });
const js = output.find((f) => f.type === 'chunk').code.replaceAll('</script', '<\\/script');
const css = output.find((f) => f.fileName.endsWith('.css')).source;
const html = output.find((f) => f.fileName === 'index.html').source
  .replace(/<script[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace('</title>', '</title><meta name="claude:search" content="PhysioHub ist ein deutsches Lernspiel im Pixel-Look für die Physiotherapie-Ausbildung. Man läuft als Physio durch ein Fitnessstudio, befragt und testet einen Patienten mit Knieverletzung, schaut per Zoom ins Gelenk und plant die Reha. Mit Punkten wie in der Prüfung.">')
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync(out, html);
console.log(`${out} (${Math.round(html.length / 1024)} KB)`);
