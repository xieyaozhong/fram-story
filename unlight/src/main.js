import {
  CARD_LEVEL_LABELS, CARD_LEVEL_ORDER, CARD_TYPES, CHARACTERS, CHAR_MAP,
  OFFICIAL_ASSETS, OFFICIAL_CARD_STATS, QUESTS, RANGES, SQUAD_PRESETS, STATUS_INFO,
  getCharCardLevels, getCharCardSwf, resolveCharLevel,
} from './data.js';
import { OFFICIAL_WORLD_SWF, WEAPONS, WEAPON_MAP, QUEST_MAPS, GACHA_POOLS, getUnitPawnSwf, performDarkroomRoll } from './worldData.js';
import { UnlightEngine, activeFace } from './engine.js';
import { UnlightAudio } from './audio.js';
import { SYMBOL_SVG, CHARACTER_LORE, renderReqPips } from './cardArt.js';
import { UnlightDice3D } from './dice3d.js';
import { loadSwfCard, loadSwfStandee, loadSwfCutin, loadSwfPrimary, loadSwfAll, loadSwfWeaponArt, loadSwfDarkroomAssets } from './swfPlayer.js';

const SAVE_KEY = 'unlight_tribute_save_v1';
const STARTER_WEAPONS = ['w_demon_dagger', 'w_demon_bullet', 'w_silver_ring', 'w_hero_blade'];

const audio = new UnlightAudio();
const engine = new UnlightEngine();

let save = loadSave();
function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
    const owned = Array.isArray(raw.ownedWeapons) && raw.ownedWeapons.length
      ? [...new Set([...STARTER_WEAPONS, ...raw.ownedWeapons])]
      : [...STARTER_WEAPONS];
    return {
      cleared: Array.isArray(raw.cleared) ? raw.cleared : [],
      deck: Array.isArray(raw.deck) && raw.deck.length === 3 ? raw.deck : ['stacia', 'rosso', 'walken'],
      questId: raw.questId || 'q6',
      tickets: typeof raw.tickets === 'number' ? raw.tickets : 5,
      fragments: typeof raw.fragments === 'number' ? raw.fragments : 0,
      ownedWeapons: owned,
      equippedWeapons: raw.equippedWeapons && typeof raw.equippedWeapons === 'object' ? raw.equippedWeapons : {},
      rareTiers: raw.rareTiers && typeof raw.rareTiers === 'object' ? raw.rareTiers : {},
      selectedLevels: raw.selectedLevels && typeof raw.selectedLevels === 'object' ? raw.selectedLevels : {},
      mapProgress: raw.mapProgress && typeof raw.mapProgress === 'object' ? raw.mapProgress : {},
      gachaLog: Array.isArray(raw.gachaLog) ? raw.gachaLog.slice(0, 16) : [],
      mapLog: Array.isArray(raw.mapLog) ? raw.mapLog.slice(0, 14) : ['歡迎來到 HexRealm！點選發光的相鄰等角地格展開聖域探索。'],
    };
  } catch {
    return {
      cleared: [],
      deck: ['stacia', 'rosso', 'walken'],
      questId: 'q6',
      tickets: 5,
      fragments: 0,
      ownedWeapons: [...STARTER_WEAPONS],
      equippedWeapons: {},
      rareTiers: {},
      selectedLevels: {},
      mapProgress: {},
      gachaLog: [],
      mapLog: ['歡迎來到 HexRealm！點選發光的相鄰等角地格展開聖域探索。'],
    };
  }
}
function persistSave() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch {}
}

let activeTab = 'deck'; // deck | map | gacha
let inspectedId = save.deck[0] || 'stacia';
let globalLevelHighlight = null; // last clicked global level pill (e.g. 'R3')
let rosterEraFilter = 'all'; // all | 1-20 | 21-40 | 41-60 | 61-77 | deck
let rosterSearchQuery = '';
let modalCharId = null;
let modalLevel = 'L5';
let activeMapRegionId = save.questId && QUEST_MAPS.some((m) => m.id === save.questId) ? save.questId : 'q1';
let selectedMapNodeId = null;
let activeMapEncounter = null; // { regionId, node } when battling from Quest Map
let gachaRolling = false;
let animating = false;
let lastFlippedUid = null;

const $ = (id) => document.getElementById(id);
const lobbyScreen = $('lobby-screen');
const duelScreen = $('duel-screen');

// Lobby Tabs & Wallet
const viewDeck = $('view-deck');
const viewMap = $('view-map');
const viewGacha = $('view-gacha');
const walletTickets = $('wallet-tickets');
const walletFrags = $('wallet-frags');

// Deck & Armory DOM
const presetRow = $('preset-row');
const selectedStrip = $('selected-strip');
const rosterSearchInput = $('roster-search');
const eraTabs = $('era-tabs');
const rosterCountLbl = $('roster-count-lbl');
const globalLevelBar = $('global-level-bar');
const rosterGrid = $('roster-grid');
const charInspector = $('char-inspector');
const armoryCounter = $('armory-counter');
const armoryTargetBox = $('armory-target-box');
const armoryGrid = $('armory-grid');

// HexRealm Map DOM
const regionBar = $('region-bar');
const hexrealmStage = $('hexrealm-stage');
const mapEdgesSvg = $('map-edges-svg');
const mapNodesLayer = $('map-nodes-layer');
const mapPawn = $('map-pawn');
const mapPawnImg = $('map-pawn-img');
const mapToast = $('map-toast');
const mapRegionTitle = $('map-region-title');
const mapProgressBadge = $('map-progress-badge');
const mapRegionSub = $('map-region-sub');
const mapNodeCard = $('map-node-card');
const mapSquadMini = $('map-squad-mini');
const mapLogEl = $('map-log');

// Darkroom Gacha DOM
const darkroomStage = $('darkroom-stage');
const officialTicketImg = $('official-ticket-img');
const darkroomButlerImg = $('darkroom-butler-img');
const butlerSpeech = $('butler-speech');
const gachaTicketsLbl = $('gacha-tickets-lbl');
const gachaFragsLbl = $('gacha-frags-lbl');
const gachaCardsStage = $('gacha-cards-stage');
const darkroomHint = $('darkroom-hint');
const gachaPoolsRow = $('gacha-pools-row');
const gachaHistoryEl = $('gacha-history');

// Authentic Original Unlight Duel DOM
const duelQuestName = $('duel-quest-name');
const duelTurn = $('duel-turn');
const duelDeck = $('duel-deck');
const topTeamPlayer = $('top-team-player');
const topTeamEnemy = $('top-team-enemy');
const rangeTrack = $('range-track');
const playerPanel = $('player-panel');
const enemyPanel = $('enemy-panel');
const playerSkillsBox = $('player-skills-box');
const enemySkillsBox = $('enemy-skills-box');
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
const resultLoot = $('result-loot');
const btnResultNext = $('btn-result-next');

const rulesModal = $('rules-modal');
const cardModal = $('card-modal');
const tarotCard3d = $('tarot-card-3d');
const tarotFront = $('tarot-front');
const tarotBack = $('tarot-back');

// ==================== OFFICIAL CC BY-ND 4.0 RUNTIME SWF ASSET CACHES ====================
const officialCardUrls = new Map();    // `${charId}:${level}` -> ObjectURL (ccXX_*.swf / *sgaeogiar.swf)
const officialCardLoading = new Map(); // `${charId}:${level}` -> Promise<string|null>
const officialStandees = new Map();    // charId -> { standUrl, upUrl, shadowUrl }
const officialCutins = new Map();      // swfUrl -> { fgUrl, bgUrl }
const officialActionUrls = new Map();  // cardType -> ObjectURL (ac*.swf)
const officialBgUrls = new Map();      // swfUrl -> ObjectURL (bg_btl*a.swf)
const officialLandUrls = new Map();    // landKey -> ObjectURL (land_*.swf)
const officialPawnUrls = new Map();    // officialNo -> ObjectURL (unit_charaXX.swf)
const officialWeaponUrls = new Map();  // weaponId -> ObjectURL (item_*.swf vector/bitmap!)
const officialWeaponLoading = new Map(); // weaponId -> Promise<string|null>
let officialGachaCardBacks = [];       // [silverUrl, violetUrl] from gacha_card.swf
let officialDarkroom = null;           // { bgMain, bgTrim, ticketStock, butler, bronze, silver, gold }

const TRANSPARENT_PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

function updateLiveWeaponImages(wpId, url) {
  if (!url) return;
  document.querySelectorAll(`img[data-weapon-art="${wpId}"]`).forEach((img) => {
    if (img.src !== url) img.src = url;
  });
  document.querySelectorAll(`[data-weapon-box="${wpId}"]`).forEach((box) => {
    const existing = box.querySelector('img');
    if (existing) {
      if (existing.src !== url) existing.src = url;
    } else {
      const wp = WEAPON_MAP[wpId];
      box.innerHTML = `<img data-weapon-art="${wpId}" src="${url}" alt="${wp?.name || ''}" />`;
    }
  });
  document.querySelectorAll(`span[data-weapon-fallback="${wpId}"]`).forEach((sp) => {
    const wp = WEAPON_MAP[wpId];
    const img = document.createElement('img');
    img.className = sp.dataset.wpCls || 'wp-mini-icon';
    img.dataset.weaponArt = wpId;
    img.src = url;
    img.alt = wp?.name || '';
    sp.replaceWith(img);
  });
}

async function ensureWeaponArt(wpOrId) {
  const wp = typeof wpOrId === 'string' ? WEAPON_MAP[wpOrId] : wpOrId;
  if (!wp?.swf) return null;
  if (officialWeaponUrls.has(wp.id)) return officialWeaponUrls.get(wp.id);
  if (officialWeaponLoading.has(wp.id)) return officialWeaponLoading.get(wp.id);
  const job = loadSwfWeaponArt(wp.swf, 200)
    .then((url) => {
      if (url) {
        officialWeaponUrls.set(wp.id, url);
        updateLiveWeaponImages(wp.id, url);
      }
      officialWeaponLoading.delete(wp.id);
      return url;
    })
    .catch(() => {
      officialWeaponLoading.delete(wp.id);
      return null;
    });
  officialWeaponLoading.set(wp.id, job);
  return job;
}

