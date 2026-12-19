import { WORLD_W, WORLD_H, EXTRA_PET_SLOT_PRICE, TANKS, STAGES, PETS, PET_ORDER } from './data.js';
import { Sound } from './audio.js';
import { drawPet, drawShopIcon, drawEgg } from './art.js';
import {
  SPRITE_MANIFEST, onSpritesChange, loadSavedOverrides, importFiles,
  scanLocalFolder, clearOverrides, removeOverride, getOverrideKeys, hasOverride,
} from './sprites.js';
import { InsaniGame } from './game.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game-canvas');
const sound = new Sound();

let pendingKind = 'adventure';
let pendingStage = 0;

function showToast(msg, ms = 2600) {
  const box = $('toast-box');
  if (box.lastElementChild && box.lastElementChild.textContent === msg) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  while (box.children.length > 2) box.removeChild(box.firstChild);
  setTimeout(() => el.remove(), ms);
}

const game = new InsaniGame(canvas, sound, {
  onSyncShop: renderShopBar,
  onSyncHUD: syncHUD,
  onSyncPets: renderActivePetsHud,
  onToast: showToast,
  onPrestoClick: openMorphModal,
  onWarning: (msg) => {
    const b = $('alien-banner');
    if (msg) { $('alien-banner-text').textContent = msg; b.classList.remove('hidden'); }
    else b.classList.add('hidden');
  },
  onStageClear: openHatchModal,
  onPause: (paused) => {
    if (paused) {
      openStateModal('遊戲暫停', `目前關卡：Tank ${game.stage.id}`, `已賺取金額：$${game.earned.toLocaleString()}<br/>擊退外星人：${game.aliensDefeated} 隻`, [
        { label: '▶ 繼續遊戲', cls: 'aqua-gold', fn: () => { $('state-modal').classList.add('hidden'); game.togglePause(); } },
        { label: '🔄 重新本關', fn: () => { $('state-modal').classList.add('hidden'); game.startStage(game.playKind, game.stageIndex, activePetsFor(game.playKind)); } },
        { label: '🏠 回主選單', fn: () => { $('state-modal').classList.add('hidden'); goTitle(); } },
      ]);
    } else {
      $('state-modal').classList.add('hidden');
    }
  },
  onGameOver: () => {
    openStateModal('水族箱空了！', '所有魚兒都消失了，再接再厲吧！', `本關賺取：$${game.earned.toLocaleString()}<br/>擊退外星人：${game.aliensDefeated} 隻`, [
      { label: '🔄 重新挑戰', cls: 'aqua-gold', fn: () => { $('state-modal').classList.add('hidden'); game.startStage(game.playKind, game.stageIndex, activePetsFor(game.playKind)); } },
      { label: '🏠 回主選單', fn: () => { $('state-modal').classList.add('hidden'); goTitle(); } },
    ]);
  },
  onTimeResult: ({ earned, best, isRecord }) => {
    openStateModal(isRecord ? '🏆 刷新最高紀錄！' : '⏱ 時間到！', '3 分鐘計時挑戰結束！', `本次總收入：$${earned.toLocaleString()}<br/>歷史最高紀錄：$${best.toLocaleString()}`, [
      { label: '🔄 再來一場', cls: 'aqua-gold', fn: () => { $('state-modal').classList.add('hidden'); game.startStage('timetrial', game.stageIndex, activePetsFor('timetrial')); } },
      { label: '🏠 回主選單', fn: () => { $('state-modal').classList.add('hidden'); goTitle(); } },
    ]);
  },
});

function openStateModal(title, desc, statsHtml, actions) {
  $('state-title').textContent = title;
  $('state-desc').textContent = desc;
  $('state-stats').innerHTML = statsHtml;
  const wrap = $('state-actions');
  wrap.innerHTML = '';
  for (const a of actions) {
    const b = document.createElement('button');
    b.className = 'aqua-btn ' + (a.cls || '');
    b.textContent = a.label;
    b.onclick = a.fn;
    wrap.appendChild(b);
  }
  $('state-modal').classList.remove('hidden');
}

