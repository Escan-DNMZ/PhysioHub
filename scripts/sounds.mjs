// Schneidet die Spielgeräusche aus freien Aufnahmen (alle CC0, Quellen in docs/klaenge.md).
// Aufruf: node scripts/sounds.mjs <Ordner mit den entpackten Paketen>   (braucht ffmpeg)
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';

const src = process.argv[2];
if (!src) throw new Error('Ordner mit den Quellen fehlt');
const out = new URL('../src/sounds/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });

/** Je Zutat: Datei, Halbtöne, Start in Sekunden, dB. Danach Länge und optional Tiefpass. */
const RECIPES = {
  tap: [[['sfx1/plop_01.ogg', 0, 0, 0]], 0.16],
  griff: [[['sfx2/sfx100v2_footstep_wood_03.ogg', 5, 0, 0]], 0.16],
  gut: [[['vcsl/glock_C5.wav', 0, 0, 0], ['vcsl/glock_G5.wav', 0, 0.09, 0], ['vcsl/glock_C6.wav', 0, 0.18, 0]], 1.1],
  schlecht: [[['vcsl/mar_G4.wav', -3, 0, 0], ['vcsl/mar_C4.wav', -1, 0.17, 0]], 0.8],
  reaktion: [[['vcsl/mar_C4.wav', -5, 0, 0]], 0.45],
  zoom: [[['sfx2/sfx100v2_air_02.ogg', -7, 0, 0]], 1.3, 3500],
  zeit: [[0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1].map((at, i) => ['sfx1/switch_01.ogg', i % 2 ? -3 : 0, at, i % 2 ? -3 : 0]), 2.4],
  geschafft: [[['vcsl/glock_C5.wav', 0, 0, 0], ['vcsl/glock_C5.wav', 4, 0.12, 0], ['vcsl/glock_G5.wav', 0, 0.24, 0], ['vcsl/glock_C6.wav', 0, 0.36, 0], ['vcsl/glock_G5.wav', 0, 0.36, -4], ['rpg/item_coins_04.ogg', 0, 0.6, -38]], 1.8],
  buch: [[['rpg/book_02.ogg', 0, 0, 0]], 0.88],
  papier: [[['sfx1/paper_02.ogg', 0, 0, 0]], 0.55],
  tuer: [[['sfx1/door_open.ogg', -3, 0, -6], ['sfx1/door_close_04.ogg', 0, 0.5, 0]], 1],
  notfall: [[['sfx1/bell_02.ogg', 0, 0, 0], ['sfx1/bell_02.ogg', 0, 0.22, 0], ['sfx1/bell_02.ogg', 0, 0.44, 0]], 0.95],
  schritt1: [[['steps/stone01.ogg', 0, 0, 0]], 0.2, 3000],
  schritt2: [[['steps/stone01.ogg', -2, 0, 0]], 0.2, 3000],
  holz1: [[['sfx2/sfx100v2_footstep_wood_01.ogg', 3, 0, 0]], 0.22],
  holz2: [[['sfx2/sfx100v2_footstep_wood_02.ogg', 1, 0, 0]], 0.22],
  hantel1: [[['sfx1/metal_05.ogg', 0, 0, 0]], 0.7, 5000],
  hantel2: [[['sfx1/metal_04.ogg', -2, 0, 0]], 0.7, 5000],
  hantel3: [[['mw/metal_slam_01.ogg', 0, 0, 0]], 0.55, 5000],
};

const encode = (raw, name, cut, lowpass) => {
  const peak = spawnSync('ffmpeg', ['-i', raw, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/max_volume: (-?[\d.]+)/)[1];
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-af', `volume=${-3 - peak}dB${lowpass ? `,lowpass=${lowpass}` : ''},afade=t=in:d=0.003,afade=t=out:st=${cut * 0.7}:d=${cut * 0.3}`,
    '-map_metadata', '-1', '-ac', '1', '-ar', '44100', '-b:a', '64k', `${out}${name}.mp3`]);
  rmSync(raw);
};
for (const [name, [parts, len, lowpass]] of Object.entries(RECIPES)) {
  const pitch = (st) => 2 ** (st / 12);
  const chain = parts.map(([, st, at, db], i) => `[${i}]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,asetrate=${Math.round(44100 * pitch(st))},aresample=44100,volume=${db}dB,adelay=${Math.round(at * 1000)}[p${i}]`);
  const raw = `${out}${name}.raw.wav`;
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...parts.flatMap(([f]) => ['-i', `${src}/${f}`]), '-filter_complex',
    `${chain.join(';')};${parts.map((_, i) => `[p${i}]`).join('')}amix=${parts.length}:normalize=0:duration=longest,apad,atrim=0:${len}[o]`, '-map', '[o]', '-c:a', 'pcm_f32le', raw]);
  encode(raw, name, len, lowpass);
}
// Grundrauschen im Studio: das Ende in den Anfang geblendet, damit die Schleife nicht knackt.
const hum = `${src}/sfx2/sfx100v2_loop_machine_02.ogg`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-t', '9', '-i', hum, '-ss', '9', '-t', '1', '-i', hum, '-filter_complex',
  '[0]aresample=44100,aformat=channel_layouts=mono,afade=t=in:d=1:curve=qsin[x];[1]aresample=44100,aformat=channel_layouts=mono,afade=t=out:d=1:curve=qsin,apad=whole_dur=9[y];[x][y]amix=2:normalize=0:duration=first,lowpass=700,volume=6dB[o]',
  '-map', '[o]', '-map_metadata', '-1', '-ac', '1', '-b:a', '48k', `${out}studio.mp3`]);
