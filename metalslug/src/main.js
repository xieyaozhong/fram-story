// METAL SLUG (越南大戰) — UI Controller, Keyboard + Multi-Touch Arcade Pad & Mission Flow
import { HERO_ROSTER, WEAPON_META, renderHeroPortrait, preloadMetalSlugAssets } from './sprites.js?v=art10';
import { MISSIONS, SERIES_ERAS } from './levels.js?v=art10';
import { MetalSlugAudio } from './audio.js?v=art10';
import { MetalSlugGame } from './game.js?v=art10';

const $ = (id) => document.getElementById(id);

const canvas = $('game-canvas');
const hudEl = $('neogeo-hud');
const hudHeroName = $('hud-hero-name');
const hudScore = $('hud-score');
const hudHiScore = $('hud-hiscore');
const hudLives = $('hud-lives');
const hudArms = $('hud-arms');
const hudSubArms = $('hud-sub-arms');
const hudBombs = $('hud-bombs');
const hudPows = $('hud-pows');
const hudShield = $('hud-shield');
const hudFat = $('hud-fat');
const hudMummy = $('hud-mummy');
const hudZombie = $('hud-zombie');
const hudAlly = $('hud-ally');
const hudMetalish = $('hud-metalish');
const hudRoute = $('hud-route');
const hudLock = $('hud-lock');
const hudChase = $('hud-chase');
const hudRushBox = $('hud-rush-box');
const hudRushMult = $('hud-rush-mult');
const hudRushFill = $('hud-rush-fill');
const hudTimerBox = $('hud-timer-box');
const hudTimerLbl = $('hud-timer-lbl');
const hudTime = $('hud-time');
const hudProgFill = $('hud-prog-fill');
const hudProgTank = $('hud-prog-tank');
const hudProgZone = $('hud-prog-zone');
const hudMissionPill = $('hud-mission-pill');
const hudTankBar = $('hud-tank-bar');
const hudTankLabel = $('hud-tank-label');
const hudTankFill = $('hud-tank-fill');
const bossBar = $('boss-bar');
const bossName = $('boss-name');
const bossHpFill = $('boss-hp-fill');
const crtLayer = $('crt-scanlines');
const btnCrt = $('btn-crt');

const titleOverlay = $('title-overlay');
const pauseOverlay = $('pause-overlay');
const clearOverlay = $('clear-overlay');
const gameoverOverlay = $('gameover-overlay');
const heroGrid = $('hero-grid');
const missionSelectRow = $('mission-select-row');
const btnTouchSlug = $('btn-touch-slug');
const btnTouchSwap = $('btn-touch-swap');
const btnTouchFire = $('btn-touch-fire');
const touchWeaponName = $('touch-weapon-name');

const audio = new MetalSlugAudio();
let selectedHeroId = 'marco';
let selectedEraId = 'ms1';
let selectedMissionIdx = 0;
let selectedDifficulty = 'normal';

const prevHud = Object.create(null);
function setTxt(el, key, val) {
  if (!el || prevHud[key] === val) return;
  prevHud[key] = val;
  el.textContent = val;
}
function setCls(el, key, cls, on) {
  if (!el || prevHud[key] === on) return;
  prevHud[key] = on;
  el.classList.toggle(cls, on);
}
function setStyle(el, key, prop, val) {
  if (!el || prevHud[key] === val) return;
  prevHud[key] = val;
  el.style[prop] = val;
}