function renderTitle() {
  const p = game.progress;
  $('btn-continue').classList.toggle('hidden', p.maxStage === 0 && p.unlockedPets.length === 0);
  $('btn-continue').textContent = `▶ 繼續冒險 (Tank ${STAGES[p.maxStage].id})`;
  $('title-stats').textContent = `已解鎖寵物：${p.unlockedPets.length} / ${PET_ORDER.length} ｜ 貝殼幣：${p.shells}${p.bestTimeTrial ? ` ｜ 計時最高：$${p.bestTimeTrial.toLocaleString()}` : ''}`;

  const parade = $('title-pet-parade');
  parade.innerHTML = '';
  for (const pid of PET_ORDER.slice(0, 6)) {
    const c = document.createElement('canvas');
    c.width = 48; c.height = 48;
    const ctx = c.getContext('2d');
    ctx.translate(24, 24); ctx.scale(0.68, 0.68);
    drawPet(ctx, pid, 0.5, { hasPearl: true, openAmt: 0.7 });
    parade.appendChild(c);
  }
}

function goTitle() {
  $('shop-bar').classList.add('hidden');
  $('active-pets-hud').classList.add('hidden');
  $('bottom-hint').classList.add('hidden');
  $('pet-modal').classList.add('hidden');
  $('hatch-modal').classList.add('hidden');
  $('tex-modal').classList.add('hidden');
  $('morph-modal').classList.add('hidden');
  $('title-overlay').classList.remove('hidden');
  game.returnToTitle();
  renderTitle();
}

function renderShopBar() {
  const wrap = $('shop-slots');
  wrap.innerHTML = '';
  if (!game.stage) return;
  game.stage.slots.forEach((kind, idx) => {
    const info = game.getSlotInfo(kind);
    const btn = document.createElement('button');
    if (!info) {
      btn.className = 'shop-slot locked';
      btn.disabled = true;
      btn.innerHTML = `<span class="slot-hotkey">${idx + 1}</span><span style="opacity:0.4;font-size:16px">🔒</span><span class="slot-name">未開放</span>`;
    } else {
      const canAfford = game.money >= info.price;
      btn.className = `shop-slot ${info.cls || ''} ${info.maxed ? 'maxed' : (!canAfford ? 'cant-afford' : '')}`;
      btn.disabled = info.maxed;
      btn.innerHTML = `<span class="slot-hotkey">${idx + 1}</span>${info.lv ? `<span class="slot-lv">${info.lv}</span>` : ''}`;
      const ic = document.createElement('canvas');
      ic.className = 'slot-icon'; ic.width = 56; ic.height = 48;
      drawShopIcon(ic, kind, { lv: game.foodLv, pieces: game.eggPieces });
      btn.appendChild(ic);
      const nm = document.createElement('div'); nm.className = 'slot-name'; nm.textContent = info.name;
      const pr = document.createElement('div'); pr.className = 'slot-price'; pr.textContent = info.maxed ? 'MAX' : `$${info.price}`;
      btn.append(nm, pr);
      btn.onclick = () => game.buySlot(idx);
    }
    wrap.appendChild(btn);
  });
}

function syncHUD(pop = false) {
  if (!game.stage) return;
  $('stage-badge').textContent = `Tank ${game.stage.id}`;
  const mv = $('money-val');
  mv.textContent = `$${game.money.toLocaleString()}`;
  if (pop) {
    mv.classList.add('pop');
    setTimeout(() => mv.classList.remove('pop'), 110);
  }
  const tb = $('timer-badge');
  if (game.playKind === 'timetrial') {
    tb.classList.remove('hidden');
    const sec = Math.max(0, Math.ceil(game.timeLeft));
    tb.textContent = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  } else {
    tb.classList.add('hidden');
  }
  // Quick affordability class refresh without rebuilding icons every tick
  const btns = $('shop-slots').children;
  for (let i = 0; i < btns.length; i++) {
    const info = game.getSlotInfo(game.stage.slots[i]);
    if (info && !info.maxed) btns[i].classList.toggle('cant-afford', game.money < info.price);
  }
}

