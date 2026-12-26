// METAL SLUG (越南大戰) — UI Controller, Keyboard + Multi-Touch Arcade Pad & Mission Flow
import { HERO_ROSTER, WEAPON_META, renderHeroPortrait, preloadMetalSlugAssets } from './sprites.js?v=arcade6';
import { MISSIONS, SERIES_ERAS } from './levels.js?v=arcade6';
import { MetalSlugAudio } from './audio.js?v=arcade6';
import { MetalSlugGame } from './game.js?v=arcade6';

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

const game = new MetalSlugGame(canvas, audio, {
  onHudUpdate(h) {
    hudHeroName.textContent = `1UP ${h.hero.name}`;
    hudScore.textContent = String(h.score).padStart(6, '0');
    hudHiScore.textContent = String(h.hiScore).padStart(6, '0');
    hudLives.textContent = `♥ ×${Math.max(0, h.lives)}`;
    const wm = WEAPON_META[h.weapon] || WEAPON_META.pistol;
    hudArms.textContent = h.weapon === 'pistol'
      ? 'ARMS ∞'
      : (h.ammo === Infinity ? `[${wm.code}] ∞` : `[${wm.code}] ${h.ammo}`);
    hudArms.style.color = wm.color;
    hudArms.classList.toggle('low-ammo', !!h.lowAmmo);
    if (hudSubArms) {
      const hasSub = !!(h.subWeapon && h.subWeapon !== 'pistol' && h.subAmmo > 0);
      hudSubArms.classList.toggle('hidden', !hasSub);
      if (hasSub) {
        const swm = WEAPON_META[h.subWeapon] || WEAPON_META.H;
        hudSubArms.textContent = `Q:[${swm.code}] ${h.subAmmo}`;
        hudSubArms.style.color = swm.color;
      }
      if (btnTouchSwap) btnTouchSwap.classList.toggle('hidden', !hasSub);
    }
    hudBombs.textContent = `BOMB ${h.bombs}`;
    hudPows.textContent = `POW ${h.pows}`;
    if (hudShield) hudShield.classList.toggle('hidden', !h.toughShield);
    if (hudFat) hudFat.classList.toggle('hidden', !h.isFat);
    if (hudMummy) hudMummy.classList.toggle('hidden', !h.isMummy);
    if (hudZombie) hudZombie.classList.toggle('hidden', !h.isZombie);
    if (hudAlly) hudAlly.classList.toggle('hidden', !h.hasHyakutaro);
    if (hudMetalish) {
      const mActive = (h.metalishTimer || 0) > 0;
      hudMetalish.classList.toggle('hidden', !mActive);
      if (mActive) hudMetalish.textContent = `🏅 METALISH ${Math.ceil(h.metalishTimer)}s (${h.metalishMedals || 0})`;
    }
    if (hudRoute) {
      hudRoute.classList.toggle('hidden', !h.routeTaken);
      if (h.routeTaken) hudRoute.textContent = `🔀 ${h.routeTaken}`;
    }
    if (hudChase) hudChase.classList.toggle('hidden', !h.inChase);
    if (hudTimerBox) hudTimerBox.classList.toggle('hurry-up', !!h.hurryUp);
    if (hudTimerLbl) hudTimerLbl.textContent = h.hurryUp ? 'HURRY!' : 'TIME';
    if (hudRushBox && hudRushMult && hudRushFill) {
      const showRush = (h.rushGauge || 0) > 2;
      hudRushBox.classList.toggle('hidden', !showRush);
      hudRushBox.classList.toggle('is-max', (h.rushMult || 1) >= 4);
      hudRushMult.textContent = (h.rushMult || 1) >= 4 ? '×4 MAX!' : `×${h.rushMult || 1}`;
      hudRushFill.style.width = `${Math.max(0, Math.min(100, h.rushGauge || 0))}%`;
    }
    hudTime.textContent = String(h.time).padStart(2, '0');
    if (h.mission) {
      hudMissionPill.textContent = h.zoneName
        ? `${h.mission.code} · ${h.zoneName}`
        : `${h.mission.code} · ${h.mission.name}`;
    }
    if (hudProgFill && typeof h.progress === 'number') {
      hudProgFill.style.width = `${Math.max(0, Math.min(100, h.progress * 100))}%`;
    }
    if (hudProgTank && typeof h.tankProgress === 'number') {
      hudProgTank.style.left = `${Math.max(5, Math.min(92, h.tankProgress * 100))}%`;
      hudProgTank.style.opacity = h.tankAlive ? '1' : '0.32';
    }
    if (hudProgZone && typeof h.zone2Progress === 'number') {
      hudProgZone.style.left = `${Math.max(15, Math.min(82, h.zone2Progress * 100))}%`;
    }

    const slugTitle = h.slugKind === 'camel' ? 'CAMEL SLUG'
      : (h.slugKind === 'slugnoid' ? 'SLUGNOID' : (h.slugKind === 'astro' ? 'ASTRO SLUG' : 'SV-001'));
    if (h.inTank) {
      hudTankBar.classList.remove('hidden');
      if (hudTankLabel) hudTankLabel.textContent = slugTitle;
      hudTankFill.style.width = `${Math.max(0, (h.tankHp / h.tankMaxHp) * 100)}%`;
    } else {
      hudTankBar.classList.add('hidden');
    }

    if (h.boss) {
      bossBar.classList.remove('hidden');
      bossName.textContent = h.boss.name;
      const ratio = Math.max(0, h.boss.hp / h.boss.maxHp);
      bossHpFill.style.width = `${ratio * 100}%`;
      bossBar.classList.toggle('enraged', ratio < 0.5);
    } else {
      bossBar.classList.add('hidden');
      bossBar.classList.remove('enraged');
    }

    if (touchWeaponName) {
      touchWeaponName.textContent = h.inTank ? `${slugTitle} VULCAN` : `${wm.name}${h.weapon === 'pistol' ? '' : ` (${h.ammo})`}`;
      touchWeaponName.style.color = h.inTank ? '#8beeff' : wm.color;
    }
    if (btnTouchFire) {
      btnTouchFire.style.borderColor = h.inTank ? '#8beeff' : wm.color;
    }
    if (btnTouchSlug) {
      const showSlug = (h.inTank && !h.spaceMode) || h.nearTank;
      btnTouchSlug.classList.toggle('hidden', !showSlug);
      btnTouchSlug.textContent = h.inTank ? '💥 彈射自爆' : `🚜 搭乘 ${slugTitle}`;
    }

    pauseOverlay.classList.toggle('hidden', h.state !== 'paused');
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
      <canvas class="hero-portrait-canvas" width="72" height="76"></canvas>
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

function launchSelectedMission() {
  audio.unlock();
  titleOverlay.classList.add('hidden');
  clearOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  pauseOverlay.classList.add('hidden');
  hudEl.classList.remove('hidden');
  game.startCampaign(selectedHeroId, selectedMissionIdx, selectedDifficulty);
}

function showTitleMenu() {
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
  clearOverlay.classList.add('hidden');
  game.loadMission(game.missionIdx + 1);
};
$('btn-continue').onclick = () => {
  gameoverOverlay.classList.add('hidden');
  game.continueArcade();
};
$('btn-resume').onclick = () => game.togglePause();
$('btn-pause').onclick = () => { if (game.state === 'playing' || game.state === 'paused') game.togglePause(); };
$('btn-pause-restart').onclick = () => { pauseOverlay.classList.add('hidden'); game.loadMission(game.missionIdx); };
$('btn-pause-title').onclick = showTitleMenu;
$('btn-clear-title').onclick = showTitleMenu;
$('btn-gameover-title').onclick = showTitleMenu;
$('btn-home').onclick = showTitleMenu;

$('btn-mute').onclick = () => {
  audio.unlock();
  const m = audio.toggleMute();
  $('btn-mute').textContent = m ? '🔇 靜音' : '🔊 音效';
  $('btn-mute').classList.toggle('is-off', m);
};

// CRT Scanlines Toggle (saved in localStorage)
let crtEnabled = true;
try { crtEnabled = localStorage.getItem('metalslug_crt_v1') !== '0'; } catch {}
function applyCrtState() {
  if (crtLayer) crtLayer.classList.toggle('crt-off', !crtEnabled);
  if (btnCrt) {
    btnCrt.classList.toggle('is-off', !crtEnabled);
    btnCrt.textContent = crtEnabled ? '📺 CRT' : '📺 原畫';
  }
}
applyCrtState();
if (btnCrt) {
  btnCrt.onclick = () => {
    crtEnabled = !crtEnabled;
    try { localStorage.setItem('metalslug_crt_v1', crtEnabled ? '1' : '0'); } catch {}
    applyCrtState();
  };
}

// ==================== KEYBOARD CONTROLS ====================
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

if (hudSubArms) hudSubArms.onclick = () => { if (game.state === 'playing') game.swapWeapon(); };
if (btnTouchSwap) btnTouchSwap.onclick = () => { if (game.state === 'playing') game.swapWeapon(); };

window.addEventListener('keydown', (e) => {
  if (e.code === 'KeyP' || e.code === 'Escape') {
    if (game.state === 'playing' || game.state === 'paused') game.togglePause();
    return;
  }
  if (e.code === 'KeyQ' || e.code === 'Tab') {
    if (game.state === 'playing') { e.preventDefault(); game.swapWeapon(); }
    return;
  }
  if (e.code === 'Enter' && game.state === 'title') {
    launchSelectedMission();
    return;
  }
  const act = KEY_MAP[e.code];
  if (act) {
    e.preventDefault();
    audio.unlock();
    game.input[act] = true;
  }
});

window.addEventListener('keyup', (e) => {
  const act = KEY_MAP[e.code];
  if (act) {
    e.preventDefault();
    game.input[act] = false;
  }
});

window.addEventListener('blur', () => {
  for (const k of Object.keys(game.input)) game.input[k] = false;
});

// ==================== MULTI-TOUCH ARCADE PAD ====================
document.querySelectorAll('[data-key]').forEach((btn) => {
  const key = btn.dataset.key;
  const press = (e) => {
    e.preventDefault();
    audio.unlock();
    game.input[key] = true;
    btn.classList.add('pressed');
  };
  const release = (e) => {
    e.preventDefault();
    game.input[key] = false;
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerdown', press);
  btn.addEventListener('pointerup', release);
  btn.addEventListener('pointercancel', release);
  btn.addEventListener('pointerleave', release);
});

renderHeroSelect();
preloadMetalSlugAssets(() => renderHeroSelect());
game.startLoop();
