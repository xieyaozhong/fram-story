import { AudioEngine } from './audio.js';
import { loadSpriteBank } from './sprites.js';
import { Game } from './game.js';
import { Renderer } from './renderer.js';
import { UIController } from './ui.js';

const canvas = document.getElementById('game-canvas');
const audio = new AudioEngine();
const sprites = await loadSpriteBank();
const game = new Game(audio);
const renderer = new Renderer(canvas, sprites);
const ui = new UIController(game, sprites);
game.ui = ui;

// Keyboard input
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  audio.unlock();

  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
    e.preventDefault();
  }

  if (game.mode === 'dialogue') {
    if (!e.repeat && (code === 'Space' || code === 'Enter' || code === 'KeyX' || code === 'KeyK' || code === 'KeyZ' || code === 'KeyJ')) {
      ui.advanceDialogue();
    }
    return;
  }
  if (game.mode === 'menu' || game.mode === 'sub') {
    if (!e.repeat && (code === 'Escape' || code === 'Tab' || code === 'KeyI' || code === 'KeyB' || code === 'KeyM')) {
      ui.closeModals();
    }
    return;
  }
  if (game.mode === 'festival') {
    if (!e.repeat && (code === 'Space' || code === 'KeyX' || code === 'KeyZ' || code === 'Enter')) {
      game.cheerChicken();
    }
    return;
  }
  if (game.mode === 'sleep') {
    if (!e.repeat && (code === 'Space' || code === 'Enter' || code === 'KeyX' || code === 'KeyZ')) {
      document.getElementById('btn-sleep-next').click();
    }
    return;
  }
  if (game.mode === 'fishing') {
    if (!e.repeat && (code === 'KeyZ' || code === 'KeyJ' || code === 'KeyX' || code === 'KeyK' || code === 'Space' || code === 'Enter')) {
      game.interact();
    }
    return;
  }
  if (game.mode !== 'playing') return;

  game.keys.add(code);
  if (e.repeat) return;

  if (code === 'KeyZ' || code === 'KeyJ') game.beginToolCharge();
  else if (code === 'KeyX' || code === 'KeyK' || code === 'Space' || code === 'Enter') game.interact();
  else if (code === 'KeyQ' || code === 'KeyC') game.cycleTool(1);
  else if (code === 'KeyE' || code === 'KeyV') game.cycleHeldItem(1);
  else if (code === 'KeyI' || code === 'KeyB' || code === 'Tab' || code === 'Escape') ui.openMenu('bag');
  else if (code === 'KeyM') ui.openWorldMap();
});

window.addEventListener('keyup', (e) => {
  game.keys.delete(e.code);
  if (e.code === 'KeyZ' || e.code === 'KeyJ') {
    game.releaseToolCharge();
  }
});

window.addEventListener('blur', () => {
  game.keys.clear();
  game.touchDir = null;
  game.releaseToolCharge();
});

// Mouse shortcuts on canvas
canvas.addEventListener('mousedown', (e) => {
  if (game.mode !== 'playing' && game.mode !== 'fishing') return;
  audio.unlock();
  if (e.button === 0) game.beginToolCharge();
  else if (e.button === 2) game.interact();
});
window.addEventListener('mouseup', (e) => {
  if (e.button === 0) game.releaseToolCharge();
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => {
  if (game.mode !== 'playing') return;
  e.preventDefault();
  game.cycleTool(e.deltaY > 0 ? 1 : -1);
}, { passive: false });

// Main loop
let last = null;
function loop(now) {
  requestAnimationFrame(loop);
  if (last === null) last = now;
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  game.update(dt);
  renderer.render(game);
}
requestAnimationFrame(loop);