const game = new MetalSlugGame(canvas, audio, {
  onHudUpdate(h) {
    setTxt(hudHeroName, 'hero', `1UP ${h.hero.name}`);
    setTxt(hudScore, 'score', String(h.score).padStart(6, '0'));
    setTxt(hudHiScore, 'hi', String(h.hiScore).padStart(6, '0'));
    setTxt(hudLives, 'lives', `♥ ×${Math.max(0, h.lives)}`);
    const wm = WEAPON_META[h.weapon] || WEAPON_META.pistol;
    const armsStr = h.weapon === 'pistol'
      ? 'ARMS ∞'
      : (h.ammo === Infinity ? `[${wm.code}] ∞` : `[${wm.code}] ${h.ammo}`);
    setTxt(hudArms, 'arms', armsStr);
    setStyle(hudArms, 'armsCol', 'color', wm.color);
    setCls(hudArms, 'lowAmmo', 'low-ammo', !!h.lowAmmo);
    if (hudSubArms) {
      const hasSub = !!(h.subWeapon && h.subWeapon !== 'pistol' && h.subAmmo > 0);
      setCls(hudSubArms, 'hasSub', 'hidden', !hasSub);
      if (hasSub) {
        const swm = WEAPON_META[h.subWeapon] || WEAPON_META.H;
        const subStr = h.subAmmo === Infinity ? '∞' : h.subAmmo;
        setTxt(hudSubArms, 'subTxt', `Q:[${swm.code}] ${subStr}`);
        setStyle(hudSubArms, 'subCol', 'color', swm.color);
      }
      setCls(btnTouchSwap, 'swapVis', 'hidden', !hasSub);
    }
    setTxt(hudBombs, 'bombs', `BOMB ${h.bombs}`);
    setTxt(hudPows, 'pows', `POW ${h.pows}`);
    setCls(hudShield, 'shield', 'hidden', !h.toughShield);
    setCls(hudFat, 'fat', 'hidden', !h.isFat);
    setCls(hudMummy, 'mummy', 'hidden', !h.isMummy);
    setCls(hudZombie, 'zombie', 'hidden', !h.isZombie);
    setCls(hudAlly, 'ally', 'hidden', !h.hasHyakutaro);
    if (hudMetalish) {
      const mActive = (h.metalishTimer || 0) > 0;
      setCls(hudMetalish, 'metVis', 'hidden', !mActive);
      if (mActive) setTxt(hudMetalish, 'metTxt', `🏅 METALISH ${Math.ceil(h.metalishTimer)}s (${h.metalishMedals || 0})`);
    }
    if (hudRoute) {
      setCls(hudRoute, 'rtVis', 'hidden', !h.routeTaken);
      if (h.routeTaken) setTxt(hudRoute, 'rtTxt', `🔀 ${h.routeTaken}`);
    }
    if (hudLock) {
      const locked = (h.ambushRemaining || 0) > 0;
      setCls(hudLock, 'lockVis', 'hidden', !locked);
      if (locked) setTxt(hudLock, 'lockTxt', `🔒 殲滅伏擊：剩餘 ${h.ambushRemaining} 敵`);
    }
    setCls(hudChase, 'chase', 'hidden', !h.inChase);
    setCls(hudTimerBox, 'hurry', 'hurry-up', !!h.hurryUp);
    setTxt(hudTimerLbl, 'tLbl', h.hurryUp ? 'HURRY!' : 'TIME');
    if (hudRushBox && hudRushMult && hudRushFill) {
      const showRush = (h.rushGauge || 0) > 2;
      setCls(hudRushBox, 'rushVis', 'hidden', !showRush);
      setCls(hudRushBox, 'rushMax', 'is-max', (h.rushMult || 1) >= 4);
      setTxt(hudRushMult, 'rushM', (h.rushMult || 1) >= 4 ? '×4 MAX!' : `×${h.rushMult || 1}`);
      setStyle(hudRushFill, 'rushW', 'width', `${Math.round(Math.max(0, Math.min(100, h.rushGauge || 0)))}%`);
    }
    setTxt(hudTime, 'time', String(h.time).padStart(2, '0'));
    if (h.mission) {
      const pill = h.zoneName ? `${h.mission.code} · ${h.zoneName}` : `${h.mission.code} · ${h.mission.name}`;
      setTxt(hudMissionPill, 'pill', pill);
    }
    if (hudProgFill && typeof h.progress === 'number') {
      setStyle(hudProgFill, 'progW', 'width', `${Math.round(Math.max(0, Math.min(100, h.progress * 100)))}%`);
    }
    if (hudProgTank && typeof h.tankProgress === 'number') {
      setStyle(hudProgTank, 'tkL', 'left', `${Math.round(Math.max(5, Math.min(92, h.tankProgress * 100)))}%`);
      setStyle(hudProgTank, 'tkOp', 'opacity', h.tankAlive ? '1' : '0.32');
    }
    if (hudProgZone && typeof h.zone2Progress === 'number') {
      setStyle(hudProgZone, 'z2L', 'left', `${Math.round(Math.max(15, Math.min(82, h.zone2Progress * 100)))}%`);
    }

    const slugTitle = h.slugKind === 'camel' ? 'CAMEL SLUG'
      : (h.slugKind === 'slugnoid' ? 'SLUGNOID' : (h.slugKind === 'astro' ? 'ASTRO SLUG' : 'SV-001'));
    setCls(hudTankBar, 'tkBarVis', 'hidden', !h.inTank);
    if (h.inTank) {
      setTxt(hudTankLabel, 'tkLbl', slugTitle);
      setStyle(hudTankFill, 'tkHpW', 'width', `${Math.round(Math.max(0, (h.tankHp / h.tankMaxHp) * 100))}%`);
    }

    const hasBoss = !!h.boss;
    setCls(bossBar, 'bossVis', 'hidden', !hasBoss);
    if (hasBoss) {
      setTxt(bossName, 'bossNm', h.boss.name);
      const ratio = Math.max(0, h.boss.hp / h.boss.maxHp);
      setStyle(bossHpFill, 'bossHpW', 'width', `${(ratio * 100).toFixed(1)}%`);
      setCls(bossBar, 'bossEnr', 'enraged', ratio < 0.5);
    } else {
      setCls(bossBar, 'bossEnr', 'enraged', false);
    }

    if (touchWeaponName) {
      const tw = h.inTank ? `${slugTitle} VULCAN` : `${wm.name}${h.weapon === 'pistol' || h.ammo === Infinity ? '' : ` (${h.ammo})`}`;
      setTxt(touchWeaponName, 'twName', tw);
      setStyle(touchWeaponName, 'twCol', 'color', h.inTank ? '#8beeff' : wm.color);
    }
    setStyle(btnTouchFire, 'tfCol', 'borderColor', h.inTank ? '#8beeff' : wm.color);
    if (btnTouchSlug) {
      const showSlug = (h.inTank && !h.spaceMode) || h.nearTank;
      setCls(btnTouchSlug, 'tsVis', 'hidden', !showSlug);
      setTxt(btnTouchSlug, 'tsTxt', h.inTank ? '💥 彈射自爆' : `🚜 搭乘 ${slugTitle}`);
    }

    setCls(pauseOverlay, 'pauseVis', 'hidden', h.state !== 'paused');
  },
  onMissionClear(sum) {
    $('clear-badge').textContent = `★ ${sum.mission.code} COMPLETE! ★`;
    $('clear-title').textContent = `${sum.mission.name} 任務達成！`;
    const namesHtml = (sum.powNames || []).length
      ? `<div class="pow-parade">${sum.powNames.map((n) => `<span class="pow-tag${n.includes('HYAKUTARO') ? ' hyakutaro' : ''}">🎖 ${n}</span>`).join('')}</div>`
      : '';
    $('clear-tally').innerHTML = `
      <div class="tally-row"><span>🎖 營救俘虜數（P.O.W.）</span><strong>${sum.pows} 人 × 10,000 = +${sum.powBonus.toLocaleString()}</strong></div>
      ${sum.metalishMedals ? `<div class="tally-row"><span>🏅 MS4 METALISH 徽章獎勵</span><strong>${sum.metalishMedals} 枚 = +${(sum.metalishBonus || 0).toLocaleString()}</strong></div>` : ''}
      ${sum.routeTaken ? `<div class="tally-row"><span>🔀 攻略分歧路線</span><strong>${sum.routeTaken}</strong></div>` : ''}
      <div class="tally-row"><span>🛡 零陣亡突襲獎勵（NO MISS）</span><strong>+${(sum.noMissBonus || 0).toLocaleString()}</strong></div>
      <div class="tally-row"><span>🚜 SV-001 戰車生還獎勵</span><strong>+${sum.tankBonus.toLocaleString()}</strong></div>
      <div class="tally-row"><span>💥 累計擊破叛軍數 ｜ 評價</span><strong class="rank-badge">${sum.kills} ｜ RANK ${sum.rank || 'A'}</strong></div>
      <div class="tally-row"><span>🏆 當前總分 / 最高分</span><strong>${sum.score.toLocaleString()} / ${sum.hiScore.toLocaleString()}</strong></div>
      ${namesHtml}`;
    const nxt = $('btn-next-mission');
    nxt.classList.remove('hidden');
    const nextM = MISSIONS[sum.mission.id];
    nxt.textContent = nextM ? `🚁 前進 ${nextM.shortLabel}！` : `🚁 前進 MISSION ${sum.mission.id + 1}！`;
    clearOverlay.classList.remove('hidden');
  },
  onAllClear(sum) {
    $('clear-badge').textContent = '🏆 METAL SLUG ANTHOLOGY ALL OVER!! 🏆';
    $('clear-title').textContent = '歷代全 12 關完全制霸！銀河英雄傳說誕生！';
    const namesHtml = (sum.powNames || []).length
      ? `<div class="pow-parade">${sum.powNames.map((n) => `<span class="pow-tag${n.includes('HYAKUTARO') ? ' hyakutaro' : ''}">🎖 ${n}</span>`).join('')}</div>`
      : '';
    $('clear-tally').innerHTML = `
      <div class="tally-row"><span>🎖 本關營救俘虜 / 全程總計</span><strong>${sum.pows} 人 / 共 ${sum.totalPows || sum.pows} 人</strong></div>
      <div class="tally-row"><span>🛡 零陣亡獎勵 ＋ 戰車生還</span><strong>+${((sum.noMissBonus || 0) + sum.tankBonus).toLocaleString()}</strong></div>
      <div class="tally-row"><span>💥 全程擊破敵軍 ｜ 最終評價</span><strong class="rank-badge">${sum.kills} ｜ RANK ${sum.rank || 'S'}</strong></div>
      <div class="tally-row"><span>👑 傳奇最終總分</span><strong>${sum.score.toLocaleString()}</strong></div>
      ${namesHtml}`;
    $('btn-next-mission').classList.add('hidden');
    clearOverlay.classList.remove('hidden');
  },
  onGameOver() {
    $('gameover-stats').textContent = `本局最終得分：${game.score.toLocaleString()} ｜ 最高紀錄：${game.hiScore.toLocaleString()}`;
    gameoverOverlay.classList.remove('hidden');
  },
});

