import { CARD_TYPES, CHARACTERS, CHAR_MAP, OFFICIAL_ASSETS, QUESTS, RANGES, SQUAD_PRESETS, STATUS_INFO } from './data.js';
import { UnlightEngine, activeFace } from './engine.js';
import { UnlightAudio } from './audio.js';
import { SYMBOL_SVG, CHARACTER_LORE, renderReqPips } from './cardArt.js';
import { UnlightDice3D } from './dice3d.js';
import { loadSwfCard, loadSwfStandee, loadSwfCutin, loadSwfPrimary } from './swfPlayer.js';

const SAVE_KEY = 'unlight_tribute_save_v1';

const audio = new UnlightAudio();
const engine = new UnlightEngine();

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
let lastFlippedUid = null;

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
const topTeamPlayer = $('top-team-player');
const topTeamEnemy = $('top-team-enemy');
const rangeTrack = $('range-track');
const playerPanel = $('player-panel');
const enemyPanel = $('enemy-panel');
const phaseTag = $('phase-tag');
const phaseHint = $('phase-hint');
const standeeStage = $('standee-stage');
const standeeFloor = $('standee-floor');
const standeePlayer = $('standee-player');
const standeeEnemy = $('standee-enemy');
const standeePlayerImg = $('standee-player-img');
const standeeEnemyImg = $('standee-enemy-img');
const standeePlayerShadow = $('standee-player-shadow');
const standeeEnemyShadow = $('standee-enemy-shadow');
const vfxPlayer = $('vfx-player');
const vfxEnemy = $('vfx-enemy');
const attackCloseup = $('attack-closeup');
const attackCloseupImg = $('attack-closeup-img');
const attackCloseupTag = $('attack-closeup-tag');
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
const deckStackVisual = $('deck-stack-visual');
const deckStackCount = $('deck-stack-count');
const combatLogEl = $('combat-log');

const diceOverlay = $('dice-overlay');
const diceCanvas = $('dice-canvas');
const diceAtkLabel = $('dice-atk-label');
const diceDefLabel = $('dice-def-label');
const diceResult = $('dice-result');
const diceNotes = $('dice-notes');
const btnDiceSkip = $('btn-dice-skip');
const btnDiceNext = $('btn-dice-next');
const dice3d = new UnlightDice3D(diceCanvas);
window.addEventListener('resize', () => dice3d.resize());

const skillCutin = $('skill-cutin');
const cutinBg = $('cutin-bg');
const cutinGhost = $('cutin-ghost');
const cutinImg = $('cutin-img');
const cutinPhase = $('cutin-phase');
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

// Official Unlight CC BY-ND 4.0 Runtime Decoded Asset Caches (unmodified SWF decoded live in browser!)
const officialCardUrls = new Map();    // charId -> ObjectURL (ccXX_05.swf)
const officialStandees = new Map();    // charId -> { standUrl, upUrl, shadowUrl }
const officialCutins = new Map();      // swfUrl -> { fgUrl, bgUrl }
const officialActionUrls = new Map();  // cardType -> ObjectURL (acswd/acbow/acdef/acmove/acstar.swf)
const officialBgUrls = new Map();      // swfUrl -> ObjectURL (bg_btl*a.swf)

function getCardArtUrl(ch) {
  return officialCardUrls.get(ch.id) || ch.portrait;
}

async function ensureStandee(ch) {
  if (!ch?.officialStand) return null;
  if (officialStandees.has(ch.id)) return officialStandees.get(ch.id);
  try {
    const res = await loadSwfStandee(ch.officialStand);
    if (res) officialStandees.set(ch.id, res);
    return res;
  } catch {
    return null;
  }
}

async function ensureCutin(swfUrl) {
  if (!swfUrl) return null;
  if (officialCutins.has(swfUrl)) return officialCutins.get(swfUrl);
  try {
    const res = await loadSwfCutin(swfUrl);
    if (res) officialCutins.set(swfUrl, res);
    return res;
  } catch {
    return null;
  }
}

async function applyOfficialStageBg(bgSwf) {
  const url = bgSwf || OFFICIAL_ASSETS.freeBgSwf;
  if (!url) return;
  let imgUrl = officialBgUrls.get(url);
  if (!imgUrl) {
    try {
      imgUrl = await loadSwfPrimary(url);
      if (imgUrl) officialBgUrls.set(url, imgUrl);
    } catch {
      imgUrl = null;
    }
  }
  if (imgUrl) {
    standeeStage.style.setProperty('--stage-bg', `url("${imgUrl}")`);
  }
}

