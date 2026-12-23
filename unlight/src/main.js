import { CARD_TYPES, CHARACTERS, CHAR_MAP, QUESTS, RANGES, SQUAD_PRESETS, STATUS_INFO } from './data.js';
import { UnlightEngine, activeFace } from './engine.js';
import { UnlightAudio } from './audio.js';
import { SYMBOL_SVG, CARD_BACK_SVG, DIE_ATK_SVG, DIE_DEF_SVG, CHARACTER_LORE, renderReqPips } from './cardArt.js';

const PARCHMENT_INK = {
  sword:   '#9e1422',
  gun:     '#124f94',
  shield:  '#126b44',
  move:    '#5d2182',
  special: '#9c620a',
};

const SAVE_KEY = 'unlight_tribute_save_v1';

const audio = new UnlightAudio();
const engine = new UnlightEngine();

// Persistent quest clear record & selected deck
let save = loadSave();
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    return {
      cleared: Array.isArray(raw.cleared) ? raw.cleared : [],
      deck: Array.isArray(raw.deck) && raw.deck.length === 3 ? raw.deck : ['albert', 'valde', 'silas'],
      questId: raw.questId || 'q1',
    };
  } catch {
    return { cleared: [], deck: ['albert', 'valde', 'silas'], questId: 'q1' };
  }
}
function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

let inspectedId = save.deck[0] || 'albert';
let animating = false;
let switchModalMode = null; // 'move_intent' | 'ko_replace'
let lastFlippedUid = null;

// DOM Elements
const $ = (id) => document.getElementById(id);
const lobbyScreen = $('lobby-screen');
const duelScreen = $('duel-screen');
const presetRow = $('preset-row');
const selectedStrip = $('selected-strip');
const rosterGrid = $('roster-grid');
const charInspector = $('char-inspector');
const questList = $('quest-list');
const clearCounter = $('clear-counter');

const duelQuestName = $('duel-quest-name');
const duelTurn = $('duel-turn');
const duelDeck = $('duel-deck');
const rangeTrack = $('range-track');
const playerPanel = $('player-panel');
const enemyPanel = $('enemy-panel');
const phaseTag = $('phase-tag');
const phaseHint = $('phase-hint');
const standeeFloor = $('standee-floor');
const standeePlayer = $('standee-player');
const standeeEnemy = $('standee-enemy');
const standeePlayerImg = $('standee-player-img');
const standeeEnemyImg = $('standee-enemy-img');
const crownPlayer = $('crown-player');
const crownEnemy = $('crown-enemy');
const floatPlayer = $('float-player');
const floatEnemy = $('float-enemy');
const vsDistanceBadge = $('vs-distance-badge');

const playerStatLive = $('player-stat-live');
const enemyStatLive = $('enemy-stat-live');
const playerTableCards = $('player-table-cards');
const enemyTableCards = $('enemy-table-cards');
const cmdBar = $('cmd-bar');
const playerHand = $('player-hand');
const handCount = $('hand-count');

const diceOverlay = $('dice-overlay');
const diceHeader = $('dice-header');
const diceAtkLabel = $('dice-atk-label');
const diceDefLabel = $('dice-def-label');
const diceAtkTray = $('dice-atk-tray');
const diceDefTray = $('dice-def-tray');
const diceAtkTally = $('dice-atk-tally');
const diceDefTally = $('dice-def-tally');
const diceResult = $('dice-result');
const diceNotes = $('dice-notes');
const btnDiceNext = $('btn-dice-next');

const skillCutin = $('skill-cutin');
const cutinImg = $('cutin-img');
const cutinChar = $('cutin-char');
const cutinName = $('cutin-name');
const cutinDesc = $('cutin-desc');

const switchModal = $('switch-modal');
const switchModalTitle = $('switch-modal-title');
const switchModalSub = $('switch-modal-sub');
const switchChoices = $('switch-choices');
const btnSwitchCancel = $('btn-switch-cancel');

const resultModal = $('result-modal');
const resultCrest = $('result-crest');
const resultTitle = $('result-title');
const resultSub = $('result-sub');
const resultStats = $('result-stats');
const btnResultNext = $('btn-result-next');

const rulesModal = $('rules-modal');
const cardModal = $('card-modal');
const tarotCard3d = $('tarot-card-3d');
const tarotFront = $('tarot-front');
const tarotBack = $('tarot-back');

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function syncAudioUI() {
  const txt = audio.muted ? '🔇 靜音' : '🔊 音樂';
  $('btn-lobby-mute').textContent = txt;
  $('btn-duel-mute').textContent = txt;
  const tr = audio.getTrackMeta();
  const shortTitle = `♪ ${tr.title.split(' · ')[0]}`;
  $('btn-lobby-track').textContent = shortTitle;
  $('btn-duel-track').textContent = shortTitle;
}

function ensureLobbyMusic() {
  audio.unlock();
  if (!lobbyScreen.classList.contains('hidden') && !audio.playing) {
    audio.playTrack('lobby');
    syncAudioUI();
  }
}