// ==================== RENDER 4-CHARACTER SELECT BARRACKS ====================
function renderHeroSelect() {
  heroGrid.innerHTML = '';
  for (const h of HERO_ROSTER) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'hero-card' + (h.id === selectedHeroId ? ' selected' : '');
    card.dataset.heroId = h.id;
    card.innerHTML = `
      <canvas class="hero-portrait-canvas" width="144" height="152"></canvas>
      <div class="hero-en">${h.name}</div>
      <div class="hero-zh">${h.zhName}</div>
      <div class="hero-perk">${h.perk}</div>`;
    const cnv = card.querySelector('canvas');
    renderHeroPortrait(cnv, h);
    card.onclick = () => {
      audio.unlock();
      audio.sfx('select');
      selectedHeroId = h.id;
      renderHeroSelect();
    };
    heroGrid.appendChild(card);
  }
}

function renderMissionPicker() {
  if (!missionSelectRow) return;
  const era = SERIES_ERAS.find((e) => e.id === selectedEraId) || SERIES_ERAS[0];
  const [startIdx, endIdx] = era.range;
  if (selectedMissionIdx < startIdx || selectedMissionIdx > endIdx) {
    selectedMissionIdx = startIdx;
  }
  missionSelectRow.innerHTML = `<span class="sec-label-inline">🗺 ${era.subtitle}：</span>`;
  for (let i = startIdx; i <= endIdx; i++) {
    const m = MISSIONS[i];
    if (!m) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'm-pick' + (i === selectedMissionIdx ? ' active' : '');
    btn.dataset.mission = String(i);
    btn.textContent = m.shortLabel || `M${m.id}`;
    btn.onclick = () => {
      audio.unlock();
      audio.sfx('select');
      selectedMissionIdx = i;
      renderMissionPicker();
    };
    missionSelectRow.appendChild(btn);
  }
}