function updateLiveCardImages() {
  document.querySelectorAll('img[data-card-char]').forEach((img) => {
    const cid = img.dataset.cardChar;
    const url = officialCardUrls.get(cid);
    if (url && img.src !== url) img.src = url;
  });
}

async function bootOfficialAssets() {
  // 1. Decode all 5 official Action Card art badges in parallel
  const acJobs = Object.entries(OFFICIAL_ASSETS.actionCards).map(async ([type, swf]) => {
    try {
      const url = await loadSwfPrimary(swf);
      if (url) officialActionUrls.set(type, url);
    } catch {}
  });
  // 2. Decode all 20 official Character Card SWFs (cc01_05..cc34_05.swf) in parallel
  const ccJobs = CHARACTERS.map(async (ch) => {
    if (!ch.officialCard) return;
    try {
      const url = await loadSwfCard(ch.officialCard);
      if (url) officialCardUrls.set(ch.id, url);
    } catch {}
  });
  await Promise.all([...acJobs, ...ccJobs]);
  updateLiveCardImages();
  if (!duelScreen.classList.contains('hidden')) renderDuel();
}

function preloadDuelOfficialAssets(quest) {
  applyOfficialStageBg(quest?.bgSwf || OFFICIAL_ASSETS.freeBgSwf);
  const fighters = [...engine.sides.player.team, ...engine.sides.enemy.team];
  for (const f of fighters) {
    ensureStandee(f).then(() => {
      if (!duelScreen.classList.contains('hidden')) syncActiveStandees();
    });
    if (f.officialCutins) {
      f.officialCutins.forEach((swf) => { ensureCutin(swf); });
    }
  }
}

function syncActiveStandees() {
  const pAct = engine.activeChar('player');
  const eAct = engine.activeChar('enemy');
  if (pAct) {
    const st = officialStandees.get(pAct.id);
    standeePlayerImg.src = st?.standUrl || getCardArtUrl(pAct);
    if (st?.shadowUrl) { standeePlayerShadow.src = st.shadowUrl; standeePlayerShadow.classList.remove('hidden'); }
    else standeePlayerShadow.classList.add('hidden');
  }
  if (eAct) {
    const st = officialStandees.get(eAct.id);
    standeeEnemyImg.src = st?.standUrl || getCardArtUrl(eAct);
    if (st?.shadowUrl) { standeeEnemyShadow.src = st.shadowUrl; standeeEnemyShadow.classList.remove('hidden'); }
    else standeeEnemyShadow.classList.add('hidden');
  }
}

function triggerStandeeVfx(side, kind) {
  const el = side === 'player' ? vfxPlayer : vfxEnemy;
  if (!el) return;
  el.className = 'standee-vfx';
  void el.offsetWidth;
  el.classList.add(kind);
  setTimeout(() => { el.className = 'standee-vfx'; }, 520);
}