function openTarotCardModal(charId, levelOverride = null) {
  const ch = CHAR_MAP[charId] || CHARACTERS[0];
  const lore = CHARACTER_LORE[ch.id] || { era: '星幽界', archetype: ch.title, lore: ch.quote };
  const lv = levelOverride || ch.level;
  tarotCard3d.classList.remove('flipped');
  tarotFront.innerHTML = `
    <div class="tf-art">
      <img src="${ch.portrait}" alt="${ch.name}" />
      <div class="tf-top-bar">
        <span class="tf-crest">⚜ ${lv}</span>
        <span class="tf-hp-gem">♥ HP ${ch.maxHp}</span>
      </div>
      <div class="tf-name-overlay">
        <div class="tf-en">${ch.enName}</div>
        <div class="tf-zh">${ch.name}</div>
        <div class="tf-sub">${ch.title} · ${lore.archetype}</div>
      </div>
    </div>
    <div class="tf-plaque">
      <div class="tf-stats-row">
        <span style="color:#ff9ba3">⚔ ATK ${ch.atk}</span>
        <span style="color:#8cd8ff">⛨ DEF ${ch.def}</span>
      </div>
      <div class="tf-skills-mini">
        ${ch.skills.map((sk) => `<div class="tf-sk-pill"><strong>【${sk.name}】</strong> ${sk.reqLabel}</div>`).join('')}
      </div>
    </div>`;

  tarotBack.innerHTML = `
    <div>
      <div class="tb-ornament">⚜ ${ch.enName} ⚜</div>
      <div class="tb-era">${lore.era}</div>
      <div class="tb-lore">${lore.lore}</div>
      <div class="tb-skill-list">
        ${ch.skills.map((sk) => `<div class="tb-sk-item"><strong>【${sk.name}】</strong>(${sk.reqLabel})：${sk.desc}</div>`).join('')}
      </div>
    </div>
    <div class="tb-quote">${ch.quote}</div>`;

  audio.unlock();
  audio.sfx('card_flip');
  cardModal.classList.remove('hidden');
}

// ==================== LOBBY RENDERING ====================
function renderLobby() {
  // Preset Squads
  presetRow.innerHTML = '';
  for (const pre of SQUAD_PRESETS) {
    const b = document.createElement('button');
    b.className = 'preset-btn';
    b.textContent = pre.name;
    b.title = pre.desc;
    b.onclick = () => {
      audio.unlock();
      audio.sfx('card_place');
      save.deck = [...pre.ids];
      inspectedId = pre.ids[0];
      persistSave();
      renderLobby();
    };
    presetRow.appendChild(b);
  }

  // Selected 3-Slot Strip
  selectedStrip.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const cid = save.deck[i];
    const ch = cid ? CHAR_MAP[cid] : null;
    const slot = document.createElement('div');
    slot.className = 'sel-slot' + (ch ? ' filled' : '');
    if (ch) {
      slot.innerHTML = `
        <img src="${ch.portrait}" alt="${ch.name}" />
        <div class="sel-slot-info">
          <div class="sel-slot-name">${i + 1}. ${ch.name} (${ch.level})</div>
          <div class="sel-slot-stat">HP ${ch.maxHp} · ATK ${ch.atk} · DEF ${ch.def}</div>
        </div>`;
    } else {
      slot.innerHTML = `<div class="sel-slot-info"><div class="sel-slot-stat">點選下方角色加入第 ${i + 1} 位</div></div>`;
    }
    selectedStrip.appendChild(slot);
  }

  // 8-Character Gothic Roster Grid
  rosterGrid.innerHTML = '';
  for (const ch of CHARACTERS) {
    const selIdx = save.deck.indexOf(ch.id);
    const card = document.createElement('div');
    card.className = 'roster-card' + (selIdx >= 0 ? ' selected' : '');
    card.dataset.charId = ch.id;
    card.innerHTML = `
      <span class="roster-badge">${ch.level}</span>
      ${selIdx >= 0 ? `<span class="roster-order">${selIdx + 1}</span>` : ''}
      <span class="roster-hp-gem">♥ ${ch.maxHp}</span>
      <img src="${ch.portrait}" alt="${ch.name}" />
      <div class="roster-foot">
        <div class="roster-name"><span>${ch.name}</span><span class="roster-stats">${ch.enName}</span></div>
        <div class="roster-stats">ATK ${ch.atk} · DEF ${ch.def}</div>
      </div>`;
    card.onmouseenter = () => { inspectedId = ch.id; renderInspector(); };
    card.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('card_place');
      inspectedId = ch.id;
      const idx = save.deck.indexOf(ch.id);
      if (idx >= 0) {
        if (save.deck.length > 1) save.deck.splice(idx, 1);
      } else {
        if (save.deck.length >= 3) save.deck.shift();
        save.deck.push(ch.id);
      }
      persistSave();
      renderLobby();
    };
    rosterGrid.appendChild(card);
  }

  renderInspector();
  renderQuests();
  $('btn-start-duel').disabled = save.deck.length < 3;
}