// Viewport IntersectionObservers so scrolling through all 77 characters & 82 weapons decodes SWFs lazily with 0 stutter!
const lazyCardObserver = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const img = entry.target;
      lazyCardObserver.unobserve(img);
      const cid = img.dataset.cardChar;
      const lv = img.dataset.cardLv;
      if (cid) ensureCardArt(cid, lv);
    }
  }, { rootMargin: '260px' })
  : null;

const lazyWeaponObserver = typeof IntersectionObserver !== 'undefined'
  ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const box = entry.target;
      lazyWeaponObserver.unobserve(box);
      const wid = box.dataset.weaponBox;
      if (wid) ensureWeaponArt(wid);
    }
  }, { rootMargin: '260px' })
  : null;

function getWeaponArtHtml(wp, cls = 'wp-mini-icon') {
  if (!wp) return '';
  const url = officialWeaponUrls.get(wp.id);
  if (url) return `<img class="${cls}" data-weapon-art="${wp.id}" src="${url}" alt="${wp.name}" />`;
  ensureWeaponArt(wp);
  return `<span data-weapon-fallback="${wp.id}" data-wp-cls="${cls}">${wp.icon}</span>`;
}

function getSelectedCardLevel(ch) {
  if (!ch) return 'L5';
  const id = typeof ch === 'string' ? ch : ch.id;
  const saved = save.selectedLevels?.[id];
  if (saved) return resolveCharLevel(id, saved);
  const tier = save.rareTiers?.[id] || 0;
  return resolveCharLevel(id, tier > 0 ? `R${tier}` : 'L5');
}

function getCardLevelClass(lv) {
  if (!lv) return 'lv-normal';
  if (lv === 'N1') return 'lv-rebirth';
  if (lv.startsWith('R')) return 'lv-rare';
  return 'lv-normal';
}

function formatLevelBadge(lv) {
  if (!lv) return 'L5';
  return lv === 'N1' ? '✦ 復活' : (CARD_LEVEL_LABELS[lv] || lv);
}

async function ensureCardArt(charIdOrObj, wantedLevel = null) {
  const ch = typeof charIdOrObj === 'string' ? CHAR_MAP[charIdOrObj] : charIdOrObj;
  if (!ch) return null;
  const lv = resolveCharLevel(ch, wantedLevel || ch.cardLevel || getSelectedCardLevel(ch));
  const key = `${ch.id}:${lv}`;
  if (officialCardUrls.has(key)) return officialCardUrls.get(key);
  if (officialCardLoading.has(key)) return officialCardLoading.get(key);
  const swf = getCharCardSwf(ch, lv);
  if (!swf) return null;
  const job = loadSwfCard(swf)
    .then((url) => {
      if (url) {
        officialCardUrls.set(key, url);
        updateLiveCardImages();
      }
      officialCardLoading.delete(key);
      return url;
    })
    .catch(() => {
      officialCardLoading.delete(key);
      return null;
    });
  officialCardLoading.set(key, job);
  return job;
}

function preloadCharAllLevels(ch) {
  if (!ch) return;
  for (const lv of getCharCardLevels(ch)) {
    ensureCardArt(ch, lv);
  }
}

function getCardArtUrl(ch, levelOverride = null) {
  if (!ch) return '';
  const lv = resolveCharLevel(ch, levelOverride || ch.cardLevel || getSelectedCardLevel(ch));
  const key = `${ch.id}:${lv}`;
  const exact = officialCardUrls.get(key);
  if (exact) return exact;
  ensureCardArt(ch, lv);
  return officialCardUrls.get(`${ch.id}:L5`) || ch.portrait;
}

function getDisplayLevel(ch) {
  const lv = getSelectedCardLevel(ch);
  return lv === 'N1' ? '復活' : lv;
}

function setCharCardLevel(charId, levelKey) {
  const ch = CHAR_MAP[charId];
  if (!ch) return;
  const lv = resolveCharLevel(ch, levelKey);
  save.selectedLevels[ch.id] = lv;
  globalLevelHighlight = null;
  persistSave();
  ensureCardArt(ch, lv);
  renderLobby();
}

function setAllCharsCardLevel(levelKey) {
  globalLevelHighlight = levelKey;
  for (const ch of CHARACTERS) {
    const lv = resolveCharLevel(ch, levelKey);
    save.selectedLevels[ch.id] = lv;
  }
  persistSave();
  // Eagerly decode active squad + currently visible cards (lazyCardObserver handles the rest on scroll!)
  for (const cid of save.deck) {
    const ch = CHAR_MAP[cid];
    if (ch) ensureCardArt(ch, save.selectedLevels[ch.id]);
  }
  renderLobby();
}

function getCharDisplayStats(ch) {
  const tier = save.rareTiers[ch.id] || 0;
  const wpId = save.equippedWeapons[ch.id];
  const wp = wpId ? WEAPON_MAP[wpId] : null;
  const hp = ch.maxHp + Math.ceil(tier / 2) + (wp?.hpBonus || 0);
  const atk = ch.atk + Math.floor((tier + 1) / 2);
  const def = ch.def + Math.floor(tier / 2);
  return { hp, atk, def, tier, wp };
}

async function ensureStandee(ch) {
  if (!ch?.officialStand) return null;
  if (officialStandees.has(ch.id)) return officialStandees.get(ch.id);
  try {
    const res = await loadSwfStandee(ch.officialStand);
    if (res) officialStandees.set(ch.id, res);
    return res;
  } catch { return null; }
}

async function ensureCutin(swfUrl) {
  if (!swfUrl) return null;
  if (officialCutins.has(swfUrl)) return officialCutins.get(swfUrl);
  try {
    const res = await loadSwfCutin(swfUrl);
    if (res) officialCutins.set(swfUrl, res);
    return res;
  } catch { return null; }
}

async function ensureUnitPawn(officialNo) {
  if (!officialNo) return null;
  if (officialPawnUrls.has(officialNo)) return officialPawnUrls.get(officialNo);
  const swf = getUnitPawnSwf(officialNo);
  if (!swf) return null;
  try {
    const url = await loadSwfPrimary(swf);
    if (url) officialPawnUrls.set(officialNo, url);
    return url;
  } catch { return null; }
}

async function applyOfficialStageBg(bgSwf) {
  const url = bgSwf || OFFICIAL_ASSETS.freeBgSwf;
  if (!url) return;
  let imgUrl = officialBgUrls.get(url);
  if (!imgUrl) {
    try {
      imgUrl = await loadSwfPrimary(url);
      if (imgUrl) officialBgUrls.set(url, imgUrl);
    } catch { imgUrl = null; }
  }
  if (imgUrl) standeeStage.style.setProperty('--stage-bg', `url("${imgUrl}")`);
}

function updateLiveCardImages() {
  document.querySelectorAll('img[data-card-char]').forEach((img) => {
    const cid = img.dataset.cardChar;
    const ch = CHAR_MAP[cid];
    if (!ch) return;
    const lv = resolveCharLevel(ch, img.dataset.cardLv || getSelectedCardLevel(ch));
    const url = officialCardUrls.get(`${cid}:${lv}`);
    if (url && img.src !== url) img.src = url;
  });
}

async function bootOfficialAssets() {
  const acJobs = Object.entries(OFFICIAL_ASSETS.actionCards).map(async ([type, swf]) => {
    try { const url = await loadSwfPrimary(swf); if (url) officialActionUrls.set(type, url); } catch {}
  });
  // Eagerly decode active squad + first 18 roster characters; lazyCardObserver decodes all 77 on scroll with zero lag!
  const eagerCharIds = new Set([...save.deck, inspectedId, ...CHARACTERS.slice(0, 18).map((c) => c.id)]);
  const ccJobs = [...eagerCharIds].map((id) => CHAR_MAP[id]).filter(Boolean).map((ch) => ensureCardArt(ch, getSelectedCardLevel(ch)));
  const mapBgJob = loadSwfPrimary(OFFICIAL_WORLD_SWF.worldMap).then((url) => {
    if (url) hexrealmStage.style.setProperty('--hexrealm-bg', `url("${url}")`);
  }).catch(() => {});
  const gachaBgJob = loadSwfDarkroomAssets(OFFICIAL_WORLD_SWF.gachaBg).then((dr) => {
    officialDarkroom = dr;
    if (dr.bgMain) darkroomStage.style.setProperty('--darkroom-bg', `url("${dr.bgMain}")`);
    if (dr.ticketStock && officialTicketImg) officialTicketImg.src = dr.ticketStock;
    if (dr.butler && darkroomButlerImg) darkroomButlerImg.src = dr.butler;
    if (activeTab === 'gacha') renderDarkroomPools();
  }).catch(() => {});
  const gachaCardsJob = loadSwfAll(OFFICIAL_WORLD_SWF.gachaCard).then((list) => {
    officialGachaCardBacks = list.map((x) => x.url).filter(Boolean);
    if (activeTab === 'gacha' && !gachaRolling) renderDarkroomIdleCards();
  }).catch(() => {});
  const landJobs = Object.entries(OFFICIAL_WORLD_SWF.lands).map(async ([k, swf]) => {
    try { const url = await loadSwfPrimary(swf); if (url) officialLandUrls.set(k, url); } catch {}
  });
  // Eagerly decode starter/owned/squad weapons + top 14 armory weapons; lazyWeaponObserver decodes all 82 on scroll!
  const eagerWpIds = new Set([
    ...save.ownedWeapons,
    ...Object.values(save.equippedWeapons),
    ...save.deck.map((id) => `wp_${id}`),
    `wp_${inspectedId}`,
    ...WEAPONS.slice(0, 14).map((w) => w.id),
  ]);
  const weaponJobs = [...eagerWpIds].map((id) => WEAPON_MAP[id]).filter(Boolean).map((wp) => ensureWeaponArt(wp));

  await Promise.all([...acJobs, ...ccJobs, mapBgJob, gachaBgJob, gachaCardsJob, ...landJobs, ...weaponJobs]);
  updateLiveCardImages();
  if (activeTab === 'deck') renderLobby();
  if (activeTab === 'map') renderQuestMap();
  if (activeTab === 'gacha' && !gachaRolling) renderDarkroom();
  if (!duelScreen.classList.contains('hidden')) renderDuel();
}