function renderActivePetsHud(petList) {
  const wrap = $('active-pets-hud');
  wrap.innerHTML = '';
  const items = (petList || []).map((x) => (typeof x === 'string' ? { id: x, morphed: null } : x));
  if (!items.length) { wrap.classList.add('hidden'); return; }
  wrap.classList.remove('hidden');
  for (const p of items) {
    const effId = p.id === 'presto' && p.morphed ? p.morphed : p.id;
    const pill = document.createElement('div');
    pill.className = 'pet-pill' + (p.id === 'presto' ? ' presto-pill' : '');
    const c = document.createElement('canvas'); c.width = 24; c.height = 24;
    const ctx = c.getContext('2d'); ctx.translate(12, 12); ctx.scale(0.32, 0.32);
    drawPet(ctx, effId, 0, { hasPearl: true, openAmt: 0.7 });
    pill.appendChild(c);
    const label = p.id === 'presto' ? (p.morphed ? `${PETS[p.morphed].name} ↻` : '普雷斯托 ↻') : PETS[effId].name;
    pill.insertAdjacentHTML('beforeend', `<span>${label}</span>`);
    if (p.id === 'presto') {
      pill.title = '點擊切換普雷斯托變身形態';
      pill.onclick = () => {
        if (game.mode === 'playing') openMorphModal(p);
      };
    }
    wrap.appendChild(pill);
  }
}

function openMorphModal(prestoPet) {
  if (!prestoPet) return;
  if (prestoPet.morphCd > 0) {
    showToast(`普雷斯托變身冷卻中（剩餘 ${Math.ceil(prestoPet.morphCd)} 秒）`);
    return;
  }
  game.mode = 'paused';
  const grid = $('morph-grid');
  grid.innerHTML = '';
  const pool = game.playKind === 'zen'
    ? PET_ORDER.filter((id) => id !== 'presto')
    : game.progress.unlockedPets.filter((id) => id !== 'presto');
  const usable = pool.length > 0 ? pool : ['stinky', 'niko', 'itchy', 'prego', 'zorf'];
  for (const pid of usable) {
    const def = PETS[pid];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'pet-card' + (prestoPet.morphed === pid ? ' selected' : '');
    const c = document.createElement('canvas'); c.width = 48; c.height = 44;
    const ctx = c.getContext('2d'); ctx.translate(24, 22); ctx.scale(0.56, 0.56);
    drawPet(ctx, pid, 0, { hasPearl: true, openAmt: 0.7 });
    card.appendChild(c);
    card.insertAdjacentHTML('beforeend', `<div class="pet-card-name">${def.name}</div><div class="pet-card-role">${def.role}</div>`);
    card.onclick = () => {
      $('morph-modal').classList.add('hidden');
      game.mode = 'playing';
      game.morphPresto(pid);
    };
    grid.appendChild(card);
  }
  $('morph-modal').classList.remove('hidden');
}