document.querySelectorAll('.era-tab').forEach((tab) => {
  tab.onclick = () => {
    audio.unlock();
    audio.sfx('select');
    selectedEraId = tab.dataset.era || 'ms1';
    document.querySelectorAll('.era-tab').forEach((t) => t.classList.toggle('active', t === tab));
    renderMissionPicker();
  };
});
renderMissionPicker();

document.querySelectorAll('.diff-btn').forEach((btn) => {
  btn.onclick = () => {
    audio.unlock();
    audio.sfx('select');
    selectedDifficulty = btn.dataset.diff === 'easy' ? 'easy' : 'normal';
    document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('active', b === btn));
  };
});

function releaseButtonFocus() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
}

function launchSelectedMission() {
  releaseButtonFocus();
  clearAllInputs();
  audio.unlock();
  titleOverlay.classList.add('hidden');
  clearOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  hudEl.classList.remove('hidden');
  game.resizeCanvas();
  game.startCampaign(selectedHeroId, selectedMissionIdx, selectedDifficulty);
}

function showTitleMenu() {
  releaseButtonFocus();
  clearAllInputs();
  audio.stopTrack();
  game.state = 'title';
  hudEl.classList.add('hidden');
  bossBar.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  clearOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  titleOverlay.classList.remove('hidden');
}

