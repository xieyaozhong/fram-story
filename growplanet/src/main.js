// GROW PLANET (成長星球 · Ver.3 DX) — 5-Ending Turn Controller, Auto-Performance Cinema & Codex

import {
  PANELS, PANEL_MAP, TOTAL_MAX_LV, ENDING_CATALOG,
  createInitialState, applyPanelTurn, getTotalLevel, buildOutcomeSummary,
} from './data.js?v=gp8';
import { GrowAudio } from './audio.js?v=gp8';
import { GrowPlanetRenderer } from './renderer.js?v=gp8';

const $ = (id) => document.getElementById(id);

const trayLeft = $('tray-left');
const trayRight = $('tray-right');
const canvas = $('planet-canvas');
const hudTurn = $('hud-turn');
const hudLvFill = $('hud-lv-fill');
const hudLvNum = $('hud-lv-num');
const hudMaxCount = $('hud-max-count');
const eventTicker = $('event-ticker');
const seqStrip = $('seq-strip');
const endingCounter = $('ending-counter');

const resultOverlay = $('result-overlay');
const hintOverlay = $('hint-overlay');
const spoilerContent = $('spoiler-content');
const codexGrid = $('codex-grid');

const audio = new GrowAudio();
const renderer = new GrowPlanetRenderer(canvas);

const VALID_ENDINGS = new Set(ENDING_CATALOG.map((e) => e.id));

let state = createInitialState();
let animating = false;
let fastMode = false;
let autoPlaying = false;
let pendingTimers = [];
let unlockedEndings = loadUnlockedEndings();

function loadUnlockedEndings() {
  try {
    const raw = JSON.parse(localStorage.getItem('growplanet_endings_v1') || '[]');
    return new Set(Array.isArray(raw) ? raw.filter((id) => VALID_ENDINGS.has(id)) : []);
  } catch {
    return new Set();
  }
}

function saveUnlockedEnding(kind) {
  if (!VALID_ENDINGS.has(kind)) return;
  unlockedEndings.add(kind);
  try { localStorage.setItem('growplanet_endings_v1', JSON.stringify([...unlockedEndings])); } catch {}
  updateCodexUI();
}

function updateCodexUI() {
  const cnt = unlockedEndings.size;
  if (endingCounter) endingCounter.textContent = `🏆 結局 ${cnt} / ${ENDING_CATALOG.length}`;
  if (codexGrid) {
    codexGrid.innerHTML = ENDING_CATALOG.map((e) => {
      const done = unlockedEndings.has(e.id);
      return `
        <div class="codex-item${done ? ' unlocked' : ''}" id="codex-${e.id}">
          <span class="cx-icon">${e.icon}</span>
          <div class="cx-text">
            <strong>${e.name}</strong>
            <small>${done ? `✅ 已達成 (${e.pts})` : `尚未解鎖 · ${e.pts}`}</small>
          </div>
          ${done ? `<button type="button" class="cx-play-btn" data-replay="${e.id}" title="自動重播此結局的 12 步華麗演出">🎬 重播</button>` : ''}
        </div>`;
    }).join('');
    codexGrid.querySelectorAll('[data-replay]').forEach((btn) => {
      btn.onclick = () => playEndingDemo(btn.dataset.replay);
    });
  }
}

function clearTimers() {
  for (const id of pendingTimers) clearTimeout(id);
  pendingTimers = [];
}

function setTicker(text, cls = '') {
  if (!eventTicker) return;
  eventTicker.textContent = text;
  eventTicker.className = 'event-ticker' + (cls ? ` ${cls}` : '');
}