function openPetModal(kind, stageIdx, showStagePicker = false) {
  pendingKind = kind;
  pendingStage = stageIdx;
  pendingShowStagePicker = showStagePicker;
  const maxPets = game.getMaxPets(kind);
  $('title-overlay').classList.add('hidden');
  $('hatch-modal').classList.add('hidden');
  $('pet-modal').classList.remove('hidden');
  $('pet-modal-title').textContent = kind === 'zen'
    ? `自由養成：挑選水族箱與全部 24 隻原版寵物（最多 ${maxPets} 隻）`
    : kind === 'timetrial'
      ? `計時挑戰：挑選水族箱與出戰寵物（最多 ${maxPets} 隻）`
      : `Tank ${STAGES[stageIdx].id}：選擇出戰寵物（最多 ${maxPets} 隻）`;

  $('shell-balance').textContent = kind === 'zen'
    ? `🐚 貝殼幣：${game.progress.shells}（自由模式全 24 隻寵物＋4 格免費體驗！）`
    : `🐚 貝殼幣：${game.progress.shells}（可購買下方 4 隻金色獎勵寵物或第 4 格出戰槽）`;
  const btnSlot4 = $('btn-buy-slot4');
  if (game.progress.extraPetSlot) {
    btnSlot4.textContent = '✓ 已解鎖 4 格出戰槽';
    btnSlot4.disabled = true;
  } else {
    btnSlot4.textContent = `🔓 解鎖第 4 格出戰槽（🐚 ${EXTRA_PET_SLOT_PRICE}）`;
    btnSlot4.disabled = game.progress.shells < EXTRA_PET_SLOT_PRICE;
    btnSlot4.onclick = () => {
      if (game.buyExtraPetSlot()) {
        showToast('🎉 已永久解鎖第 4 格寵物出戰槽！');
        openPetModal(kind, pendingStage, showStagePicker);
      }
    };
  }

  const sp = $('stage-picker');
  sp.innerHTML = '';
  if (showStagePicker) {
    sp.classList.remove('hidden');
    STAGES.forEach((st, i) => {
      const b = document.createElement('button');
      b.className = 'stage-btn' + (i === pendingStage ? ' active' : '');
      b.textContent = `${st.id}`;
      b.disabled = i > game.progress.maxStage;
      b.onclick = () => { pendingStage = i; openPetModal(kind, i, true); };
      sp.appendChild(b);
    });
  } else if (kind === 'zen' || kind === 'timetrial') {
    sp.classList.remove('hidden');
    TANKS.forEach((tk, i) => {
      const b = document.createElement('button');
      b.className = 'stage-btn' + (i === (pendingStage % 4) ? ' active' : '');
      b.textContent = `${tk.id}. ${tk.name}`;
      b.onclick = () => { pendingStage = i; openPetModal(kind, i, false); };
      sp.appendChild(b);
    });
  } else {
    sp.classList.add('hidden');
  }

  const allAllowed = kind === 'zen';
  const grid = $('pet-grid');
  grid.innerHTML = '';
  for (const pid of PET_ORDER) {
    const p = PETS[pid];
    const unlocked = allAllowed || game.progress.unlockedPets.includes(pid);
    const buyableBonus = !unlocked && p.bonus && game.progress.shells >= p.shellPrice;
    const sel = unlocked && game.selectedPets.includes(pid);
    const card = document.createElement('button');
    card.className = `pet-card ${p.bonus ? 'bonus-card' : ''} ${!unlocked ? 'locked' : ''} ${buyableBonus ? 'bonus-buyable' : ''} ${sel ? 'selected' : ''}`;
    const c = document.createElement('canvas'); c.width = 48; c.height = 44;
    const ctx = c.getContext('2d'); ctx.translate(24, 22); ctx.scale(0.56, 0.56);
    drawPet(ctx, pid, 0, { hasPearl: true, openAmt: 0.7 });
    card.appendChild(c);
    const subText = unlocked ? p.role : p.bonus ? `🐚 ${p.shellPrice}` : '通關解鎖';
    card.insertAdjacentHTML('beforeend', `${sel ? '<span class="pet-check">✓</span>' : ''}<div class="pet-card-name">${unlocked || p.bonus ? p.name : '？？？'}</div><div class="pet-card-role">${subText}</div>`);
    card.onclick = () => {
      if (!unlocked) {
        if (p.bonus) {
          if (game.progress.shells >= p.shellPrice) {
            if (game.buyBonusPet(pid)) {
              showToast(`🎉 已用貝殼幣解鎖獎勵寵物「${p.name}」！`);
              openPetModal(kind, pendingStage, showStagePicker);
            }
          } else {
            $('pet-desc-box').textContent = `【${p.name}・${p.species}】需要 🐚 ${p.shellPrice} 貝殼幣解鎖（目前 ${game.progress.shells}）。${p.desc}`;
          }
        } else {
          const stIdx = STAGES.findIndex((s) => s.unlockPet === pid);
          const stName = stIdx >= 0 ? `Tank ${STAGES[stIdx].id}` : '冒險模式';
          $('pet-desc-box').textContent = `通過 ${stName} 即可孵化並解鎖「${p.name}（${p.species}）」！（自由養成模式可直接體驗）`;
        }
        return;
      }
      $('pet-desc-box').textContent = `【${p.name}・${p.species}】${p.desc}`;
      if (sel) game.selectedPets = game.selectedPets.filter((x) => x !== pid);
      else if (game.selectedPets.length < maxPets) game.selectedPets.push(pid);
      else showToast(`最多只能同時攜帶 ${maxPets} 隻寵物出戰！`);
      openPetModal(kind, pendingStage, showStagePicker);
    };
    grid.appendChild(card);
  }
}

