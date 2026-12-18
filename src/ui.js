import {
  SEASON_NAMES, WEEKDAYS, WEATHER_NAMES, TOOL_TIERS, TOOL_TIER_COLORS,
  DAYS_PER_SEASON, formatTime, getWeekday, getHeartInfo,
} from './constants.js';
import {
  TOOLS, UPGRADE_REQS, CROPS, ITEMS, RECIPES, FESTIVALS, NPCS,
  TV_TIPS, ANIMAL_PRICES, SHOP_HOURS,
} from './data.js';
import { blitToCanvas, blitFrame } from './sprites.js';
import { getNextHeartEvent, HEART_EVENT_THRESHOLDS } from './romance.js';

const $ = (id) => document.getElementById(id);

export class UIController {
  constructor(game, sprites) {
    this.game = game;
    this.sprites = sprites;

    this.dlgPages = [];
    this.dlgIndex = 0;
    this.dlgOnDone = null;
    this.dlgFull = '';
    this.dlgShown = 0;
    this.dlgTimer = null;

    this.menuTab = 'bag';
    this.selectedBagIdx = 0;
    this.selectedToolId = 'hoe';
    this.calSeason = 0;
    this.currentShop = null;

    this._bindEvents();
    this._initTitle();
  }

  _initTitle() {
    if (this.game.hasSave()) {
      $('btn-continue').classList.remove('hidden');
    }
    // Detect touch device
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
      $('touch-controls').classList.remove('hidden');
      $('hud').classList.add('has-touch');
    }
  }

  _bindEvents() {
    // Title screen
    $('btn-new-game').onclick = () => {
      this.game.audio.unlock();
      this.game.audio.sfx('menu');
      $('title-menu').classList.add('hidden');
      $('title-setup').classList.remove('hidden');
    };
    $('btn-setup-back').onclick = () => {
      $('title-setup').classList.add('hidden');
      $('title-menu').classList.remove('hidden');
    };
    $('btn-start-confirm').onclick = () => {
      const [bs, bd] = $('input-bday').value.split('-').map(Number);
      this.game.startNewGame({
        playerName: $('input-player-name').value,
        farmName: $('input-farm-name').value,
        dogName: $('input-dog-name').value,
        bdaySeason: bs,
        bdayDay: bd,
      });
    };
    $('btn-continue').onclick = () => this.game.loadGame();
    $('btn-title-help').onclick = () => {
      $('title-menu').classList.add('hidden');
      $('title-help-box').classList.remove('hidden');
    };
    $('btn-help-close').onclick = () => {
      $('title-help-box').classList.add('hidden');
      $('title-menu').classList.remove('hidden');
    };

    // HUD buttons
    $('slot-tool').onclick = () => { if (this.game.mode === 'playing') this.game.cycleTool(1); };
    $('slot-item').onclick = () => { if (this.game.mode === 'playing') this.game.cycleHeldItem(1); };
    $('btn-hud-bag').onclick = () => { if (this.game.mode === 'playing') this.openMenu('bag'); };
    $('btn-hud-map').onclick = () => { if (this.game.mode === 'playing') this.openWorldMap(); };
    $('btn-hud-mute').onclick = () => {
      this.game.audio.unlock();
      const muted = this.game.audio.toggleMute();
      $('btn-hud-mute').textContent = muted ? '✕' : '♪';
    };

    // Dialogue click advance
    $('dialogue-wrap').onclick = (e) => {
      if (e.target.closest('.choice-btn')) return;
      this.advanceDialogue();
    };

    // Menu tabs & close
    document.querySelectorAll('.menu-tab').forEach((btn) => {
      btn.onclick = () => this.openMenu(btn.dataset.tab);
    });
    $('btn-menu-close').onclick = () => this.closeModals();
    $('btn-sub-close').onclick = () => this.closeModals();
    $('btn-sleep-next').onclick = () => {
      $('sleep-overlay').classList.add('hidden');
      this.game.finishWakeUp();
    };
    $('btn-fest-cheer').onclick = () => this.game.cheerChicken();

    // Touch controls
    document.querySelectorAll('.dpad-btn').forEach((btn) => {
      const dir = btn.dataset.dir;
      const start = (e) => { e.preventDefault(); this.game.audio.unlock(); this.game.touchDir = dir; };
      const end = (e) => { e.preventDefault(); if (this.game.touchDir === dir) this.game.touchDir = null; };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    });
    const tTool = $('touch-tool');
    tTool.addEventListener('touchstart', (e) => { e.preventDefault(); this.game.audio.unlock(); this.game.beginToolCharge(); }, { passive: false });
    tTool.addEventListener('touchend', (e) => { e.preventDefault(); this.game.releaseToolCharge(); }, { passive: false });
    tTool.addEventListener('mousedown', () => { this.game.audio.unlock(); this.game.beginToolCharge(); });
    tTool.addEventListener('mouseup', () => this.game.releaseToolCharge());

    const tAct = $('touch-act');
    tAct.addEventListener('touchstart', (e) => { e.preventDefault(); this.game.audio.unlock(); this._handleConfirmAction(); }, { passive: false });
    tAct.addEventListener('click', () => { this.game.audio.unlock(); this._handleConfirmAction(); });

    $('touch-cycle-tool').onclick = () => this.game.cycleTool(1);
    $('touch-cycle-item').onclick = () => this.game.cycleHeldItem(1);
  }

  _handleConfirmAction() {
    if (this.game.mode === 'dialogue') this.advanceDialogue();
    else if (this.game.mode === 'festival') this.game.cheerChicken();
    else if (this.game.mode === 'sleep') $('btn-sleep-next').click();
    else this.game.interact();
  }

  onGameStart() {
    $('title-overlay').classList.add('hidden');
    $('hud').classList.remove('hidden');
    this.calSeason = this.game.state.season;
    this.syncHUD();
  }

  showToast(msg) {
    const c = $('toast-container');
    if (c.lastElementChild && c.lastElementChild.textContent === msg) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    c.appendChild(el);
    while (c.children.length > 3) c.removeChild(c.firstChild);
    setTimeout(() => el.remove(), 2400);
  }

  syncHUD() {
    const s = this.game.state;
    if (!s) return;

    // Match shell backdrop cleanly for indoor/mine/outdoor
    const shell = $('game-shell');
    if (shell) {
      shell.dataset.env = s.map === 'mine' ? 'mine' : this.game.getCurrentMap().indoor ? 'indoor' : 'outdoor';
    }

    // Location & Date & Clock & Gold
    $('hud-location').textContent = this.game.getLocationName();
    const dow = WEEKDAYS[getWeekday(s.season, s.day)];
    $('hud-year-season').textContent = `第${s.year}年 ${SEASON_NAMES[s.season]} ${s.day}日 (${dow})`;
    $('hud-time').textContent = formatTime(s.minutes);
    $('hud-gold').textContent = `${s.gold.toLocaleString()} G`;
    blitToCanvas($('hud-weather-icon'), this.sprites.weather[s.weather]);

    // Tool slot
    const tId = s.equippedTool;
    const tDef = TOOLS[tId];
    const tSt = s.tools[tId];
    if (tDef && tSt?.owned) {
      blitToCanvas($('hud-tool-icon'), this.sprites.getToolIcon(tId, tSt.level));
      $('hud-tool-tier').textContent = tDef.upgradeable && tSt.level > 0 ? TOOL_TIERS[tSt.level] : '';
      $('hud-tool-tier').style.color = TOOL_TIER_COLORS[tSt.level] || '#fff';
      if (tId === 'watering_can') {
        const cap = TOOLS.watering_can.maxWater[tSt.level];
        $('hud-water-bar').classList.remove('hidden');
        $('hud-water-fill').style.width = `${Math.round((tSt.water / cap) * 100)}%`;
      } else {
        $('hud-water-bar').classList.add('hidden');
      }
    }

    // Held item slot
    const held = this.game.getHeldItem();
    if (held && ITEMS[held.id]) {
      blitToCanvas($('hud-item-icon'), this.sprites.getItemIcon(held.id));
      $('hud-item-count').textContent = held.qty > 1 ? `×${held.qty}` : '';
    } else {
      blitToCanvas($('hud-item-icon'), null);
      $('hud-item-count').textContent = '';
    }

    const tLabel = tDef ? (tDef.upgradeable && tSt.level > 0 ? `${TOOL_TIERS[tSt.level]}${tDef.name}` : tDef.name) : '無';
    const iLabel = held && ITEMS[held.id] ? ITEMS[held.id].name : '空手';
    $('hud-equip-label').textContent = `${tLabel} ｜ ${iLabel}`;

    // Vitals
    const staPct = Math.round((s.stamina / s.maxStamina) * 100);
    const staFill = $('hud-stamina-fill');
    staFill.style.width = `${staPct}%`;
    staFill.classList.toggle('low', staPct <= 25);
    $('hud-stamina-text').textContent = `${s.stamina}`;

    $('hud-fatigue-fill').style.width = `${s.fatigue}%`;
    $('hud-fatigue-text').textContent = `${s.fatigue}`;
    const face = $('hud-fatigue-face');
    face.className = 'vital-face';
    if (s.fatigue >= 75) { face.textContent = '×'; face.classList.add('face-danger'); }
    else if (s.fatigue >= 45) { face.textContent = '☹'; face.classList.add('face-tired'); }
    else if (s.fatigue >= 20) { face.textContent = '😐'; face.classList.add('face-warn'); }
    else { face.textContent = '☺'; face.classList.add('face-ok'); }
  }

  syncFrame() {
    if (!this.game.state) return;
    // Context hint
    const hint = this.game.getActionHint();
    const hEl = $('hud-action-hint');
    if (hint) {
      hEl.textContent = hint;
      hEl.classList.remove('hidden');
    } else {
      hEl.classList.add('hidden');
    }
    // Charge bar
    const cw = $('hud-charge-wrap');
    if (this.game.charging && (this.game.state.tools[this.game.state.equippedTool]?.level || 0) > 0) {
      cw.classList.remove('hidden');
      const maxLv = this.game.state.tools[this.game.state.equippedTool].level;
      $('hud-charge-lv').textContent = this.game.chargeLevel > 0 ? TOOL_TIERS[this.game.chargeLevel] : '蓄力中';
      $('hud-charge-fill').style.width = `${Math.min(100, (this.game.chargeTime / (maxLv * 0.42)) * 100)}%`;
    } else {
      cw.classList.add('hidden');
    }
  }

  syncFishing(f) {
    const el = $('fishing-banner');
    if (!f) { el.classList.add('hidden'); return; }
    el.classList.remove('hidden');
    if (f.phase === 'bite') {
      el.classList.add('bite');
      $('fishing-text').textContent = '！！ 魚咬鉤了！快按 Z 或 X 拉竿！！';
    } else {
      el.classList.remove('bite');
      $('fishing-text').textContent = '等待魚兒上鉤...（看到 !! 再拉竿）';
    }
  }

  // ===== Dialogue =====
  openDialogue(pages, onDone) {
    this.dlgPages = pages;
    this.dlgIndex = 0;
    this.dlgOnDone = onDone;
    $('dialogue-wrap').classList.remove('hidden');
    this._showDialoguePage();
  }

  _showDialoguePage() {
    const page = this.dlgPages[this.dlgIndex];
    if (!page) {
      this._closeDialogue();
      return;
    }
    const pBox = $('dialogue-portrait-box');
    const nameEl = $('dialogue-name');
    const heartEl = $('dialogue-heart');

    if (page.npc && NPCS[page.npc]) {
      const def = NPCS[page.npc];
      pBox.classList.remove('hidden');
      blitToCanvas($('dialogue-portrait'), this.sprites.portraits[page.npc], true);
      nameEl.textContent = def.name;
      nameEl.classList.remove('hidden');
      if (def.marriageable) {
        const st = this.game.state.npcs[page.npc];
        const hi = getHeartInfo(st.lp);
        const rel = this.game.getRelation(page.npc);
        heartEl.classList.remove('hidden');
        if (rel === 'married') {
          heartEl.textContent = '💍';
          heartEl.style.color = '#e03449';
          heartEl.title = `伴侶（${hi.name}）`;
        } else if (rel === 'dating') {
          heartEl.textContent = '💕';
          heartEl.style.color = '#e03449';
          heartEl.title = `戀人（${hi.name}）`;
        } else {
          heartEl.textContent = '♥';
          heartEl.style.color = hi.color;
          heartEl.title = `${hi.name} (${st.lp}/700)`;
        }
      } else {
        heartEl.classList.add('hidden');
      }
    } else {
      pBox.classList.add('hidden');
      nameEl.classList.add('hidden');
    }

    const choicesEl = $('dialogue-choices');
    choicesEl.innerHTML = '';
    choicesEl.classList.add('hidden');
    $('dialogue-arrow').classList.add('hidden');

    if (this.dlgTimer) clearInterval(this.dlgTimer);
    this.dlgFull = page.text || '';
    this.dlgShown = 0;
    $('dialogue-text').textContent = '';

    this.dlgTimer = setInterval(() => {
      this.dlgShown += 2;
      if (this.dlgShown >= this.dlgFull.length) {
        this._finishTyping();
      } else {
        $('dialogue-text').textContent = this.dlgFull.slice(0, this.dlgShown);
        if (this.dlgShown % 6 === 0) this.game.audio.sfx('blip');
      }
    }, 22);
  }

  _finishTyping() {
    if (this.dlgTimer) { clearInterval(this.dlgTimer); this.dlgTimer = null; }
    this.dlgShown = this.dlgFull.length;
    $('dialogue-text').textContent = this.dlgFull;
    const page = this.dlgPages[this.dlgIndex];
    if (page && page.choices && page.choices.length) {
      const choicesEl = $('dialogue-choices');
      choicesEl.innerHTML = '';
      choicesEl.classList.remove('hidden');
      page.choices.forEach((ch, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn' + (idx === 0 ? ' selected' : '');
        btn.textContent = ch.label;
        btn.onclick = (e) => {
          e.stopPropagation();
          this.game.audio.sfx('menu');
          this._closeDialogue(false);
          if (ch.onSelect) ch.onSelect();
        };
        choicesEl.appendChild(btn);
      });
    } else {
      $('dialogue-arrow').classList.remove('hidden');
    }
  }

  advanceDialogue() {
    if (this.game.mode !== 'dialogue') return;
    if (this.dlgShown < this.dlgFull.length) {
      this._finishTyping();
      return;
    }
    const page = this.dlgPages[this.dlgIndex];
    if (page && page.choices && page.choices.length) return; // wait for button click
    this.game.audio.sfx('menu');
    this.dlgIndex++;
    if (this.dlgIndex >= this.dlgPages.length) {
      this._closeDialogue(true);
    } else {
      this._showDialoguePage();
    }
  }

  _closeDialogue(runDone = true) {
    if (this.dlgTimer) { clearInterval(this.dlgTimer); this.dlgTimer = null; }
    $('dialogue-wrap').classList.add('hidden');
    const cb = this.dlgOnDone;
    this.dlgOnDone = null;
    if (this.game.mode === 'dialogue') this.game.mode = 'playing';
    if (runDone && cb) cb();
    this.syncHUD();
  }

  closeModals() {
    $('menu-modal').classList.add('hidden');
    $('sub-modal').classList.add('hidden');
    if (this.game.mode === 'menu' || this.game.mode === 'sub') {
      this.game.mode = 'playing';
    }
    this.syncHUD();
  }

  // ===== Main Menu / Rucksack =====
  openMenu(tab = 'bag') {
    this.game.mode = 'menu';
    this.game.keys.clear();
    this.menuTab = tab;
    $('sub-modal').classList.add('hidden');
    $('menu-modal').classList.remove('hidden');
    document.querySelectorAll('.menu-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    this.game.audio.sfx('menu');

    const body = $('menu-body');
    body.innerHTML = '';
    if (tab === 'bag') this._renderBagTab(body);
    else if (tab === 'tools') this._renderToolsTab(body);
    else if (tab === 'villagers') this._renderVillagersTab(body);
    else if (tab === 'animals') this._renderAnimalsTab(body);
    else if (tab === 'recipes') this._renderRecipesTab(body);
    else if (tab === 'calendar') this._renderCalendarTab(body);
    else if (tab === 'status') this._renderStatusTab(body);
  }

  _makeIconEl(src, size = 32, smooth = false) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    if (smooth) c.className = 'portrait-canvas';
    blitToCanvas(c, src, smooth);
    return c;
  }

  _makeAnimalIconEl(type, size = 40, champion = false) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const key = type === 'chicken' && champion ? 'chicken_gold' : type;
    const sheet = this.sprites.animals[key];
    const fs = type === 'chick' ? 24 : type === 'chicken' ? 32 : type === 'dog' ? 48 : 96;
    blitFrame(c, sheet, 0, fs * 2, fs, fs);
    return c;
  }

  _renderBagTab(body) {
    const s = this.game.state;
    const grid = document.createElement('div');
    grid.className = 'bag-grid';
    for (let i = 0; i < s.bagSize; i++) {
      const slot = s.bag[i];
      const cell = document.createElement('div');
      if (slot && ITEMS[slot.id]) {
        const def = ITEMS[slot.id];
        cell.className = 'inv-cell' + (i === this.selectedBagIdx ? ' selected' : '');
        cell.appendChild(this._makeIconEl(this.sprites.getItemIcon(slot.id), 32));
        const nm = document.createElement('div');
        nm.className = 'inv-name';
        nm.textContent = def.name;
        cell.appendChild(nm);
        if (slot.qty > 1) {
          const q = document.createElement('div');
          q.className = 'inv-qty';
          q.textContent = `×${slot.qty}`;
          cell.appendChild(q);
        }
        cell.onclick = () => { this.selectedBagIdx = i; this.openMenu('bag'); };
      } else {
        cell.className = 'inv-cell empty';
      }
      grid.appendChild(cell);
    }
    body.appendChild(grid);

    const sel = s.bag[this.selectedBagIdx];
    const bar = document.createElement('div');
    bar.className = 'detail-bar';
    if (sel && ITEMS[sel.id]) {
      const def = ITEMS[sel.id];
      bar.innerHTML = `<div class="detail-info"><h4>${def.name}（持有 ${sel.qty}）</h4><p>${def.desc}${def.sell ? ` ｜ 出貨價 ${def.sell}G` : ''}</p></div><div class="detail-btns"></div>`;
      const btns = bar.querySelector('.detail-btns');
      const holdBtn = document.createElement('button');
      holdBtn.className = 'hm-btn hm-btn-sm hm-btn-primary';
      holdBtn.textContent = s.heldIndex === this.selectedBagIdx ? '改為空手' : '拿在手上';
      holdBtn.onclick = () => {
        s.heldIndex = s.heldIndex === this.selectedBagIdx ? -1 : this.selectedBagIdx;
        this.syncHUD();
        this.openMenu('bag');
      };
      btns.appendChild(holdBtn);
      if (def.eat) {
        const eatBtn = document.createElement('button');
        eatBtn.className = 'hm-btn hm-btn-sm hm-btn-green';
        eatBtn.textContent = '食用';
        eatBtn.onclick = () => { this.game.eatItem(sel.id); this.openMenu('bag'); };
        btns.appendChild(eatBtn);
      }
    } else {
      bar.innerHTML = `<div class="detail-info"><h4>背包 (${s.bag.length}/${s.bagSize})</h4><p>點選物品查看說明、拿在手上或食用。可在傑夫雜貨店升級為 24 格大背包。</p></div>`;
    }
    body.appendChild(bar);
  }

  _renderToolsTab(body) {
    const s = this.game.state;
    const grid = document.createElement('div');
    grid.className = 'bag-grid';
    for (const def of Object.values(TOOLS)) {
      const st = s.tools[def.id];
      if (!st.owned) continue;
      const cell = document.createElement('div');
      cell.className = 'inv-cell' + (def.id === s.equippedTool ? ' selected' : '');
      cell.appendChild(this._makeIconEl(this.sprites.getToolIcon(def.id, st.level), 32));
      const nm = document.createElement('div');
      nm.className = 'inv-name';
      nm.textContent = def.upgradeable && st.level > 0 ? `${TOOL_TIERS[st.level]}${def.name}` : def.name;
      cell.appendChild(nm);
      cell.onclick = () => { s.equippedTool = def.id; this.selectedToolId = def.id; this.syncHUD(); this.openMenu('tools'); };
      grid.appendChild(cell);
    }
    body.appendChild(grid);

    const def = TOOLS[s.equippedTool];
    const st = s.tools[s.equippedTool];
    const bar = document.createElement('div');
    bar.className = 'detail-bar';
    const nextReq = def.upgradeable ? UPGRADE_REQS[st.level + 1] : null;
    bar.innerHTML = `<div class="detail-info"><h4>${def.upgradeable ? TOOL_TIERS[st.level] : ''}${def.name}（已裝備）</h4><p>${def.desc}${nextReq ? `<br/>下一階升級：${nextReq.label}（需 ${ITEMS[nextReq.ore].name}×${nextReq.oreCount} + ${nextReq.gold}G，請至鍛造屋）` : ''}</p></div>`;
    body.appendChild(bar);
  }

  _renderVillagersTab(body) {
    const s = this.game.state;
    const renderGroup = (title, list) => {
      const h = document.createElement('h4');
      h.style.cssText = 'margin: 4px 0 8px; color: #5c3018; font-size: 14px;';
      h.textContent = title;
      body.appendChild(h);
      const grid = document.createElement('div');
      grid.className = 'villager-grid';
      grid.style.marginBottom = '12px';
      for (const def of list) {
        const st = s.npcs[def.id];
        const card = document.createElement('div');
        card.className = 'villager-card';
        card.appendChild(this._makeIconEl(this.sprites.portraits[def.id], 56, true));
        const hi = getHeartInfo(st.lp);
        const rel = this.game.getRelation(def.id);
        const bdayStr = def.bday ? `${SEASON_NAMES[def.bday.season]} ${def.bday.day}日` : '—';
        const loveHint = def.love.slice(0, 3).map((id) => ITEMS[id]?.name).filter(Boolean).join('、');
        const info = document.createElement('div');
        info.className = 'list-row-info';
        if (def.marriageable) {
          const evDone = (st.events || []).length;
          const nextEv = getNextHeartEvent(def.id, st);
          const pct = Math.min(100, Math.round((st.lp / 600) * 100));
          const relTag = rel === 'married' ? '<span class="rel-badge married">伴侶 💍</span>'
            : rel === 'dating' ? '<span class="rel-badge dating">戀人 💕</span>'
            : '';
          let goal = '';
          if (nextEv) goal = `<span class="ev-ready">✨ 可觸發【${nextEv.event.title}】</span>`;
          else if (rel === 'friend' && st.lp >= 200) goal = '<span class="ev-ready">💐 可送「永恆之花」告白！</span>';
          else if (rel === 'dating' && st.lp >= 500 && !s.spouse) goal = '<span class="ev-ready">🪶 可送「青色羽毛」求婚！</span>';
          else if (evDone < HEART_EVENT_THRESHOLDS.length) goal = `下一事件需 ${HEART_EVENT_THRESHOLDS[evDone]} 好感`;
          else goal = '已完成全部 4 個愛情事件 ♡';

          info.innerHTML = `<div class="list-row-title">${def.name} <span style="color:${hi.color};font-weight:900">♥${hi.name}</span> ${relTag}</div>
            <div class="love-bar-wrap"><div class="love-bar-fill" style="width:${pct}%;background:${hi.color}"></div></div>
            <div class="list-row-sub">事件 ${evDone}/4 ｜ ${goal}</div>
            <div class="list-row-sub">生日：${bdayStr} ｜ 最愛：${loveHint}</div>
            <div class="list-row-sub">今日：${st.talkedToday ? '對話✓' : '未聊'} · ${st.giftedToday ? '送禮✓' : '可送'} · ${st.datedToday ? '約會✓' : '可約'}</div>`;
        } else {
          info.innerHTML = `<div class="list-row-title">${def.name} <small style="font-weight:500;color:#7a5230">(${def.role})</small> <span style="color:#d98f16">★ ${Math.floor(st.lp / 100)}/7</span></div>
            <div class="list-row-sub">生日：${bdayStr} ｜ 最愛：${loveHint}</div>
            <div class="list-row-sub">今日：${st.talkedToday ? '已對話✓' : '未對話'} · ${st.giftedToday ? '已送禮✓' : '可送禮'}</div>`;
        }
        card.appendChild(info);
        grid.appendChild(card);
      }
      body.appendChild(grid);
    };
    const all = Object.values(NPCS).filter((n) => n.id !== 'goddess');
    renderGroup('💖 心儀對象（可聊天、約會、觸發愛情事件、告白與結婚）', all.filter((n) => n.marriageable));
    renderGroup('🏡 翠石鎮夥伴', all.filter((n) => !n.marriageable));
  }

  _renderAnimalsTab(body) {
    const s = this.game.state;
    const stack = document.createElement('div');
    stack.className = 'list-stack';
    // Dog
    const dogRow = document.createElement('div');
    dogRow.className = 'list-row';
    dogRow.appendChild(this._makeAnimalIconEl('dog', 44));
    dogRow.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${s.dogName}（牧場犬）</div><div class="list-row-sub">好感：${'♥'.repeat(Math.floor(s.dog.hearts))}${'♡'.repeat(10 - Math.floor(s.dog.hearts))} ｜ 今日${s.dog.petToday ? '已摸摸✓' : '還沒摸摸'}</div></div>`);
    stack.appendChild(dogRow);

    for (const a of s.animals) {
      const row = document.createElement('div');
      row.className = 'list-row';
      row.appendChild(this._makeAnimalIconEl(a.type, 44, a.champion));
      const kind = { chick: '小雞', chicken: '母雞', cow: '乳牛', sheep: '綿羊' }[a.type];
      const h = Math.floor(a.hearts);
      row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${a.name}（${kind}）${a.champion ? ' 👑冠軍' : ''}${a.sick ? ' ⚠生病' : ''}</div>
        <div class="list-row-sub" style="color:#d93b5c">${'♥'.repeat(h)}<span style="color:#c9b492">${'♡'.repeat(10 - h)}</span></div>
        <div class="list-row-sub">位置：${a.map === 'coop' ? '雞舍' : '動物小屋'} ｜ 今日摸摸：${a.petToday ? '✓' : '✕'}${a.type === 'cow' ? ` ｜ 擠奶：${a.producedToday ? '✓' : '可擠'}` : ''}${a.type === 'sheep' ? ` ｜ 羊毛：${a.woolDays === 0 ? '可剪' : `${a.woolDays}天`}` : ''}</div></div>`);
      stack.appendChild(row);
    }
    if (!s.animals.length) {
      stack.insertAdjacentHTML('beforeend', '<p style="padding:12px">目前還沒有飼養雞、牛或羊，可以去翠石鎮的巴爺牧場購買！</p>');
    }
    body.appendChild(stack);
  }

  _renderRecipesTab(body) {
    const stack = document.createElement('div');
    stack.className = 'list-stack';
    for (const r of RECIPES) {
      const def = ITEMS[r.id];
      const row = document.createElement('div');
      row.className = 'list-row';
      row.appendChild(this._makeIconEl(this.sprites.getItemIcon(r.id), 32));
      row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${def.name}</div><div class="list-row-sub">材料：${r.label} ｜ 回復：體力+${def.eat.sta} / 疲勞${def.eat.fat}</div></div>`);
      stack.appendChild(row);
    }
    const note = document.createElement('p');
    note.style.cssText = 'margin-top:10px;font-size:12px;color:#6e4529';
    note.textContent = '提示：回到自宅左上角的「廚房」按 X 即可製作料理！';
    body.appendChild(stack);
    body.appendChild(note);
  }

  _renderCalendarTab(body) {
    const s = this.game.state;
    const hdr = document.createElement('div');
    hdr.className = 'cal-header';
    const prev = document.createElement('button');
    prev.className = 'hm-btn hm-btn-sm'; prev.textContent = '◀ 上一季';
    prev.onclick = () => { this.calSeason = (this.calSeason + 3) % 4; this.openMenu('calendar'); };
    const next = document.createElement('button');
    next.className = 'hm-btn hm-btn-sm'; next.textContent = '下一季 ▶';
    next.onclick = () => { this.calSeason = (this.calSeason + 1) % 4; this.openMenu('calendar'); };
    const title = document.createElement('span');
    title.textContent = `第 ${s.year} 年 ${SEASON_NAMES[this.calSeason]}之月`;
    hdr.append(prev, title, next);
    body.appendChild(hdr);

    const grid = document.createElement('div');
    grid.className = 'cal-grid';
    WEEKDAYS.forEach((w) => {
      const d = document.createElement('div'); d.className = 'cal-dow'; d.textContent = w; grid.appendChild(d);
    });
    const firstDow = getWeekday(this.calSeason, 1);
    for (let i = 0; i < firstDow; i++) grid.appendChild(document.createElement('div'));
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cell = document.createElement('div');
      cell.className = 'cal-cell' + (this.calSeason === s.season && d === s.day ? ' today' : '');
      cell.textContent = `${d}`;
      const fest = FESTIVALS.find((f) => f.season === this.calSeason && f.day === d);
      if (fest) cell.innerHTML += `<span class="cal-tag" title="${fest.desc}">★${fest.name}</span>`;
      for (const npc of Object.values(NPCS)) {
        if (npc.bday && npc.bday.season === this.calSeason && npc.bday.day === d) {
          cell.innerHTML += `<span class="cal-tag bday">🎂${npc.name}</span>`;
        }
      }
      grid.appendChild(cell);
    }
    body.appendChild(grid);
  }

  _renderStatusTab(body) {
    const s = this.game.state;
    const stats = [
      ['牧場主', s.playerName],
      ['牧場名稱', `${s.farmName}牧場`],
      ['所持金', `${s.gold.toLocaleString()} G`],
      ['累積總收入', `${s.totalEarned.toLocaleString()} G`],
      ['今日待結算出貨', `${s.shippedToday.toLocaleString()} G`],
      ['總出貨次數', `${s.totalShipped} 件`],
      ['持有木材', `${s.lumber} 根`],
      ['力之果實', `${s.powerBerries} 顆（上限 ${s.maxStamina}）`],
      ['供奉女神次數', `${s.goddessOfferings} 次`],
      ['礦場最深紀錄', `B${s.maxMineFloor}F`],
      ['釣魚總數', `${s.fishCaught} 尾`],
      ['伴侶', s.spouse ? NPCS[s.spouse].name : s.partner ? `${NPCS[s.partner].name}（戀人）` : '單身'],
    ];
    const heroBar = document.createElement('div');
    heroBar.className = 'list-row';
    heroBar.style.marginBottom = '10px';
    heroBar.appendChild(this._makeIconEl(this.sprites.portraits.player, 64, true));
    heroBar.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${s.playerName} — ${s.farmName}牧場</div><div class="list-row-sub">第 ${s.year} 年 ${SEASON_NAMES[s.season]} ${s.day} 日 ｜ 伴侶：${s.spouse ? NPCS[s.spouse].name : '未婚'}</div></div>`);
    body.appendChild(heroBar);

    const grid = document.createElement('div');
    grid.className = 'status-grid';
    for (const [k, v] of stats) {
      grid.innerHTML += `<div class="stat-box"><div class="stat-k">${k}</div><div class="stat-v">${v}</div></div>`;
    }
    body.appendChild(grid);

    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;';
    const saveBtn = document.createElement('button');
    saveBtn.className = 'hm-btn hm-btn-green';
    saveBtn.textContent = '💾 立刻存檔';
    saveBtn.onclick = () => this.game.saveGame(false);

    const titleBtn = document.createElement('button');
    titleBtn.className = 'hm-btn';
    titleBtn.textContent = '回到標題畫面';
    titleBtn.onclick = () => location.reload();

    actions.append(saveBtn, titleBtn);
    body.appendChild(actions);
  }

  // ===== Sub-Modals =====
  _openSub(title) {
    this.game.mode = 'sub';
    this.game.keys.clear();
    $('menu-modal').classList.add('hidden');
    $('sub-modal').classList.remove('hidden');
    $('sub-title').textContent = title;
    $('sub-gold').textContent = `${this.game.state.gold.toLocaleString()} G`;
    $('sub-body').innerHTML = '';
    this.game.audio.sfx('menu');
    return $('sub-body');
  }

  openShop(shopId) {
    this.currentShop = shopId;
    const s = this.game.state;
    const titles = {
      general: '傑夫雜貨店',
      smith: '賽巴鍛造屋',
      ranch: '巴爺動物牧場',
      clinic: '翠石診療所',
      inn: '達叔宿屋酒館',
      beach: '阿海的海之家',
    };
    const body = this._openSub(titles[shopId]);
    const stack = document.createElement('div');
    stack.className = 'list-stack';

    const addBuyRow = (itemId) => {
      const def = ITEMS[itemId];
      if (!def) return;
      const row = document.createElement('div');
      row.className = 'list-row';
      row.appendChild(this._makeIconEl(this.sprites.getItemIcon(itemId), 32));
      row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${def.name} <small>(持有 ${this.game.countItem(itemId)})</small></div><div class="list-row-sub">${def.desc}</div></div>
        <div class="list-row-right"><span class="price-tag">${def.buy} G</span></div>`);
      const b1 = document.createElement('button');
      b1.className = 'hm-btn hm-btn-sm hm-btn-primary';
      b1.textContent = '買 1';
      b1.disabled = s.gold < def.buy;
      b1.onclick = () => { if (this.game.buyItem(itemId, 1)) this.openShop(shopId); };
      const b5 = document.createElement('button');
      b5.className = 'hm-btn hm-btn-sm';
      b5.textContent = '買 5';
      b5.disabled = s.gold < def.buy * 5;
      b5.onclick = () => { if (this.game.buyItem(itemId, 5)) this.openShop(shopId); };
      row.querySelector('.list-row-right').append(b1, b5);
      stack.appendChild(row);
    };

    if (shopId === 'general') {
      // Current season seeds!
      const seasonCrops = Object.values(CROPS).filter((c) => c.season === s.season);
      if (seasonCrops.length) {
        const hdr = document.createElement('h4');
        hdr.textContent = `🌱 ${SEASON_NAMES[s.season]}季種子（每包播種 3×3）`;
        stack.appendChild(hdr);
        seasonCrops.forEach((c) => addBuyRow(`seed_${c.id}`));
      } else {
        stack.insertAdjacentHTML('beforeend', '<p>冬季沒有戶外作物種子，春天再來看看吧！</p>');
      }
      const hdr2 = document.createElement('h4');
      hdr2.style.marginTop = '8px';
      hdr2.textContent = '🎒 雜貨與特產品';
      stack.appendChild(hdr2);
      ['riceball', 'bread', 'chocolate', 'grape_juice'].forEach(addBuyRow);

      // Bag upgrade
      if (s.bagSize < 24) {
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `<div class="list-row-info"><div class="list-row-title">大背包（16格 → 24格）</div><div class="list-row-sub">大幅擴充隨身物品欄位！</div></div><div class="list-row-right"><span class="price-tag">1,200 G</span></div>`;
        const b = document.createElement('button');
        b.className = 'hm-btn hm-btn-sm hm-btn-green'; b.textContent = '購買';
        b.disabled = s.gold < 1200;
        b.onclick = () => { if (this.game.buyBagUpgrade()) this.openShop(shopId); };
        row.querySelector('.list-row-right').appendChild(b);
        stack.appendChild(row);
      }
      // Romance gifts: Eternal Flower (confession at Blue Heart!) & Blue Feather (proposal!)
      if (!s.spouse && this.game.countItem('preserved_flower') === 0) {
        addBuyRow('preserved_flower');
      }
      const anyHigh = ['vivi', 'elise', 'anzu', 'karena', 'kai'].some((id) => s.npcs[id].lp >= 400 || s.partner === id);
      if (anyHigh && !s.spouse && this.game.countItem('blue_feather') === 0) {
        addBuyRow('blue_feather');
      }
    } else if (shopId === 'smith') {
      const hdr = document.createElement('h4');
      hdr.textContent = '⚒ 工具鍛造升級（升級後長按 Z 蓄力）';
      stack.appendChild(hdr);
      for (const def of Object.values(TOOLS).filter((t) => t.upgradeable)) {
        const st = s.tools[def.id];
        const req = UPGRADE_REQS[st.level + 1];
        const row = document.createElement('div');
        row.className = 'list-row';
        row.appendChild(this._makeIconEl(this.sprites.getToolIcon(def.id, st.level), 32));
        if (req) {
          const haveOre = this.game.countItem(req.ore);
          row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${TOOL_TIERS[st.level]}${def.name} → ${req.label}</div>
            <div class="list-row-sub">材料：${ITEMS[req.ore].name} ${haveOre}/${req.oreCount}</div></div>
            <div class="list-row-right"><span class="price-tag">${req.gold} G</span></div>`);
          const b = document.createElement('button');
          b.className = 'hm-btn hm-btn-sm hm-btn-primary'; b.textContent = '升級';
          b.disabled = s.gold < req.gold || haveOre < req.oreCount;
          b.onclick = () => { if (this.game.upgradeTool(def.id)) this.openShop(shopId); };
          row.querySelector('.list-row-right').appendChild(b);
        } else {
          row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">秘銀${def.name}（已達最高階！）</div></div>`);
        }
        stack.appendChild(row);
      }
      const hdr2 = document.createElement('h4');
      hdr2.style.marginTop = '8px';
      hdr2.textContent = '🐄 畜牧用具';
      stack.appendChild(hdr2);
      for (const id of ['brush', 'milker', 'shears']) {
        const def = TOOLS[id];
        if (s.tools[id].owned) continue;
        const row = document.createElement('div');
        row.className = 'list-row';
        row.appendChild(this._makeIconEl(this.sprites.getToolIcon(id, 0), 32));
        row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${def.name}</div><div class="list-row-sub">${def.desc}</div></div>
          <div class="list-row-right"><span class="price-tag">${def.buy} G</span></div>`);
        const b = document.createElement('button');
        b.className = 'hm-btn hm-btn-sm hm-btn-green'; b.textContent = '購買';
        b.disabled = s.gold < def.buy;
        b.onclick = () => { if (this.game.buyTool(id)) this.openShop(shopId); };
        row.querySelector('.list-row-right').appendChild(b);
        stack.appendChild(row);
      }
    } else if (shopId === 'ranch') {
      const hdr = document.createElement('h4');
      hdr.textContent = '🐾 購買動物（雞舍上限 4、動物小屋上限 4）';
      stack.appendChild(hdr);
      for (const [type, info] of Object.entries(ANIMAL_PRICES)) {
        const row = document.createElement('div');
        row.className = 'list-row';
        row.appendChild(this._makeAnimalIconEl(type, 46));
        row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${info.name}</div><div class="list-row-sub">${info.desc}</div></div>
          <div class="list-row-right"><span class="price-tag">${info.price} G</span></div>`);
        const b = document.createElement('button');
        b.className = 'hm-btn hm-btn-sm hm-btn-primary'; b.textContent = '購買';
        b.disabled = s.gold < info.price;
        b.onclick = () => { if (this.game.buyAnimal(type)) this.openShop(shopId); };
        row.querySelector('.list-row-right').appendChild(b);
        stack.appendChild(row);
      }
      const hdr2 = document.createElement('h4');
      hdr2.style.marginTop = '8px';
      hdr2.textContent = '🌾 飼料與藥品';
      stack.appendChild(hdr2);
      ['chicken_feed', 'fodder', 'animal_medicine'].forEach(addBuyRow);
    } else if (shopId === 'clinic') {
      ['bodigizer', 'turbojolt'].forEach(addBuyRow);
    } else if (shopId === 'inn') {
      ['stew', 'apple_pie', 'grape_juice', 'riceball', 'bread'].forEach(addBuyRow);
    } else if (shopId === 'beach') {
      ['shaved_ice', 'pineapple_juice', 'grilled_corn', 'yakisoba', 'riceball'].forEach(addBuyRow);
    }

    const hrs = document.createElement('p');
    hrs.style.cssText = 'margin-top:10px;font-size:11px;color:#7a5230';
    hrs.textContent = `營業時間：${SHOP_HOURS[shopId].label}`;
    body.append(stack, hrs);
  }

  openKitchen() {
    const body = this._openSub('自宅廚房・料理');
    const stack = document.createElement('div');
    stack.className = 'list-stack';
    for (const r of RECIPES) {
      const def = ITEMS[r.id];
      const ok = this.game.canCook(r);
      const row = document.createElement('div');
      row.className = 'list-row';
      row.appendChild(this._makeIconEl(this.sprites.getItemIcon(r.id), 32));
      row.insertAdjacentHTML('beforeend', `<div class="list-row-info"><div class="list-row-title">${def.name}</div>
        <div class="list-row-sub">材料：${r.label} ｜ 體力+${def.eat.sta} / 疲勞${def.eat.fat}</div></div><div class="list-row-right"></div>`);
      const b = document.createElement('button');
      b.className = 'hm-btn hm-btn-sm hm-btn-primary';
      b.textContent = '製作';
      b.disabled = !ok;
      b.onclick = () => { if (this.game.cookRecipe(r)) this.openKitchen(); };
      row.querySelector('.list-row-right').appendChild(b);
      stack.appendChild(row);
    }
    body.appendChild(stack);
  }

  openTV() {
    const s = this.game.state;
    const body = this._openSub('電視（4 個頻道）');
    const screen = document.createElement('div');
    screen.className = 'tv-screen';
    screen.textContent = '請選擇下方頻道收看節目♪';

    const grid = document.createElement('div');
    grid.className = 'tv-grid';
    const channels = [
      ['◀ 天氣預報', () => `【明日天氣預報】\n明天翠石鎮的天氣是……「${WEATHER_NAMES[s.tomorrowWeather]}」！\n${s.tomorrowWeather === 'rain' ? '明天會下雨，戶外作物會自動澆水喔！' : s.tomorrowWeather === 'snow' ? '明天會下雪，記得保暖！' : '是個適合耕作與散步的好天氣！'}`],
      ['▲ 牧場小教室', () => TV_TIPS[(s.day - 1) % TV_TIPS.length]],
      ['▶ 今日料理食譜', () => {
        const r = RECIPES[s.day % RECIPES.length];
        return `【美味料理教室】\n今天介紹「${ITEMS[r.id].name}」！\n所需材料：${r.label}\n${ITEMS[r.id].desc}`;
      }],
      ['▼ 祭典與生日快報', () => {
        const nextFest = FESTIVALS.find((f) => f.season === s.season && f.day >= s.day);
        const fStr = nextFest ? `本季即將到來：${SEASON_NAMES[nextFest.season]} ${nextFest.day}日「${nextFest.name}」！\n${nextFest.desc}` : '本季祭典已結束，敬請期待下一季！';
        return `【翠石鎮新聞】\n${fStr}`;
      }],
    ];
    for (const [label, fn] of channels) {
      const btn = document.createElement('button');
      btn.className = 'hm-btn';
      btn.textContent = label;
      btn.onclick = () => { this.game.audio.sfx('menu'); screen.textContent = fn(); };
      grid.appendChild(btn);
    }
    body.append(grid, screen);
  }

  openMailbox() {
    const s = this.game.state;
    const body = this._openSub('信箱');
    const stack = document.createElement('div');
    stack.className = 'list-stack';
    for (const m of s.mail) {
      m.read = true;
      const box = document.createElement('div');
      box.className = 'list-row';
      box.style.flexDirection = 'column';
      box.style.alignItems = 'stretch';
      box.innerHTML = `<div class="list-row-title">✉ ${m.title}</div><div class="list-row-sub" style="white-space:pre-wrap;margin-top:6px;font-size:13px;color:#3c2212;line-height:1.55">${m.body}</div>`;
      stack.appendChild(box);
    }
    body.appendChild(stack);
  }

  openDiary() {
    const body = this._openSub('牧場日記（存檔）');
    body.innerHTML = `<p style="margin-bottom:14px;font-size:14px;line-height:1.6">要把目前的牧場生活記錄在日記裡嗎？<br/>（每天上床睡覺時也會自動存檔至瀏覽器。）</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        <button id="diary-save" class="hm-btn hm-btn-primary">💾 寫入日記（存檔）</button>
        <button id="diary-sleep" class="hm-btn hm-btn-green">🌙 直接睡到明天</button>
      </div>`;
    $('diary-save').onclick = () => { this.game.saveGame(false); this.closeModals(); };
    $('diary-sleep').onclick = () => { this.closeModals(); this.game.advanceDay(false); };
  }

  openWorldMap() {
    const s = this.game.state;
    const body = this._openSub('翠石鎮大地圖');
    const wrap = document.createElement('div');
    wrap.className = 'world-map-wrap';
    const c = document.createElement('canvas');
    c.id = 'world-map-canvas';
    c.width = 420; c.height = 240;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#6db84c';
    ctx.fillRect(0, 0, 420, 240);

    // Draw areas
    const area = (x, y, w, h, col, label, active) => {
      ctx.fillStyle = active ? '#ffe066' : '#4b2b18';
      ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#2b1608';
      ctx.font = 'bold 13px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, x + w / 2, y + h / 2 + 5);
    };
    // Roads connecting all 4 regions
    ctx.fillStyle = '#e6c98e';
    ctx.fillRect(160, 62, 70, 18); // farm <-> town
    ctx.fillRect(88, 112, 20, 48); // farm <-> hill
    ctx.fillRect(295, 112, 20, 48); // town <-> beach

    const inFarm = ['farm', 'house', 'coop', 'barn'].includes(s.map);
    const inTown = s.map === 'town' || ['shop_general','shop_smith','shop_ranch','shop_clinic','shop_inn'].includes(s.map);
    const inHill = s.map === 'hill' || s.map === 'mine';
    const inBeach = s.map === 'beach' || s.map === 'shop_beach';

    // Ocean bottom-right strip behind beach
    ctx.fillStyle = '#2694d4';
    ctx.fillRect(200, 198, 220, 42);

    area(30, 26, 140, 88, '#d4a668', `${s.farmName}牧場`, inFarm);
    area(220, 26, 170, 88, '#e3d6c1', '翠石鎮・商店街', inTown);
    area(30, 152, 140, 68, '#54b878', '後山・溫泉・礦場', inHill);
    area(220, 152, 170, 68, '#f0d284', '翠石海灘・海之家', inBeach);

    // Blinking player marker
    const mx = inFarm ? 100 : inTown ? 305 : inHill ? 100 : 305;
    const my = inFarm ? 52 : inTown ? 52 : inHill ? 170 : 170;
    ctx.fillStyle = '#e0342b';
    ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 9px sans-serif';
    ctx.fillText('你', mx, my + 3);

    wrap.appendChild(c);
    const leg = document.createElement('div');
    leg.className = 'map-legend';
    leg.textContent = '牧場 → 東：翠石鎮 ｜ 牧場 → 南：後山（溫泉／礦場／女神之泉） ｜ 翠石鎮 → 南：翠石海灘（海之家／釣魚碼頭／煙火大會）';
    wrap.appendChild(leg);
    body.appendChild(wrap);
  }

  openSleepOverlay(prevLabel, lines) {
    $('sleep-title').textContent = `${prevLabel} 結束`;
    $('sleep-lines').innerHTML = lines.map((l) => `<div>${l}</div>`).join('');
    $('sleep-overlay').classList.remove('hidden');
  }

  openChickenFestival(chicken) {
    $('fest-my-name').textContent = chicken.name;
    blitFrame($('fest-my-canvas'), this.sprites.animals.chicken, 0, 32 * 3, 32, 32);
    blitFrame($('fest-foe-canvas'), this.sprites.animals.chicken_gold, 0, 32 * 1, 32, 32);
    $('fest-meter-fill').style.width = '50%';
    $('festival-modal').classList.remove('hidden');
  }

  syncChickenFestival(pos) {
    $('fest-meter-fill').style.width = `${Math.max(0, Math.min(100, pos))}%`;
  }

  closeChickenFestival() {
    $('festival-modal').classList.add('hidden');
  }
}