const panelEls = {};
function buildPanelTrays() {
  trayLeft.innerHTML = '';
  trayRight.innerHTML = '';
  for (const p of PANELS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'grow-panel';
    btn.dataset.panelId = p.id;
    btn.title = `${p.zh} (${p.en}) — ${p.desc}`;
    const pipsHtml = Array.from({ length: p.maxLv }, () => '<span class="pip"></span>').join('');
    btn.innerHTML = `
      <div class="panel-icon-wrap"><img src="${p.icon}?v=gp8" alt="${p.zh}" /></div>
      <div class="panel-info">
        <div class="panel-name-row">
          <span class="panel-zh">${p.zh}</span>
          <span class="panel-order hidden"></span>
        </div>
        <div class="panel-lv-text">待機中</div>
        <div class="panel-pips">${pipsHtml}</div>
      </div>`;
    btn.onclick = () => {
      if (autoPlaying) return;
      onPanelClick(p.id);
    };
    (p.side === 'left' ? trayLeft : trayRight).appendChild(btn);
    panelEls[p.id] = btn;
  }
}

function syncUI() {
  const totalLv = getTotalLevel(state);
  const maxCount = PANELS.filter((p) => state.levels[p.id] >= p.maxLv).length;
  hudTurn.textContent = `${state.turn} / ${PANELS.length}`;
  hudLvNum.textContent = `${totalLv} / ${TOTAL_MAX_LV}`;
  hudLvFill.style.width = `${Math.round((totalLv / TOTAL_MAX_LV) * 100)}%`;
  hudMaxCount.textContent = `${maxCount} / ${PANELS.length}`;

  for (const p of PANELS) {
    const btn = panelEls[p.id];
    const lv = state.levels[p.id] || 0;
    const st = state.status[p.id];
    const used = lv > 0;
    const isMax = lv >= p.maxLv;
    const isVolc = st === 'volcano' || (state.flags.planetSliced && used);
    const isMishap = st === 'damaged' || st === 'chilly' || st === 'nopower' || st === 'dry';

    btn.disabled = used || animating || autoPlaying;
    btn.classList.toggle('is-used', used);
    btn.classList.toggle('is-locked', animating || autoPlaying);
    btn.classList.toggle('is-max', isMax);
    btn.classList.toggle('is-volcano', isVolc && !isMax);
    btn.classList.toggle('is-mishap', isMishap && !isMax);

    const ordEl = btn.querySelector('.panel-order');
    if (used) {
      ordEl.textContent = `#${state.placedAt[p.id]}`;
      ordEl.classList.remove('hidden');
    } else {
      ordEl.classList.add('hidden');
    }

    const lvEl = btn.querySelector('.panel-lv-text');
    if (!used) lvEl.textContent = '點擊放置';
    else if (isMax) lvEl.textContent = '★ Lv.MAX!';
    else if (st === 'damaged') lvEl.textContent = `Lv.${lv} 故障!`;
    else if (st === 'chilly') lvEl.textContent = `Lv.${lv} 好冷`;
    else if (st === 'nopower') lvEl.textContent = `Lv.${lv} 無電`;
    else if (st === 'dry') lvEl.textContent = `Lv.${lv} 缺水`;
    else lvEl.textContent = `Lv.${lv} / ${p.maxLv}`;

    const pips = btn.querySelectorAll('.pip');
    pips.forEach((pip, idx) => pip.classList.toggle('on', idx < lv));
  }

  document.body.dataset.theme = state.flags.theme || 'green';
  if (state.order.length === 0) {
    seqStrip.innerHTML = '<span class="seq-placeholder">點擊左右面板開始培育你的星球（共 12 回合 · 5 種結局等你探索！）</span>';
  } else {
    seqStrip.innerHTML = state.order.map((id, idx) => {
      const p = PANEL_MAP[id];
      return `<span class="seq-chip">${idx + 1}.<img src="${p.icon}?v=gp8" alt="" />${p.zh}</span>`;
    }).join('');
  }
}