function renderInspector() {
  const ch = CHAR_MAP[inspectedId] || CHARACTERS[0];
  charInspector.innerHTML = `
    <div class="insp-head">
      <div class="insp-name">⚜ ${ch.name}（${ch.title}）— HP ${ch.maxHp} / ATK ${ch.atk} / DEF ${ch.def}</div>
      <button type="button" class="preset-btn" id="btn-inspect-card">📖 鑑賞卡面與故事</button>
    </div>
    <div class="insp-skills">
      ${ch.skills.map((sk) => `<div class="insp-sk"><strong>【${sk.name}】</strong><em>${sk.reqLabel}</em>：${sk.desc}</div>`).join('')}
    </div>`;
  const btn = $('btn-inspect-card');
  if (btn) btn.onclick = () => { ensureLobbyMusic(); openTarotCardModal(ch.id); };
}

function renderQuests() {
  clearCounter.textContent = `通關 ${save.cleared.length} / ${QUESTS.length}`;
  questList.innerHTML = '';
  const allQuests = [
    ...QUESTS,
    { id: 'free', num: 'EX', name: '自由隨機 3v3 決鬥', sub: '隨機 3 位人偶師對戰', difficulty: '★★★☆☆', enemies: ['albert', 'lilith', 'chrono'] },
  ];
  for (const q of allQuests) {
    const done = save.cleared.includes(q.id);
    const item = document.createElement('div');
    item.className = 'quest-item' + (save.questId === q.id ? ' active' : '');
    item.dataset.questId = q.id;
    item.innerHTML = `
      <div class="q-num">${q.num}</div>
      <div class="q-body">
        <div class="q-name">${q.name} ${done ? '<span class="q-cleared">✓ 已制霸</span>' : ''}</div>
        <div class="q-sub">${q.sub}</div>
        <div class="q-diff">${q.difficulty}</div>
      </div>
      <div class="q-avatars">
        ${q.enemies.map((eid) => `<img src="${CHAR_MAP[eid].portrait}" alt="${CHAR_MAP[eid].name}" />`).join('')}
      </div>`;
    item.onclick = () => {
      audio.unlock();
      audio.sfx('card_flip');
      save.questId = q.id;
      persistSave();
      renderQuests();
    };
    questList.appendChild(item);
  }
}

// ==================== DUEL LAUNCH & RENDERING ====================
function startDuel(questId = save.questId) {
  audio.unlock();
  const isBossQuest = questId === 'q4' || questId === 'q5';
  audio.playTrack(isBossQuest ? 'boss' : 'duel');
  syncAudioUI();
  audio.sfx('skill_cutin');
  save.questId = questId;
  persistSave();

  const arg = questId === 'free' ? null : questId;
  engine.startMatch(save.deck, arg);
  lobbyScreen.classList.add('hidden');
  duelScreen.classList.remove('hidden');
  diceOverlay.classList.add('hidden');
  resultModal.classList.add('hidden');
  switchModal.classList.add('hidden');
  animating = false;
  renderDuel();
}

function renderDuel() {
  const snap = engine.getSnapshot();
  duelQuestName.textContent = snap.quest ? `${snap.quest.num}. ${snap.quest.name}` : '聖域決鬥';
  duelTurn.textContent = `TURN ${snap.turn} / ${snap.maxTurns}`;
  duelDeck.textContent = `🂠 牌堆 ${snap.deckCount}`;

  // Range track & standee spacing!
  rangeTrack.querySelectorAll('.rng-node').forEach((n) => n.classList.toggle('active', n.dataset.range === snap.range));
  standeeFloor.className = `standee-floor range-${snap.range}`;
  vsDistanceBadge.textContent = `${RANGES[snap.range].label}（${RANGES[snap.range].weapon === 'sword' ? '⚔ 劍有效' : '✦ 槍有效'}）`;

  const pAct = engine.activeChar('player');
  const eAct = engine.activeChar('enemy');
  if (pAct) standeePlayerImg.src = pAct.portrait;
  if (eAct) standeeEnemyImg.src = eAct.portrait;

  // Initiative Crowns (visible after Move Phase resolves)
  const showCrown = snap.phase === 'atk' || snap.phase === 'def' || snap.phase === 'clash';
  crownPlayer.classList.toggle('hidden', !showCrown || snap.firstSide !== 'player');
  crownEnemy.classList.toggle('hidden', !showCrown || snap.firstSide !== 'enemy');

  // Phase Banner
  if (snap.phase === 'move') {
    phaseTag.textContent = 'MOVE PHASE';
    phaseHint.textContent = '選擇「前進／待機／後退／換人」，並打出 ❖移／★特 卡搶奪先攻權！';
  } else if (snap.phase === 'atk') {
    const wName = RANGES[snap.range].weapon === 'sword' ? '⚔ 劍' : '✦ 槍';
    phaseTag.textContent = 'ATTACK PHASE';
    phaseHint.textContent = `我方進攻（${RANGES[snap.range].label}）！請打出「${wName}」與技能卡（雙面牌可點 🔄 翻轉）`;
  } else if (snap.phase === 'def') {
    phaseTag.textContent = 'DEFENSE PHASE';
    phaseHint.textContent = `敵方出牌 ${engine.sides.enemy.table.length} 張發起進攻！請打出「⛨ 盾」與防禦技減免傷害！`;
  } else if (snap.phase === 'clash') {
    phaseTag.textContent = 'DICE CLASH';
    phaseHint.textContent = '攻防擲骰對決！';
  } else if (snap.phase === 'need_switch') {
    phaseTag.textContent = 'CHANGE';
    phaseHint.textContent = '請選擇下一名替補人偶投入戰場！';
  } else if (snap.phase === 'ended') {
    phaseTag.textContent = snap.winner === 'player' ? 'VICTORY' : 'DEFEAT';
    phaseHint.textContent = snap.winner === 'player' ? '聖域對決獲勝！' : '我方人偶全數倒下……';
  }

  // Render Fighter Panels (with live highlighted triggerable skills!)
  const pPrev = engine.previewSide('player');
  renderFighterPanel(playerPanel, 'player', pPrev.triggered.map((s) => s.id));
  renderFighterPanel(enemyPanel, 'enemy', []);

  // Render Table Cards & Live Stat Readouts
  renderTable(pPrev);
  renderCommands();
  renderHand();

  if (snap.phase === 'need_switch') {
    openSwitchModal('ko_replace');
  } else if (snap.phase === 'ended') {
    showResultModal();
  }
}