function activePetsFor(kind) {
  const maxP = game.getMaxPets(kind);
  return kind === 'zen'
    ? game.selectedPets.slice(0, maxP)
    : game.selectedPets.filter((p) => game.progress.unlockedPets.includes(p)).slice(0, maxP);
}

function launchCurrent() {
  $('title-overlay').classList.add('hidden');
  $('hatch-modal').classList.add('hidden');
  $('pet-modal').classList.add('hidden');
  $('shop-bar').classList.remove('hidden');
  const hint = $('bottom-hint');
  hint.innerHTML = pendingKind === 'zen'
    ? '左鍵點擊水面餵食（$5）｜點金幣撿取｜自由養成無外星人威脅｜快捷鍵 <kbd>1</kbd>–<kbd>7</kbd> 購買'
    : '左鍵點擊水面餵食（$5）｜點金幣撿取｜點外星人發射雷射擊退｜右鍵強制餵食｜快捷鍵 <kbd>1</kbd>–<kbd>7</kbd> 購買';
  hint.classList.remove('hidden');
  game.startStage(pendingKind, pendingStage, activePetsFor(pendingKind));
}

function openHatchModal({ stage, unlocked, reward, earned, elapsed, aliens }) {
  $('hatch-modal').classList.remove('hidden');
  const hc = $('hatch-canvas');
  const ctx = hc.getContext('2d');
  ctx.clearRect(0, 0, 160, 160);
  ctx.save(); ctx.translate(80, 82);
  if (unlocked) {
    ctx.scale(2.0, 2.0);
    drawPet(ctx, unlocked.id, 0, { hasPearl: true, openAmt: 0.85 });
    $('hatch-title').textContent = '🎉 神秘蛋孵化了！';
    $('hatch-pet-name').textContent = `新夥伴：${unlocked.name}（${unlocked.species}）`;
    $('hatch-pet-desc').textContent = unlocked.desc;
  } else {
    ctx.scale(2.4, 2.4);
    drawEgg(ctx, 2, 0);
    const isFinal = game.stageIndex >= STAGES.length - 1;
    $('hatch-title').textContent = isFinal ? '🏆 恭喜全破怪怪水族館！' : `Tank ${stage.id} 過關！`;
    $('hatch-pet-name').textContent = isFinal ? '你成為了傳說中的深海飼養大師！' : '繼續挑戰下一座水族箱！';
    $('hatch-pet-desc').textContent = isFinal ? '所有 20 隻冒險寵物已全數收齊，還能用貝殼幣解鎖 4 隻獎勵寵物與第 4 格出戰槽！' : '你的寵物夥伴已準備好陪你迎接新關卡！';
  }
  ctx.restore();
  const min = Math.floor(elapsed / 60), sec = Math.floor(elapsed % 60);
  $('hatch-summary').innerHTML = `通關時間：${min} 分 ${sec} 秒 ｜ 總收入：$${earned.toLocaleString()}<br/>擊退外星人：${aliens} 隻 ｜ 獲得貝殼幣：+${reward}`;
  const hasNext = game.stageIndex + 1 < STAGES.length;
  $('btn-hatch-next').classList.toggle('hidden', !hasNext);
}