function showOutcomeModal() {
  const sum = buildOutcomeSummary(state);
  const totalLv = getTotalLevel(state);
  $('res-badge').textContent = sum.badge;
  $('res-title').textContent = sum.title;
  $('res-rank').textContent = `評價 ${sum.rank}`;
  $('res-score').textContent = `總等級 ${totalLv} / ${TOTAL_MAX_LV}`;
  $('res-desc').textContent = sum.desc;
  $('res-tip').textContent = sum.tip;
  $('res-grid').innerHTML = PANELS.map((p) => {
    const lv = state.levels[p.id];
    const isMax = lv >= p.maxLv;
    return `<div class="res-cell${isMax ? ' is-max' : ''}"><img src="${p.icon}?v=gp8" alt="" /><span>${p.zh} ${isMax ? 'MAX' : `Lv.${lv}`}</span></div>`;
  }).join('');
  resultOverlay.classList.remove('hidden');
}

function syncAudioMood() {
  const th = state.flags.theme;
  if (th === 'volcano' || state.flags.volcanoMode) audio.setMood('volcano');
  else if (th === 'ocean') audio.setMood('ocean');
  else if (th === 'ice') audio.setMood('ice');
  else if (th === 'cyber') audio.setMood('cyber');
  else audio.setMood('peaceful');
}

function onPanelClick(panelId, onTurnDone = null) {
  if (animating || state.levels[panelId] > 0 || state.turn >= PANELS.length) return;
  audio.unlock();
  audio.startBgm();

  renderer.triggerPanelFlyIn(panelId);
  audio.sfx('flyin');

  const { state: nextState, turnEvents } = applyPanelTurn(state, panelId);
  state = nextState;
  animating = true;
  syncAudioMood();
  syncUI();

  const stepDelay = fastMode ? 120 : 280;
  const highlights = turnEvents.filter((e) => e.type !== 'levelup');
  const queue = [
    turnEvents[0],
    ...highlights.slice(1),
    ...(highlights.length <= 1 ? turnEvents.filter((e) => e.type === 'levelup').slice(0, 2) : []),
  ].filter(Boolean);

  for (const e of turnEvents) {
    if (e.type === 'levelup' && !queue.includes(e)) {
      renderer.popAnim[e.target] = { t: 0, dur: 0.45 };
    }
  }

  queue.forEach((evt, i) => {
    const tid = setTimeout(() => {
      renderer.triggerEventFx(evt, state);
      audio.sfx(evt.type === 'place' ? 'place'
        : (evt.type === 'slice' || evt.type === 'transform' ? 'transform'
          : (evt.type === 'beam' ? 'beam'
            : (evt.type === 'launch' ? 'launch'
              : (evt.type === 'ending' ? 'ending'
                : (evt.type === 'mishap' ? 'mishap'
                  : (evt.type === 'max' ? 'max' : (evt.type === 'combo' ? 'combo' : 'levelup'))))))));
      const cls = evt.type === 'ending' ? 'is-ending'
        : (evt.type === 'mishap' ? 'is-mishap'
          : (evt.type === 'combo' || evt.type === 'slice' || evt.type === 'transform' || evt.type === 'beam' || evt.type === 'launch' || evt.type === 'max' ? 'is-combo' : ''));
      setTicker(evt.text, cls);
    }, i * stepDelay);
    pendingTimers.push(tid);
  });

  const endDelay = Math.max(fastMode ? 220 : 520, queue.length * stepDelay + (fastMode ? 140 : 280));
  const finId = setTimeout(() => {
    animating = false;
    syncUI();
    if (state.turn >= PANELS.length) {
      autoPlaying = false;
      saveUnlockedEnding(state.flags.ending);
      if (VALID_ENDINGS.has(state.flags.ending)) audio.sfx('ending');
      const modalDelay = fastMode ? 450 : 1200;
      const mId = setTimeout(showOutcomeModal, modalDelay);
      pendingTimers.push(mId);
    } else if (onTurnDone) {
      onTurnDone();
    }
  }, endDelay);
  pendingTimers.push(finId);
}