async function playAttackCloseup(side, ch) {
  const st = await ensureStandee(ch);
  const imgUrl = st?.upUrl || getCardArtUrl(ch);
  attackCloseupImg.src = imgUrl;
  attackCloseupTag.textContent = `${ch.name} · ATTACK!`;
  attackCloseup.className = `attack-closeup side-${side}`;
  void attackCloseup.offsetWidth;
  audio.sfx('attack_up');
  setTimeout(() => { attackCloseup.classList.add('hidden'); }, 960);
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function syncAudioUI() {
  $('btn-lobby-mute').textContent = audio.muted ? '🔇 靜音' : '🔊 音樂';
  $('btn-duel-mute').textContent = audio.muted ? '🔇' : '🔊';
  const tr = audio.getTrackMeta();
  const shortTitle = `♪ ${tr.short || tr.title.split(' · ')[0]}`;
  const lb = $('btn-lobby-track');
  const db = $('btn-duel-track');
  lb.textContent = shortTitle;
  db.textContent = shortTitle;
  lb.title = `切換原版配樂（目前：${tr.title}）`;
  db.title = `切換原版配樂（目前：${tr.title}）`;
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
      <img data-card-char="${ch.id}" src="${getCardArtUrl(ch)}" alt="${ch.name}" />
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
  presetRow.innerHTML = '';
  for (const pre of SQUAD_PRESETS) {
    const b = document.createElement('button');
    b.className = 'preset-btn';
    b.textContent = pre.name;
    b.title = pre.desc;
    b.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('card_place');
      save.deck = [...pre.ids];
      inspectedId = pre.ids[0];
      persistSave();
      renderLobby();
    };
    presetRow.appendChild(b);
  }

  selectedStrip.innerHTML = '';
  for (let i = 0; i < 3; i++) {
    const cid = save.deck[i];
    const ch = cid ? CHAR_MAP[cid] : null;
    const slot = document.createElement('div');
    slot.className = 'sel-slot' + (ch ? ' filled' : '');
    if (ch) {
      slot.innerHTML = `
        <img data-card-char="${ch.id}" src="${getCardArtUrl(ch)}" alt="${ch.name}" />
        <div class="sel-slot-info">
          <div class="sel-slot-name">${i + 1}. ${ch.name} (${ch.level})</div>
          <div class="sel-slot-stat">HP ${ch.maxHp} · ATK ${ch.atk} · DEF ${ch.def}</div>
        </div>`;
    } else {
      slot.innerHTML = `<div class="sel-slot-info"><div class="sel-slot-stat">點選下方角色加入第 ${i + 1} 位</div></div>`;
    }
    selectedStrip.appendChild(slot);
  }

  rosterGrid.innerHTML = '';
  for (const ch of CHARACTERS) {
    const selIdx = save.deck.indexOf(ch.id);
    const card = document.createElement('div');
    card.className = 'roster-card' + (selIdx >= 0 ? ' selected' : '') + (ch.id === 'stacia' ? ' stacia-featured' : '');
    card.dataset.charId = ch.id;
    card.innerHTML = `
      <span class="roster-badge">${ch.id === 'stacia' ? '★ NEW' : ch.level}</span>
      ${selIdx >= 0 ? `<span class="roster-order">${selIdx + 1}</span>` : ''}
      <span class="roster-hp-gem">♥ ${ch.maxHp}</span>
      <img data-card-char="${ch.id}" src="${getCardArtUrl(ch)}" alt="${ch.name}" />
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
        ${q.enemies.map((eid) => `<img data-card-char="${eid}" src="${getCardArtUrl(CHAR_MAP[eid])}" alt="${CHAR_MAP[eid].name}" />`).join('')}
      </div>`;
    item.onclick = () => {
      ensureLobbyMusic();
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
  const qMeta = QUESTS.find((x) => x.id === questId);
  audio.playTrack(qMeta?.bgmTrack || 'graveyard');
  syncAudioUI();
  audio.sfx('skill_cutin');
  save.questId = questId;
  persistSave();

  const arg = questId === 'free' ? null : questId;
  engine.startMatch(save.deck, arg);
  lobbyScreen.classList.add('hidden');
  duelScreen.classList.remove('hidden');
  dice3d.stop();
  diceOverlay.classList.add('hidden');
  attackCloseup.classList.add('hidden');
  resultModal.classList.add('hidden');
  switchModal.classList.add('hidden');
  animating = false;
  preloadDuelOfficialAssets(engine.quest);
  renderDuel();
}

function renderTopMedallions(el, side) {
  const s = engine.sides[side];
  el.innerHTML = s.team.map((m, i) => `
    <div class="ul-med ${i === s.activeIdx ? 'active' : ''} ${!m.alive ? 'ko' : ''}" title="${m.name} HP ${m.hp}/${m.maxHp}">
      <img data-card-char="${m.id}" src="${getCardArtUrl(m)}" alt="${m.name}" />
      <span class="ul-med-hp">${m.alive ? `${m.hp}` : 'KO'}</span>
    </div>`).join('');
}

function renderDuel() {
  const snap = engine.getSnapshot();
  duelQuestName.textContent = snap.quest ? `${snap.quest.num}. ${snap.quest.name}` : '聖域決鬥';
  duelTurn.textContent = `${String(snap.turn).padStart(2, '0')}/${snap.maxTurns}`;
  duelDeck.textContent = `DECK ${snap.deckCount}`;
  deckStackCount.textContent = String(snap.deckCount);

  renderTopMedallions(topTeamPlayer, 'player');
  renderTopMedallions(topTeamEnemy, 'enemy');

  rangeTrack.querySelectorAll('.rng-node').forEach((n) => n.classList.toggle('active', n.dataset.range === snap.range));
  standeeFloor.className = `standee-floor range-${snap.range}`;
  vsDistanceBadge.textContent = `${RANGES[snap.range].label}（${RANGES[snap.range].weapon === 'sword' ? '⚔ 劍有效' : '✦ 槍有效'}）`;

  syncActiveStandees();

  const showCrown = snap.phase === 'atk' || snap.phase === 'def' || snap.phase === 'clash';
  crownPlayer.classList.toggle('hidden', !showCrown || snap.firstSide !== 'player');
  crownEnemy.classList.toggle('hidden', !showCrown || snap.firstSide !== 'enemy');

  if (snap.phase === 'move') {
    phaseTag.textContent = 'MOVE PHASE';
    phaseHint.textContent = '選擇左下進退方向並打出 ❖移／★特 卡，按下圓形 OK 搶奪先攻！';
  } else if (snap.phase === 'atk') {
    const wName = RANGES[snap.range].weapon === 'sword' ? '⚔ 劍' : '✦ 槍';
    phaseTag.textContent = 'ATTACK PHASE';
    phaseHint.textContent = `我方進攻（${RANGES[snap.range].label}）！打出「${wName}」與技能卡後按圓形 OK 發動攻擊！`;
  } else if (snap.phase === 'def') {
    phaseTag.textContent = 'DEFENSE PHASE';
    phaseHint.textContent = `敵方出牌 ${engine.sides.enemy.table.length} 張來襲！請配置「⛨ 盾」與防禦技後按 OK！`;
  } else if (snap.phase === 'clash') {
    phaseTag.textContent = 'DICE CLASH';
    phaseHint.textContent = '攻防立體雕花骰對決！';
  } else if (snap.phase === 'need_switch') {
    phaseTag.textContent = 'CHANGE';
    phaseHint.textContent = '請選擇下一名替補人偶登場！';
  } else if (snap.phase === 'ended') {
    phaseTag.textContent = snap.winner === 'player' ? 'VICTORY' : 'DEFEAT';
    phaseHint.textContent = snap.winner === 'player' ? '聖域決鬥制霸！' : '我方人偶全數倒下……';
  }

  const pPrev = engine.previewSide('player');
  renderFighterWing(playerPanel, 'player', pPrev.triggered.map((s) => s.id));
  renderFighterWing(enemyPanel, 'enemy', []);
  renderCombatLog();
  renderTable(pPrev);
  renderCommands();
  renderHand();

  if (snap.phase === 'need_switch') openSwitchModal('ko_replace');
  else if (snap.phase === 'ended') showResultModal();
}

function renderCombatLog() {
  combatLogEl.innerHTML = engine.log.slice(0, 16)
    .map((l) => `<div class="log-line ${l.tone}">[T${l.turn}] ${l.msg}</div>`)
    .join('');
}

function renderFighterWing(el, side, readySkillIds) {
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

  const skillsHtml = ch.skills.map((sk) => `
    <div class="skill-row ${readySet.has(sk.id) ? 'ready' : ''}" title="${sk.desc}">
      <div class="sk-top">
        <span class="sk-name">${sk.name}</span>
        <span class="sk-req">${renderReqPips(sk)}</span>
      </div>
      <div class="sk-desc">${sk.desc}</div>
    </div>`).join('');

  el.innerHTML = `
    <div class="ul-full-card" title="點擊鑑賞全幅塔羅角色卡與故事" data-zoom-char="${ch.id}" data-zoom-lv="${ch.level}">
      <img data-card-char="${ch.id}" src="${getCardArtUrl(ch)}" alt="${ch.name}" />
      <div class="ul-card-vignette"></div>
      <div class="ul-card-top-badges">
        <span class="fighter-lv">⚜ ${ch.level}</span>
        <span class="ul-lore-tag">📖 卡面</span>
      </div>
      <div class="ul-card-bottom-plaque">
        <div class="ul-card-name-row">
          <span class="f-name">${ch.name}</span>
          <span class="f-en">${ch.enName}</span>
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
    <div class="status-row">${statusHtml || '<span style="font-size:10px;color:rgba(196,184,164,0.5)">狀態正常</span>'}</div>
    <div class="skills-box">${skillsHtml}</div>`;

  const cardBox = el.querySelector('.ul-full-card');
  if (cardBox) cardBox.onclick = () => openTarotCardModal(cardBox.dataset.zoomChar, cardBox.dataset.zoomLv);
}

function makeActionCardEl(card, mini = false, revealedOnly = false) {
  const top = revealedOnly ? card : activeFace(card);
  const bot = revealedOnly ? null : (card.flipped ? card.top : card.bottom);
  const ti = CARD_TYPES[top.type];
  const bi = bot ? CARD_TYPES[bot.type] : null;

  const el = document.createElement('div');
  el.className = 'action-card'
    + (mini ? ' mini' : '')
    + (revealedOnly ? ' revealed-enemy' : '')
    + (!revealedOnly && lastFlippedUid === card.uid ? ' spin-flip' : '');
  if (card.uid) el.dataset.uid = String(card.uid);

  const ph = engine.phase;
  const want = ph === 'move' ? 'move' : ph === 'atk' ? RANGES[engine.range].weapon : ph === 'def' ? 'shield' : '';
  if (!mini && !revealedOnly && (top.type === want || top.type === 'special')) el.classList.add('useful');

  const topIcon = officialActionUrls.has(top.type)
    ? `<img class="ac-official-img" src="${officialActionUrls.get(top.type)}" alt="${ti.name}" />`
    : SYMBOL_SVG[top.type];
  const botIcon = bot
    ? (officialActionUrls.has(bot.type)
      ? `<img class="ac-official-img" src="${officialActionUrls.get(bot.type)}" alt="${bi.name}" />`
      : SYMBOL_SVG[bot.type])
    : '';

  el.innerHTML = `
    <div class="ac-top ac-half-${top.type}">
      <span class="ac-corner-num">${top.val}</span>
      <span class="ac-corner-tag">${ti.name}</span>
      ${topIcon}
    </div>
    <div class="ac-mid">${revealedOnly ? '' : '<button type="button" class="flip-btn" title="180° 旋轉翻面">↻</button>'}</div>
    ${bot ? `<div class="ac-bot ac-half-${bot.type}">
      <span class="ac-corner-num">${bot.val}</span>
      <span class="ac-corner-tag">${bi.name}</span>
      ${botIcon}
    </div>` : ''}`;

  if (revealedOnly) return el;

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
      : 'ATK 0（未出有效攻擊卡）';
  } else if (engine.phase === 'def') {
    playerStatLive.textContent = `DEF ${pPrev.total}（基礎${pPrev.base}+盾${pPrev.cardSum}${pPrev.skillBonus ? `+技${pPrev.skillBonus}` : ''}）`;
  } else {
    playerStatLive.textContent = '—';
  }

  playerTableCards.innerHTML = '';
  if (ps.table.length === 0) {
    playerTableCards.innerHTML = '<span class="table-empty">點選下方羊皮紙手牌置於桌面</span>';
  } else {
    for (const c of ps.table) playerTableCards.appendChild(makeActionCardEl(c, true));
  }

  enemyTableCards.innerHTML = '';
  if (engine.phase === 'def' && es.table.length > 0) {
    enemyStatLive.textContent = `已配置 ${es.table.length} 張攻擊牌`;
    for (let i = 0; i < es.table.length; i++) {
      const bk = document.createElement('div');
      bk.className = 'enemy-back-card';
      enemyTableCards.appendChild(bk);
    }
  } else if (engine.phase === 'move') {
    enemyStatLive.textContent = `手牌 ${es.hand.length} 張・移動思考中`;
    enemyTableCards.innerHTML = '<span class="table-empty">雙方同時揭示移動牌</span>';
  } else {
    enemyStatLive.textContent = `手牌 ${es.hand.length} 張`;
    enemyTableCards.innerHTML = '<span class="table-empty">等待交鋒揭示</span>';
  }
}

function renderCommands() {
  cmdBar.innerHTML = '';
  const ph = engine.phase;
  const col = document.createElement('div');
  col.className = 'dash-btn-col';

  if (ph === 'move') {
    const grid = document.createElement('div');
    grid.className = 'intent-grid';
    const hasReserve = engine.sides.player.team.some((c, i) => i !== engine.sides.player.activeIdx && c.alive);
    const intents = [
      ['forward', '◀ 前進'],
      ['back', '▶ 後退'],
      ['stay', '● 待機'],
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
        if (id === 'switch') openSwitchModal('move_intent');
        else { engine.setMoveIntent(id, null); renderDuel(); }
      };
      grid.appendChild(b);
    }
    col.appendChild(grid);

    const util = document.createElement('div');
    util.className = 'dash-util-row';
    util.appendChild(makeMiniBtn('⚡ 自動移', () => autoPickPlayerCards()));
    util.appendChild(makeMiniBtn('↩ 收牌', () => { engine.clearTable(); renderDuel(); }));
    col.appendChild(util);
    cmdBar.appendChild(col);

    const ok = document.createElement('button');
    ok.id = 'btn-commit';
    ok.className = 'ul-ok-orb';
    ok.innerHTML = '<span class="ok-big">OK</span><span class="ok-sub">決定移動</span>';
    ok.onclick = () => handleCommitMove();
    cmdBar.appendChild(ok);
  } else if (ph === 'atk' || ph === 'def') {
    const util = document.createElement('div');
    util.className = 'dash-util-row';
    util.style.flexDirection = 'column';
    util.appendChild(makeMiniBtn(ph === 'atk' ? '⚡ 一鍵推薦出牌' : '⚡ 一鍵推薦防禦', () => autoPickPlayerCards()));
    util.appendChild(makeMiniBtn('↩ 清空出牌', () => { engine.clearTable(); renderDuel(); }));
    col.appendChild(util);
    cmdBar.appendChild(col);

    const ok = document.createElement('button');
    ok.id = 'btn-commit';
    ok.className = 'ul-ok-orb';
    ok.innerHTML = ph === 'atk'
      ? '<span class="ok-big">OK</span><span class="ok-sub">⚔ 攻擊</span>'
      : '<span class="ok-big">OK</span><span class="ok-sub">⛨ 防禦</span>';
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
  for (const card of hand) playerHand.appendChild(makeActionCardEl(card, false));
}

// ==================== CINEMATIC OFFICIAL SKILL CUT-IN & 4-STAGE 3D DICE CLASH ====================
async function playSkillCutins(list) {
  const phaseTitles = { atk: 'ATTACK SKILL', def: 'DEFENSE SKILL', move: 'MOVE SKILL' };
  for (const item of list) {
    const cutinRes = await ensureCutin(item.skill.cutinSwf);
    const stRes = cutinRes ? null : await ensureStandee(item.char);
    const heroUrl = cutinRes?.fgUrl || stRes?.upUrl || getCardArtUrl(item.char);

    audio.sfx('skill_cutin');
    cutinImg.src = heroUrl;
    cutinGhost.src = heroUrl;
    cutinBg.style.backgroundImage = cutinRes?.bgUrl ? `url("${cutinRes.bgUrl}")` : 'none';
    cutinPhase.textContent = phaseTitles[item.skill.phase] || 'SPECIAL SKILL';
    cutinChar.textContent = `${item.side === 'player' ? '我方' : '敵方'} · ${item.char.enName} ${item.char.name}`;
    cutinName.textContent = `【${item.skill.name}】`;
    cutinDesc.textContent = item.skill.desc;

    skillCutin.className = 'skill-cutin hidden';
    void skillCutin.offsetWidth;
    skillCutin.className = `skill-cutin cutin-phase-${item.skill.phase || 'atk'} cutin-side-${item.side}`;
    await sleep(1420);
    skillCutin.className = 'skill-cutin hidden';
    await sleep(90);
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

  if (res.triggeredSkills.length) await playSkillCutins(res.triggeredSkills);

  // Reveal BOTH Player's and Enemy's exact played parchment cards face-up on the duel table!
  const pUsed = res.atkSide === 'player' ? res.atkUsed : res.defUsed;
  const eUsed = res.atkSide === 'enemy' ? res.atkUsed : res.defUsed;
  playerTableCards.innerHTML = '';
  enemyTableCards.innerHTML = '';
  if (pUsed.length) pUsed.forEach((f) => playerTableCards.appendChild(makeActionCardEl(f, true, true)));
  else playerTableCards.innerHTML = '<span class="table-empty">未出牌</span>';
  if (eUsed.length) eUsed.forEach((f) => enemyTableCards.appendChild(makeActionCardEl(f, true, true)));
  else enemyTableCards.innerHTML = '<span class="table-empty">未出牌</span>';
  playerStatLive.textContent = res.atkSide === 'player' ? `⚔ ATK ${res.atkTotal}` : `⛨ DEF ${res.defTotal}`;
  enemyStatLive.textContent = res.atkSide === 'enemy' ? `⚔ ATK ${res.atkTotal}` : `⛨ DEF ${res.defTotal}`;

  const atkEl = res.atkSide === 'player' ? standeePlayer : standeeEnemy;
  const defEl = res.defSide === 'player' ? standeePlayer : standeeEnemy;
  if (res.attackActive) {
    // Authentic StandChara Attack Close-Up Slide-In Portrait + Standee Forward Lunge!
    playAttackCloseup(res.atkSide, res.atkChar);
    atkEl.classList.add(res.atkSide === 'player' ? 'lunge-right' : 'lunge-left');
    setTimeout(() => atkEl.classList.remove('lunge-right', 'lunge-left'), 480);
    await sleep(340);
  }

  diceAtkLabel.textContent = `⬛ ${res.atkChar.name} ATK ${res.atkTotal}`;
  diceDefLabel.textContent = `⬜ ${res.defChar.name} DEF ${res.defTotal}`;
  diceOverlay.classList.remove('hidden');
  btnDiceNext.disabled = true;
  btnDiceSkip.classList.toggle('hidden', !res.attackActive);

  const extra = [];
  if (res.lifestealHeal > 0) extra.push(`♥ ${res.atkChar.name} 吸血 +${res.lifestealHeal} HP`);
  if (res.counterDmg > 0) extra.push(`⚡ ${res.defChar.name} 反擊 ${res.counterDmg} 點直傷`);
  if (res.defKo) extra.push(`☠ ${res.defChar.name} 陣亡！`);
  if (res.atkKo) extra.push(`☠ ${res.atkChar.name} 反傷陣亡！`);
  diceNotes.textContent = [...extra, ...res.notes].slice(0, 3).join(' ｜ ');

  if (!res.attackActive) {
    dice3d.stop();
    diceResult.textContent = `${res.atkChar.name} 本回放棄攻擊（0 攻骰）`;
    btnDiceNext.disabled = false;
    animating = false;
    return;
  }

  diceResult.textContent = '⬛ 黑劍攻骰與 ⬜ 白盾防骰高空拋擲中…';
  audio.sfx('dice_roll');

  let landedHits = 0;

  // Launch Authentic 4-Stage Official-Textured Unlight 3D Dice Choreography!
  dice3d.roll({
    atkSide: res.atkSide,
    atkDice: res.atkDice,
    defDice: res.defDice,
    onBounce: () => {
      audio.sfx('dice_clatter');
    },
    onGatherReady: ({ atkHits, defBlocks }) => {
      diceAtkLabel.textContent = `⬛ ${res.atkChar.name} ATK ${res.atkTotal} → ⚔ ${atkHits} 命中`;
      diceDefLabel.textContent = `⬜ ${res.defChar.name} DEF ${res.defTotal} → ⛨ ${defBlocks} 防禦`;
      diceResult.textContent = `⚔ 命中 ${atkHits} vs ⛨ 防禦 ${defBlocks} — 雙列對陣抵銷！`;
      audio.sfx('move_clash');
    },
    onPairClash: (pairNum, totalPairs) => {
      audio.sfx('dice_clash');
      diceResult.textContent = `⛨ 劍盾對撞抵銷中（${pairNum} / ${totalPairs}）…`;
      defEl.classList.add('guard-flash');
      triggerStandeeVfx(res.defSide, 'guard');
      setTimeout(() => defEl.classList.remove('guard-flash'), 180);
    },
    onSingleHit: (hitIdx, totalUnblocked) => {
      landedHits = hitIdx;
      const isGun = RANGES[engine.range]?.weapon === 'gun';
      audio.sfx(isGun ? 'dice_strike_gun' : 'dice_strike');
      defEl.classList.remove('hit-shake');
      void defEl.offsetWidth;
      defEl.classList.add('hit-shake');
      triggerStandeeVfx(res.defSide, 'slash');
      showStandeeFloat(res.defSide, `-${hitIdx}`);
      diceResult.textContent = `⚔ 貫穿斬擊！（${hitIdx} / ${totalUnblocked} 淨命中）`;
      setTimeout(() => defEl.classList.remove('hit-shake'), 320);
    },
    onClashImpact: () => {
      diceAtkLabel.textContent = `⬛ ${res.atkChar.name} ATK ${res.atkTotal} → ⚔ ${res.atkHits} 命中`;
      diceDefLabel.textContent = `⬜ ${res.defChar.name} DEF ${res.defTotal} → ⛨ ${res.defBlocks} 防禦`;
      diceResult.textContent = res.totalDmgToDef > 0
        ? `⚔ 命中 ${res.atkHits} － ⛨ 防禦 ${res.defBlocks}${res.directDealt ? ` ＋ 直傷 ${res.directDealt}` : ''} ⇒ 造成 ${res.totalDmgToDef} 點傷害！`
        : `⛨ 完美格擋！（命中 ${res.atkHits} vs 防禦 ${res.defBlocks}，0 傷害）`;

      if (res.totalDmgToDef > 0) {
        if (res.defKo) audio.sfx('char_ko');
        else if (landedHits === 0) audio.sfx('dice_hit');
        defEl.classList.add('hit-shake');
        if (landedHits === 0 || res.directDealt > 0) {
          triggerStandeeVfx(res.defSide, 'slash');
          showStandeeFloat(res.defSide, `-${res.totalDmgToDef}`);
        }
        setTimeout(() => defEl.classList.remove('hit-shake'), 420);
      } else {
        audio.sfx('dice_block');
        triggerStandeeVfx(res.defSide, 'guard');
        showStandeeFloat(res.defSide, 'BLOCK', 'block');
      }
      if (res.lifestealHeal > 0) {
        audio.sfx('heal');
        showStandeeFloat(res.atkSide, `+${res.lifestealHeal}`, 'heal');
      }
      if (res.counterDmg > 0) {
        triggerStandeeVfx(res.atkSide, 'slash');
        showStandeeFloat(res.atkSide, `-${res.counterDmg}`);
      }

      renderTopMedallions(topTeamPlayer, 'player');
      renderTopMedallions(topTeamEnemy, 'enemy');
      renderFighterWing(playerPanel, 'player', []);
      renderFighterWing(enemyPanel, 'enemy', []);
      renderCombatLog();
    },
    onSettled: () => {
      btnDiceSkip.classList.add('hidden');
      btnDiceNext.disabled = false;
      animating = false;
    },
  });
}

btnDiceSkip.onclick = () => {
  dice3d.skipToEnd();
};

btnDiceNext.onclick = () => {
  if (animating) return;
  audio.unlock();
  audio.sfx('card_draw');
  dice3d.stop();
  diceOverlay.classList.add('hidden');
  engine.advanceAfterClash();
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
      <img data-card-char="${ch.id}" src="${getCardArtUrl(ch)}" alt="${ch.name}" />
      <div class="switch-card-info">
        <div style="font-weight:900;color:#ffe29a">${ch.name}</div>
        <div style="color:#b6ab9a">HP ${ch.hp}/${ch.maxHp} · ATK ${ch.atk}</div>
      </div>`;
    card.onclick = () => {
      audio.unlock();
      audio.sfx('card_place');
      switchModal.classList.add('hidden');
      if (mode === 'ko_replace') engine.chooseReplacement(idx);
      else engine.setMoveIntent('switch', idx);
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
  dice3d.stop();
  duelScreen.classList.add('hidden');
  lobbyScreen.classList.remove('hidden');
  audio.playTrack('lobby');
  syncAudioUI();
  renderLobby();
};

const toggleMute = () => { audio.unlock(); audio.toggleMute(); syncAudioUI(); };
$('btn-lobby-mute').onclick = toggleMute;
$('btn-duel-mute').onclick = toggleMute;

const cycleTrack = () => { audio.unlock(); audio.cycleTrack(); syncAudioUI(); };
$('btn-lobby-track').onclick = cycleTrack;
$('btn-duel-track').onclick = cycleTrack;

$('btn-tarot-flip').onclick = () => {
  audio.unlock();
  audio.sfx('tarot_flip');
  tarotCard3d.classList.toggle('flipped');
};
$('btn-tarot-close').onclick = () => cardModal.classList.add('hidden');
cardModal.onclick = (e) => { if (e.target === cardModal) cardModal.classList.add('hidden'); };

$('btn-lobby-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-duel-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-rules-close').onclick = () => rulesModal.classList.add('hidden');

syncAudioUI();
renderLobby();
bootOfficialAssets();
// Queue official Mansion Lobby BGM (ulbgm02.mp3) so it fades in immediately upon first user interaction!
audio.playTrack('lobby');
