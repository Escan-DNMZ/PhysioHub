import '@fontsource/jersey-15/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { setSound } from './audio';
import { loadSave, writeSave } from './core/save';
import type { Game, Scene } from './game';
import { CASES, type Case } from './cases';
import { runCase } from './scenes/case';
import { ask } from './ui/dom';
import { runGym } from './scenes/gym';
import { standText } from './ui/spielstand';

const app = document.getElementById('app')!;
const loaded = loadSave();
let save = loaded.save;
let stored = loaded.damaged || writeSave(save);
const game: Game = {
  get save() {
    return save;
  },
  get stored() {
    return stored;
  },
  update(s) {
    save = s;
    stored = writeSave(s);
  },
};
setSound(save.settings.sound);
// Zweiter Tab: nicht mit einem alten Stand überschreiben.
addEventListener('storage', (e) => {
  if (e.key === 'physiohub' && e.newValue) save = loadSave().save;
});

let scene: Scene | null = null;
function gym(): void {
  scene?.stop();
  scene = runGym(app, game, fall, () => {
    setSound(save.settings.sound);
    gym();
  });
}
function fall(c: Case): void {
  scene?.stop();
  scene = runCase(app, c.def, c.play, game, gym);
}

// Doppeltipps: Nach einem Klick rutscht oft schon der nächste Bildschirm unter den Finger.
let tap = { x: -99, y: -99, at: -999 };
document.addEventListener('click', (e) => {
  if (e.detail === 0) return; // Tastatur
  const again = e.timeStamp - tap.at < 350 && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 30;
  if (again) {
    e.preventDefault();
    e.stopPropagation();
  } else tap = { x: e.clientX, y: e.clientY, at: e.timeStamp };
}, true);

async function welcome(): Promise<void> {
  if (loaded.damaged) await ask('Spielstand zurückgesetzt', 'Dein gespeicherter Stand war beschädigt und ließ sich nicht lesen. Du startest neu.', 'Verstanden');
  if (!stored) await ask('Hier wird nichts gespeichert', 'Dieser Browser lässt das Speichern nicht zu, vielleicht ist es ein privates Fenster. Öffne das Spiel am besten direkt in Chrome, Safari oder Firefox. Sonst findest du unter Spielstand einen Code zum Mitnehmen.', 'Verstanden');
  // Bitte an den Browser, den Stand nicht von selbst aufzuräumen.
  if (Object.keys(save.results).length) void navigator.storage?.persist?.().catch(() => {});
  const begun = Object.keys(save.runs).at(-1);
  const half = CASES.find((c) => c.def.id === begun);
  if (half || Object.keys(save.results).length) {
    const name = half?.def.patient.name.split(' ')[0];
    const go = await ask('Willkommen zurück', `${standText(game)}${half ? ` Bei ${name} warst du mitten im Fall.` : ''}`, half ? `Weiter mit ${name}` : 'Ins Studio', half && 'Ins Studio');
    if (half && go) fall(half);
  } else if (!save.at) await ask('Dein erster Tag', 'Du bist Physio mit eigenem Raum im Studio. Mit deiner sektoralen Heilpraktikererlaubnis darfst du Leute hier direkt ansehen, sonst läuft das über eine ärztliche Verordnung. Lauf mit WASD oder den Pfeiltasten, oder tippe dorthin, wo du hinwillst.', 'Los geht es');
}
gym();
void welcome();