// Button wiring
$('btn-adventure').onclick = () => {
  sound.unlock();
  if (game.progress.unlockedPets.length === 0 && game.progress.maxStage === 0) {
    pendingKind = 'adventure'; pendingStage = 0; launchCurrent();
  } else {
    openPetModal('adventure', game.progress.maxStage, true);
  }
};
$('btn-continue').onclick = () => { sound.unlock(); openPetModal('adventure', game.progress.maxStage, true); };
$('btn-timetrial').onclick = () => {
  sound.unlock();
  game.selectedPets = game.selectedPets.filter((p) => game.progress.unlockedPets.includes(p));
  openPetModal('timetrial', 0, false);
};
$('btn-zen').onclick = () => {
  sound.unlock();
  if (game.selectedPets.length === 0) game.selectedPets = ['stinky', 'prego', 'brinkley', 'presto'];
  openPetModal('zen', 0, false);
};
$('btn-pet-go').onclick = () => { sound.unlock(); launchCurrent(); };
$('btn-pet-back').onclick = goTitle;
$('btn-morph-cancel').onclick = () => { $('morph-modal').classList.add('hidden'); game.mode = 'playing'; };
$('btn-hatch-next').onclick = () => openPetModal('adventure', game.stageIndex + 1, false);
$('btn-hatch-menu').onclick = goTitle;
$('btn-mute').onclick = () => { sound.unlock(); $('btn-mute').textContent = sound.toggleMute() ? '🔇' : '🔊'; };
$('btn-pause').onclick = () => game.togglePause();
$('btn-menu').onclick = () => { if (game.mode === 'playing') game.togglePause(); else goTitle(); };

// Canvas pointer events
function canvasCoords(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return [
    ((clientX - rect.left) / rect.width) * WORLD_W,
    ((clientY - rect.top) / rect.height) * WORLD_H,
  ];
}
canvas.addEventListener('mousedown', (e) => {
  const [x, y] = canvasCoords(e.clientX, e.clientY);
  game.handleClick(x, y, e.button === 2 || e.shiftKey);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  for (const t of e.changedTouches) {
    const [x, y] = canvasCoords(t.clientX, t.clientY);
    game.handleClick(x, y, false);
  }
}, { passive: false });

// Keyboard hotkeys 1..7, P pause, M mute
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Digit')) {
    const n = Number(e.code.slice(5));
    if (n >= 1 && n <= 7) game.buySlot(n - 1);
  } else if (e.code === 'KeyP' || e.code === 'Escape') {
    if (game.mode === 'playing' || game.mode === 'paused') game.togglePause();
  } else if (e.code === 'KeyM') {
    sound.unlock();
    $('btn-mute').textContent = sound.toggleMute() ? '🔇' : '🔊';
  }
});

renderTitle();