function playEndingDemo(endingId) {
  const entry = ENDING_CATALOG.find((e) => e.id === endingId);
  if (!entry) return;
  hintOverlay.classList.add('hidden');
  resetPlanet(true);
  autoPlaying = true;
  syncUI();
  let stepIdx = 0;
  const runNext = () => {
    if (!autoPlaying || stepIdx >= entry.recipe.length) return;
    const id = entry.recipe[stepIdx++];
    onPanelClick(id, () => {
      const t = setTimeout(runNext, fastMode ? 90 : 240);
      pendingTimers.push(t);
    });
  };
  const startT = setTimeout(runNext, 180);
  pendingTimers.push(startT);
}

function resetPlanet(silent = false) {
  clearTimers();
  animating = false;
  autoPlaying = false;
  state = createInitialState();
  renderer.resetFx();
  resultOverlay.classList.add('hidden');
  if (!silent) audio.sfx('reset');
  audio.setMood('peaceful');
  setTicker('✨ 依序點擊左右 12 個面板放到星球上！發掘「🌟星際／🌋火山／🌊深海／❄️冰雪／🤖賽博」5 大結局！');
  syncUI();
}

// Toolbar buttons & shortcuts
$('btn-reset').onclick = () => resetPlanet(false);
$('btn-res-retry').onclick = () => resetPlanet(false);
$('btn-res-close').onclick = () => {
  resultOverlay.classList.add('hidden');
  renderer.clearPopups();
};
$('btn-hint').onclick = () => {
  updateCodexUI();
  hintOverlay.classList.remove('hidden');
};
$('btn-hint-close').onclick = () => hintOverlay.classList.add('hidden');
$('btn-toggle-spoiler').onclick = () => {
  const hidden = spoilerContent.classList.toggle('hidden');
  $('btn-toggle-spoiler').textContent = hidden ? '🔓 顯示全部 5 大結局 12 步順序攻略' : '🔒 隱藏 5 大結局順序攻略';
};
$('btn-speed').onclick = () => {
  fastMode = !fastMode;
  $('btn-speed').textContent = fastMode ? '⚡ 2× 加速中' : '🐢 正常速';
  $('btn-speed').classList.toggle('active', fastMode);
};
$('btn-mute').onclick = () => {
  audio.unlock();
  const muted = audio.toggleMute();
  $('btn-mute').textContent = muted ? '🔇 靜音' : '🔊 音樂';
  $('btn-mute').classList.toggle('active', muted);
};

// Spoiler "one-click cinema watch" buttons inside the spoiler box!
document.querySelectorAll('[data-watch]').forEach((btn) => {
  btn.onclick = () => playEndingDemo(btn.dataset.watch);
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyR') resetPlanet(false);
  else if (e.code === 'KeyF') $('btn-speed').click();
  else if (e.code === 'KeyM') $('btn-mute').click();
  else if (e.code === 'Escape') {
    hintOverlay.classList.add('hidden');
    resultOverlay.classList.add('hidden');
  }
});

let resizeRaf = 0;
const onResize = () => {
  if (resizeRaf) return;
  resizeRaf = requestAnimationFrame(() => { resizeRaf = 0; renderer.resize(); });
};
window.addEventListener('resize', onResize);
if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
  new ResizeObserver(onResize).observe(canvas.parentElement);
}

// Interactive Click-to-Poke Diorama Easter Egg on Canvas!
canvas.style.cursor = 'pointer';
canvas.addEventListener('click', (e) => {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  audio.unlock();
  const res = renderer.pokeAt((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height, state);
  if (res) audio.sfx(res.sfx || 'combo');
});

buildPanelTrays();
updateCodexUI();
syncUI();

let lastTs = performance.now();
function loop(now) {
  const rawDt = Math.max(0, (now - lastTs) / 1000);
  const dt = Math.min(0.033, rawDt);
  lastTs = now;
  renderer.update(dt, state, rawDt);
  renderer.render(state);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
