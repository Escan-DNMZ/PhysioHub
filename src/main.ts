import '@fontsource/jersey-15/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { setSound } from './audio';
import { loadSave, writeSave } from './core/save';
import type { Game, Scene } from './game';
import type { Case } from './cases';
import { runCase } from './scenes/case';
import { ask } from './ui/dom';
import { runGym } from './scenes/gym';

const app = document.getElementById('app')!;
const loaded = loadSave();
let save = loaded.save;
const game: Game = {
  get save() {
    return save;
  },
  update(s) {
    save = s;
    writeSave(s);
  },
};
setSound(save.settings.sound);

let scene: Scene | null = null;
function gym(): void {
  scene?.stop();
  scene = runGym(app, game, fall);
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
  if (Object.keys(save.results).length === 0)
    await ask('Dein erster Tag', 'Du bist Physio mit eigenem Raum im Studio. Mit deiner sektoralen Heilpraktikererlaubnis darfst du Leute hier direkt ansehen, sonst läuft das über eine ärztliche Verordnung. Lauf mit WASD oder den Pfeiltasten, oder tippe dorthin, wo du hinwillst.', 'Los geht es');
}
gym();
void welcome();
