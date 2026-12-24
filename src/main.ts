import '@fontsource/jersey-15/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './style.css';
import { setSound } from './audio';
import { loadSave, writeSave } from './core/save';
import type { Game, Scene } from './game';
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
  scene = runGym(app, game, () => {});
}
gym();
