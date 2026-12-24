import '@fontsource/jersey-15/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { setSound } from './audio';
import { loadSave, writeSave } from './core/save';
import type { Game, Scene } from './game';
import { knieVkb } from './cases/knie-vkb';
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
function fall(): void {
  scene?.stop();
  scene = runCase(app, knieVkb, game, gym);
}
gym();
if (loaded.damaged) void ask('Spielstand zurückgesetzt', 'Dein gespeicherter Stand war beschädigt und ließ sich nicht lesen. Du startest neu.', 'Los geht es');