$('btn-start-mission').onclick = launchSelectedMission;
$('btn-next-mission').onclick = () => {
  releaseButtonFocus();
  clearAllInputs();
  clearOverlay.classList.add('hidden');
  game.loadMission(game.missionIdx + 1);
};
$('btn-continue').onclick = () => {
  releaseButtonFocus();
  clearAllInputs();
  gameoverOverlay.classList.add('hidden');
  game.continueArcade();
};
$('btn-resume').onclick = () => { releaseButtonFocus(); game.togglePause(); };
$('btn-pause').onclick = () => { releaseButtonFocus(); if (game.state === 'playing' || game.state === 'paused') game.togglePause(); };
$('btn-pause-restart').onclick = () => { releaseButtonFocus(); clearAllInputs(); pauseOverlay.classList.add('hidden'); game.loadMission(game.missionIdx); };
$('btn-pause-title').onclick = showTitleMenu;
$('btn-clear-title').onclick = showTitleMenu;
$('btn-gameover-title').onclick = showTitleMenu;
$('btn-home').onclick = showTitleMenu;

$('btn-mute').onclick = () => {
  releaseButtonFocus();
  audio.unlock();
  const m = audio.toggleMute();
  $('btn-mute').textContent = m ? '🔇 靜音' : '🔊 音效';
  $('btn-mute').classList.toggle('is-off', m);
};

// CRT Scanlines Toggle — Defaults to OFF for Crystal-Clear Full-HD Remaster Quality!
let crtEnabled = false;
try { crtEnabled = localStorage.getItem('metalslug_crt_v2') === '1'; } catch {}
function applyCrtState() {
  if (crtLayer) crtLayer.classList.toggle('crt-off', !crtEnabled);
  if (btnCrt) {
    btnCrt.classList.toggle('is-off', !crtEnabled);
    btnCrt.textContent = crtEnabled ? '📺 CRT' : '✨ HD畫質';
  }
}
applyCrtState();
if (btnCrt) {
  btnCrt.onclick = () => {
    releaseButtonFocus();
    crtEnabled = !crtEnabled;
    try { localStorage.setItem('metalslug_crt_v2', crtEnabled ? '1' : '0'); } catch {}
    applyCrtState();
  };
}

// Keep Full-HD canvas razor sharp on resize / orientation change / fullscreen!
let resizeRaf = 0;
const scheduleResize = () => {
  if (resizeRaf) return;
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0;
    game.resizeCanvas();
  });
};
window.addEventListener('resize', scheduleResize);
if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
  new ResizeObserver(scheduleResize).observe(canvas.parentElement);
}