function renderFighterPanel(el, side, readySkillIds) {
  const s = engine.sides[side];
  const ch = engine.activeChar(side);
  if (!ch) return;
  const hpPct = Math.max(0, Math.round((ch.hp / ch.maxHp) * 100));
  const readySet = new Set(readySkillIds);

  const statusHtml = Object.entries(ch.statuses)
    .filter(([, v]) => v && v.turns > 0)
    .map(([k, v]) => {
      const st = STATUS_INFO[k] || { short: k, color: '#fff' };
      return `<span class="status-chip" style="color:${st.color}">${st.short}${v.val > 1 ? v.val : ''} (${v.turns})</span>`;
    })
    .join('');

  const benchHtml = s.team.map((m, i) => `
    <div class="bench-mini ${i === s.activeIdx ? 'active' : ''} ${!m.alive ? 'ko' : ''}" title="${m.name} HP ${m.hp}/${m.maxHp}">
      <img src="${m.portrait}" alt="${m.name}" />
      <div>
        <div>${m.name.slice(0, 3)}</div>
        <div class="bench-mini-hp">${m.alive ? `${m.hp}/${m.maxHp}` : 'KO'}</div>
      </div>
    </div>`).join('');

  const skillsHtml = ch.skills.map((sk) => `
    <div class="skill-row ${readySet.has(sk.id) ? 'ready' : ''}">
      <div class="sk-top">
        <span class="sk-name">${sk.name}</span>
        <span class="sk-req">${renderReqPips(sk)}</span>
      </div>
      <div class="sk-desc">${sk.desc}</div>
    </div>`).join('');

  const logHtml = side === 'enemy' ? `
    <div class="combat-log">
      ${engine.log.slice(0, 14).map((l) => `<div class="log-line ${l.tone}">[T${l.turn}] ${l.msg}</div>`).join('')}
    </div>` : '';

  el.innerHTML = `
    <div class="fighter-card-top">
      <div class="fighter-portrait-box" title="點擊鑑賞完整角色卡面與故事" data-zoom-char="${ch.id}" data-zoom-lv="${ch.level}">
        <span class="fighter-lv">${ch.level}</span>
        <span class="fighter-zoom-hint">📖</span>
        <img src="${ch.portrait}" alt="${ch.name}" />
      </div>
      <div class="fighter-meta">
        <div>
          <div class="f-name">${ch.name}</div>
          <div class="f-title">${ch.title}</div>
        </div>
        <div class="hp-bar-wrap">
          <div class="hp-row"><span>♥ HP</span><span>${ch.hp} / ${ch.maxHp}</span></div>
          <div class="hp-track"><div class="hp-fill" style="width:${hpPct}%"></div></div>
        </div>
        <div class="stat-badges">
          <span class="st-badge st-atk">ATK ${ch.atk}</span>
          <span class="st-badge st-def">DEF ${ch.def}</span>
        </div>
      </div>
    </div>
    <div class="status-row">${statusHtml || '<span style="font-size:10px;color:rgba(182,171,154,0.45)">狀態正常</span>'}</div>
    <div class="bench-row">${benchHtml}</div>
    <div class="skills-box">${skillsHtml}</div>
    ${logHtml}`;

  const zBox = el.querySelector('.fighter-portrait-box');
  if (zBox) zBox.onclick = () => openTarotCardModal(zBox.dataset.zoomChar, zBox.dataset.zoomLv);
}