async function preloadDuelOfficialAssets(quest) {
  const pAct = engine.activeChar('player');
  const eAct = engine.activeChar('enemy');
  const fighters = [...engine.sides.player.team, ...engine.sides.enemy.team];

  // Priority 1: Stage BG + BOTH active fighters' cards & standees FIRST (instant visual readiness!)
  const prio1 = [applyOfficialStageBg(quest?.bgSwf || OFFICIAL_ASSETS.freeBgSwf)];
  for (const act of [pAct, eAct]) {
    if (!act) continue;
    prio1.push(ensureCardArt(act, act.cardLevel));
    prio1.push(ensureStandee(act).then(() => { if (!duelScreen.classList.contains('hidden')) syncActiveStandees(); }));
  }
  await Promise.all(prio1);
  if (!duelScreen.classList.contains('hidden')) {
    syncActiveStandees();
    updateLiveCardImages();
  }

  // Priority 2: Bench fighters' cards & standees + active fighters' cut-ins
  const prio2 = [];
  for (const f of fighters) {
    if (f !== pAct && f !== eAct) {
      prio2.push(ensureCardArt(f, f.cardLevel));
      prio2.push(ensureStandee(f));
    }
  }
  for (const act of [pAct, eAct]) {
    if (act?.officialCutins) act.officialCutins.forEach((swf) => prio2.push(ensureCutin(swf)));
  }
  await Promise.all(prio2);

  // Priority 3: Bench fighters' cut-ins in background
  for (const f of fighters) {
    if (f !== pAct && f !== eAct && f.officialCutins) {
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
  attackCloseupImg.src = st?.upUrl || getCardArtUrl(ch);
  attackCloseupTag.textContent = `${ch.name} · ATTACK!`;
  attackCloseup.className = `attack-closeup side-${side}`;
  void attackCloseup.offsetWidth;
  audio.sfx('attack_up');
  setTimeout(() => { attackCloseup.classList.add('hidden'); }, 960);
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

function syncAudioUI() {
  $('btn-lobby-mute').textContent = audio.muted ? '🔇' : '🔊';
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

function syncWalletUI() {
  walletTickets.textContent = `🎫 ${save.tickets}`;
  walletFrags.textContent = `💎 ${save.fragments}`;
  if (gachaTicketsLbl) gachaTicketsLbl.textContent = String(save.tickets);
  if (gachaFragsLbl) gachaFragsLbl.textContent = `💎 記憶碎片：${save.fragments}`;
  const exBtn = $('btn-frag-exchange');
  if (exBtn) exBtn.disabled = save.fragments < 8;
}

function ensureLobbyMusic() {
  audio.unlock();
  if (!lobbyScreen.classList.contains('hidden')) {
    const want = activeTab === 'gacha' ? 'gacha' : 'lobby';
    if (!audio.playing || (audio.currentTrack !== want && (audio.currentTrack === 'lobby' || audio.currentTrack === 'gacha'))) {
      audio.playTrack(want);
      syncAudioUI();
    }
  }
}

function switchLobbyTab(tab) {
  activeTab = tab;
  document.querySelectorAll('.m-tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  viewDeck.classList.toggle('hidden', tab !== 'deck');
  viewMap.classList.toggle('hidden', tab !== 'map');
  viewGacha.classList.toggle('hidden', tab !== 'gacha');
  audio.unlock();
  audio.sfx('click');
  if (tab === 'gacha') {
    audio.playTrack('gacha');
    syncAudioUI();
    renderDarkroom();
  } else {
    if (audio.currentTrack === 'gacha') { audio.playTrack('lobby'); syncAudioUI(); }
    if (tab === 'map') renderQuestMap();
    else renderLobby();
  }
}

function renderTarotCardContent() {
  const ch = CHAR_MAP[modalCharId] || CHARACTERS[0];
  const lv = resolveCharLevel(ch, modalLevel);
  modalLevel = lv;
  const lore = CHARACTER_LORE[ch.id] || { era: '星幽界', archetype: ch.title, lore: ch.quote };
  const st = getCharDisplayStats(ch);
  const offStats = OFFICIAL_CARD_STATS[ch.id]?.[lv];
  const dispHp = offStats ? offStats[0] : st.hp;
  const dispAtk = offStats ? offStats[1] : st.atk;
  const dispDef = offStats ? offStats[2] : st.def;
  const lvCls = getCardLevelClass(lv);
  const lvBadge = formatLevelBadge(lv);
  const lvTypeTxt = lv === 'N1' ? '原版復活卡' : (lv.startsWith('R') ? '原版稀有卡' : '原版角色卡');

  tarotFront.className = `tarot-face tarot-front ${lvCls}`;
  tarotBack.className = `tarot-face tarot-back ${lvCls}`;
  tarotFront.innerHTML = `
    <div class="tf-art">
      <img data-card-char="${ch.id}" data-card-lv="${lv}" src="${getCardArtUrl(ch, lv)}" alt="${ch.name} ${lv}" />
      <div class="tf-top-bar">
        <span class="tf-crest">⚜ ${lvBadge}</span>
        <span class="tf-hp-gem">♥ HP ${dispHp}</span>
      </div>
      <div class="tf-name-overlay">
        <div class="tf-en">${ch.enName} · ${lvTypeTxt}</div>
        <div class="tf-zh">${ch.name}</div>
        <div class="tf-sub">${ch.title} · ${lore.archetype}${st.wp ? ` ｜ ${st.wp.name}` : ''}</div>
      </div>
    </div>
    <div class="tf-plaque">
      <div class="tf-stats-row">
        <span style="color:#ff9ba3">⚔ ATK ${dispAtk}</span>
        <span style="color:#8cd8ff">⛨ DEF ${dispDef}</span>
      </div>
      <div class="tf-skills-mini">
        ${ch.skills.map((sk) => `<div class="tf-sk-pill"><strong>【${sk.name}】</strong> ${sk.reqLabel}</div>`).join('')}
      </div>
    </div>`;

  tarotBack.innerHTML = `
    <div>
      <div class="tb-ornament">⚜ ${ch.enName} (${lvBadge}) ⚜</div>
      <div class="tb-era">${lore.era}</div>
      <div class="tb-lore">${lore.lore}</div>
      <div class="tb-skill-list">
        ${ch.skills.map((sk) => `<div class="tb-sk-item"><strong>【${sk.name}】</strong>(${sk.reqLabel})：${sk.desc}</div>`).join('')}
      </div>
    </div>
    <div class="tb-quote">${ch.quote}</div>`;

  const avail = getCharCardLevels(ch);
  const strip = $('modal-level-strip');
  if (strip) {
    let html = '<span class="glb-label">原版等級卡畫：</span>';
    avail.forEach((k, idx) => {
      if (idx > 0 && ((k === 'R1') || (k === 'N1'))) html += '<span class="lv-sep"></span>';
      html += `<button type="button" class="lv-pill ${getCardLevelClass(k)} ${k === lv ? 'active' : ''}" data-modal-lv="${k}">${CARD_LEVEL_LABELS[k] || k}</button>`;
    });
    strip.innerHTML = html;
    strip.querySelectorAll('[data-modal-lv]').forEach((b) => {
      b.onclick = () => {
        audio.unlock();
        audio.sfx('card_flip');
        modalLevel = b.dataset.modalLv;
        tarotCard3d.classList.remove('flipped');
        renderTarotCardContent();
      };
    });
  }

  const applyBtn = $('btn-tarot-apply');
  if (applyBtn) {
    const isCurrent = getSelectedCardLevel(ch) === lv;
    applyBtn.textContent = isCurrent ? `✓ 目前出戰卡面 (${lvBadge})` : `✦ 設為出戰卡面 (${lvBadge})`;
    applyBtn.disabled = isCurrent;
  }
}

function openTarotCardModal(charId, levelOverride = null) {
  const ch = CHAR_MAP[charId] || CHARACTERS[0];
  modalCharId = ch.id;
  modalLevel = resolveCharLevel(ch, levelOverride || getSelectedCardLevel(ch));
  tarotCard3d.classList.remove('flipped');
  preloadCharAllLevels(ch);
  renderTarotCardContent();

  audio.unlock();
  audio.sfx('tarot_flip');
  cardModal.classList.remove('hidden');
}

// ==================== TAB 1: DECK BINDER & EXCLUSIVE WEAPON ARMORY ====================
function formatWeaponStatShort(wp) {
  const p = [];
  if (wp.closeAtk) p.push(`近攻+${wp.closeAtk}`);
  if (wp.longAtk) p.push(`遠攻+${wp.longAtk}`);
  if (wp.closeDef) p.push(`近防+${wp.closeDef}`);
  if (wp.longDef) p.push(`遠防+${wp.longDef}`);
  if (wp.hpBonus) p.push(`HP+${wp.hpBonus}`);
  if (wp.movBonus) p.push(`MOV+${wp.movBonus}`);
  if (wp.directBonus) p.push(`直傷+${wp.directBonus}`);
  return p.join(' ');
}

function renderLobby() {
  syncWalletUI();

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
    slot.style.cursor = ch ? 'pointer' : 'default';
    if (ch) {
      const st = getCharDisplayStats(ch);
      const selLv = getSelectedCardLevel(ch);
      slot.innerHTML = `
        <img data-card-char="${ch.id}" data-card-lv="${selLv}" src="${getCardArtUrl(ch, selLv)}" alt="${ch.name}" />
        <div class="sel-slot-info">
          <div class="sel-slot-name">${i + 1}. ${ch.name} (${formatLevelBadge(selLv)})</div>
          <div class="sel-slot-stat">HP ${st.hp} · ATK ${st.atk} · DEF ${st.def}</div>
          <div class="sel-slot-wp">${st.wp ? `${getWeaponArtHtml(st.wp, 'wp-mini-icon')} <span>${st.wp.name}</span>` : '未裝備專武（點此配備）'}</div>
        </div>`;
      slot.onclick = () => {
        ensureLobbyMusic();
        audio.sfx('click');
        inspectedId = ch.id;
        renderInspector();
        renderArmory();
      };
    } else {
      slot.innerHTML = `<div class="sel-slot-info"><div class="sel-slot-stat">點選下方角色加入第 ${i + 1} 位</div></div>`;
    }
    selectedStrip.appendChild(slot);
  }

  if (globalLevelBar) {
    let gHtml = '<span class="glb-label">🎴 全體切換原版卡圖：</span>';
    CARD_LEVEL_ORDER.forEach((lv, idx) => {
      if (idx === 5 || idx === 10) gHtml += '<span class="lv-sep"></span>';
      gHtml += `<button type="button" class="lv-pill ${getCardLevelClass(lv)} ${globalLevelHighlight === lv ? 'active' : ''}" data-global-lv="${lv}">${CARD_LEVEL_LABELS[lv]}</button>`;
    });
    globalLevelBar.innerHTML = gHtml;
    globalLevelBar.querySelectorAll('[data-global-lv]').forEach((b) => {
      b.onclick = () => {
        ensureLobbyMusic();
        audio.sfx('card_flip');
        setAllCharsCardLevel(b.dataset.globalLv);
      };
    });
  }

  // Filter all 77 characters by era tab & search text!
  const q = rosterSearchQuery.trim().toLowerCase();
  const visibleChars = CHARACTERS.filter((ch) => {
    const no = Number(ch.officialNo) || 0;
    if (rosterEraFilter === '1-20' && (no < 1 || no > 20)) return false;
    if (rosterEraFilter === '21-40' && (no < 21 || no > 40)) return false;
    if (rosterEraFilter === '41-60' && (no < 41 || no > 60)) return false;
    if (rosterEraFilter === '61-77' && (no < 61 || no > 77)) return false;
    if (rosterEraFilter === 'deck' && !save.deck.includes(ch.id)) return false;
    if (q) {
      const hay = `${ch.officialNo} ${ch.name} ${ch.enName} ${ch.title} ${ch.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  if (rosterCountLbl) rosterCountLbl.textContent = `${visibleChars.length} / ${CHARACTERS.length}`;

  rosterGrid.innerHTML = '';
  for (const ch of visibleChars) {
    const selIdx = save.deck.indexOf(ch.id);
    const st = getCharDisplayStats(ch);
    const curLv = getSelectedCardLevel(ch);
    const lvCls = getCardLevelClass(curLv);
    const cachedUrl = officialCardUrls.get(`${ch.id}:${curLv}`);
    const card = document.createElement('div');
    card.className = `roster-card ${lvCls}` + (selIdx >= 0 ? ' selected' : '') + (ch.id === 'stacia' ? ' stacia-featured' : '');
    card.dataset.charId = ch.id;
    card.innerHTML = `
      <span class="roster-badge">${formatLevelBadge(curLv)}</span>
      ${selIdx >= 0 ? `<span class="roster-order">${selIdx + 1}</span>` : ''}
      <span class="roster-hp-gem">${st.wp ? `${st.wp.icon} ` : ''}♥ ${st.hp}</span>
      <img data-card-char="${ch.id}" data-card-lv="${curLv}" src="${cachedUrl || TRANSPARENT_PX}" alt="${ch.name} ${curLv}" />
      <div class="roster-foot">
        <div class="roster-name"><span><b class="roster-num-tag">#${ch.officialNo}</b>${ch.name}</span><span class="roster-stats">${ch.enName}</span></div>
        <div class="roster-stats">ATK ${st.atk} · DEF ${st.def}</div>
      </div>`;
    const cardImg = card.querySelector('img[data-card-char]');
    if (!cachedUrl) {
      if (lazyCardObserver && cardImg) lazyCardObserver.observe(cardImg);
      else ensureCardArt(ch, curLv);
    }
    card.onmouseenter = () => { inspectedId = ch.id; renderInspector(); renderArmory(); };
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
  if (!visibleChars.length) {
    rosterGrid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:30px;color:#b8aa96;font-size:13px">找不到符合條件的角色，請清除搜尋條件試試。</div>';
  }

  renderInspector();
  renderArmory();
  $('btn-start-duel').disabled = save.deck.length < 3;
}

function renderInspector() {
  const ch = CHAR_MAP[inspectedId] || CHARACTERS[0];
  const st = getCharDisplayStats(ch);
  const curLv = getSelectedCardLevel(ch);
  const avail = getCharCardLevels(ch);
  let lvPillsHtml = '<span class="glb-label">切換卡圖：</span>';
  avail.forEach((k, idx) => {
    if (idx > 0 && (k === 'R1' || k === 'N1')) lvPillsHtml += '<span class="lv-sep"></span>';
    lvPillsHtml += `<button type="button" class="lv-pill ${getCardLevelClass(k)} ${k === curLv ? 'active' : ''}" data-char-lv="${k}">${CARD_LEVEL_LABELS[k] || k}</button>`;
  });
  charInspector.innerHTML = `
    <div class="insp-head">
      <div class="insp-name">⚜ ${ch.name} ${formatLevelBadge(curLv)}（${ch.title}）— HP ${st.hp} / ATK ${st.atk} / DEF ${st.def}</div>
      <button type="button" class="preset-btn" id="btn-inspect-card">📖 鑑賞全等級卡畫 (${avail.length}張)</button>
    </div>
    <div class="insp-level-row">${lvPillsHtml}</div>
    <div class="insp-skills">
      ${ch.skills.map((sk) => `<div class="insp-sk"><strong>【${sk.name}】</strong><em>${sk.reqLabel}</em>：${sk.desc}</div>`).join('')}
    </div>`;
  const btn = $('btn-inspect-card');
  if (btn) btn.onclick = () => { ensureLobbyMusic(); openTarotCardModal(ch.id, curLv); };
  charInspector.querySelectorAll('[data-char-lv]').forEach((b) => {
    b.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('card_flip');
      setCharCardLevel(ch.id, b.dataset.charLv);
    };
  });
}

function renderArmory() {
  const ch = CHAR_MAP[inspectedId] || CHARACTERS[0];
  const eqId = save.equippedWeapons[ch.id] || null;
  const eqWp = eqId ? WEAPON_MAP[eqId] : null;
  armoryCounter.textContent = `已收集 ${save.ownedWeapons.length} / ${WEAPONS.length}`;

  const curLv = getSelectedCardLevel(ch);
  armoryTargetBox.innerHTML = `
    <div class="armory-target-info">
      <img data-card-char="${ch.id}" data-card-lv="${curLv}" src="${getCardArtUrl(ch, curLv)}" alt="${ch.name}" />
      <div>
        <div class="armory-target-name">裝備對象：${ch.name} (${formatLevelBadge(curLv)})</div>
        <div class="armory-target-wp">${eqWp ? `已裝備：${getWeaponArtHtml(eqWp, 'wp-mini-icon')} <strong>${eqWp.name}</strong>（${formatWeaponStatShort(eqWp)}）` : '尚未裝備武器 — 點下方原版武器卡立即裝配！'}</div>
      </div>
    </div>
    ${eqWp ? '<button type="button" class="g-btn g-btn-sm g-btn-ghost" id="btn-unequip-wp">卸下</button>' : ''}`;
  const unBtn = $('btn-unequip-wp');
  if (unBtn) {
    unBtn.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('card_flip');
      delete save.equippedWeapons[ch.id];
      persistSave();
      renderLobby();
    };
  }

  // Sort weapons: 1) Matching exclusive weapon for inspected char, 2) Other owned weapons, 3) Locked exclusive weapons
  const sorted = [...WEAPONS].sort((a, b) => {
    const aMatch = a.exclusiveFor === ch.id ? 2 : 0;
    const bMatch = b.exclusiveFor === ch.id ? 2 : 0;
    const aOwned = save.ownedWeapons.includes(a.id) ? 1 : 0;
    const bOwned = save.ownedWeapons.includes(b.id) ? 1 : 0;
    return (bMatch * 3 + bOwned) - (aMatch * 3 + aOwned);
  });

  armoryGrid.innerHTML = '';
  for (const wp of sorted) {
    const owned = save.ownedWeapons.includes(wp.id);
    const isMatch = wp.exclusiveFor === ch.id;
    const canEquip = owned && (!wp.exclusiveFor || isMatch);
    const isEquippedHere = eqId === wp.id;
    const ownerChar = wp.exclusiveFor ? CHAR_MAP[wp.exclusiveFor] : null;

    const card = document.createElement('div');
    card.className = 'wp-card'
      + (isMatch ? ' wp-match' : '')
      + (isEquippedHere ? ' wp-equipped' : '')
      + (!owned ? ' wp-locked' : '');
    card.dataset.weaponId = wp.id;

    let actionHtml = '';
    if (!owned) {
      actionHtml = '<span style="font-size:9.5px;color:#b8ac98">🔒 暗房／地圖取得</span>';
    } else if (isEquippedHere) {
      actionHtml = '<span style="font-size:10px;font-weight:900;color:#6effb0">✓ 裝備中</span>';
    } else if (canEquip) {
      actionHtml = `<button type="button" class="g-btn g-btn-sm ${isMatch ? 'g-btn-crimson' : ''}" data-equip="${wp.id}">裝備</button>`;
    } else if (ownerChar) {
      actionHtml = `<button type="button" class="g-btn g-btn-sm g-btn-ghost" data-switch-owner="${ownerChar.id}">切至${ownerChar.name}</button>`;
    }

    const wpArtUrl = officialWeaponUrls.get(wp.id);
    card.innerHTML = `
      <div class="wp-main-row">
        <div class="wp-art-box" data-weapon-box="${wp.id}">${wpArtUrl ? `<img data-weapon-art="${wp.id}" src="${wpArtUrl}" alt="${wp.name}" />` : `<span style="font-size:22px;opacity:.45">${wp.icon}</span>`}</div>
        <div class="wp-info-col">
          <div class="wp-head">
            <span class="wp-title">${wp.name}</span>
            <span class="wp-rar wp-rar-${wp.rarity}">${wp.rarity}</span>
          </div>
          <div class="wp-stats">${formatWeaponStatShort(wp)}</div>
          <div class="wp-desc">${wp.desc}</div>
        </div>
      </div>
      <div class="wp-foot">
        <span class="wp-owner-tag">${ownerChar ? `★ ${ownerChar.name}專武` : '通用武器'}</span>
        ${actionHtml}
      </div>`;
    const artBox = card.querySelector(`[data-weapon-box="${wp.id}"]`);
    if (!wpArtUrl) {
      if (isMatch || isEquippedHere) ensureWeaponArt(wp);
      else if (lazyWeaponObserver && artBox) lazyWeaponObserver.observe(artBox);
      else ensureWeaponArt(wp);
    }

    const eqBtn = card.querySelector('[data-equip]');
    if (eqBtn) {
      eqBtn.onclick = () => {
        ensureLobbyMusic();
        audio.sfx('card_place');
        save.equippedWeapons[ch.id] = wp.id;
        persistSave();
        renderLobby();
      };
    }
    const swBtn = card.querySelector('[data-switch-owner]');
    if (swBtn) {
      swBtn.onclick = () => {
        ensureLobbyMusic();
        audio.sfx('click');
        inspectedId = swBtn.dataset.switchOwner;
        renderInspector();
        renderArmory();
      };
    }
    armoryGrid.appendChild(card);
  }
}

// ==================== TAB 2: OFFICIAL HEXREALM ISOMETRIC QUEST MAP ====================
function getRegionState(regionId) {
  const reg = QUEST_MAPS.find((m) => m.id === regionId) || QUEST_MAPS[0];
  if (!save.mapProgress[reg.id]) {
    save.mapProgress[reg.id] = { clearedNodes: [reg.nodes[0].id], currentNode: reg.nodes[0].id };
  }
  const st = save.mapProgress[reg.id];
  if (!st.clearedNodes.includes(reg.nodes[0].id)) st.clearedNodes.push(reg.nodes[0].id);
  if (!st.currentNode) st.currentNode = reg.nodes[0].id;
  return { reg, st };
}

function getReachableNodeIds(reg, st) {
  const set = new Set(st.clearedNodes);
  const reach = new Set();
  for (const n of reg.nodes) {
    if (set.has(n.id)) {
      for (const nxt of n.next) {
        if (!set.has(nxt)) reach.add(nxt);
      }
    }
  }
  return reach;
}

function addMapLog(msg) {
  save.mapLog.unshift(msg);
  if (save.mapLog.length > 16) save.mapLog.pop();
  persistSave();
}

let mapToastTimer = null;
function showMapToast(msg) {
  mapToast.textContent = msg;
  mapToast.classList.remove('hidden');
  if (mapToastTimer) clearTimeout(mapToastTimer);
  mapToastTimer = setTimeout(() => mapToast.classList.add('hidden'), 2800);
}

function renderQuestMap() {
  syncWalletUI();
  const { reg, st } = getRegionState(activeMapRegionId);
  const reach = getReachableNodeIds(reg, st);
  const clearedSet = new Set(st.clearedNodes);
  if (!selectedMapNodeId || !reg.nodes.some((n) => n.id === selectedMapNodeId)) {
    selectedMapNodeId = [...reach][0] || st.currentNode || reg.nodes[0].id;
  }

  // 1. Top Region Selector Strip
  regionBar.innerHTML = '';
  for (const m of QUEST_MAPS) {
    const done = save.cleared.includes(m.id);
    const dropWp = WEAPON_MAP[m.bossWeaponDrop];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'region-pill' + (m.id === reg.id ? ' active' : '');
    btn.dataset.regionId = m.id;
    btn.innerHTML = `
      <div class="rp-top"><span>${m.num}. ${m.name}</span><span>${done ? '✓' : ''}</span></div>
      <div class="rp-sub">專武：${dropWp ? `${dropWp.icon}${dropWp.name}` : '—'}</div>`;
    btn.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('card_flip');
      activeMapRegionId = m.id;
      save.questId = m.id;
      selectedMapNodeId = null;
      persistSave();
      renderQuestMap();
    };
    regionBar.appendChild(btn);
  }

  // 2. SVG Dotted Expedition Paths
  let svgLines = '';
  for (const n of reg.nodes) {
    for (const targetId of n.next) {
      const t = reg.nodes.find((x) => x.id === targetId);
      if (!t) continue;
      const unlocked = clearedSet.has(n.id);
      svgLines += `<line x1="${n.x}" y1="${n.y}" x2="${t.x}" y2="${t.y}" class="map-edge-line ${unlocked ? 'unlocked' : ''}" />`;
    }
  }
  mapEdgesSvg.innerHTML = svgLines;

  // 3. Official Isometric Land Tile Nodes
  const badgeIcons = { start: '⛺', battle: '⚔', treasure: '🎁', spring: '💧', event: '✦', boss: '👑' };
  mapNodesLayer.innerHTML = '';
  for (const n of reg.nodes) {
    const isCleared = clearedSet.has(n.id);
    const isReach = reach.has(n.id);
    const isLocked = !isCleared && !isReach;
    const landUrl = officialLandUrls.get(n.land);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `map-node type-${n.type}` + (isCleared ? ' cleared' : '') + (isReach ? ' reachable' : '') + (isLocked ? ' locked' : '');
    btn.style.left = `${n.x}%`;
    btn.style.top = `${n.y}%`;
    btn.dataset.nodeId = n.id;
    btn.innerHTML = `
      <div class="map-node-tile-wrap">
        ${landUrl ? `<img class="map-node-tile" src="${landUrl}" alt="${n.label}" />` : '<div class="map-node-tile"></div>'}
        <span class="map-node-badge">${isCleared ? '✓' : (badgeIcons[n.type] || '✦')}</span>
      </div>
      <span class="map-node-lbl">${n.label}</span>`;

    btn.onmouseenter = () => { selectedMapNodeId = n.id; renderMapNodeDetail(reg, st, reach); };
    btn.onclick = () => handleMapNodeClick(reg, n, isCleared, isReach);
    mapNodesLayer.appendChild(btn);
  }

  // 4. Official Unlight Miniature Character Pawn positioned on currentNode!
  const curNode = reg.nodes.find((n) => n.id === st.currentNode) || reg.nodes[0];
  mapPawn.style.left = `${curNode.x}%`;
  mapPawn.style.top = `${curNode.y}%`;
  const leadChar = CHAR_MAP[save.deck[0]] || CHARACTERS[0];
  ensureUnitPawn(leadChar.officialNo).then((u) => {
    mapPawnImg.src = u || getCardArtUrl(leadChar);
  });

  // 5. Sidebar Briefing
  mapRegionTitle.textContent = `🗺 ${reg.num}. ${reg.regionName}`;
  mapProgressBadge.textContent = `${st.clearedNodes.length} / ${reg.nodes.length}`;
  mapRegionSub.textContent = reg.subtitle;
  renderMapNodeDetail(reg, st, reach);

  mapSquadMini.innerHTML = save.deck.map((cid) => {
    const ch = CHAR_MAP[cid];
    if (!ch) return '';
    const cst = getCharDisplayStats(ch);
    const curLv = getSelectedCardLevel(ch);
    return `<div class="ms-unit">
      <img data-card-char="${ch.id}" data-card-lv="${curLv}" src="${getCardArtUrl(ch, curLv)}" alt="${ch.name}" />
      <div style="font-weight:900;color:#ffe6a0">${ch.name}</div>
      <div style="font-size:9px;color:#7ef2ba">${cst.wp ? `${cst.wp.icon}${cst.wp.name}` : '無專武'}</div>
    </div>`;
  }).join('');

  mapLogEl.innerHTML = save.mapLog.map((l) => `<div style="margin-bottom:3px">• ${l}</div>`).join('');
}

function renderMapNodeDetail(reg, st, reach) {
  const n = reg.nodes.find((x) => x.id === selectedMapNodeId) || reg.nodes[0];
  const isCleared = st.clearedNodes.includes(n.id);
  const isReach = reach.has(n.id);
  const rw = n.reward || {};
  const rwList = [];
  if (rw.tickets) rwList.push(`🎫 抽獎券 +${rw.tickets}`);
  if (rw.fragments) rwList.push(`💎 碎片 +${rw.fragments}`);
  if (rw.weaponId && WEAPON_MAP[rw.weaponId]) rwList.push(`🗡 專武【${WEAPON_MAP[rw.weaponId].name}】`);
  const enemyTxt = n.enemies ? `敵軍：${n.enemies.map((e) => CHAR_MAP[e]?.name).join('、')}` : (n.type === 'boss' ? `區域魔王戰（全 3 名菁英）` : '探索事件／寶箱格');
  const statusTxt = isCleared ? '<span style="color:#6effb0">✓ 已探索完成</span>' : isReach ? '<span style="color:#ffe27a">✦ 可點擊前進探索！</span>' : '<span style="color:#a89b88">🔒 請先通關前導地格</span>';

  mapNodeCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
      <strong style="color:#fff4dc;font-size:13px">${n.label}</strong>
      <span style="font-size:10.5px">${statusTxt}</span>
    </div>
    <div style="color:#d6cab6;font-size:11px">${enemyTxt}</div>
    <div style="color:#ffe08a;font-size:11px;margin-top:4px">獎勵：${rwList.length ? rwList.join(' ｜ ') : '探索起點營地'}</div>`;
}

function handleMapNodeClick(reg, node, isCleared, isReach) {
  ensureLobbyMusic();
  if (!isCleared && !isReach) {
    audio.sfx('click');
    showMapToast('請先探索相鄰的前導發光地格！');
    return;
  }
  const { st } = getRegionState(reg.id);
  st.currentNode = node.id;
  selectedMapNodeId = node.id;

  if (node.type === 'start') {
    audio.sfx('click');
    persistSave();
    renderQuestMap();
    return;
  }

  if (node.type === 'treasure' || node.type === 'spring' || node.type === 'event') {
    if (isCleared) {
      audio.sfx('click');
      showMapToast(`「${node.label}」已經探索過了！可點右側「重置本區探索」再次刷券！`);
      persistSave();
      renderQuestMap();
      return;
    }
    st.clearedNodes.push(node.id);
    const rw = node.reward || { tickets: 1, fragments: 3 };
    save.tickets += rw.tickets || 0;
    save.fragments += rw.fragments || 0;
    audio.sfx(node.type === 'spring' ? 'heal' : 'victory');
    const msg = `探索【${node.label}】成功！獲得 🎫 抽獎券 +${rw.tickets || 0}、💎 碎片 +${rw.fragments || 0}！`;
    addMapLog(msg);
    showMapToast(msg);
    persistSave();
    renderQuestMap();
    return;
  }

  // Battle or Region Boss node!
  const qMeta = QUESTS.find((q) => q.id === reg.id) || QUESTS[0];
  activeMapEncounter = { regionId: reg.id, node };
  if (node.type === 'boss') {
    save.questId = reg.id;
    persistSave();
    startDuel(reg.id);
  } else {
    const customEnc = {
      id: `${reg.id}_${node.id}`,
      num: reg.num,
      name: `${reg.name} · ${node.label}`,
      sub: '聖域探索遭遇戰',
      difficulty: qMeta.difficulty,
      enemyLevel: qMeta.enemyLevel || 'L3',
      aiSmart: node.aiSmart || qMeta.aiSmart,
      hpBonus: node.hpBonus ?? 0,
      bgSwf: qMeta.bgSwf,
      bgmTrack: qMeta.bgmTrack,
      enemies: node.enemies || qMeta.enemies.slice(0, 2),
      rewardTitle: '',
      isMapSkirmish: true,
    };
    persistSave();
    startDuel(customEnc);
  }
}

// ==================== TAB 3: OFFICIAL UNLIGHT DARKROOM GACHA (暗房抽獎) ====================
function renderDarkroom() {
  syncWalletUI();
  renderDarkroomPools();
  renderDarkroomHistory();
  if (!gachaRolling && gachaCardsStage.children.length === 0) {
    renderDarkroomIdleCards();
  }
}

function renderDarkroomIdleCards() {
  const back0 = officialGachaCardBacks[0] || '';
  const back1 = officialGachaCardBacks[1] || back0;
  gachaCardsStage.innerHTML = [back1, back0, back1].map((src, i) => `
    <div class="gacha-card-slot">
      <div class="gacha-card-3d" style="animation-delay:${i * 0.25}s">
        <div class="gc-face gc-back">${src ? `<img src="${src}" alt="原版暗房卡背" />` : '<div style="color:#ffe49c;font-size:28px">⚜</div>'}</div>
        <div class="gc-face gc-front"></div>
      </div>
    </div>`).join('');
}

function renderDarkroomPools() {
  gachaPoolsRow.innerHTML = '';
  for (const pool of GACHA_POOLS) {
    const slotImgs = officialDarkroom?.[pool.id] || [];
    const normSrc = slotImgs[0] || '';
    const hovSrc = slotImgs[1] || normSrc;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `gacha-pool-btn pool-${pool.id}`;
    b.dataset.poolId = pool.id;
    b.disabled = gachaRolling || save.tickets < pool.cost;
    b.innerHTML = `
      <div class="gp-official-card">
        ${normSrc ? `<img class="gp-norm" src="${normSrc}" alt="${pool.name}" /><img class="gp-hov" src="${hovSrc}" alt="" aria-hidden="true" />` : `<span style="font-size:28px">🎫</span>`}
      </div>
      <div class="gp-meta">
        <div class="gp-head">
          <span>${pool.name}</span>
          <span class="gp-cost">🎫 × ${pool.cost}</span>
        </div>
        <div class="gp-desc">${pool.desc}</div>
      </div>`;
    b.onclick = () => handleDarkroomRoll(pool.id);
    gachaPoolsRow.appendChild(b);
  }
}

function renderDarkroomHistory() {
  if (!save.gachaLog.length) {
    gachaHistoryEl.innerHTML = '<span>暗房抽獎紀錄：尚未抽獎 — 免費贈送 5 張抽獎券，快來試試手氣！</span>';
    return;
  }
  gachaHistoryEl.innerHTML = '<span style="flex-shrink:0">近期戰利品：</span>' + save.gachaLog
    .map((x) => `<span class="gh-chip ${x.rarity}">[${x.rarity}] ${x.title}</span>`)
    .join('');
}

async function handleDarkroomRoll(poolId) {
  if (gachaRolling) return;
  audio.unlock();
  const res = performDarkroomRoll(poolId, save, CHARACTERS);
  if (!res) {
    darkroomHint.textContent = '抽獎券不足！可點擊上方「🎁 領取補給 (+3券)」或前往「🗺 探索地圖」開寶箱！';
    return;
  }

  gachaRolling = true;
  // Pre-decode exact R1-R5 official Rare Card artworks & official Weapon SWFs for every rolled item!
  const revealDecodeJobs = [];
  for (const item of res) {
    save.gachaLog.unshift({ rarity: item.rarity, title: item.title });
    if (item.kind === 'awaken' && item.charId && CHAR_MAP[item.charId]) {
      const rLv = resolveCharLevel(item.charId, `R${item.tier || 1}`);
      item.awakenLevel = rLv;
      save.selectedLevels[item.charId] = rLv;
      revealDecodeJobs.push(ensureCardArt(item.charId, rLv));
    } else if (item.kind === 'weapon' && item.weapon) {
      revealDecodeJobs.push(ensureWeaponArt(item.weapon));
    }
  }
  save.gachaLog = save.gachaLog.slice(0, 16);
  persistSave();
  syncWalletUI();
  renderDarkroomPools();
  darkroomHint.textContent = '暗房儀式啟動中……正在揭曉星幽界秘寶！';
  audio.sfx('skill_cutin');
  if (revealDecodeJobs.length) await Promise.all(revealDecodeJobs);

  const back0 = officialGachaCardBacks[0] || '';
  const back1 = officialGachaCardBacks[1] || back0;

  gachaCardsStage.innerHTML = '';
  const cards = [];
  res.forEach((item, idx) => {
    const slot = document.createElement('div');
    slot.className = 'gacha-card-slot';
    const card3d = document.createElement('div');
    card3d.className = 'gacha-card-3d';

    const charObj = item.charId ? CHAR_MAP[item.charId] : null;
    const wpArtUrl = item.weapon ? officialWeaponUrls.get(item.weapon.id) : null;
    let visualHtml = `<span>${item.icon}</span>`;
    if (item.kind === 'awaken' && charObj) {
      const rLv = item.awakenLevel || resolveCharLevel(charObj, `R${item.tier || 1}`);
      visualHtml = `<img data-card-char="${charObj.id}" data-card-lv="${rLv}" src="${getCardArtUrl(charObj, rLv)}" alt="${charObj.name} ${rLv}" />`;
    } else if (item.kind === 'weapon' && wpArtUrl) {
      visualHtml = `<img src="${wpArtUrl}" alt="${item.weapon.name}" />`;
    } else if (item.kind === 'ticket' && officialDarkroom?.ticketStock) {
      visualHtml = `<img src="${officialDarkroom.ticketStock}" alt="抽獎券" />`;
    }

    const canQuickEquip = item.kind === 'weapon' && item.weapon;
    const eqTargetId = item.weapon?.exclusiveFor || save.deck[0] || 'stacia';
    const eqTargetName = CHAR_MAP[eqTargetId]?.name || '隊長';

    card3d.innerHTML = `
      <div class="gc-face gc-back">${(idx % 2 === 1 ? back0 : back1) ? `<img src="${idx % 2 === 1 ? back0 : back1}" alt="暗房卡背" />` : '⚜'}</div>
      <div class="gc-face gc-front rar-${item.rarity}">
        <span class="wp-rar wp-rar-${item.rarity}">${item.rarity}${item.isNew ? ' · NEW!' : ''}</span>
        <div class="gc-icon-box">${visualHtml}</div>
        <div>
          <div class="gc-title">${item.title}</div>
          <div class="gc-sub">${item.sub}</div>
        </div>
        <div class="gc-desc">${item.detail}</div>
        ${canQuickEquip ? `<button type="button" class="g-btn g-btn-sm g-btn-crimson" data-quick-eq="${item.weapon.id}" data-target="${eqTargetId}">⚔ 裝備給${eqTargetName}</button>` : '<span style="font-size:10px;color:#ffd982">✦ 已收錄至星幽庫存</span>'}
      </div>`;

    const qBtn = card3d.querySelector('[data-quick-eq]');
    if (qBtn) {
      qBtn.onclick = () => {
        audio.sfx('card_place');
        save.equippedWeapons[qBtn.dataset.target] = qBtn.dataset.quickEq;
        persistSave();
        qBtn.textContent = `✓ 已裝備給${eqTargetName}`;
        qBtn.disabled = true;
      };
    }

    slot.appendChild(card3d);
    gachaCardsStage.appendChild(slot);
    cards.push({ card3d, item });
  });

  await sleep(220);
  let hasRare = false;
  for (const { card3d, item } of cards) {
    audio.sfx('tarot_flip');
    card3d.classList.add('revealed');
    if (item.rarity === 'SSR' || item.rarity === 'SR') hasRare = true;
    await sleep(260);
  }
  if (hasRare) {
    audio.sfx('victory');
    if (butlerSpeech) butlerSpeech.textContent = '「哦呀……真是罕見的星幽秘寶呢，請好好善用它吧。」';
  } else if (butlerSpeech) {
    butlerSpeech.textContent = '「命運的牌已為您揭開，還要再抽一次嗎？」';
  }

  darkroomHint.textContent = `揭曉完成！共獲得 ${res.map((r) => `【${r.title}】`).join('、')}！`;
  renderDarkroomHistory();
  gachaRolling = false;
  renderDarkroomPools();
}

// ==================== AUTHENTIC ORIGINAL UNLIGHT DUEL LAUNCH & RENDERING ====================
function startDuel(questOrEncounter = save.questId) {
  audio.unlock();
  let trackId = 'graveyard';
  if (typeof questOrEncounter === 'string') {
    const qMeta = QUESTS.find((x) => x.id === questOrEncounter);
    trackId = qMeta?.bgmTrack || 'graveyard';
    save.questId = questOrEncounter;
    persistSave();
  } else if (questOrEncounter && typeof questOrEncounter === 'object') {
    trackId = questOrEncounter.bgmTrack || 'castle';
  }
  audio.playTrack(trackId);
  syncAudioUI();
  audio.sfx('skill_cutin');

  const arg = questOrEncounter === 'free' ? null : questOrEncounter;
  engine.startMatch(save.deck, arg, {
    equippedWeapons: save.equippedWeapons,
    rareTiers: save.rareTiers,
    selectedLevels: save.selectedLevels,
  });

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
    <div class="ul-med ${i === s.activeIdx ? 'active' : ''} ${!m.alive ? 'ko' : ''}" title="${m.name} (${m.level}) HP ${m.hp}/${m.maxHp}">
      <img data-card-char="${m.id}" data-card-lv="${m.cardLevel || 'L5'}" src="${getCardArtUrl(m, m.cardLevel)}" alt="${m.name}" />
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
    phaseHint.textContent = '選擇中央進退方向並打出 ❖移／★特 卡，按下圓形 OK 搶奪先攻！';
  } else if (snap.phase === 'atk') {
    const wName = RANGES[snap.range].weapon === 'sword' ? '⚔ 劍' : '✦ 槍';
    phaseTag.textContent = 'ATTACK PHASE';
    phaseHint.textContent = `我方進攻（${RANGES[snap.range].label}）！打出「${wName}」與技能卡後按圓形 OK 發動攻擊！`;
  } else if (snap.phase === 'def') {
    phaseTag.textContent = 'DEFENSE PHASE';
    phaseHint.textContent = `敵方出牌 ${engine.sides.enemy.table.length} 張來襲！請配置「⛨ 盾」與防禦技後按 OK！`;
  } else if (snap.phase === 'clash') {
    phaseTag.textContent = 'DICE CLASH';
    phaseHint.textContent = '原版 3D 黑劍攻骰 vs 白盾防骰對決！';
  } else if (snap.phase === 'need_switch') {
    phaseTag.textContent = 'CHANGE';
    phaseHint.textContent = '請選擇下一名替補人偶登場！';
  } else if (snap.phase === 'ended') {
    phaseTag.textContent = snap.winner === 'player' ? 'VICTORY' : 'DEFEAT';
    phaseHint.textContent = snap.winner === 'player' ? '聖域決鬥制霸！' : '我方人偶全數倒下……';
  }

  const pPrev = engine.previewSide('player');
  renderCornerCard(playerPanel, 'player');
  renderCornerCard(enemyPanel, 'enemy');
  renderFloatingSkills(playerSkillsBox, 'player', pPrev.triggered.map((s) => s.id));
  renderFloatingSkills(enemySkillsBox, 'enemy', []);
  const btnDuelSkills = $('btn-duel-skills');
  if (btnDuelSkills) {
    const readyCnt = pPrev.triggered.length;
    btnDuelSkills.textContent = readyCnt > 0 ? `⚡ 技能(${readyCnt})` : '⚡ 技能';
    btnDuelSkills.classList.toggle('has-ready-skill', readyCnt > 0);
  }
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

function renderFloatingSkills(el, side, readySkillIds) {
  const ch = engine.activeChar(side);
  if (!ch) { el.innerHTML = ''; return; }
  const readySet = new Set(readySkillIds);
  el.innerHTML = ch.skills.map((sk) => `
    <div class="skill-row ${readySet.has(sk.id) ? 'ready' : ''}" title="${sk.desc}">
      <div class="sk-top">
        <span class="sk-name">${sk.name}</span>
        <span class="sk-req">${renderReqPips(sk)}</span>
      </div>
      <div class="sk-desc">${sk.desc}</div>
    </div>`).join('');
}

function renderCornerCard(el, side) {
  const ch = engine.activeChar(side);
  if (!ch) return;
  const hpPct = Math.max(0, Math.round((ch.hp / ch.maxHp) * 100));

  const statusHtml = Object.entries(ch.statuses)
    .filter(([, v]) => v && v.turns > 0)
    .map(([k, v]) => {
      const st = STATUS_INFO[k] || { short: k, color: '#fff' };
      return `<span class="status-chip" style="color:${st.color}">${st.short}${v.val > 1 ? v.val : ''} (${v.turns})</span>`;
    })
    .join('');

  const wp = ch.weapon;
  const wpHtml = wp
    ? `<div class="ul-wp-strip" title="${wp.desc}"><span style="display:inline-flex;align-items:center;gap:4px;min-width:0;overflow:hidden">${getWeaponArtHtml(wp, 'wp-mini-icon')}<span style="overflow:hidden;text-overflow:ellipsis">${wp.name}</span></span><em>${formatWeaponStatShort(wp).split(' ').slice(0, 2).join(' ')}</em></div>`
    : `<div class="ul-wp-strip wp-empty"><span>未裝備專武</span></div>`;

  const cLv = ch.cardLevel || 'L5';
  el.innerHTML = `
    <div class="ul-full-card ${getCardLevelClass(cLv)}" title="點擊鑑賞全等級原版角色卡與故事" data-zoom-char="${ch.id}" data-zoom-lv="${cLv}">
      <img data-card-char="${ch.id}" data-card-lv="${cLv}" src="${getCardArtUrl(ch, cLv)}" alt="${ch.name} ${cLv}" />
      <div class="ul-card-vignette"></div>
      <div class="ul-card-top-badges">
        <span class="fighter-lv">⚜ ${formatLevelBadge(cLv)}</span>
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
    ${wpHtml}
    <div class="status-row">${statusHtml || '<span style="font-size:9.5px;color:rgba(196,184,164,0.45)">狀態正常</span>'}</div>`;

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
  const wpTxt = pPrev.wpMod ? `+專武${pPrev.wpMod}` : '';

  if (engine.phase === 'move') {
    const sw = ps.intent === 'switch' && ps.switchTarget !== null ? `換人→${ps.team[ps.switchTarget]?.name}` : '';
    playerStatLive.textContent = sw || `MOV ${pPrev.total}${wpTxt}${pPrev.triggered.length ? ` (+★${pPrev.triggered.length}技)` : ''}`;
  } else if (engine.phase === 'atk') {
    playerStatLive.textContent = pPrev.active
      ? `ATK ${pPrev.total}（基礎${pPrev.base}+牌${pPrev.cardSum}${wpTxt}${pPrev.skillBonus ? `+技${pPrev.skillBonus}` : ''}）`
      : 'ATK 0（未出有效攻擊卡）';
  } else if (engine.phase === 'def') {
    playerStatLive.textContent = `DEF ${pPrev.total}（基礎${pPrev.base}+盾${pPrev.cardSum}${wpTxt}${pPrev.skillBonus ? `+技${pPrev.skillBonus}` : ''}）`;
  } else {
    playerStatLive.textContent = '—';
  }

  playerTableCards.innerHTML = '';
  if (ps.table.length === 0) {
    playerTableCards.innerHTML = '<span class="table-empty">點下方手牌置於桌面</span>';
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
    enemyStatLive.textContent = `手牌 ${es.hand.length} 張・思考中`;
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

  dice3d.roll({
    atkSide: res.atkSide,
    atkDice: res.atkDice,
    defDice: res.defDice,
    onBounce: () => { audio.sfx('dice_clatter'); },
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
      renderCornerCard(playerPanel, 'player');
      renderCornerCard(enemyPanel, 'enemy');
      renderCombatLog();
    },
    onSettled: () => {
      btnDiceSkip.classList.add('hidden');
      btnDiceNext.disabled = false;
      animating = false;
    },
  });
}

btnDiceSkip.onclick = () => { dice3d.skipToEnd(); };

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
      <img data-card-char="${ch.id}" data-card-lv="${ch.cardLevel || 'L5'}" src="${getCardArtUrl(ch, ch.cardLevel)}" alt="${ch.name}" />
      <div class="switch-card-info">
        <div style="font-weight:900;color:#ffe29a">${ch.name} (${ch.level})</div>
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
  const lootLines = [];

  if (win) {
    let ticketsGain = 2;
    let fragGain = 4;
    let wpDropId = null;

    if (activeMapEncounter) {
      const { regionId, node } = activeMapEncounter;
      const { st } = getRegionState(regionId);
      if (!st.clearedNodes.includes(node.id)) st.clearedNodes.push(node.id);
      st.currentNode = node.id;
      ticketsGain = node.reward?.tickets || 2;
      fragGain = node.reward?.fragments || 4;
      wpDropId = node.reward?.weaponId || null;
      addMapLog(`⚔ 攻克【${node.label}】！獲得 🎫+${ticketsGain}、💎+${fragGain}`);
      activeMapEncounter = null;
    } else if (q && QUEST_MAPS.some((m) => m.id === q.id)) {
      const reg = QUEST_MAPS.find((m) => m.id === q.id);
      ticketsGain = 2;
      fragGain = 5;
      wpDropId = reg?.bossWeaponDrop || null;
    }

    save.tickets += ticketsGain;
    save.fragments += fragGain;
    lootLines.push(`🎫 抽獎券 +${ticketsGain} ｜ 💎 記憶碎片 +${fragGain}`);

    if (wpDropId && WEAPON_MAP[wpDropId]) {
      const wp = WEAPON_MAP[wpDropId];
      if (!save.ownedWeapons.includes(wp.id)) {
        save.ownedWeapons.push(wp.id);
        lootLines.push(`🗡 NEW 專武掉落：${wp.icon} 【${wp.name}】（已收入專武庫！）`);
      } else {
        save.fragments += 5;
        lootLines.push(`🗡 專武【${wp.name}】已持有 → 轉化為 💎 +5 碎片！`);
      }
    }

    if (q && q.id !== 'free' && !q.isMapSkirmish && !save.cleared.includes(q.id)) {
      save.cleared.push(q.id);
    }
    persistSave();
    syncWalletUI();
  } else {
    activeMapEncounter = null;
    // Consolation fragment even on defeat so player progresses!
    save.fragments += 2;
    lootLines.push('敗戰激勵：💎 記憶碎片 +2（可至暗房強化專武後再戰！）');
    persistSave();
    syncWalletUI();
  }

  resultSub.textContent = win
    ? `成功制霸「${q?.name || '自由決鬥'}」${q?.rewardTitle ? `，獲得稱號【${q.rewardTitle}】！` : '！'}`
    : '我方所有人偶皆已倒下，前往暗房抽專武或調整牌組再戰吧！';

  const pRem = engine.sides.player.team.filter((c) => c.alive).length;
  const eRem = engine.sides.enemy.team.filter((c) => c.alive).length;
  resultStats.textContent = `經過回合：${engine.turn} 回合 ｜ 我方存活：${pRem}/3 ｜ 敵方存活：${eRem}/3`;

  if (lootLines.length) {
    resultLoot.innerHTML = lootLines.join('<br/>');
    resultLoot.classList.remove('hidden');
  } else {
    resultLoot.classList.add('hidden');
  }

  const qIdx = QUESTS.findIndex((x) => x.id === q?.id);
  const nextQ = win && qIdx >= 0 && qIdx + 1 < QUESTS.length ? QUESTS[qIdx + 1] : null;
  btnResultNext.classList.toggle('hidden', !nextQ);
  if (nextQ) {
    btnResultNext.textContent = `✦ 挑戰下一關：${nextQ.num}. ${nextQ.name}`;
    btnResultNext.onclick = () => { activeMapRegionId = nextQ.id; startDuel(nextQ.id); };
  }
  resultModal.classList.remove('hidden');
}

function returnToMansion(targetTab = activeTab) {
  dice3d.stop();
  resultModal.classList.add('hidden');
  duelScreen.classList.add('hidden');
  lobbyScreen.classList.remove('hidden');
  switchLobbyTab(targetTab);
}

// ==================== GLOBAL CONTROLS ====================
if (rosterSearchInput) {
  rosterSearchInput.oninput = () => {
    rosterSearchQuery = rosterSearchInput.value || '';
    renderLobby();
  };
}
if (eraTabs) {
  eraTabs.querySelectorAll('.era-btn').forEach((b) => {
    b.onclick = () => {
      ensureLobbyMusic();
      audio.sfx('click');
      rosterEraFilter = b.dataset.era || 'all';
      eraTabs.querySelectorAll('.era-btn').forEach((x) => x.classList.toggle('active', x === b));
      rosterGrid.scrollTop = 0;
      renderLobby();
    };
  });
}
document.querySelectorAll('.m-tab').forEach((b) => {
  b.onclick = () => switchLobbyTab(b.dataset.tab);
});

$('btn-goto-map').onclick = () => switchLobbyTab('map');
$('btn-goto-gacha').onclick = () => switchLobbyTab('gacha');
$('btn-start-duel').onclick = () => { activeMapEncounter = null; startDuel(save.questId || activeMapRegionId || 'q6'); };

$('btn-map-boss').onclick = () => {
  const { reg } = getRegionState(activeMapRegionId);
  const bossNode = reg.nodes.find((n) => n.type === 'boss');
  activeMapEncounter = bossNode ? { regionId: reg.id, node: bossNode } : null;
  startDuel(reg.id);
};
$('btn-map-reset').onclick = () => {
  ensureLobbyMusic();
  audio.sfx('card_flip');
  const reg = QUEST_MAPS.find((m) => m.id === activeMapRegionId) || QUEST_MAPS[0];
  save.mapProgress[reg.id] = { clearedNodes: [reg.nodes[0].id], currentNode: reg.nodes[0].id };
  selectedMapNodeId = null;
  addMapLog(`🔄 已重置「${reg.name}」探索進度，寶箱與抽獎券再次刷新！`);
  showMapToast(`已重置「${reg.name}」！寶箱與奇遇全數刷新！`);
  persistSave();
  renderQuestMap();
};
$('btn-map-free').onclick = () => { activeMapEncounter = null; startDuel('free'); };

$('btn-frag-exchange').onclick = () => {
  ensureLobbyMusic();
  if (save.fragments < 8) return;
  save.fragments -= 8;
  save.tickets += 1;
  audio.sfx('victory');
  persistSave();
  syncWalletUI();
  renderDarkroomPools();
  darkroomHint.textContent = '✨ 兌換成功！消耗 💎 8 記憶碎片 → 獲得 🎫 抽獎券 × 1！';
};
$('btn-daily-tickets').onclick = () => {
  ensureLobbyMusic();
  save.tickets += 3;
  audio.sfx('victory');
  persistSave();
  syncWalletUI();
  renderDarkroomPools();
  darkroomHint.textContent = '🎁 已領取導都洋館聖域補給：🎫 抽獎券 +3！快抽抽看史塔夏專武吧！';
};

$('btn-result-rematch').onclick = () => startDuel(save.questId || activeMapRegionId || 'q6');
$('btn-result-map').onclick = () => returnToMansion('map');
$('btn-result-lobby').onclick = () => returnToMansion('deck');
$('btn-duel-exit').onclick = () => returnToMansion(activeTab === 'gacha' ? 'deck' : activeTab);

const toggleMute = () => { audio.unlock(); audio.toggleMute(); syncAudioUI(); };
$('btn-lobby-mute').onclick = toggleMute;
$('btn-duel-mute').onclick = toggleMute;

const cycleTrack = () => { audio.unlock(); audio.cycleTrack(); syncAudioUI(); };
$('btn-lobby-track').onclick = cycleTrack;
$('btn-duel-track').onclick = cycleTrack;

$('btn-tarot-prev').onclick = () => {
  if (!modalCharId) return;
  const avail = getCharCardLevels(modalCharId);
  const idx = avail.indexOf(modalLevel);
  modalLevel = avail[(idx - 1 + avail.length) % avail.length];
  audio.unlock();
  audio.sfx('card_flip');
  tarotCard3d.classList.remove('flipped');
  renderTarotCardContent();
};
$('btn-tarot-next').onclick = () => {
  if (!modalCharId) return;
  const avail = getCharCardLevels(modalCharId);
  const idx = avail.indexOf(modalLevel);
  modalLevel = avail[(idx + 1) % avail.length];
  audio.unlock();
  audio.sfx('card_flip');
  tarotCard3d.classList.remove('flipped');
  renderTarotCardContent();
};
$('btn-tarot-apply').onclick = () => {
  if (!modalCharId) return;
  audio.unlock();
  audio.sfx('card_place');
  setCharCardLevel(modalCharId, modalLevel);
  if (!duelScreen.classList.contains('hidden')) {
    for (const f of engine.sides.player.team) {
      if (f.id === modalCharId) {
        f.cardLevel = resolveCharLevel(f.id, modalLevel);
        f.level = formatLevelBadge(f.cardLevel);
      }
    }
    renderDuel();
  }
  renderTarotCardContent();
};
$('btn-tarot-flip').onclick = () => {
  audio.unlock();
  audio.sfx('tarot_flip');
  tarotCard3d.classList.toggle('flipped');
};
$('btn-tarot-close').onclick = () => cardModal.classList.add('hidden');
cardModal.onclick = (e) => { if (e.target === cardModal) cardModal.classList.add('hidden'); };

const btnDuelSkillsEl = $('btn-duel-skills');
if (btnDuelSkillsEl) {
  btnDuelSkillsEl.onclick = () => {
    audio.unlock();
    audio.sfx('click');
    duelScreen.classList.toggle('show-mobile-skills');
    btnDuelSkillsEl.classList.toggle('active-toggle', duelScreen.classList.contains('show-mobile-skills'));
  };
}
if (standeeFloor) {
  standeeFloor.onclick = () => {
    if (duelScreen.classList.contains('show-mobile-skills')) {
      duelScreen.classList.remove('show-mobile-skills');
      btnDuelSkillsEl?.classList.remove('active-toggle');
    }
  };
}

$('btn-lobby-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-duel-rules').onclick = () => rulesModal.classList.remove('hidden');
$('btn-rules-close').onclick = () => rulesModal.classList.add('hidden');

syncAudioUI();
syncWalletUI();
renderLobby();
bootOfficialAssets();
audio.playTrack('lobby');
