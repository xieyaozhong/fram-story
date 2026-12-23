import { createRaidenSprites } from './sprites.js';
import { RaidenAudio } from './audio.js';
import { RaidenGame, W, H, DIFFICULTIES } from './engine.js';

const canvas = document.getElementById('game-canvas');
const screenWrap = document.getElementById('screen-wrap');
const titleOverlay = document.getElementById('title-overlay');
const pauseOverlay = document.getElementById('pause-overlay');
const endOverlay = document.getElementById('end-overlay');
const hiScoreEl = document.getElementById('title-hiscore');
const barStageEl = document.getElementById('bar-stage');
const endTitleEl = document.getElementById('end-title');
const endSubEl = document.getElementById('end-sub');
const endStatsEl = document.getElementById('end-stats');
const btnAuto = document.getElementById('btn-auto');
const btnMute = document.getElementById('btn-mute');
const btnCrt = document.getElementById('btn-crt');
const diffDescEl = document.getElementById('diff-desc');
const diffBtns = Array.from(document.querySelectorAll('.diff-btn'));

const DIFF_DESC = {
  easy:   '彈速較慢・5 殘機 4 核彈・Boss 血量 0.7×（分數 ×0.6）',
  normal: '標準街機節奏・3 殘機 3 核彈・Boss 3～4 階段（分數 ×1.0）',
  hard:   '高速彈幕＋增援敵波・Boss 強化與雷射狂襲（分數 ×1.6）',
  hell:   '地獄彈幕＋擊墜反擊彈・2 殘機・Boss 終極狂暴（分數 ×2.5）',
};

const sprites = createRaidenSprites();
const audio = new RaidenAudio();

function syncOverlays(mode) {
  titleOverlay.classList.toggle('hidden', mode !== 'title');
  pauseOverlay.classList.toggle('hidden', mode !== 'paused');
  endOverlay.classList.toggle('hidden', mode !== 'gameover' && mode !== 'victory');
}

const game = new RaidenGame(canvas, sprites, audio, {
  onModeChange(mode) {
    syncOverlays(mode);
    if (mode === 'title') barStageEl.textContent = `8 STAGES · ${game.diff.tag}`;
  },
  onStageChange(label) { barStageEl.textContent = `${label} [${game.diff.tag}]`; },
  onHiScore(v) { hiScoreEl.textContent = String(v).padStart(6, '0'); },
  onEnd(kind, score, medals, loopNum) {
    syncOverlays(kind);
    if (kind === 'victory') {
      endTitleEl.textContent = 'MISSION COMPLETE!';
      endSubEl.textContent = `全 8 關制霸（${game.diff.label}難度・第 ${loopNum} 周目）！銀河恢復和平，挑戰更高難度吧！`;
    } else {
      endTitleEl.textContent = 'GAME OVER';
      endSubEl.textContent = '戰機墜毀！善用核爆彈清彈與收集同色晶體強化火力再出擊！';
    }
    endStatsEl.textContent = `SCORE ${String(score).padStart(7, '0')} · MEDALS ${medals} · ${game.diff.tag}`;
  },
});

hiScoreEl.textContent = String(game.hiScore).padStart(6, '0');
syncOverlays('title');

function syncDiffUI(id) {
  diffBtns.forEach((b) => b.classList.toggle('active', b.dataset.diff === id));
  if (diffDescEl) diffDescEl.textContent = DIFF_DESC[id] || DIFF_DESC.normal;
  if (game.mode === 'title') barStageEl.textContent = `8 STAGES · ${DIFFICULTIES[id].tag}`;
}
syncDiffUI(game.difficulty);

diffBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const id = game.setDifficulty(btn.dataset.diff);
    syncDiffUI(id);
  });
});

function launch(stageIdx) {
  audio.unlock();
  game.startMission(stageIdx);
}