function makeActionCardEl(card, mini = false) {
  const top = activeFace(card);
  const bot = card.flipped ? card.top : card.bottom;
  const ti = CARD_TYPES[top.type];
  const bi = CARD_TYPES[bot.type];
  const tInk = PARCHMENT_INK[top.type] || '#2c180c';
  const bInk = PARCHMENT_INK[bot.type] || '#2c180c';

  const el = document.createElement('div');
  el.className = 'action-card' + (mini ? ' mini' : '') + (lastFlippedUid === card.uid ? ' spin-flip' : '');
  el.dataset.uid = String(card.uid);

  const ph = engine.phase;
  const want = ph === 'move' ? 'move' : ph === 'atk' ? RANGES[engine.range].weapon : ph === 'def' ? 'shield' : '';
  if (!mini && (top.type === want || top.type === 'special')) el.classList.add('useful');

  el.innerHTML = `
    <div class="ac-top" style="color:${tInk}">
      ${SYMBOL_SVG[top.type]}
      <div class="ac-num-col">
        <span class="ac-val">${top.val}</span>
        <span class="ac-type">${ti.name}</span>
      </div>
    </div>
    <div class="ac-mid"><button type="button" class="flip-btn" title="180° 翻轉雙面牌">🔄 翻轉</button></div>
    <div class="ac-bot" style="color:${bInk}">
      ${SYMBOL_SVG[bot.type]}
      <span class="ac-bot-val">${bot.val}</span>
      <span class="ac-bot-lbl">${bi.name}</span>
    </div>`;

  const doFlip = () => {
    if (animating) return;
    audio.unlock();
    audio.sfx('card_flip');
    lastFlippedUid = card.uid;
    engine.flipCard(card.uid);
    renderDuel();
    lastFlippedUid = null;
  };
  el.querySelector('.flip-btn').onclick = (ev) => { ev.stopPropagation(); doFlip(); };
  el.oncontextmenu = (ev) => { ev.preventDefault(); doFlip(); };
  el.onclick = () => {
    if (animating) return;
    audio.unlock();
    audio.sfx('card_place');
    engine.toggleCard(card.uid);
    renderDuel();
  };
  return el;
}

function renderTable(pPrev) {
  const ps = engine.sides.player;
  const es = engine.sides.enemy;

  if (engine.phase === 'move') {
    const sw = ps.intent === 'switch' && ps.switchTarget !== null ? `換人→${ps.team[ps.switchTarget]?.name}` : '';
    playerStatLive.textContent = sw || `MOV ${pPrev.total}${pPrev.triggered.length ? ` (+★${pPrev.triggered.length}技)` : ''}`;
  } else if (engine.phase === 'atk') {
    playerStatLive.textContent = pPrev.active
      ? `ATK ${pPrev.total}（基礎${pPrev.base}+牌${pPrev.cardSum}${pPrev.skillBonus ? `+技${pPrev.skillBonus}` : ''}）`
      : 'ATK 0（請出有效攻擊卡或放棄）';
  } else if (engine.phase === 'def') {
    playerStatLive.textContent = `DEF ${pPrev.total}（基礎${pPrev.base}+盾${pPrev.cardSum}${pPrev.skillBonus ? `+技${pPrev.skillBonus}` : ''}）`;
  } else {
    playerStatLive.textContent = '—';
  }

  playerTableCards.innerHTML = '';
  if (ps.table.length === 0) {
    playerTableCards.innerHTML = '<span class="table-empty">點選下方手牌放置於此（可點 🔄 翻面）</span>';
  } else {
    for (const c of ps.table) playerTableCards.appendChild(makeActionCardEl(c, true));
  }

  enemyTableCards.innerHTML = '';
  if (engine.phase === 'def' && es.table.length > 0) {
    enemyStatLive.textContent = `已配置 ${es.table.length} 張攻擊牌`;
    for (let i = 0; i < es.table.length; i++) {
      const bk = document.createElement('div');
      bk.className = 'enemy-back-card';
      bk.innerHTML = CARD_BACK_SVG;
      enemyTableCards.appendChild(bk);
    }
  } else if (engine.phase === 'move') {
    enemyStatLive.textContent = `手牌 ${es.hand.length} 張・思考移動中`;
    enemyTableCards.innerHTML = '<span class="table-empty">決定後同時翻開移動牌</span>';
  } else {
    enemyStatLive.textContent = `手牌 ${es.hand.length} 張`;
    enemyTableCards.innerHTML = '<span class="table-empty">等待交鋒揭示</span>';
  }
}

