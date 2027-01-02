// ============================================================================
// GROW RPG · 成長星球 RPG DX — Main Controller (4 Endings + Cinema Replay)
// ============================================================================

import {
  PANELS, PANEL_MAP, MAX_TOTAL_LV,
  ENDING_META, ENDING_KEYS,
  createInitialState, simulateSequence, getLevelName, getSummaryMeta,
} from './data.js?v=rpg3';
import { GrowRpgAudio } from './audio.js?v=rpg3';
import { GrowRpgRenderer } from './renderer.js?v=rpg3';

const STORAGE_KEY = 'growrpg_dx_endings_v1';

const canvas = document.getElementById('rpg-canvas');
const trayLeft = document.getElementById('tray-left');
const trayRight = document.getElementById('tray-right');
const hudTurn = document.getElementById('hud-turn');
const hudHeroLv = document.getElementById('hud-hero-lv');
const hudHeroTitle = document.getElementById('hud-hero-title');
const hudLvFill = document.getElementById('hud-lv-fill');
const hudLvNum = document.getElementById('hud-lv-num');
const hudMaxCount = document.getElementById('hud-max-count');
const endingCounter = document.getElementById('ending-counter');
const eventTicker = document.getElementById('event-ticker');
const seqStrip = document.getElementById('seq-strip');

const resultOverlay = document.getElementById('result-overlay');
const resBadge = document.getElementById('res-badge');
const resTitle = document.getElementById('res-title');
const resRank = document.getElementById('res-rank');
const resScore = document.getElementById('res-score');
const resDesc = document.getElementById('res-desc');
const resGrid = document.getElementById('res-grid');
const resTip = document.getElementById('res-tip');

const hintOverlay = document.getElementById('hint-overlay');
const codexGrid = document.getElementById('codex-grid');
const spoilerList = document.getElementById('spoiler-list');
const btnSpeed = document.getElementById('btn-speed');
const btnMute = document.getElementById('btn-mute');

const audio = new GrowRpgAudio();
const renderer = new GrowRpgRenderer(canvas);

let sequence = [];
let state = createInitialState();
let animating = false;
let fastMode = false;
let replayTimer = null;
let unlockedEndings = loadUnlocked();

function loadUnlocked() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(raw) ? raw.filter((k) => ENDING_META[k]) : []);
  } catch { return new Set(); }
}

function saveUnlocked(key) {
  if (!ENDING_META[key]) return;
  unlockedEndings.add(key);
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify([...unlockedEndings])); } catch {}
  updateEndingCounter();
}

function updateEndingCounter() {
  endingCounter.textContent = `🏆 結局 ${unlockedEndings.size} / ${ENDING_KEYS.length}`;
}

function iconUrl(id) {
  return `./assets/icons/icon_${id}.png?v=rpg3`;
}

// ============================================================================
// Build 8 Classic EYEZMAZE RPG Panel Buttons
// ============================================================================
const panelEls = {};

function buildPanelTrays() {
  trayLeft.innerHTML = '';
  trayRight.innerHTML = '';
  for (const p of PANELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'grow-panel';
    btn.dataset.id = p.id;
    btn.title = `${p.zh} (${p.en}) — ${p.hint}`;

    const pipsHtml = Array.from({ length: p.maxLv }, () => '<span class="gp-pip"></span>').join('');
    btn.innerHTML = `
      <div class="gp-icon-box"><img src="${iconUrl(p.id)}" alt="${p.zh}" /></div>
      <div class="gp-info">
        <div class="gp-top">
          <span class="gp-name">${p.zh}</span>
          <span class="gp-order hidden"></span>
        </div>
        <div class="gp-lv-text">尚未配置</div>
        <div class="gp-pips">${pipsHtml}</div>
      </div>
    `;
    btn.addEventListener('click', () => onPickPanel(p.id));
    (p.side === 'left' ? trayLeft : trayRight).appendChild(btn);
    panelEls[p.id] = btn;
  }
}