// ==================== KEYBOARD CONTROLS (Zero Stuck-Key Reference-Counted Sets!) ====================
const KEY_MAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'fire', KeyZ: 'fire', Space: 'fire',
  KeyK: 'jump', KeyX: 'jump',
  KeyL: 'bomb', KeyC: 'bomb',
  KeyE: 'slug', ShiftLeft: 'slug', ShiftRight: 'slug',
};
const heldKeySources = Object.create(null);
let lastHoriz = 0; // Classic Arcade SOCD: latest pressed horizontal direction wins when both A+D are overlapped!
function setInputSource(act, srcId, active) {
  if (!heldKeySources[act]) heldKeySources[act] = new Set();
  if (active) {
    heldKeySources[act].add(srcId);
    if (act === 'left') lastHoriz = -1;
    else if (act === 'right') lastHoriz = 1;
  } else {
    heldKeySources[act].delete(srcId);
  }
  const hasL = (heldKeySources.left?.size || 0) > 0;
  const hasR = (heldKeySources.right?.size || 0) > 0;
  if (act === 'left' || act === 'right') {
    if (hasL && hasR) {
      game.input.left = lastHoriz < 0;
      game.input.right = lastHoriz > 0;
    } else {
      game.input.left = hasL;
      game.input.right = hasR;
    }
  } else {
    game.input[act] = heldKeySources[act].size > 0;
  }
}

if (hudSubArms) hudSubArms.onclick = () => { releaseButtonFocus(); if (game.state === 'playing') game.swapWeapon(); };
if (btnTouchSwap) btnTouchSwap.onclick = () => { releaseButtonFocus(); if (game.state === 'playing') game.swapWeapon(); };

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (game.state === 'playing' || game.state === 'paused') { e.preventDefault(); game.togglePause(); }
    return;
  }
  if (e.code === 'KeyQ' || e.code === 'Tab') {
    if (game.state === 'playing') { e.preventDefault(); game.swapWeapon(); }
    return;
  }
  if (e.code === 'Enter') {
    if (game.state === 'title') { e.preventDefault(); launchSelectedMission(); return; }
    if (game.state === 'mission_clear') { e.preventDefault(); $('btn-next-mission')?.click(); return; }
    if (game.state === 'gameover') { e.preventDefault(); $('btn-continue')?.click(); return; }
  }
  const act = KEY_MAP[e.code];
  if (act) {
    e.preventDefault();
    audio.unlock();
    setInputSource(act, `kbd:${e.code}`, true);
  } else if (game.state === 'playing' && !e.ctrlKey && !e.metaKey && !e.altKey && (e.code.startsWith('Key') || e.code === 'Space')) {
    // Prevent Windows Traditional Chinese IME (微軟注音) candidate window from popping up & locking keyboard!
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  const act = KEY_MAP[e.code];
  if (act) {
    e.preventDefault();
    setInputSource(act, `kbd:${e.code}`, false);
  }
});

function clearAllInputs() {
  lastHoriz = 0;
  for (const act of Object.keys(heldKeySources)) heldKeySources[act].clear();
  for (const k of Object.keys(game.input)) game.input[k] = false;
  document.querySelectorAll('[data-key].pressed').forEach((b) => b.classList.remove('pressed'));
}
window.addEventListener('blur', clearAllInputs);
window.addEventListener('contextmenu', clearAllInputs);
window.addEventListener('compositionstart', clearAllInputs);
window.addEventListener('compositionend', clearAllInputs);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearAllInputs();
});

// ==================== MULTI-TOUCH ARCADE PAD (Pointer-Captured & Multi-Finger Safe!) ====================
document.querySelectorAll('[data-key]').forEach((btn, idx) => {
  const key = btn.dataset.key;
  const activePtrs = new Set();
  const press = (e) => {
    e.preventDefault();
    audio.unlock();
    activePtrs.add(e.pointerId);
    try { btn.setPointerCapture(e.pointerId); } catch {}
    setInputSource(key, `touch:${idx}:${e.pointerId}`, true);
    btn.classList.add('pressed');
  };
  const release = (e) => {
    if (!activePtrs.has(e.pointerId)) return;
    e.preventDefault();
    activePtrs.delete(e.pointerId);
    setInputSource(key, `touch:${idx}:${e.pointerId}`, false);
    if (activePtrs.size === 0) btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('lostpointercapture', release);
});

renderHeroSelect();
preloadMetalSlugAssets(() => renderHeroSelect());
game.startLoop();