function renderCommands() {
  cmdBar.innerHTML = '';
  const ph = engine.phase;
  if (ph === 'move') {
    const grp = document.createElement('div');
    grp.className = 'intent-group';
    const hasReserve = engine.sides.player.team.some((c, i) => i !== engine.sides.player.activeIdx && c.alive);
    const intents = [
      ['forward', '◀ 前進 (拉近)'],
      ['stay', '● 待機'],
      ['back', '▶ 後退 (拉遠)'],
      ['switch', '⇄ 換人'],
    ];
    for (const [id, label] of intents) {
      const b = document.createElement('button');
      b.className = 'intent-btn' + (engine.sides.player.intent === id ? ' active' : '');
      b.textContent = label;
      b.dataset.intent = id;
      if (id === 'switch' && !hasReserve) b.disabled = true;
      b.onclick = () => {
        if (animating) return;
        audio.unlock();
        audio.sfx('card_flip');
        if (id === 'switch') {
          openSwitchModal('move_intent');
        } else {
          engine.setMoveIntent(id, null);
          renderDuel();
        }
      };
      grp.appendChild(b);
    }
    cmdBar.appendChild(grp);

    const right = document.createElement('div');
    right.className = 'cmd-right';
    right.appendChild(makeMiniBtn('⚡ 自動選移', () => autoPickPlayerCards()));
    right.appendChild(makeMiniBtn('↩ 收牌', () => { engine.clearTable(); renderDuel(); }));
    const ok = document.createElement('button');
    ok.id = 'btn-commit';
    ok.className = 'g-btn g-btn-crimson';
    ok.textContent = '✦ OK 決定移動';
    ok.onclick = () => handleCommitMove();
    right.appendChild(ok);
    cmdBar.appendChild(right);
  } else if (ph === 'atk' || ph === 'def') {
    const left = document.createElement('div');
    left.className = 'intent-group';
    left.appendChild(makeMiniBtn(ph === 'atk' ? '⚡ 一鍵推薦出牌' : '⚡ 一鍵推薦防禦', () => autoPickPlayerCards()));
    left.appendChild(makeMiniBtn('↩ 清空出牌', () => { engine.clearTable(); renderDuel(); }));
    cmdBar.appendChild(left);

    const ok = document.createElement('button');
    ok.id = 'btn-commit';
    ok.className = 'g-btn g-btn-crimson';
    ok.textContent = ph === 'atk' ? '⚔ 發動攻擊 (OK)' : '⛨ 確定防禦 (OK)';
    ok.onclick = () => handleCommitCombat();
    cmdBar.appendChild(ok);
  }
}

function makeMiniBtn(text, fn) {
  const b = document.createElement('button');
  b.className = 'g-btn g-btn-sm g-btn-ghost';
  b.textContent = text;
  b.onclick = () => { if (!animating) { audio.unlock(); audio.sfx('card_place'); fn(); } };
  return b;
}

function autoPickPlayerCards() {
  engine.clearTable();
  const ph = engine.phase;
  const ch = engine.activeChar('player');
  const s = engine.sides.player;
  const want = new Set();
  if (ph === 'move') want.add('move');
  else if (ph === 'atk') want.add(RANGES[engine.range].weapon);
  else if (ph === 'def') want.add('shield');

  // Also include skill-needed symbols for this phase & range!
  for (const sk of ch.skills) {
    if (sk.phase === ph && sk.ranges.includes(engine.range)) {
      for (const k of Object.keys(sk.req)) want.add(k);
    }
  }
  const limit = ph === 'move' ? 2 : 4;
  let picked = 0;
  for (let i = s.hand.length - 1; i >= 0 && picked < limit; i--) {
    const c = s.hand[i];
    const topOk = want.has(c.top.type);
    const botOk = want.has(c.bottom.type);
    if (!topOk && !botOk) continue;
    if (botOk && (!topOk || c.bottom.val > c.top.val)) c.flipped = true;
    else c.flipped = false;
    s.table.push(s.hand.splice(i, 1)[0]);
    picked++;
  }
  renderDuel();
}

function renderHand() {
  const hand = engine.sides.player.hand;
  handCount.textContent = `(${hand.length}/8)`;
  playerHand.innerHTML = '';
  for (const card of hand) {
    playerHand.appendChild(makeActionCardEl(card, false));
  }
}

// ==================== CINEMATIC SKILL CUT-IN & DICE CLASH ====================
async function playSkillCutins(list) {
  for (const item of list) {
    audio.sfx('skill_cutin');
    cutinImg.src = item.char.portrait;
    cutinChar.textContent = `${item.side === 'player' ? '我方' : '敵方'} · ${item.char.enName} ${item.char.name}`;
    cutinName.textContent = `【${item.skill.name}】`;
    cutinDesc.textContent = item.skill.desc;
    skillCutin.classList.remove('hidden');
    await sleep(980);
    skillCutin.classList.add('hidden');
    await sleep(80);
  }
}

function showStandeeFloat(side, text, cls = '') {
  const el = side === 'player' ? floatPlayer : floatEnemy;
  el.textContent = text;
  el.className = `standee-float ${cls}`;
  void el.offsetWidth;
  el.classList.add('show');
}

async function handleCommitMove() {
  if (animating || engine.phase !== 'move') return;
  animating = true;
  audio.unlock();
  audio.sfx('move_clash');
  const res = engine.commitMove();
  if (res) {
    const cutins = [...res.pSkills, ...res.eSkills];
    if (cutins.length) await playSkillCutins(cutins);
  }
  animating = false;
  renderDuel();
}