function syncUI() {
  const totalLv = Object.values(state.levels).reduce((a, b) => a + b, 0);
  const maxCount = PANELS.filter((p) => (state.levels[p.id] || 0) >= p.maxLv).length;

  hudTurn.textContent = `${state.turn} / ${PANELS.length}`;
  hudHeroLv.textContent = `Lv.${state.rpg.heroLv}`;
  hudHeroTitle.textContent = state.rpg.heroTitle;
  hudLvFill.style.width = `${Math.round((totalLv / MAX_TOTAL_LV) * 100)}%`;
  hudLvNum.textContent = `${totalLv} / ${MAX_TOTAL_LV}`;
  hudMaxCount.textContent = `${maxCount} / ${PANELS.length}`;
  document.body.dataset.theme = state.flags.theme || 'meadow';

  for (const p of PANELS) {
    const el = panelEls[p.id];
    const lv = state.levels[p.id] || 0;
    const ordIdx = state.placed.indexOf(p.id);
    const isMax = lv >= p.maxLv;

    el.classList.toggle('is-placed', ordIdx !== -1);
    el.classList.toggle('is-max', isMax);
    el.disabled = animating || ordIdx !== -1 || state.turn >= PANELS.length;

    const ordEl = el.querySelector('.gp-order');
    if (ordIdx !== -1) {
      ordEl.textContent = `#${ordIdx + 1}`;
      ordEl.classList.remove('hidden');
    } else {
      ordEl.classList.add('hidden');
    }

    const lvText = el.querySelector('.gp-lv-text');
    lvText.textContent = lv === 0
      ? '尚未配置'
      : (isMax ? '★ Lv.MAX!' : `Lv.${lv} ${getLevelName(p.id, lv)}`);

    const pips = el.querySelectorAll('.gp-pip');
    pips.forEach((pip, i) => pip.classList.toggle('on', i < lv));
  }

  // Sequence strip
  if (state.placed.length === 0) {
    seqStrip.innerHTML = '<span class="seq-placeholder">點擊左側或右側的 RPG 奇幻面板，開啟勇者 8 回合討伐魔王大冒險！</span>';
  } else {
    seqStrip.innerHTML = state.placed.map((id, i) => `
      <span class="seq-chip">${i + 1}. <img src="${iconUrl(id)}" alt="${PANEL_MAP[id].zh}" />${PANEL_MAP[id].zh}</span>
    `).join('');
  }
}

// ============================================================================
// Turn Execution & Animated Cinema Event Playback
// ============================================================================
function sleep(ms) {
  return new Promise((res) => setTimeout(res, fastMode ? Math.round(ms * 0.45) : ms));
}

async function onPickPanel(id) {
  if (animating || sequence.includes(id) || sequence.length >= PANELS.length) return;
  audio.unlock();
  animating = true;
  sequence.push(id);
  syncUI();

  renderer.triggerPanelFlyIn(id);
  audio.sfx('flyin');
  await sleep(340);

  const nextState = simulateSequence(sequence);
  const turnRecord = nextState.history[nextState.history.length - 1];
  state = nextState;
  audio.setMood(state.flags.theme);
  syncUI();

  if (turnRecord && turnRecord.events) {
    for (const evt of turnRecord.events) {
      eventTicker.textContent = evt.msg;
      renderer.triggerEventFx(evt, state);
      audio.sfx(evt.type);
      const pause = evt.type === 'ending' ? 1100
        : (evt.type === 'transform' || evt.type === 'boss_clash' || evt.type === 'beam' ? 760
          : (evt.type === 'max' ? 420 : 280));
      await sleep(pause);
    }
  }

  animating = false;
  syncUI();

  if (state.turn >= PANELS.length) {
    if (state.flags.ending && ENDING_META[state.flags.ending]) {
      saveUnlocked(state.flags.ending);
    }
    showResultModal();
  }
}

function showResultModal() {
  const meta = getSummaryMeta(state);
  const totalLv = Object.values(state.levels).reduce((a, b) => a + b, 0);

  resBadge.textContent = meta.badge;
  resTitle.textContent = meta.title;
  resRank.textContent = meta.rank;
  resScore.textContent = `世界總等級 ${totalLv} / ${MAX_TOTAL_LV} · 勇者 Lv.${state.rpg.heroLv}`;
  resDesc.textContent = meta.desc;
  resTip.textContent = `💡 ${meta.clue}`;

  resGrid.innerHTML = PANELS.map((p) => {
    const lv = state.levels[p.id] || 0;
    const isMax = lv >= p.maxLv;
    return `
      <div class="res-cell ${isMax ? 'max' : ''}">
        <img src="${iconUrl(p.id)}" alt="${p.zh}" />
        <span>${p.zh}</span>
        <span>${isMax ? '★ Lv.MAX' : `Lv.${lv}/${p.maxLv}`}</span>
      </div>
    `;
  }).join('');

  resultOverlay.classList.remove('hidden');
}