// ===== Local-Only Custom Texture Pack UI =====
let pendingShowStagePicker = false;
const origOpenPetModal = openPetModal;
function updateTexBadge() {
  const n = getOverrideKeys().length;
  const badge = $('tex-count-badge');
  if (n > 0) { badge.textContent = ` (${n})`; badge.classList.remove('hidden'); }
  else badge.classList.add('hidden');
}
function renderTexModal() {
  const n = getOverrideKeys().length;
  $('tex-status').textContent = `目前已覆寫：${n} / ${SPRITE_MANIFEST.length} 項（點擊綠色已覆寫標籤可單獨還原）`;
  const list = $('tex-key-list');
  list.innerHTML = '';
  for (const item of SPRITE_MANIFEST) {
    const custom = hasOverride(item.key);
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'tex-chip' + (custom ? ' custom' : '');
    chip.title = custom ? `點擊還原 ${item.key}` : `檔名：${item.key}.${item.isBg ? 'jpg' : 'png'}`;
    chip.textContent = `${custom ? '✓ ' : ''}${item.key} · ${item.label}`;
    if (custom) {
      chip.onclick = async () => { await removeOverride(item.key); renderTexModal(); updateTexBadge(); };
    }
    list.appendChild(chip);
  }
}
async function handleTexImport(files) {
  const { matched, ignored } = await importFiles(files);
  renderTexModal();
  updateTexBadge();
  if (matched.length > 0) {
    $('tex-status').textContent = `✅ 已套用 ${matched.length} 張自訂材質${ignored.length ? `（略過 ${ignored.length} 張未對應檔名）` : ''}！`;
  } else {
    $('tex-status').textContent = `⚠ 未找到對應檔名（請參考下方標籤命名，例如 guppy_small.png）。`;
  }
}
$('btn-custom-tex').onclick = () => {
  $('title-overlay').classList.add('hidden');
  renderTexModal();
  $('tex-modal').classList.remove('hidden');
};
$('btn-tex-close').onclick = () => {
  $('tex-modal').classList.add('hidden');
  $('title-overlay').classList.remove('hidden');
};
$('btn-tex-files').onclick = () => $('input-tex-files').click();
$('btn-tex-dir').onclick = () => $('input-tex-dir').click();
$('input-tex-files').onchange = (e) => { handleTexImport(e.target.files); e.target.value = ''; };
$('input-tex-dir').onchange = (e) => { handleTexImport(e.target.files); e.target.value = ''; };
$('btn-tex-scan').onclick = async () => {
  $('tex-status').textContent = '正在掃描 ./custom-assets/ ...';
  const { matched } = await scanLocalFolder();
  renderTexModal();
  updateTexBadge();
  $('tex-status').textContent = matched.length > 0
    ? `✅ 從 custom-assets/ 載入了 ${matched.length} 張自訂材質！`
    : '未在 ./custom-assets/ 找到可對應的圖片（請確認檔名與下方標籤一致）。';
};
$('btn-tex-reset').onclick = async () => {
  await clearOverrides();
  renderTexModal();
  updateTexBadge();
  $('tex-status').textContent = '已全部還原為預設 3D 光澤精靈圖！';
};
const dz = $('tex-dropzone');
dz.addEventListener('dragover', (e) => { e.preventDefault(); dz.classList.add('dragover'); });
dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
dz.addEventListener('drop', (e) => {
  e.preventDefault();
  dz.classList.remove('dragover');
  if (e.dataTransfer?.files?.length) handleTexImport(e.dataTransfer.files);
});

// Auto-refresh static sprite canvases (shop bar, title parade, pet HUD/modal) once images load or change
onSpritesChange(() => {
  updateTexBadge();
  if (!$('title-overlay').classList.contains('hidden')) renderTitle();
  if (!$('shop-bar').classList.contains('hidden')) renderShopBar();
  if (!$('active-pets-hud').classList.contains('hidden')) renderActivePetsHud(game.pets);
  if (!$('pet-modal').classList.contains('hidden')) {
    origOpenPetModal(pendingKind, pendingStage, pendingShowStagePicker);
  }
  if (!$('tex-modal').classList.contains('hidden')) renderTexModal();
});
loadSavedOverrides().then(updateTexBadge);

let last = null;
function loop(now) {
  requestAnimationFrame(loop);
  if (last === null) last = now;
  const dt = Math.max(0, (now - last) / 1000);
  last = now;
  game.update(dt);
  game.render();
}
requestAnimationFrame(loop);