async function handleCommitCombat() {
  if (animating || (engine.phase !== 'atk' && engine.phase !== 'def')) return;
  animating = true;
  audio.unlock();
  const res = engine.commitCombat();
  if (!res) { animating = false; return; }

  // 1. Play dramatic skill cut-ins if any skills activated!
  if (res.triggeredSkills.length) {
    await playSkillCutins(res.triggeredSkills);
  }

  // 2. Standee attack lunge & direct damage visual
  const atkEl = res.atkSide === 'player' ? standeePlayer : standeeEnemy;
  const defEl = res.defSide === 'player' ? standeePlayer : standeeEnemy;
  if (res.attackActive) {
    atkEl.classList.add(res.atkSide === 'player' ? 'lunge-right' : 'lunge-left');
    setTimeout(() => atkEl.classList.remove('lunge-right', 'lunge-left'), 420);
  }

  // 3. Populate & animate iconic Unlight Dice Clash Overlay!
  diceHeader.textContent = `${res.atkChar.name} ⚔ 攻防擲骰對決 ⛨ ${res.defChar.name}`;
  diceAtkLabel.textContent = `${res.atkChar.name} · ATK ${res.atkTotal}`;
  diceDefLabel.textContent = `${res.defChar.name} · DEF ${res.defTotal}`;
  diceAtkTray.innerHTML = '';
  diceDefTray.innerHTML = '';

  if (!res.attackActive) {
    diceAtkTray.innerHTML = '<span class="table-empty">放棄攻擊（0 骰）</span>';
    diceDefTray.innerHTML = '<span class="table-empty">無需防禦</span>';
    diceAtkTally.textContent = '⚔ 0 命中';
    diceDefTally.textContent = '⛨ 0 防禦';
    diceResult.textContent = `${res.atkChar.name} 本回放棄攻擊！`;
  } else {
    audio.sfx('dice_roll');
    res.atkDice.forEach((d, idx) => {
      const el = document.createElement('div');
      el.className = 'die ' + (d.success ? 'hit-atk' : 'miss');
      el.style.animationDelay = `${Math.min(0.45, idx * 0.025)}s`;
      el.innerHTML = d.success ? DIE_ATK_SVG : '·';
      diceAtkTray.appendChild(el);
    });
    res.defDice.forEach((d, idx) => {
      const el = document.createElement('div');
      el.className = 'die ' + (d.success ? 'hit-def' : 'miss');
      el.style.animationDelay = `${Math.min(0.45, idx * 0.025)}s`;
      el.innerHTML = d.success ? DIE_DEF_SVG : '·';
      diceDefTray.appendChild(el);
    });
    diceAtkTally.textContent = `⚔ ${res.atkHits} 命中`;
    diceDefTally.textContent = `⛨ ${res.defBlocks} 防禦`;

    const netTxt = res.totalDmgToDef > 0
      ? `⚔ 命中 ${res.atkHits} － 防禦 ${res.defBlocks}${res.directDealt ? ` ＋ 直傷 ${res.directDealt}` : ''} ⇒ 造成 ${res.totalDmgToDef} 點傷害！`
      : `⛨ 完美格擋！（命中 ${res.atkHits} vs 防禦 ${res.defBlocks}，0 傷害）`;
    diceResult.textContent = netTxt;
  }

  const extra = [];
  if (res.lifestealHeal > 0) extra.push(`♥ ${res.atkChar.name} 吸血回復 +${res.lifestealHeal} HP`);
  if (res.counterDmg > 0) extra.push(`⚡ ${res.defChar.name} 反擊造成 ${res.counterDmg} 點直傷`);
  if (res.defKo) extra.push(`☠ ${res.defChar.name} 遭到擊倒！`);
  if (res.atkKo) extra.push(`☠ ${res.atkChar.name} 反傷陣亡！`);
  diceNotes.textContent = [...extra, ...res.notes].slice(0, 4).join(' ｜ ');

  diceOverlay.classList.remove('hidden');
  btnDiceNext.disabled = true;
  await sleep(420);

  if (res.totalDmgToDef > 0) {
    audio.sfx(res.defKo ? 'char_ko' : 'dice_hit');
    defEl.classList.add('hit-shake');
    showStandeeFloat(res.defSide, `-${res.totalDmgToDef}`);
    setTimeout(() => defEl.classList.remove('hit-shake'), 450);
  } else if (res.attackActive) {
    audio.sfx('dice_block');
    showStandeeFloat(res.defSide, 'BLOCK', 'block');
  }
  if (res.lifestealHeal > 0) {
    audio.sfx('heal');
    showStandeeFloat(res.atkSide, `+${res.lifestealHeal}`, 'heal');
  }
  if (res.counterDmg > 0) {
    showStandeeFloat(res.atkSide, `-${res.counterDmg}`);
  }

  // Update HP bars right behind the dice overlay so players immediately see the HP drop
  renderFighterPanel(playerPanel, 'player', []);
  renderFighterPanel(enemyPanel, 'enemy', []);

  btnDiceNext.disabled = false;
  animating = false;
}

btnDiceNext.onclick = () => {
  if (animating) return;
  audio.unlock();
  audio.sfx('card_draw');
  diceOverlay.classList.add('hidden');
  engine.advanceAfterClash();
  // Escalate BGM dynamically to Boss Requiem when either team is down to its final survivor!
  const pAlive = engine.sides.player.team.filter((c) => c.alive).length;
  const eAlive = engine.sides.enemy.team.filter((c) => c.alive).length;
  if (engine.phase !== 'ended' && (pAlive === 1 || eAlive === 1) && audio.currentTrack !== 'boss') {
    audio.playTrack('boss');
    syncAudioUI();
  }
  renderDuel();
};