function resetGame() {
  if (replayTimer) { clearTimeout(replayTimer); replayTimer = null; }
  animating = false;
  sequence = [];
  state = createInitialState();
  renderer.resetFx();
  audio.setMood('meadow');
  resultOverlay.classList.add('hidden');
  eventTicker.textContent = '⚔️ 依序點擊左右 8 個奇幻要素放到星球上，培育勇者討伐魔王！探索 4 大結局！';
  syncUI();
}

// ============================================================================
// 4-Ending Codex Modal & One-Click Cinema Replay
// ============================================================================
function renderHintModal() {
  codexGrid.innerHTML = ENDING_KEYS.map((k) => {
    const m = ENDING_META[k];
    const unlocked = unlockedEndings.has(k);
    return `
      <div class="codex-item ${unlocked ? 'unlocked' : ''}">
        <div class="codex-top">
          <span>${m.short}</span>
          <span>${unlocked ? '✅ 已解鎖' : '🔒 未解鎖'}</span>
        </div>
        <div class="codex-sub">${unlocked ? m.title : m.clue}</div>
      </div>
    `;
  }).join('');

  spoilerList.innerHTML = ENDING_KEYS.map((k) => {
    const m = ENDING_META[k];
    const names = m.seq.map((id) => PANEL_MAP[id].zh).join(' → ');
    return `
      <div class="spoiler-row">
        <div class="spoiler-text">
          <strong>${m.short}（${m.score.toLocaleString()} pts）：</strong><br/>${names}
        </div>
        <button type="button" class="btn-watch" data-watch="${k}">🎬 觀賞</button>
      </div>
    `;
  }).join('');

  spoilerList.querySelectorAll('[data-watch]').forEach((btn) => {
    btn.addEventListener('click', () => startCinemaReplay(btn.dataset.watch));
  });
}

async function startCinemaReplay(endingKey) {
  const m = ENDING_META[endingKey];
  if (!m) return;
  hintOverlay.classList.add('hidden');
  resetGame();
  audio.unlock();
  for (const id of m.seq) {
    if (sequence.length >= PANELS.length) break;
    await onPickPanel(id);
    await sleep(220);
  }
}

// ============================================================================
// Controls & Keyboard Shortcuts
// ============================================================================
btnSpeed.addEventListener('click', () => {
  fastMode = !fastMode;
  btnSpeed.classList.toggle('is-fast', fastMode);
  btnSpeed.textContent = fastMode ? '⚡ 2×加速' : '🐢 正常速';
});

btnMute.addEventListener('click', () => {
  audio.unlock();
  audio.setMuted(!audio.muted);
  btnMute.textContent = audio.muted ? '🔇 靜音' : '🔊 音樂';
});

document.getElementById('btn-reset').addEventListener('click', resetGame);
document.getElementById('btn-res-close').addEventListener('click', () => resultOverlay.classList.add('hidden'));
document.getElementById('btn-res-retry').addEventListener('click', resetGame);

document.getElementById('btn-hint').addEventListener('click', () => {
  renderHintModal();
  hintOverlay.classList.remove('hidden');
});
document.getElementById('btn-hint-close').addEventListener('click', () => hintOverlay.classList.add('hidden'));
document.getElementById('btn-toggle-spoiler').addEventListener('click', () => {
  spoilerList.classList.toggle('hidden');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'r' || e.key === 'R') resetGame();
  if (e.key === 'f' || e.key === 'F') btnSpeed.click();
  if (e.key === 'm' || e.key === 'M') btnMute.click();
  if (e.key === 'Escape') {
    resultOverlay.classList.add('hidden');
    hintOverlay.classList.add('hidden');
  }
});

// Interactive Click-to-Poke RPG Diorama Easter Egg on Canvas!
canvas.style.cursor = 'pointer';
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  audio.unlock();
  const res = renderer.pokeAt((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, state);
  if (res) audio.sfx(res.sfx || 'combo');
});

// ============================================================================
// Boot Loop
// ============================================================================
buildPanelTrays();
updateEndingCounter();
syncUI();
renderer.resize();
window.addEventListener('resize', () => renderer.resize());

let lastTs = performance.now();
function frame(ts) {
  const rawDt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  const dt = rawDt * (fastMode ? 1.55 : 1.0);
  renderer.update(dt, state, rawDt);
  renderer.render(state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