document.getElementById('btn-start').addEventListener('click', () => launch(0));
document.querySelectorAll('.stg-btn').forEach((btn) => {
  btn.addEventListener('click', () => launch(parseInt(btn.dataset.stage || '0', 10)));
});
document.getElementById('btn-resume').addEventListener('click', () => game.togglePause());
document.getElementById('btn-restart').addEventListener('click', () => { audio.unlock(); game.restartStage(); });
document.getElementById('btn-to-title').addEventListener('click', () => game.goTitle());
document.getElementById('btn-retry').addEventListener('click', () => launch(game.mode === 'victory' ? 0 : game.stageIdx));
document.getElementById('btn-end-title').addEventListener('click', () => game.goTitle());
document.getElementById('btn-pause').addEventListener('click', () => game.togglePause());
document.getElementById('btn-home').addEventListener('click', () => game.goTitle());
document.getElementById('btn-touch-bomb').addEventListener('click', () => { audio.unlock(); game.triggerBomb(); });

btnAuto.addEventListener('click', () => {
  const on = game.toggleAutoFire();
  btnAuto.classList.toggle('active', on);
  btnAuto.textContent = on ? '🔥 連發:開' : '🔥 連發:關';
});

btnMute.addEventListener('click', () => {
  audio.unlock();
  const m = audio.toggleMute();
  btnMute.textContent = m ? '🔇 靜音' : '🔊 音效';
});

btnCrt.addEventListener('click', () => {
  const on = screenWrap.classList.toggle('crt-on');
  btnCrt.classList.toggle('active', on);
});

// Keyboard Controls
const held = new Set();
const PREVENT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

function syncKeys() {
  game.input.left = held.has('ArrowLeft') || held.has('KeyA');
  game.input.right = held.has('ArrowRight') || held.has('KeyD');
  game.input.up = held.has('ArrowUp') || held.has('KeyW');
  game.input.down = held.has('ArrowDown') || held.has('KeyS');
  game.input.fire = held.has('Space') || held.has('KeyZ') || held.has('KeyJ');
}

window.addEventListener('keydown', (e) => {
  if (PREVENT.has(e.code)) e.preventDefault();
  audio.unlock();
  if (!e.repeat) {
    if (e.code === 'KeyP' || e.code === 'Escape') { game.togglePause(); return; }
    if (e.code === 'KeyM') {
      const m = audio.toggleMute();
      btnMute.textContent = m ? '🔇 靜音' : '🔊 音效';
      return;
    }
    if (e.code === 'KeyF') {
      const on = game.toggleAutoFire();
      btnAuto.classList.toggle('active', on);
      btnAuto.textContent = on ? '🔥 連發:開' : '🔥 連發:關';
      return;
    }
    if (e.code === 'KeyX' || e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') {
      game.triggerBomb();
      return;
    }
    if (e.code === 'Enter' && game.mode === 'title') { launch(0); return; }
  }
  held.add(e.code);
  syncKeys();
});

window.addEventListener('keyup', (e) => {
  held.delete(e.code);
  syncKeys();
});

window.addEventListener('blur', () => {
  held.clear();
  syncKeys();
  game.pointerTarget = null;
});

// Direct Mouse / Touch Drag Steering + Right-Click Nuclear Bomb!
let dragging = false;
function toCanvasCoords(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  audio.unlock();
  game.triggerBomb();
});

canvas.addEventListener('pointerdown', (e) => {
  if (e.button === 2) { audio.unlock(); game.triggerBomb(); return; }
  if (game.mode !== 'playing') return;
  audio.unlock();
  dragging = true;
  canvas.setPointerCapture?.(e.pointerId);
  game.pointerTarget = toCanvasCoords(e);
});

canvas.addEventListener('pointermove', (e) => {
  if (!dragging || game.mode !== 'playing') return;
  game.pointerTarget = toCanvasCoords(e);
});

const stopDrag = () => { dragging = false; game.pointerTarget = null; };
canvas.addEventListener('pointerup', stopDrag);
canvas.addEventListener('pointercancel', stopDrag);

// Smooth RAF Loop
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
