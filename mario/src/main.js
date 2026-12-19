import { createSpriteBank } from './sprites.js';
import { NesAudio } from './audio.js';
import { MarioGame } from './engine.js';

const canvas = document.getElementById('game-canvas');
const screenWrap = document.getElementById('screen-wrap');
const titleOverlay = document.getElementById('title-overlay');
const pauseOverlay = document.getElementById('pause-overlay');
const endOverlay = document.getElementById('end-overlay');
const topScoreEl = document.getElementById('title-top-score');
const barStageEl = document.getElementById('bar-stage-name');
const endTitleEl = document.getElementById('end-title');
const endSubEl = document.getElementById('end-sub');
const endScoreEl = document.getElementById('end-score');
const btnMute = document.getElementById('btn-mute');
const btnCrt = document.getElementById('btn-crt');

const sprites = createSpriteBank();
const audio = new NesAudio();

function syncOverlays(mode) {
  titleOverlay.classList.toggle('hidden', mode !== 'title');
  pauseOverlay.classList.toggle('hidden', mode !== 'paused');
  endOverlay.classList.toggle('hidden', mode !== 'gameover' && mode !== 'victory');
}

const game = new MarioGame(canvas, sprites, audio, {
  onModeChange(mode) {
    syncOverlays(mode);
  },
  onStageChange(name, label) {
    barStageEl.textContent = `${name} · ${label}`;
  },
  onTopScore(val) {
    topScoreEl.textContent = String(val).padStart(6, '0');
  },
  onEnd(kind, score) {
    syncOverlays(kind);
    if (kind === 'victory') {
      endTitleEl.textContent = 'WORLD 1 CLEAR!';
      endSubEl.textContent = '恭喜救出奇諾比奧！公主正在另一座城堡等著你，要再挑戰更高分數嗎？';
    } else {
      endTitleEl.textContent = 'GAME OVER';
      endSubEl.textContent = '別氣餒！記住隱藏蘑菇與水管位置再衝一次吧！';
    }
    endScoreEl.textContent = `SCORE ${String(score).padStart(6, '0')} · TOP ${String(game.topScore).padStart(6, '0')}`;
  },
});

topScoreEl.textContent = String(game.topScore).padStart(6, '0');
syncOverlays('title');

// Start & stage buttons
function launchStage(idx) {
  audio.unlock();
  game.startNewGame(idx);
}

document.getElementById('btn-start').addEventListener('click', () => launchStage(0));
document.querySelectorAll('.nes-stage-btn').forEach((btn) => {
  btn.addEventListener('click', () => launchStage(parseInt(btn.dataset.stage || '0', 10)));
});
document.getElementById('btn-resume').addEventListener('click', () => game.togglePause());
document.getElementById('btn-restart').addEventListener('click', () => {
  audio.unlock();
  game.restartCurrentStage();
});
document.getElementById('btn-to-title').addEventListener('click', () => game.goTitle());
document.getElementById('btn-end-retry').addEventListener('click', () => launchStage(game.mode === 'victory' ? 0 : game.stageIndex));
document.getElementById('btn-end-title').addEventListener('click', () => game.goTitle());
document.getElementById('btn-pause').addEventListener('click', () => game.togglePause());
document.getElementById('btn-home').addEventListener('click', () => game.goTitle());

btnMute.addEventListener('click', () => {
  audio.unlock();
  const muted = audio.toggleMute();
  btnMute.textContent = muted ? '🔇 靜音' : '🔊 音效';
});

btnCrt.addEventListener('click', () => {
  const on = screenWrap.classList.toggle('crt-on');
  btnCrt.classList.toggle('active', on);
});

// Keyboard mapping (authentic NES + ergonomic WASD/Arrows/Space/Z/X/Shift)
const KEY_MAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'jump', KeyZ: 'jump', KeyK: 'jump', ArrowUp: 'jump', KeyW: 'jump',
  ShiftLeft: 'run', ShiftRight: 'run', KeyX: 'run', KeyJ: 'run',
};

const heldKeys = new Set();

function syncInputFromKeys() {
  game.input.left = heldKeys.has('ArrowLeft') || heldKeys.has('KeyA');
  game.input.right = heldKeys.has('ArrowRight') || heldKeys.has('KeyD');
  game.input.down = heldKeys.has('ArrowDown') || heldKeys.has('KeyS');
  game.input.jump = heldKeys.has('Space') || heldKeys.has('KeyZ') || heldKeys.has('KeyK') || heldKeys.has('ArrowUp') || heldKeys.has('KeyW');
  game.input.run = heldKeys.has('ShiftLeft') || heldKeys.has('ShiftRight') || heldKeys.has('KeyX') || heldKeys.has('KeyJ');
}

window.addEventListener('keydown', (e) => {
  if (KEY_MAP[e.code]) e.preventDefault();
  audio.unlock();

  if (!e.repeat) {
    if (e.code === 'KeyP' || e.code === 'Escape') {
      game.togglePause();
      return;
    }
    if (e.code === 'KeyM') {
      const muted = audio.toggleMute();
      btnMute.textContent = muted ? '🔇 靜音' : '🔊 音效';
      return;
    }
    if (e.code === 'Enter' && game.mode === 'title') {
      launchStage(0);
      return;
    }
  }
  heldKeys.add(e.code);
  syncInputFromKeys();
});

window.addEventListener('keyup', (e) => {
  heldKeys.delete(e.code);
  syncInputFromKeys();
});

window.addEventListener('blur', () => {
  heldKeys.clear();
  syncInputFromKeys();
});

// Touch / mobile NES controller
document.querySelectorAll('#touch-pad button[data-key]').forEach((btn) => {
  const k = btn.dataset.key;
  const press = (ev) => {
    ev.preventDefault();
    audio.unlock();
    game.input[k] = true;
  };
  const release = (ev) => {
    ev.preventDefault();
    game.input[k] = false;
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
});

// Fixed-timestep smooth RAF loop
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