// ==================== SWITCH & RESULT MODALS ====================
function openSwitchModal(mode) {
  switchModalMode = mode;
  const s = engine.sides.player;
  switchModalTitle.textContent = mode === 'ko_replace' ? '角色陣亡 — 選擇替補人偶' : '移動階段 — 切換後備角色';
  switchModalSub.textContent = mode === 'ko_replace'
    ? '當前人偶已倒下，請選擇下一個登場的角色：'
    : '點選一名後備角色，本回合移動階段將會切換上場：';
  btnSwitchCancel.classList.toggle('hidden', mode === 'ko_replace');

  switchChoices.innerHTML = '';
  s.team.forEach((ch, idx) => {
    if (!ch.alive || (mode === 'move_intent' && idx === s.activeIdx)) return;
    const card = document.createElement('div');
    card.className = 'switch-card';
    card.innerHTML = `
      <img src="${ch.portrait}" alt="${ch.name}" />
      <div class="switch-card-info">
        <div style="font-weight:900;color:#ffe29a">${ch.name}</div>
        <div style="color:#b6ab9a">HP ${ch.hp}/${ch.maxHp} · ATK ${ch.atk}</div>
      </div>`;
    card.onclick = () => {
      audio.unlock();
      audio.sfx('card_place');
      switchModal.classList.add('hidden');
      if (mode === 'ko_replace') {
        engine.chooseReplacement(idx);
      } else {
        engine.setMoveIntent('switch', idx);
      }
      renderDuel();
    };
    switchChoices.appendChild(card);
  });
  switchModal.classList.remove('hidden');
}

btnSwitchCancel.onclick = () => { switchModal.classList.add('hidden'); };

function showResultModal() {
  const win = engine.winner === 'player';
  audio.sfx(win ? 'victory' : 'defeat');
  resultCrest.textContent = win ? '⚜' : '☠';
  resultTitle.textContent = win ? 'VICTORY' : 'DEFEAT';
  resultTitle.style.color = win ? '#ffe29a' : '#ff6b78';

  const q = engine.quest;
  if (win && q && q.id !== 'free' && !save.cleared.includes(q.id)) {
    save.cleared.push(q.id);
    persistSave();
  }

  resultSub.textContent = win
    ? `成功制霸「${q?.name || '自由決鬥'}」${q?.rewardTitle ? `，獲得稱號【${q.rewardTitle}】！` : '！'}`
    : '我方所有人偶皆已倒下，重新調整陣容與翻牌策略再戰吧！';

  const pRem = engine.sides.player.team.filter((c) => c.alive).length;
  const eRem = engine.sides.enemy.team.filter((c) => c.alive).length;
  resultStats.textContent = `經過回合：${engine.turn} 回合 ｜ 我方存活：${pRem}/3 ｜ 敵方存活：${eRem}/3`;

  // Offer Next Quest button if cleared Q1..Q4
  const qIdx = QUESTS.findIndex((x) => x.id === q?.id);
  const nextQ = win && qIdx >= 0 && qIdx + 1 < QUESTS.length ? QUESTS[qIdx + 1] : null;
  btnResultNext.classList.toggle('hidden', !nextQ);
  if (nextQ) {
    btnResultNext.textContent = `✦ 挑戰下一關：${nextQ.num}. ${nextQ.name}`;
    btnResultNext.onclick = () => startDuel(nextQ.id);
  }
  resultModal.classList.remove('hidden');
}

// ==================== GLOBAL CONTROLS ====================
$('btn-start-duel').onclick = () => startDuel(save.questId);
$('btn-result-rematch').onclick = () => startDuel(save.questId);
$('btn-result-lobby').onclick = () => {
  resultModal.classList.add('hidden');
  duelScreen.classList.add('hidden');
  lobbyScreen.classList.remove('hidden');
  audio.playTrack('lobby');
  syncAudioUI();
  renderLobby();
};
$('btn-duel-exit').onclick = () => {
  duelScreen.classList.add('hidden');
  lobbyScreen.classList.remove('hidden');
  audio.playTrack('lobby');
  syncAudioUI();
  renderLobby();
};

const toggleMute = () => { audio.unlock(); audio.toggleMute(); syncAudioUI(); };
$('btn-lobby-mute').onclick = toggleMute;
$('btn-duel-mute').onclick = toggleMute;

const cycleTrack = () => {
  audio.unlock();
  audio.cycleTrack();
  syncAudioUI();
};
$('btn-lobby-track').onclick = cycleTrack;
$('btn-duel-track').onclick = cycleTrack;

$('btn-tarot-flip').onclick = () => {
  audio.unlock();
  audio.sfx('card_flip');
  tarotCard3d.classList.toggle('flipped');
};
$('btn-tarot-close').onclick = () => cardModal.classList.add('hidden');
cardModal.onclick = (e) => { if (e.target === cardModal) cardModal.classList.add('hidden'); };

$('btn-lobby-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-duel-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-rules-close').onclick = () => rulesModal.classList.add('hidden');

syncAudioUI();
renderLobby();
