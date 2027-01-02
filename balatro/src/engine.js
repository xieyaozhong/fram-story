// Core Balatro-style roguelike state machine & deterministic scoring step planner.
// Zero DOM dependencies so it can be fully tested in headless Node.

import {
  DECK_MAP, ROCK_STONES, ROCK_CARRY, MATCHES, FUSE, FARE, VOLT_MAX, VOLT_STEP, LIVES, LIVES_BACK, RESCUE, LIFE_X, MOONS, SKILLS,
  SAVE_KEY, META_KEY, SUITS, RANKS, RANK_CHIPS, HANDS, HAND_ORDER, getAnteBase, DECKS, BOSS_MAP,
  BOSS_BLINDS, SKIP_TAGS, JOKERS, JOKER_MAP, PLANETS, PLANET_MAP,
  TAROTS, TAROT_MAP, VOUCHERS, VOUCHER_MAP, PACKS, PACK_MAP,
  ENHANCEMENTS, EDITIONS, SEALS, SUIT_INFO, SPECTRALS, SPECTRAL_MAP,
  RANDOM_ENHANCEMENTS, RANDOM_EDITIONS, RANK_LABEL, STAGE_RULES, EVENTS, EVENT_MAP, EVENT_TAGS, BOSS_FORMS, makeBossVariant, WEAK_ONE_SHOT, WEAK_CRACK, WEAK_TIMED, WEAK_NONE_REWARD, BUILD_MAP, BOSS_CALL_HANDS, BOSS_PROPHECY_HANDS, RARITY_INFO, BUILDS, SHOP_LEGEND_RATE, SHOP_LEGEND_BIAS, GIFT_EVERY, WINDOW_SHOP_PAY, BLANK_BOSSES,
  LAST_FLOOR, BOSS_DUOS, DUO_FLOORS, DUO_ENDLESS, DUO_K, DUO_K_HIGH, DUO_REWARD, RELIC_DUO, SIGNS, SIGN_MAP, TRINES, TRINE_MAP, SIGN_SHOP_RATE, ACT_GIFTS, GIFT_MAP,
  STYLE_ENHANCEMENTS, STYLE_ENH_RATE, BOMB_X, BATTERY_MAX, BATTERY_MAX_EVER, BATTERY_STEP, CHARGER_MORE, SPIRIT_X, SPIRIT_X_FERRY, fmtBig
} from './data.js';
import { renamed, trineNamed } from './renamed.js';
import { evaluateHand, cardHasSuit, isFaceCard, isStone, isJunk } from './poker.js';

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function loadMeta() {
  let m = null;
  try {
    const raw = renamed(localStorage.getItem(META_KEY));
    if (raw) m = JSON.parse(raw);
  } catch {}
  if (!m || typeof m !== 'object') m = { wins: 0, trueWins: 0, bestHand: 0, bestAnte: 1 };
  if (!m.bossesSeen || typeof m.bossesSeen !== 'object') m.bossesSeen = {}; // Bosses met at least once (codex portraits)
  if (!m.duosBeaten || typeof m.duosBeaten !== 'object') m.duosBeaten = {};
  if (!m.bossesDefeated || typeof m.bossesDefeated !== 'object') {
    // Profiles from before the partner update: credit the unlock Boss of every floor already cleared,
    // so nobody loses a deck they could already play.
    m.bossesDefeated = {};
    for (const d of ['blue', 'yellow', 'checkered', 'abandoned', 'nebula', 'ghost'].map((id) => DECK_MAP[id])) {
      if ((m.bestAnte || 1) > d.unlock.ante || (d.unlock.ante === 8 && (m.wins || 0) > 0)) m.bossesDefeated[d.unlock.boss] = 1;
    }
  }
  if (!m.stagesCleared || typeof m.stagesCleared !== 'object') {
    // Floors cleared (Boss beaten), by floor number. Older profiles: every floor below the furthest one reached.
    m.stagesCleared = {};
    const done = Math.max((m.bestAnte || 1) - 1, (m.trueWins || 0) > 0 ? 12 : (m.wins || 0) > 0 ? 8 : 0);
    for (let a = 1; a <= done; a++) m.stagesCleared[a] = 1;
  }
  // Encounters met, by id -> the count of encounters at that moment (so the oldest can come round first)
  if (!m.eventsSeen || typeof m.eventsSeen !== 'object') m.eventsSeen = {};
  if (!Number.isFinite(m.eventClock)) m.eventClock = Object.keys(m.eventsSeen).length;
  return m;
}
// A side bet struck in an encounter, in words.
// Partner decks
export const BLUE_EXTRA_MAX = 4;         // 阿青: at most this many extra cards in a round
export const YELLOW_PRINCIPAL = 10;      // 金滿: his money that always counts towards your interest
export const GREEN_CHANGE_PER = 5;       // 錢伯: shop spending per $1 of change
const BOSS_SUIT = { club: 'C', goad: 'S', head: 'H', window: 'D' };
export function wagerLabel(w) {
  if (!w) return '';
  const what = w.kind === 'noDiscard' ? '完全不棄牌就過關' : w.n <= 1 ? '1 手過關' : `${w.n} 手之內過關`;
  return `${what}，贏 $${w.win}`;
}
export function isDeckUnlocked(deckId, meta = loadMeta()) {
  const d = DECKS.find((x) => x.id === deckId);
  if (!d) return false;
  if (!d.unlock) return true;
  if (d.unlock.boss) return (meta.bossesDefeated?.[d.unlock.boss] || 0) > 0;
  return (meta.stagesCleared?.[d.unlock.stage] || 0) > 0;
}
// Decks that clearing this floor would unlock right now.
export function decksUnlockedByStage(ante, meta = loadMeta()) {
  return DECKS.filter((d) => d.unlock && d.unlock.stage === ante && !isDeckUnlocked(d.id, meta));
}
// Deck that defeating this Boss would unlock right now (null if none / already unlocked).
export function deckUnlockedByBoss(bossId, meta = loadMeta()) {
  const d = DECKS.find((x) => x.unlock && x.unlock.boss === bossId);
  return d && !isDeckUnlocked(d.id, meta) ? d : null;
}
let metaWritesDisabled = false;
export function disableMetaWrites() { metaWritesDisabled = true; }
export function saveMeta(meta) {
  if (metaWritesDisabled) return; // test runs must not touch the real profile
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch {}
}

// Stateless scoring Jokers the Shapeshifter can turn into
const SHAPE_POOL = ['joker', 'greedy', 'lusty', 'wrathful', 'gluttonous', 'jolly', 'zany', 'mad', 'crazy', 'droll', 'sly', 'crafty', 'half', 'banner', 'mystic', 'even_steven', 'odd_todd', 'scholar', 'smiley', 'scary_face', 'walkie', 'abstract', 'fibonacci', 'acrobat', 'card_sharp', 'duo', 'tribe', 'trio', 'family', 'order', 'baron', 'blackboard', 'flower_pot', 'seeing_double', 'arrowhead', 'onyx', 'wily', 'clever', 'devious', 'supernova', 'shoot_moon', 'bloodstone', 'court', 'photograph', 'hack', 'sock', 'dusk', 'chad'];

const NO_BOSS = Object.freeze([]);
// The hands Fate may write down for you
const FATE_HANDS = ['pair', 'two_pair', 'three_of_a_kind', 'straight', 'flush', 'full_house'];
// The Boss blinds that end an act, and where the win is counted
const ACT_ENDS = [
  { ante: 8, id: 'act1', flag: 'wonAnte8', wins: 'wins' },
  { ante: 12, id: 'act2', flag: 'wonAnte12', wins: 'trueWins' },
  { ante: 16, id: 'act3', flag: 'wonAnte16', wins: 'skyWins' },
  { ante: 20, id: 'act4', flag: 'wonAnte20', wins: 'starWins' },
];
// Does a hand hold that type? (a full house holds a pair, two pair and three of a kind)
const holds = (ev, id) => (id === 'full_house' ? ev.id === 'full_house' || ev.id === 'flush_house' : !!ev.contains[id]);

export class BalatroRun {
  // 莊家牌's challengers play the game as it was before the second season (see reverse/challenger.js):
  // nothing marked s2 in the data ever turns up for them.
  get classic() { return false; }
  constructor(deckId = 'red') {
    this.nextUid = 1;
    this.deckId = deckId;
    this.phase = 'blinds'; // blinds, play, cashout, shop, pack, victory, gameover
    this.testMode = false; // ?test=jokers sandbox: never writes the real save
    this.ante = 1;
    this.round = 0;
    this.blindIdx = 0; // 0=small, 1=big, 2=boss
    this.money = 4;
    this.baseHands = deckId === 'blue' ? 5 : deckId === 'black' ? 3 : 4;
    this.baseDiscards = deckId === 'red' ? 4 : 3;
    this.handSize = deckId === 'painted' ? 9 : 8;
    this.maxJokers = deckId === 'painted' ? 4 : deckId === 'black' ? 6 : 5;
    this.maxCons = deckId === 'nebula' || deckId === 'magic' ? 3 : 2;
    this.spectralRate = deckId === 'ghost' ? 0.12 : 0; // chance a shop shelf slot holds a Spectral card
    this.shopSlots = 2;
    this.interestCap = 5;
    this.discount = 1;
    this.rerollBase = 5;
    this.rerollCost = 5;

    this.handsLeft = this.baseHands;
    this.discardsLeft = this.baseDiscards;
    this.roundScore = 0;
    this.targetScore = 300;
    this.currentBlind = null;
    this.usedHandsThisRound = [];
    this.disabledJokerUid = null;
    this.lastHandId = 'high_card';

    this.skips = 0;
    this.tags = []; // pending tags (e.g. investment, coupon, holo_tag, rare_tag)
    this.vouchers = [];
    // what the vouchers keep track of
    this.freePackAnte = 0;   // 試吃券: the floor whose free pack has been handed out
    this.shopSpent = false;  // 櫥窗購物: any money spent in this shop?
    this.giftBank = 0;       // 滿額贈: spending towards the next free card
    this.overtimeAnte = 0;   // 延長賽: the floor that already had its extra hand
    this.overtimeOn = false; // …and whether the hand about to be played is that one
    this.recastAnte = 0;     // 換角通知: the floor whose Boss has been swapped
    this.blankLeft = 0;      // 空白券: Bosses still to beat
    this.floorNews = null;   // { ante, lines }: what the vouchers did on arriving at this floor
    this.shopPops = [];      // { at: 'money' | 'cons', text } for the page to pop up once
    this.grosExtinct = false;
    this.wonAnte8 = false;
    this.wonAnte12 = false;
    this.wonAnte16 = false;
    this.wonAnte20 = false;
    this.giftChoices = null;        // what may be taken along into Act III and IV (ids of ACT_GIFTS), until one is taken
    this.gifts = [];                // …and what was
    this.signsUsed = [];            // signs lit on the star chart: every zodiac card used this run, once
    this.trines = [];               // grand trines that have paid out
    this.lastSign = null;           // for Pisces
    this.nextHand = null;           // what the stars hold ready for the next hand played: { x, rep }
    this.usedDuoIds = [];
    this.pendingVictory = null;     // 'act1' … 'act4' — shown after the cash-out
    this.victoryKind = null;
    this.bossesBeaten = 0;
    this.tarotsUsed = 0;
    this.consUsed = 0; // every consumable used this run, of any kind (Grimoire)
    this.lastConsumable = null;     // { kind, id } for The Fool
    this.houseSuit = null;          // The House: suit voided for the current hand
    this.houseSuit2 = null;         // The House, second phase: a second voided suit
    this.disabledJokerUid2 = null;  // Crimson Heart, second phase
    this.bossBroken = false;        // the Boss's weak point (破綻) was hit this round
    this.bossPhase2 = false;        // finisher past half its target
    this.pendingBreak = null;       // weak point hit by the hand being played; applied when it finishes
    this.weakHits = 0;              // hits landed on a weak point that takes several (multi-stage)
    this.weakHits2 = 0;             // …the same for the second Boss of a duo
    this.bossOut = [];              // duo: ids of the Bosses that have already left the table this round
    this.roundBreaks = 0;           // weak points hit this round, cracks included (Two Birds)
    this.bossesGone = 0;            // Bosses whose ability ended for good this round
    this.fateFollowed = 0;          // hands this round that were played the way Fate wrote them
    this.anteDiscardedUids = [];    // Pillar (回聲): cards discarded this ante
    this.eyeBanHand = null;         // Eye (凝視): the hand type it will not count
    this.oxHandId2 = null;          // Ox (瘋牛): the second most played hand
    this.headKeyUid = null;         // Locksmith: the heart card hiding the key
    this.waterLevel = 0;            // Warden: hand size lost to the rising water
    this.manacleSlack = 0;          // Jailer: links loosened so far
    this.needleHand = null;         // Seamstress: the measured hand type
    this.psychicHand = null;        // Psychic: the foretold hand type
    this.mouthEaten = 0;            // Gourmet: repeats of the locked flavour
    this.roundCardsDiscarded = 0;   // Flintsmith: cards discarded this round
    this.armDebt = {};              // Boxer: hand levels knocked down this round, returned afterwards
    this.storyAnteSeen = 0;         // UI: last ante whose chapter intro was shown
    this.usedBossIds = [];
    this.usedFinisherIds = [];
    // Per-round Boss state
    this.bossDisabled = false;      // Boss ability knocked out for this round (Luchador / Tamer)
    this.frozenJokerUids = [];      // Frost
    this.faceDownUids = [];         // Mask / Curtain
    this.antePlayedUids = [];       // Pillar
    this.leafActive = false;        // Verdant Leaf
    this.forcedUid = null;          // Cerulean Bell
    this.jokerOrderLocked = false;  // Amber Acorn
    this.mouthHandId = null;        // Mouth
    this.oxHandId = null;           // Ox
    this.heatMult = 0;              // Stage rule "boiler heat": Mult banked by discards this round
    this.castleSuit = pick(SUITS);  // Moat: suit that feeds it this round
    this.ancientSuit = pick(SUITS); // Antique Joker: suit it multiplies this round
    this.roundHands = 0;            // hands played this round (DNA)
    this.extraDealt = 0;            // 阿青 (blue deck): cards she has slipped you this round, +1 per hand played
    this.changeBank = 0;            // 錢伯 (green deck): shop spending that has not been turned into change yet
    this.changeGiven = 0;           // …and change handed over since the UI last asked
    this.skillUsed = false;         // 雙雙, 阿轟, 磐爺, 小九: asked for something this round already
    this.matches = deckId === 'powder' ? MATCHES : 0; // 阿轟 (powder deck): matches left on this floor
    this.volts = 0;                 // 阿伏 (battery deck): bars stored from hands and discards that were not needed
    this.armed = 0;                 // …and the bars that go into the next hand
    this.lives = deckId === 'nine' ? LIVES : 0; // 小九 (nine lives deck): what is left of them
    this.rescued = 0;               // …and how many of them went into the extra hand of this round
    this.rides = 0;                 // 望舒 (moon deck): how often she has driven on this floor
    this.moonlit = false;           // …and the full moon that waits for the next hand
    this.hurl = false;              // 磐爺 (rock deck): the stones he carries go along with the next hand
    this.moonNight = 0;             // 望舒 (moon deck): nights gone by; a blind that is skipped is none
    this.roundDiscards = 0;         // discards used this round (Card Trader)
    this.mailRank = pick(RANKS);    // Return Postage: rank that pays when discarded this round
    this.todoHand = 'pair';         // To-Do List: hand type that pays this round
    this.idolCard = { rank: pick(RANKS), suit: pick(SUITS) }; // Idol: the card it doubles this round
    this.planetTypesUsed = [];      // Satellite: distinct Planet cards used this run
    this.spinUsed = false;          // Stage rule "free spin": first reroll of this shop already used
    this.freeRerolls = 0;           // Free shop rerolls from event coupons
    this.pendingEvent = null;       // Tower encounter waiting for the player's choice
    this.seenEvents = [];
    this.floorFx = null;            // What an encounter changed for this floor only: { ante, hands, discards, handSize, luck, discount, interestCap, noInterest, bossBonus }
    this.wager = null;              // Side bet on the next blind played: { kind: 'hands' | 'noDiscard', n, win }

    this.handLevels = {};
    this.handPlayed = {};
    for (const id of Object.keys(HANDS)) {
      this.handLevels[id] = 1;
      this.handPlayed[id] = 0;
    }

    this.deck = [];
    this._buildStarterDeck(deckId);
    this.startDeckSize = this.deck.length; // Erosion counts cards missing from this
    this.drawPile = [];
    this.hand = [];
    this.discardPile = [];
    this.played = [];
    this.selectedUids = [];
    this.sortMode = 'rank';

    this.jokers = [];
    this.consumables = [];
    this.shopMain = [];
    this.shopVoucher = null;
    this.shopPacks = [];
    this.anteBlinds = [];
    this.cashout = null;
    this.activePack = null;

    this.stats = { bestHand: 0, handsPlayed: 0, cardsDiscarded: 0 };
    this._rollAnteBlinds();
    this._rollAnteVoucher();
    // Starting gifts of the new decks
    if (deckId === 'ghost') this.consumables.push(this._makeConsumable('spectral', this._randomSpectralId(false)));
    if (deckId === 'nebula') this.consumables.push(this._makeConsumable('planet', this._pickRandomPlanet().id));
    if (deckId === 'black') this.jokers.push(this._makeJoker(this._pickRandomJoker('common').id));
    if (deckId === 'magic') for (const t of shuffle([...TAROTS]).slice(0, 2)) this.consumables.push(this._makeConsumable('tarot', t.id));
  }

  _uid() { return `c${this.nextUid++}`; }

  _buildStarterDeck(deckId) {
    this.deck = [];
    const suits = deckId === 'checkered' ? ['S', 'S', 'H', 'H'] : SUITS;
    for (const s of suits) {
      for (const r of RANKS) {
        if (deckId === 'abandoned' && r >= 11 && r <= 13) continue; // no face cards
        this.deck.push({ uid: this._uid(), suit: s, rank: r, enh: null, ed: null, seal: null, extraChips: 0 });
      }
    }
    if (deckId === 'rock') for (let i = 0; i < ROCK_STONES; i++) this.deck.push({ uid: this._uid(), suit: SUITS[i % 4], rank: pick(RANKS), enh: 'stone', ed: null, seal: null, extraChips: 0 });
  }

  save() {
    if (this.testMode) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this)); } catch {}
  }
  static load() {
    try {
      const raw = renamed(localStorage.getItem(SAVE_KEY));
      if (!raw) return null;
      const d = JSON.parse(raw);
      const run = Object.assign(new BalatroRun(d.deckId || 'red'), d);
      if (d.consUsed == null) run.consUsed = d.tarotsUsed || 0;
      // Re-link pile/hand card references to canonical deck objects so Tarot edits persist!
      const byUid = new Map(run.deck.map((c) => [c.uid, c]));
      const relink = (arr) => Array.isArray(arr) ? arr.map((c) => byUid.get(c.uid) || c) : [];
      run.drawPile = relink(run.drawPile);
      run.hand = relink(run.hand);
      run.discardPile = relink(run.discardPile);
      run.played = relink(run.played);
      if (run.activePack && Array.isArray(run.activePack.hand)) run.activePack.hand = relink(run.activePack.hand);
      run._settleChart();
      return run;
    } catch { return null; }
  }
  // A run from before the zodiac cards had their name: its sets are the trines that paid the same, with their
  // signs lit, and a trine that the renaming happened to complete pays out. Any other run is left as it is.
  _settleChart() {
    this.trines = this.trines.map(trineNamed);
    if (typeof this.newTrine === 'string') this.newTrine = { id: trineNamed(this.newTrine), won: TRINE_MAP[trineNamed(this.newTrine)].desc };
    this.signsUsed = [...new Set([...this.signsUsed, ...this.trines.flatMap((id) => TRINE_MAP[id].signs)])];
    if (this.nextHand?.lv) this.nextHand = { rep: this.nextHand.rep, x: (this.nextHand.x || 1) * 2 };
    if (PACK_MAP[this.activePack?.def?.id]) this.activePack.def = this.packDef(this.activePack.def.id);
    for (const t of TRINES) this._payTrine(t);
  }
  static clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
  }

  // ----- Joker / Boss state helpers -----
  isJokerDisabled(j) {
    if (!j) return false;
    if (j.uid === this.disabledJokerUid || j.uid === this.disabledJokerUid2 || (this.frozenJokerUids || []).includes(j.uid)) return true;
    if ((this.gearJam || []).includes(j.uid) || (this.coinStopped || []).includes(j.uid)) return true;
    // Turnstile: only so many Jokers get in, counted from the left
    if (!this.bossOn('turnstile')) return false;
    const i = this.jokers.indexOf(j);
    return this.bp('gateOdd', false) ? i % 2 === 1 : i >= this.bp('gateN', 3);
  }
  // Why a Joker cannot act right now, in words for its tooltip (null when it can).
  jokerOffWhy(j) {
    if (!this.isJokerDisabled(j)) return null;
    if ((this.frozenJokerUids || []).includes(j.uid)) return '被寒霜凍結，本回合無法觸發！';
    if (j.uid === this.disabledJokerUid || j.uid === this.disabledJokerUid2) return '本手被緋紅之心停用！';
    if ((this.gearJam || []).includes(j.uid)) return '卡在齒輪裡，這一手無法觸發！';
    if ((this.coinStopped || []).includes(j.uid)) return '沒投到幣，這一手停擺！';
    return '被擋在旋轉門外，無法觸發！（調整順序可以換誰進場）';
  }
  // What zodiac cards hold ready for the next hand, and the star chart, for the side panel: [{ name, desc, hot }]
  signEffects() {
    const out = [], n = this.nextHand || {};
    if (n.x) out.push({ name: `下一手 ×${n.x}`, desc: `獅子座：你打出的下一手 ×${n.x} 倍率。`, hot: true });
    if (n.rep) out.push({ name: `下一手多觸發 ${n.rep} 次`, desc: `射手座：你打出的下一手，每張計分牌多觸發 ${n.rep} 次。`, hot: true });
    if (this.signsUsed.length) out.push({ name: `星盤 ${this.signsUsed.length}/${SIGNS.length}`, chart: true });
    return out;
  }
  // The weak point (破綻) or second phase of a Boss blind, for display. Null once it no longer applies.
  bossWeak(b = this.currentBlind, x = b?.boss) {
    if (!b || b.kind !== 'boss' || this.isBossTamed(b, x)) return null;
    if (x.weak) {
      const live = this.phase === 'play' && b === this.currentBlind;
      const wk = x.weakKind || 'std';
      return { kind: 'weak', text: x.weak, weakKind: wk, tag: x.weakTag || '破綻', need: x.weakNeed || 1, hits: live ? this._hits(x) : 0,
        closed: live && wk === 'timed' && (this.roundHands || 0) >= WEAK_TIMED.hands };
    }
    if (x.phase2) return { kind: 'phase2', text: x.phase2, on: this.bossPhaseOn(b, x) };
    return null;
  }
  // The second phase of a finisher, or of one of the twins: is it on?
  bossPhaseOn(b = this.currentBlind, x = b?.boss) { return !!x && !!x.phase2 && this.phase === 'play' && b === this.currentBlind && !!this.bossPhase2 && !this.isBossTamed(b, x); }
  // One of the twins left alone at the table: what that does to it. Null while both are there.
  bossAlone(b = this.currentBlind, x = b?.boss) {
    return x && x.alone && b.boss2 && this.phase === 'play' && b === this.currentBlind && !this.isBossTamed(b, x) && (this.bossOut || []).length > 0 ? x.alone : null;
  }
  _hits(x) { return (x && x === this.currentBlind?.boss2 ? this.weakHits2 : this.weakHits) || 0; }
  // Card marks the UI shows for Bosses that single cards out (Hook: the two it will take; Locksmith: the key).
  bossMarkFor(card) {
    if (!card || this.phase !== 'play') return null;
    const on = this.bossIds();
    if (on.length === 0) return null;
    if (on.includes('head') && card.uid === this.headKeyUid) return '🔑';
    if (on.includes('puppet') && card.uid === this.puppetUid) return '🧵';
    if (on.includes('spider') && this.isStuck(card.uid)) return '🕸';
    if (on.includes('parrot') && this._parroted(card)) return '🦜';
    if (on.includes('hook') && !this.bp('hookRandom', false) && this._hookTargets(this.hand.filter((c) => !this.selectedUids.includes(c.uid))).includes(card)) return '🪝';
    return null;
  }
  _hookTargets(cards, forReal = false) {
    const n = this.bp('hookN', 2);
    if (this.bp('hookRandom', false)) return forReal ? shuffle([...cards]).slice(0, n) : [];
    const v = (c) => (isStone(c) ? 0 : c.rank);
    return [...cards].sort((a, b) => v(b) - v(a) || SUITS.indexOf(a.suit) - SUITS.indexOf(b.suit)).slice(0, n);
  }
  _refreshBossMarks() {
    const on = this.bossIds();
    // Puppeteer: one card in hand always carries the string; a new one is tied once it leaves the hand.
    if (on.includes('puppet')) {
      if (!this.hand.some((c) => c.uid === this.puppetUid)) {
        // the string goes on one of the four lowest cards, so scoring with it takes some doing
        const high = this.bp('puppetHigh', false);
        const pool = this.hand.filter((c) => !isStone(c)).sort((a, b) => (high ? b.rank - a.rank : a.rank - b.rank)).slice(0, 4);
        this.puppetUid = (pool.length ? pick(pool) : this.hand[0])?.uid ?? null;
      }
    } else this.puppetUid = null;
    // A web never holds the whole hand: if every card left is stuck, it lets go.
    if (on.includes('spider') && this.stuckUids?.length) {
      this.stuckUids = this.stuckUids.filter((u) => this.hand.some((c) => c.uid === u));
      if (this.hand.length && this.hand.every((c) => this.stuckUids.includes(c.uid))) this.stuckUids = [];
    }
    if (!on.includes('head')) { this.headKeyUid = null; return; }
    if (this.hand.some((c) => c.uid === this.headKeyUid)) return;
    const hearts = this.hand.filter((c) => !isStone(c) && cardHasSuit(c, 'H'));
    this.headKeyUid = hearts.length ? pick(hearts).uid : null;
  }
  // A number of the Boss's current form (see BOSS_FORMS), or the base game's value.
  // id: whose number, for the few names more than one Boss uses.
  bp(key, dflt, id = null) {
    for (const x of this.bossesOf()) if (x.p && key in x.p && (!id || x.id === id)) return x.p[key];
    return dflt;
  }
  // Can this Boss's weak point be hit right now? inHand: asked for the hand being played (already counted in roundHands).
  _weakOpen(inHand = false, x = this.currentBlind?.boss) {
    const b = this.currentBlind;
    if (!b || b.kind !== 'boss' || !x || !x.weak) return false;
    const wk = x.weakKind || 'std';
    if (wk === 'none') return false;
    if (wk === 'timed') return inHand ? (this.roundHands || 0) <= WEAK_TIMED.hands : (this.roundHands || 0) < WEAK_TIMED.hands;
    return true;
  }
  // Hits still needed before the ability goes (1 for an ordinary weak point).
  weakLeft(x = this.currentBlind?.boss) {
    const b = this.currentBlind;
    return b && b.kind === 'boss' && x ? Math.max(1, (x.weakNeed || 1) - this._hits(x)) : 1;
  }
  // A weak point was hit. Usually the Boss's ability ends for this round and the player earns $3;
  // a multi-stage weak point only cracks until its last hit, and a timed one pays more.
  // In a duo only the Boss that was hit leaves the table.
  _breakBoss(text, x = this.currentBlind?.boss) {
    const b = this.currentBlind;
    if (!b || b.kind !== 'boss' || !x || !this.bossOn(x.id)) return null;
    const wk = x.weakKind || 'std';
    const need = x.weakNeed || 1;
    if (x === b.boss2) this.weakHits2 = (this.weakHits2 || 0) + 1; else this.weakHits = (this.weakHits || 0) + 1;
    const hits = this._hits(x);
    this.roundBreaks = (this.roundBreaks || 0) + 1;
    if (hits < need) {
      this.money += WEAK_CRACK.money;
      this.targetScore = Math.max(1, Math.round(this.targetScore * WEAK_CRACK.target));
      if (x.id === 'flint') this.roundCardsDiscarded = 0; // the count starts over for the next hit
      this.stats.bossCracks = (this.stats.bossCracks || 0) + 1;
      this._note = `裂痕 ${hits}/${need}！${text}——${x.name}還撐著（+$${WEAK_CRACK.money}，目標降為 ${fmtBig(this.targetScore)}）`;
      return this._note;
    }
    const pay = (wk === 'timed' ? WEAK_TIMED.money : 3) + (this.hasVoucher('informant') ? 5 : 0);
    this._disableBoss(x);
    this.bossBroken = true;
    this.bossesGone = (this.bossesGone || 0) + 1;
    this.money += pay;
    this.stats.bossesBroken = (this.stats.bossesBroken || 0) + 1;
    const sleuth = this._onBossBroken();
    const other = this.bossesOf(b).find((o) => o !== x && this.bossOn(o.id));
    const alone = other && this.bossAlone(b, other);
    this._note = `破綻！${text}——${x.name}${b.boss2 ? '離席' : '的能力失效'}（+$${pay}）${sleuth}${alone ? `　${other.name}${alone}` : ''}`;
    return this._note;
  }
  // How a regular Boss turns up this time. The first meeting is always the Boss as written.
  _rollBossVariant(base, meta = loadMeta()) {
    if (!base || base.finisher || base.special) return base;
    const known = !!((meta.bossesSeen && meta.bossesSeen[base.id]) || (meta.bossesDefeated && meta.bossesDefeated[base.id]));
    if (!known) return makeBossVariant(base);
    const forms = BOSS_FORMS[base.id] || [];
    const formId = forms.length && Math.random() < 0.6 ? pick(forms).id : 'a';
    let kind = 'std', need = 1;
    if (base.weak) {
      const r = Math.random();
      if (WEAK_ONE_SHOT.includes(base.id)) kind = r < 0.8 ? 'std' : 'none';
      else if (r < 0.45) kind = 'std';
      else if (r < 0.75) { kind = 'multi'; need = Math.random() < 0.27 ? 3 : 2; }
      else if (r < 0.87) kind = 'timed';
      else kind = 'none';
      if (this.hasVoucher('informant')) { kind = 'std'; need = 1; } // the inside line always knows where to hit
    }
    return makeBossVariant(base, formId, kind, need);
  }
  _bossBlind(base, baseScore, meta) {
    const boss = this._rollBossVariant(base, meta);
    return { name: boss.name, target: Math.round(baseScore * boss.mult), reward: 5 + (boss.weakKind === 'none' ? WEAK_NONE_REWARD : 0), boss };
  }
  // Two Bosses at once: both as they turn up this time, a shared target below what two would ask for.
  _duoBlind(duo, a, b, baseScore, meta) {
    const boss = this._rollBossVariant(a, meta), boss2 = this._rollBossVariant(b, meta);
    const t = { kind: 'boss', boss, boss2, duo: duo.id, duoK: a.special || a.finisher ? 1 : this.ante >= 9 ? DUO_K_HIGH : DUO_K };
    const bare = [boss, boss2].filter((x) => x.weakKind === 'none').length; // extra pay for every one without a weak point
    return { ...t, name: duo.name, target: Math.round(baseScore * this.bossMult(t)), reward: 5 + DUO_REWARD + bare * WEAK_NONE_REWARD };
  }
  // Detective: paid and sharpened every time a weak point is hit.
  _onBossBroken() {
    let paid = 0;
    for (const j of this.jokers) {
      if (j.id !== 'detective' || this.isJokerDisabled(j)) continue;
      j.state.xmult = +((j.state.xmult || 1) + 0.25).toFixed(2);
      this.money += 4; paid += 4;
    }
    return paid ? `；偵探 +$${paid}` : '';
  }
  // Dice Boss: faces 1–6 and what each does to the hand's Mult.
  _rollCraps() { this.crapsFace = 1 + Math.floor(Math.random() * 6); return this.crapsFace; }
  crapsFactor(face = this.crapsFace) { return this.bp('crapsTable', [1, 0.5, 0.5, 0.75, 1, 1.25, 2])[face] || 1; }
  hasJoker(id) { return this.jokers.some((j) => j.id === id && !this.isJokerDisabled(j)); }
  // How hands are read right now: Four Fingers shortens straights and flushes, Stonehenge gives Stone cards a rank of their own.
  _evalOpts() { return { fourFingers: this.hasJoker('four_fingers'), stoneRank: this.hasJoker('stonehenge'), allSuits: this.hasJoker('prism'), clones: this.hasJoker('bunshin') ? 1 : 0 }; }
  // Prism: for your own scoring every card of yours carries all four suits (Bosses still read the printed one).
  _suitFn() { return this.hasJoker('prism') ? (c) => !!c && !isStone(c) : cardHasSuit; }
  // Kaleidoscope: how many different enhancements, editions and seals the deck holds.
  kaleidoKinds() {
    const kinds = new Set();
    for (const c of this.deck) { if (c.enh) kinds.add(`e:${c.enh}`); if (c.ed) kinds.add(`d:${c.ed}`); if (c.seal) kinds.add(`s:${c.seal}`); }
    return kinds.size;
  }
  hasVoucher(id) { return this.vouchers.includes(id); }
  countJoker(id) { return this.jokers.filter((j) => j.id === id && !this.isJokerDisabled(j)).length; }

  // The Bosses of a blind: one, or the two of a duo.
  bossesOf(b = this.currentBlind) { return b && b.kind === 'boss' && b.boss ? (b.boss2 ? [b.boss, b.boss2] : [b.boss]) : NO_BOSS; }
  // Ids of the Bosses whose ability is at work in the round in play (none: not a Boss round / tamed / knocked out).
  bossIds() {
    const b = this.currentBlind;
    if (this.phase !== 'play' || !b || b.kind !== 'boss' || this.bossDisabled) return NO_BOSS;
    if (this.jokers.some((j) => j.id === 'tamer')) return NO_BOSS;
    if (!b.boss2) return [b.boss.id];
    const out = this.bossOut || [];
    return [b.boss.id, b.boss2.id].filter((id) => !out.includes(id));
  }
  bossOn(id) { return this.bossIds().includes(id); }
  // The first active Boss, or null.
  bossId() { return this.bossIds()[0] || null; }
  // Has this Boss (the first one, if none is named) lost its ability?
  isBossTamed(b = this.currentBlind, x = null) {
    if (!b || b.kind !== 'boss') return false;
    if (this.jokers.some((j) => j.id === 'tamer')) return true;
    if (this.phase !== 'play' || b !== this.currentBlind) return false;
    return !!this.bossDisabled || (!!b.boss2 && (this.bossOut || []).includes((x || b.boss).id));
  }
  // How many times the floor's base score this Boss blind asks for. out: ids that no longer count as Bosses —
  // an oversized one among them falls back to the usual 2×.
  bossMult(b, out = NO_BOSS) {
    const own = (x) => (out.includes(x.id) ? Math.min(x.mult, 2) : x.mult);
    return b.boss2 ? ((own(b.boss) + own(b.boss2)) / 2) * (b.duoK || 1) : own(b.boss);
  }
  // Target shown on the blind-select screen (the Tamer caps oversized Boss targets at 2×).
  blindTarget(b) {
    let t = b.target;
    if (b.kind === 'boss' && this.jokers.some((j) => j.id === 'tamer')) {
      t = getAnteBase(this.ante) * this.bossMult(b, this.bossesOf(b).map((x) => x.id));
    }
    if (b.kind === 'boss') t *= 0.85 ** this.jokers.filter((j) => j.id === 'umbrella').length; // Umbrella: −15% each
    if (b.kind === 'boss' && !b.boss2) t *= 0.9 ** this.jokers.filter((j) => j.id === 'sow_discord').length; // Sow Discord, with nobody to set against anybody
    return Math.round(t * (b.targetMod || 1)); // targetMod: raised by a tower encounter
  }
  // Boss description with live specifics (locked hand type, tamed state…).
  bossDesc(b = this.currentBlind, x = b?.boss) {
    if (!b || b.kind !== 'boss') return '';
    const live = this.phase === 'play' && b === this.currentBlind;
    if (live && this.bossBroken && this.isBossTamed(b, x)) return `${x.desc}（抓到破綻，效果已失效）`;
    if (this.isBossTamed(b, x)) return `${x.desc}（效果已失效）`;
    if (x.id === 'needle' && live && this.needleHand) return `${x.desc}（今天量的是：${HANDS[this.needleHand].name}）`;
    if (x.id === 'psychic' && live && this.psychicHand) return `${x.desc}（下一手預言：${HANDS[this.psychicHand].name}）`;
    if (x.id === 'water' && live && this.waterLevel > 0) return `${x.desc}（水位：手牌上限 −${this.waterLevel}）`;
    if (x.id === 'manacle' && live) return `${x.desc}（目前 −${Math.max(0, this.bp('manacleN', 3) - this.manacleSlack)}）`;
    if (x.id === 'mouth' && live && this.mouthHandId && this.mouthEaten > 0) return `${x.desc}（已鎖定：${HANDS[this.mouthHandId].name}，下一口 +${5 * (this.mouthEaten + 1)}）`;
    if (x.id === 'flint' && live && this.roundCardsDiscarded > 0 && x.weakKind !== 'none') return `${x.desc}（已棄 ${this.roundCardsDiscarded} / ${this.bp('flintNeed', 6)} 張）`;
    if (x.id === 'ox') {
      const hid = live && this.oxHandId ? this.oxHandId : this.mostPlayedHandId();
      const second = live ? this.oxHandId2 : (x.p?.oxTwo ? this._oxSecond(hid) : null);
      const two = second ? `、${HANDS[second].name}` : '';
      return `${x.desc}（目前：${HANDS[hid].name}${two}）`;
    }
    if (x.id === 'eye' && x.p?.eyeBan) return `${x.desc}（他盯著：${HANDS[live && this.eyeBanHand ? this.eyeBanHand : this.mostPlayedHandId()].name}）`;
    if (x.id === 'mouth' && x.p?.mouthPick && !live) return `${x.desc}（他點的是：${HANDS[this.mostPlayedHandId()].name}）`;
    if (x.id === 'mouth' && live && this.mouthHandId) return `${x.desc}（已鎖定：${HANDS[this.mouthHandId].name}）`;
    if (x.id === 'craps' && live && this.crapsFace) return `${x.desc}（現在：🎲${this.crapsFace} 點 ×${this.crapsFactor()}）`;
    if (x.id === 'tide' && live) return `${x.desc}（下一手：${this._tideHigh((this.roundHands || 0) + 1) ? `漲潮 ×${this.bp('tideHi', 1.5)}` : `退潮 ×${this.bp('tideLo', 0.5)}`}）`;
    if (x.id === 'domino' && live && this.dominoRanks?.length) return `${x.desc}（上一手：${[...new Set(this.dominoRanks)].sort((p, q) => q - p).map((r) => RANK_LABEL[r]).join('、')}）`;
    if (x.id === 'metronome' && live && this.metroLast) {
      const mode = this.bp('metroMode', 'up'), n = this.metroLast;
      const want = mode === 'down' ? (n > 1 ? `這手要 ${n - 1} 張以下` : '這手不限') : mode === 'diff' ? `這手不能是 ${n} 張` : (n < 5 ? `這手要 ${n + 1} 張以上` : '這手不限');
      return `${x.desc}（上一手 ${n} 張，${want}）`;
    }
    if (x.id === 'spider' && live && this.stuckUids?.length) return `${x.desc}（已黏住 ${this.stuckUids.length} 張）`;
    if (x.id === 'crown' && live && this.crownBest != null) return `${x.desc}（要大過：${HANDS[HAND_ORDER[this.crownBest]].name}）`;
    if (x.id === 'looking_glass' && live) return `${x.desc}（單手上限：${fmtBig(this.targetScore * (this.bossPhase2 ? 0.3 : 0.4))}）`;
    if (x.id === 'leaf' && live && !this.leafActive) return `${x.desc}（已解除）`;
    if (x.id === 'house' && live && this.houseSuit) return `${x.desc}（本手失效：${[this.houseSuit, this.houseSuit2].filter(Boolean).map((u) => `${SUIT_INFO[u].name} ${SUIT_INFO[u].symbol}`).join('、')}）`;
    const alone = this.bossAlone(b, x);
    if (x.id === 'fate' && live && this.fateHand) return `${x.desc}（這一手寫的是：${HANDS[this.fateHand].name}${alone ? `；${alone}` : ''}）`;
    if (alone) return `${x.desc}（${alone}）`;
    if (x.id === 'parrot' && live && this.parrotWords().length) return `${x.desc}（學走了：${this.parrotWords().join('、')}）`;
    if (x.id === 'abyss' && live) return `${x.desc}（牌庫剩 ${this.drawPile.length} 張）`;
    if (x.id === 'gatekeeper' && live) return `${x.desc}（這一手至少要 ${fmtBig(this.doorNeed())} 分）`;
    if (x.id === 'clipper' && live && this.bp('clipFade', false)) return `${x.desc}（這一手算 ${this.clipN()} 張）`;
    if ((x.id === 'sun_orb' || x.id === 'moon_orb') && live) return `${x.desc}（現在是${this.isDay() ? '白天' : '夜晚'}）`;
    return x.desc;
  }
  mostPlayedHandId() {
    // Ties resolve to the humbler hand (High Card first), so an unplayed run never names a secret hand.
    let best = 'high_card', bestN = -1;
    for (const id of [...HAND_ORDER].reverse()) {
      const n = this.handPlayed[id] || 0;
      if (n > bestN) { best = id; bestN = n; }
    }
    return best;
  }
  // An encounter's effect on this floor (0 when there is none, or the floor has moved on)
  _fx(key) { const f = this.floorFx; return f && f.ante === this.ante ? (f[key] || 0) : 0; }
  getHandSize() {
    let n = this.handSize + (this.extraDealt || 0) + this._fx('handSize') + this.countJoker('juggler') - 2 * this.countJoker('stuntman')
      + 3 * this.countJoker('troubadour') - this.countJoker('merry_andy')
      + this.jokers.reduce((t, j) => t + (j.id === 'turtle_bean' ? (j.state.size || 0) : 0), 0);
    if (this.stageRuleId() === 'zero_g') n += 2;
    n += this.moon()?.size || 0;
    const on = this.bossIds();
    if (on.includes('manacle')) n -= Math.max(0, this.bp('manacleN', 3) - (this.manacleSlack || 0));
    if (on.includes('water') && this.waterLevel > 0) n = Math.max(Math.min(n, this.bp('waterMin', 7)), n - this.waterLevel);
    if (on.includes('bell') && this.bossPhase2) n -= 2;
    return Math.max(1, n);
  }
  // How many cards of the hand count towards its size: 磐爺 carries a few stones for you
  handLoad() { return this.hand.length - (this.deckId === 'rock' ? Math.min(ROCK_CARRY, this.hand.filter((c) => c.enh === 'stone').length) : 0); }
  getMaxDiscards() { return Math.max(0, this.baseDiscards + (this.moon()?.discards || 0) + this._fx('discards') + this.countJoker('drunkard') + 3 * this.countJoker('merry_andy') + (this.stageRuleId() === 'round' ? 1 : 0)); }
  // Negative-edition Jokers do not take up a slot.
  getMaxJokers() { return this.maxJokers + this.jokers.filter((j) => j.ed === 'neg').length; }
  canUseNow(it) {
    if (it.kind === 'planet') return true;
    if (it.kind === 'tarot') return TAROT_MAP[it.id].minSel === 0;
    if (it.kind === 'sign') return SIGN_MAP[it.id].minSel === 0;
    if (it.kind === 'spectral') { const d = SPECTRAL_MAP[it.id]; return d.minSel === 0 && !d.needsHand; }
    return false;
  }
  isFaceDown(card) { return !!card && (this.faceDownUids || []).includes(card.uid); }
  takeNote() { const n = this._note || null; this._note = null; return n; }
  // Deck ids unlocked since the UI last asked (shown once as a cut-in).
  takeUnlocks() { const u = this.newUnlocks || []; this.newUnlocks = []; if (u.length) this.save(); return u; }

  // ----- Build Joker helpers -----
  startSize() { return this.startDeckSize || (this.deckId === 'abandoned' ? 40 : 52); }
  // A chance roll in the player's favour; each Loaded Dice doubles the odds.
  luck(p) {
    const hit = Math.random() < Math.min(1, p * 2 ** this.countJoker('dice') * (this._fx('luck') || 1));
    // Gambler's Fallacy keeps count of every miss and forgets it all on a win
    for (const j of this.jokers) if (j.id === 'gambler_fallacy') j.state.mult = hit ? 0 : (j.state.mult || 0) + 1;
    if (hit) this._luckHits = (this._luckHits || 0) + 1;
    return hit;
  }
  // A Joker arrives (shop, pack, or anything else, caught at the next blind): Loan Shark pays out.
  _onJokerGained(j) {
    if (j.id === 'loan_shark' && !j.state.lent) { j.state.lent = true; j.state.debt = 20; this.money += 15; }
  }
  // events: where to say so while a hand or a discard is being played out.
  _onCardsDestroyed(cards, events = null) {
    const say = (e) => { if (events) events.push(e); };
    const gone = cards.filter((c) => c && !isJunk(c));
    if (!gone.length) return;
    const glass = gone.filter((c) => c.enh === 'glass').length;
    for (const j of this.jokers) {
      if (j.id === 'glass_joker' && glass > 0) {
        j.state.xmult = +((j.state.xmult || 1) + 0.75 * glass).toFixed(2);
        say({ kind: 'joker_info', uid: j.uid, text: `×${j.state.xmult}` });
      }
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'powder_keg') {
        j.state.xmult = +((j.state.xmult || 1) + 0.2 * gone.length).toFixed(2);
        say({ kind: 'joker_info', uid: j.uid, text: `×${j.state.xmult.toFixed(1)}` });
      }
      if (j.id === 'scavenger') { this.money += 3 * gone.length; say({ kind: 'joker_info', uid: j.uid, text: `撿到 $${3 * gone.length}` }); }
    }
    // A black seal leaves something behind
    for (const c of gone) {
      if (c.seal !== 'black' || this.consumables.length >= this.maxCons) continue;
      const id = this._randomSpectralId(false);
      this.consumables.push(this._makeConsumable('spectral', id));
      say({ kind: 'info', uid: c.uid, text: `黑蠟封→${SPECTRAL_MAP[id].name}` });
    }
    this.stats.destroyed = (this.stats.destroyed || 0) + gone.length;
  }
  _onCardAdded(n = 1) {
    for (const j of this.jokers) if (j.id === 'hologram') j.state.xmult = +((j.state.xmult || 1) + 0.25 * n).toFixed(2);
  }
  // worth: what the sale brought in (for a Joker 金滿 redeems at cost, its ordinary value: he is giving your own money back)
  _onSold(worth = 0) {
    for (const j of this.jokers) {
      if (j.id === 'campfire') j.state.xmult = +((j.state.xmult || 1) + 0.25).toFixed(2);
      if (j.id === 'gavel' && worth > 0) j.state.xmult = +((j.state.xmult || 1) + 0.05 * worth).toFixed(2);
    }
  }
  _saleWorth(item, got) {
    const redeemed = this.deckId === 'yellow' && item.kind === 'joker' && item.paid > 0;
    return redeemed ? got - item.paid + Math.max(1, Math.floor((item.cost || 2) / 2)) : got;
  }

  // ----- Stage rules -----
  stageRuleId() { return STAGE_RULES[this.ante]?.id || null; }
  getMaxHands() { return Math.max(1, this.baseHands + this._fx('hands') + (this.stageRuleId() === 'house' ? 1 : 0) - this.countJoker('troubadour')); }
  getInterestCap() { return this.interestCap + this._fx('interestCap') + (this.stageRuleId() === 'vip' ? 5 : 0); }
  rerollPrice() {
    if (this.stageRuleId() === 'spin' && !this.spinUsed) return 0;
    if (this.freeRerolls > 0) return 0;
    return this.rerollCost;
  }

  getHandStats(handId) {
    const h = HANDS[handId] || HANDS.high_card;
    const lv = (this.handLevels[handId] || 1) + (this.stageRuleId() === 'record' ? 1 : 0);
    return {
      id: handId, name: h.name, level: lv,
      chips: h.chips + (lv - 1) * h.dChips,
      mult: h.mult + (lv - 1) * h.dMult,
    };
  }

  priceOf(base, isInitialShop = false) {
    if (isInitialShop && this.shopHalfOff) return Math.max(1, Math.floor(base * 0.5));
    return Math.max(1, Math.floor(base * this.discount * (this._fx('discount') || 1) * (this.stageRuleId() === 'sale' ? 0.8 : 1)));
  }

  sellValue(item) {
    // 金滿 (yellow deck) runs a pawnshop: a Joker bought in the shop sells for exactly what was paid for it
    const redeem = this.deckId === 'yellow' && item.kind === 'joker' && item.paid > 0;
    const base = redeem ? item.paid : Math.max(1, Math.floor((item.cost || 2) / 2));
    return base + (item.state?.sellBonus || 0) + (this.stageRuleId() === 'pawn' ? 3 : 0);
  }
  // 錢伯 (green deck) gives change: $1 back for every $4 spent in the shop
  _spent(n) {
    if (!(n > 0)) return;
    this.shopSpent = true;
    if (this.hasVoucher('gift_threshold')) { this.giftBank = (this.giftBank || 0) + n; this._payGifts(); }
    if (this.deckId !== 'green') return;
    this.changeBank = (this.changeBank || 0) + n;
    const back = Math.floor(this.changeBank / GREEN_CHANGE_PER);
    if (back > 0) { this.changeBank -= back * GREEN_CHANGE_PER; this.money += back; this.changeGiven = (this.changeGiven || 0) + back; this.stats.change = (this.stats.change || 0) + back; }
  }
  _payGifts() {
    while ((this.giftBank || 0) >= GIFT_EVERY && this.consumables.length < this.maxCons) {
      this.giftBank -= GIFT_EVERY;
      const it = Math.random() < 0.5 ? this._makeConsumable('tarot', pick(TAROTS).id) : this._makeConsumable('planet', this._pickRandomPlanet().id);
      this.consumables.push(it);
      this.shopPops.push({ at: 'cons', text: `滿額贈：${(it.kind === 'tarot' ? TAROT_MAP : PLANET_MAP)[it.id].name}` });
    }
  }
  takeShopPops() { const p = this.shopPops || []; this.shopPops = []; return p; }
  // 試吃券: the dearest pack still on the counter costs nothing, once a floor
  _freePack() {
    if (!this.hasVoucher('free_pack') || this.freePackAnte === this.ante) return;
    const left = this.shopPacks.filter((p) => !p.bought).sort((a, b) => b.price - a.price)[0];
    if (!left) return;
    left.price = 0;
    this.freePackAnte = this.ante;
  }
  _sealIds() { return Object.keys(SEALS).filter((id) => !this.classic || !SEALS[id].s2); }
  _packPool() { return this.classic ? PACKS.filter((p) => !p.s2) : PACKS; }
  // A pack as it is sold right now (加量包 puts one more card in)
  packDef(id) {
    const d = PACK_MAP[id];
    return this.hasVoucher('big_pack') ? { ...d, count: d.count + 1, desc: d.desc.replace(/從 \d+ 張/, `從 ${d.count + 1} 張`) } : d;
  }
  // 換角通知: swap this floor's Boss, once a floor, while choosing a blind
  canRecast() { return this.hasVoucher('recast') && this.recastAnte !== this.ante && this.phase === 'blinds' && !this.pendingEvent && this._bossSwapPool().length > 0; }
  recastBoss() {
    if (!this.canRecast()) return null;
    this.recastAnte = this.ante;
    const out = [];
    this._eventOp(['rerollBoss'], out);
    this.save();
    return out[0] || null;
  }
  // Vouchers with something to keep an eye on, for the sidebar: [{ name, desc, off }]
  voucherEffects() {
    const out = [];
    const has = (id) => this.hasVoucher(id);
    if (has('overtime')) { const used = this.overtimeAnte === this.ante; out.push({ id: 'overtime', name: this.overtimeOn ? '延長賽 ×2' : used ? '延長賽 已用' : '延長賽 待命', desc: this.overtimeOn ? '加時的這一手 ×2 倍率。' : used ? '這一關的加時已經用掉，下一關恢復。' : '這一關出牌用完還沒過關時，加時 1 手，那一手 ×2 倍率。', off: used && !this.overtimeOn }); }
    if (has('opening_night') && this.phase === 'play' && (this.roundHands || 0) === 0) out.push({ id: 'opening_night', name: '首演 ×1.5', desc: '這回合的第一手 ×1.5 倍率。' });
    if (has('recast')) { const used = this.recastAnte === this.ante; out.push({ id: 'recast', name: used ? '換角 已用' : '換角 可用', desc: used ? '這一關已經換過 Boss，下一關恢復。' : '在選擇盲注的畫面，可以免費換掉這一關的 Boss。', off: used }); }
    if (has('gift_threshold')) out.push({ id: 'gift_threshold', name: `滿額贈 $${this.giftBank || 0}/${GIFT_EVERY}`, desc: `在商店每花滿 $${GIFT_EVERY}，送 1 張塔羅牌或星球牌。沒有空位時先記著，下次花錢或離開商店時再送。` });
    if (has('blank') && this.blankLeft > 0) out.push({ id: 'blank', name: `空白券 ${BLANK_BOSSES - this.blankLeft}/${BLANK_BOSSES}`, desc: `再擊敗 ${this.blankLeft} 個 Boss，小丑牌欄位就會 +1 格。` });
    return out;
  }
  takeChange() { const c = this.changeGiven || 0; this.changeGiven = 0; return c; }
  // What the partner's deck is doing right now, for the sidebar: [{ name, desc }]
  partnerEffects() {
    const out = [];
    if (this.deckId === 'blue' && this.phase === 'play') out.push({ name: `偷發 +${this.extraDealt || 0}`, desc: `阿青每在你打出一手之後多發 1 張牌：這回合手牌上限 +${this.extraDealt || 0}（最多 +${BLUE_EXTRA_MAX}）。沒打完的手數不折現。` });
    if (this.deckId === 'painted' && this.phase === 'play' && (this.roundHands || 0) === 0) out.push({ name: '待上色', desc: '這回合第一手打出的牌裡，1 張還沒有增強的牌會被朵朵上色（永久獲得隨機增強效果）。' });
    if (this.deckId === 'green') out.push({ name: `找零 $${this.changeBank || 0}/${GREEN_CHANGE_PER}`, desc: `在商店每花滿 $${GREEN_CHANGE_PER}（含重擲），錢伯找零 $1。目前累計 $${this.changeBank || 0}。` });
    if (this.deckId === 'moon') {
      const m = this.moon(), n = this.moon(true);
      out.push({ name: m ? `${m.icon} ${this.moonlit && this.phase === 'play' ? `下一手 ×${m.x || MOONS.find((x) => x.x).x}` : m.name}` : `下一晚 ${n.icon} ${n.name}`, desc: `${m ? `今晚是${m.name}：${m.desc}。` : ''}下一個回合是${n.name}：${n.desc}。月亮照新月、上弦、滿月、下弦的順序輪，跳過的盲注不算一晚。付 $${this.fare()} 趕車，月亮馬上走到下一面；同一關每多趕一次貴 $${FARE}。` });
    }
    if (this.deckId === 'powder') out.push({ name: `火柴 ${this.matches} 根`, desc: `每關 ${MATCHES} 根火柴，上樓補滿，每回合最多點 1 張手牌。點著就開始倒數：馬上打 ×${FUSE[0]}，等一手 ×${FUSE[1]}，等兩手 ×${FUSE[2]}，再不打就在手上炸掉。打出去也會炸掉（離開牌組）；過關時還沒打，引信就熄掉。` });
    if (this.deckId === 'volt') out.push({ name: this.armed ? `放電 ×${this.surgeX()}` : `電量 ${this.volts} / ${VOLT_MAX}`, desc: `過關時，沒用完的出牌和棄牌各存 1 格電，最多 ${VOLT_MAX} 格。點阿伏就全部放進下一手，每格 +×${VOLT_STEP}。` });
    if (this.deckId === 'nine') out.push({ name: this.rescued && this.phase === 'play' ? `最後一手 ×${this.lastStandX()}` : `剩 ${this.lives} 條命`, desc: `每回合一次，花 1 條命，小九從棄牌堆叼回 1 張你指定的牌。出牌用完還沒過關時，只要還有 ${RESCUE} 條命以上，牠會全部押上：用手上剩的牌再出 1 手，每條命 +×${LIFE_X} 倍率。打倒 Boss 補回 ${LIVES_BACK} 條，最多 ${LIVES} 條。` });
    if (this.deckId === 'rock' && this.phase === 'play') { const n = Math.min(ROCK_CARRY, this.hand.filter((c) => c.enh === 'stone').length); out.push({ name: `扛著 ${n} / ${ROCK_CARRY} 顆`, desc: `手上最多 ${ROCK_CARRY} 張石頭牌不佔手牌上限，磐爺替你扛著。每回合一次，他可以把扛著的石頭跟著你的牌一起丟出去，不佔 5 張的名額。` }); }
    if (this.deckId === 'yellow') out.push({ name: '當鋪價', desc: `在商店買的小丑牌，賣出時拿回當初付的全額。算利息時，金滿的 $${YELLOW_PRINCIPAL} 本金也算進去。` });
    return out;
  }

  // ----- Partners of the younger schools -----
  // 望舒: tonight's moon while a round is on; `next`: the one that comes up with the next round
  moon(next = false) {
    if (this.deckId !== 'moon' || (!next && !['play', 'cashout'].includes(this.phase))) return null;
    return MOONS[(this.moonNight + (next ? 0 : -1) + MOONS.length) % MOONS.length];
  }
  // 阿伏: what the bars that are ready (or n of them) make of a hand
  surgeX(n = this.armed) { return +(1 + VOLT_STEP * n).toFixed(2); }
  // The one card a move is meant for: whatever is selected besides the card the Bell holds fast
  _skillCard() {
    const sel = this.getSelectedCards(), free = sel.filter((c) => c.uid !== this.forcedUid);
    return free.length === 1 ? free[0] : sel.length === 1 ? sel[0] : null;
  }
  // 小九: what the lives are worth that bought the last hand
  lastStandX() { return +(1 + LIFE_X * this.rescued).toFixed(1); }
  // 望舒: what the next ride costs
  fare() { return FARE * (this.rides + 1); }
  // 磐爺: the stones he would throw along with a hand (those you play yourself are not his to throw)
  carried() { return this.deckId === 'rock' ? this.hand.filter((c) => c.enh === 'stone' && !this.selectedUids.includes(c.uid)).slice(0, ROCK_CARRY) : []; }
  // What can be asked of the partner right now: { id, name, left, ready, why, on }. why: what is missing, in words
  skillNow() {
    const id = this.classic ? null : DECK_MAP[this.deckId]?.skill;
    if (!id) return null;
    const out = { id, name: SKILLS[id].name, need: SKILLS[id].need || null, left: null, ready: false, on: false, why: '' };
    const say = (why) => { out.why = why; out.ready = !why; return out; };
    if (this.phase !== 'play') return say('要在出牌的時候');
    if (id === 'surge') {
      out.left = this.armed || this.volts;
      out.on = this.armed > 0;
      return say(out.left ? '' : '還沒有電：過關時沒用完的出牌和棄牌會存進來');
    }
    if (id === 'drive') {
      out.left = this.fare();
      out.next = this.moon(true);
      return say(this.money >= out.left ? '' : `車資要 $${out.left}`);
    }
    if (id === 'hurl') {
      out.left = this.carried().length;
      out.on = this.hurl;
      return say(this.skillUsed ? '這回合丟過了' : out.left || this.hurl ? '' : '手上還沒有石頭牌');
    }
    if (id === 'fetch') {
      out.left = this.lives;
      return say(this.skillUsed ? '這回合叼過了' : !this.lives ? '命用完了：打倒 Boss 會補回來' : this.fetchable().length ? '' : '棄牌堆還沒有牌');
    }
    out.left = id === 'fuse' ? this.matches : this.skillUsed ? 0 : 1;
    if (!out.left && id === 'fuse') return say('火柴用完了：上樓會補滿');
    if (this.skillUsed) return say('這回合用過了');
    const c = this._skillCard();
    if (!c) return say('先選 1 張手牌');
    if (this.isFaceDown(c)) return say('蓋著的牌不行');
    if (isJunk(c)) return say('廢紙不行');
    if (id === 'fuse' && c.enh === 'bomb') return say('這張已經會炸了');
    return say('');
  }
  fetchable() { return this.discardPile.filter((c) => !isJunk(c)); }
  // Ask. uid: for 叼牌, which card of the discard pile. → { text, uid } or null when it cannot be done
  useSkill(uid = null) {
    const now = this.skillNow();
    if (!now?.ready) return null;
    let out = null;
    if (now.id === 'mirror') {
      // a card for this round only, like the Cuckoo's egg: it is in no deck, so it is gone when the round is
      const c = this._skillCard(), twin = { ...c, uid: this._uid(), egg: true, mirror: true };
      this.hand.push(twin);
      this.sortHand();
      this.skillUsed = true;
      out = { text: '分身！', uid: twin.uid };
    } else if (now.id === 'fuse') {
      const c = this._skillCard();
      c.lit = c.enh || '';
      c.fuse = 0;
      c.enh = 'bomb';
      this.matches--;
      this.skillUsed = true;
      out = { text: `點著了！×${FUSE[0]}`, uid: c.uid };
    } else if (now.id === 'surge') {
      [this.armed, this.volts] = this.armed ? [0, this.armed] : [this.volts, 0];
      out = { text: this.armed ? `下一手 ×${this.surgeX()}` : '先不放', uid: null };
    } else if (now.id === 'hurl') {
      this.hurl = !this.hurl;
      out = { text: this.hurl ? `下一手多丟 ${now.left} 顆` : '先不丟', uid: null };
    } else if (now.id === 'drive') {
      // the next night comes at once, and so does what it brings; what the last one gave stays given
      this.money -= this.fare();
      this.rides++;
      this.moonNight++;
      const m = this.moon();
      this.discardsLeft += m.discards || 0;
      if (m.x) this.moonlit = true;
      if (m.size) this._drawToFull();
      if (m.target) this.targetScore = Math.round(this.targetScore * m.target);
      out = { text: `${m.icon} ${m.desc}`, uid: null };
      if (this.roundScore >= this.targetScore) out.won = this._winBlind(); // the moon took the bite that was missing
    } else {
      const c = this.fetchable().find((x) => x.uid === uid);
      if (!c) return null;
      this.discardPile = this.discardPile.filter((x) => x !== c);
      this.hand.push(c);
      this.sortHand();
      this.lives--;
      this.skillUsed = true;
      out = { text: '叼回來了', uid: c.uid };
    }
    this.save();
    return out;
  }

  // What the Plant, the Magnet and the Pillar pick on in their current form
  _plantEats(card) {
    if (isStone(card)) return false;
    if (this.bp('plantSmall', false)) return card.rank >= 2 && card.rank <= 5;
    return isFaceCard(card) || (this.bp('plantAces', false) && card.rank === 14);
  }
  _magnetHits(card) {
    const mode = this.bp('magnetMode', 'enh');
    if (mode === 'mark') return !!(card.ed || card.seal);
    if (mode === 'all') return !!(card.enh || card.ed || card.seal);
    return !!card.enh;
  }
  _pillarHit(card) {
    return ((this.bp('pillarDiscards', false) ? this.anteDiscardedUids : this.antePlayedUids) || []).includes(card.uid);
  }
  isCardDebuffed(card) {
    for (const bid of this.bossIds()) if (this._debuffedBy(bid, card)) return true;
    return false;
  }
  _debuffedBy(bid, card) {
    const sb = BOSS_SUIT[bid];
    if (sb) {
      if (cardHasSuit(card, sb) && (!this.bp('suitHigh', false, bid) || (!isStone(card) && card.rank >= 10))) return true;
      const also = this.bp('suitPair', null, bid);
      return !!also && cardHasSuit(card, also);
    }
    if (bid === 'plant') return this._plantEats(card);
    if (bid === 'magnet') return this._magnetHits(card);
    if (bid === 'pillar') return this._pillarHit(card);
    if (bid === 'parrot') return this._parroted(card);
    if (bid === 'tooth') return !!this.toothUnpaid && this.toothUnpaid.includes(card.uid);
    if (bid === 'leaf') return !!this.leafActive;
    if (bid === 'house') return (!!this.houseSuit && cardHasSuit(card, this.houseSuit)) || (!!this.houseSuit2 && cardHasSuit(card, this.houseSuit2));
    // The twins of floor 16 take turns: the Sun blanks the black cards by day, the Moon the red ones by night
    if (bid === 'sun_orb') return this.isDay() && !isStone(card) && ((cardHasSuit(card, 'S') || cardHasSuit(card, 'C')) && card.enh !== 'wild' || (this.bossPhase2 && isFaceCard(card)));
    if (bid === 'moon_orb') return !this.isDay() && !isStone(card) && ((cardHasSuit(card, 'H') || cardHasSuit(card, 'D')) && card.enh !== 'wild' || (this.bossPhase2 && card.rank <= 6));
    return false;
  }
  // Which hand of the round is meant: the one being scored, or otherwise the next one.
  _nth() { return (this.roundHands || 0) + (this._scoring ? 0 : 1); }
  isDay() {
    const on = this.bossIds(), sun = on.includes('sun_orb'), moon = on.includes('moon_orb');
    return sun !== moon ? sun : this._nth() % 2 === 1; // alone at the table, its time of day never ends
  }
  // Parrot: has it picked up this card's rank (or suit) from the hands before?
  _parroted(card) {
    if (isStone(card)) return false;
    const p = this.parrotSaid || [];
    return this.bp('parrotSuit', false) ? p.some((u) => cardHasSuit(card, u)) : p.some((list) => list.includes(card.rank));
  }
  parrotWords() {
    const p = this.parrotSaid || [];
    if (this.bp('parrotSuit', false)) return p.map((u) => `${SUIT_INFO[u].name} ${SUIT_INFO[u].symbol}`);
    return [...new Set(p.flat())].sort((a, b) => b - a).map((r) => RANK_LABEL[r]);
  }
  _parrotLearns() {
    const heard = this._heard || [];
    this._heard = null;
    if (this.bp('parrotSuit', false)) {
      const top = SUITS.map((u) => [u, heard.filter((c) => c.suit === u).length]).sort((a, b) => b[1] - a[1])[0];
      this.parrotSaid = top[1] > 0 ? [top[0]] : [];
    } else this.parrotSaid = [...(this.parrotSaid || []), [...new Set(heard.map((c) => c.rank))]].slice(-this.bp('parrotMem', 1));
  }
  // Scales: how far apart the two sides are (red / black, or odd / even). Wild cards weigh nothing.
  _balance(cards) {
    const odd = this.bp('scMode', 'colour') === 'parity';
    let n = 0;
    for (const c of cards) {
      if (isStone(c) || (!odd && c.enh === 'wild')) continue;
      n += (odd ? c.rank === 14 || c.rank % 2 === 1 : c.suit === 'H' || c.suit === 'D') ? 1 : -1;
    }
    return Math.abs(n);
  }
  // How many cards in the discard pile answer to a test (Tombstone)
  pileCount(fn) { return this.discardPile.filter(fn).length; }
  // Clipper: how many scoring cards get through this hand
  clipN() { return this.bp('clipFade', false) ? Math.max(2, 6 - this._nth()) : this.bp('clipN', 3); }
  // Gatekeeper: what a hand has to score to count at all
  doorNeed() { return Math.round(this.targetScore * (this.bp('doorMin', 0.15) + this.bp('doorStep', 0) * (this._nth() - 1))); }

  _rollAnteBlinds() {
    const base = getAnteBase(this.ante);
    const isFinisherAnte = this.ante % 8 === 0;
    let duo = null; // a pair from BOSS_DUOS when two Bosses sit at this floor's table
    // Partners still locked: their Boss is guaranteed on its own floor and never shows up before it.
    const meta = loadMeta();
    const wanted = DECKS.filter((d) => d.unlock && d.unlock.boss && !isDeckUnlocked(d.id, meta));
    const forced = wanted.find((d) => d.unlock.ante === this.ante);
    const reserved = new Set(wanted.filter((d) => d.unlock.ante > this.ante).map((d) => d.unlock.boss));
    let bossPool;
    const own = BOSS_BLINDS.filter((b) => b.floor === this.ante); // floors with a Boss of their own (12, 16, 20)
    if (own.length) {
      bossPool = own.slice(0, 1);
      duo = BOSS_DUOS.find((d) => d.floor === this.ante) || null;
    } else if (forced && BOSS_MAP[forced.unlock.boss]) {
      bossPool = [BOSS_MAP[forced.unlock.boss]];
    } else if (isFinisherAnte) {
      bossPool = BOSS_BLINDS.filter((b) => b.finisher && !this.usedFinisherIds.includes(b.id));
      if (bossPool.length === 0) { this.usedFinisherIds = []; bossPool = BOSS_BLINDS.filter((b) => b.finisher); }
    } else {
      const eligible = (b) => !b.finisher && !b.special && (b.minAnte || 1) <= this.ante;
      bossPool = BOSS_BLINDS.filter((b) => eligible(b) && !this.usedBossIds.includes(b.id) && !reserved.has(b.id));
      if (bossPool.length === 0) bossPool = BOSS_BLINDS.filter((b) => eligible(b) && !this.usedBossIds.includes(b.id));
      if (bossPool.length === 0) { this.usedBossIds = []; bossPool = BOSS_BLINDS.filter(eligible); }
    }
    if (!duo && !forced && !isFinisherAnte && this._duoFloor()) duo = this._pickDuo(meta);
    let boss = duo ? BOSS_MAP[duo.a] : pick(bossPool), partner = duo ? BOSS_MAP[duo.b] : null;
    if (boss.finisher && this.ante > LAST_FLOOR) { // the endless stretch: relics come in pairs
      partner = pick(BOSS_BLINDS.filter((b) => b.finisher && b.id !== boss.id));
      duo = RELIC_DUO;
    }
    for (const x of partner ? [boss, partner] : [boss]) this._markBossUsed(x);
    this.antePlayedUids = [];
    this.anteDiscardedUids = [];
    const bb = partner ? this._duoBlind(duo, boss, partner, base, meta) : this._bossBlind(boss, base, meta);
    const t1 = pick(SKIP_TAGS);
    const t2 = pick(SKIP_TAGS.filter((t) => t.id !== t1.id));
    this.anteBlinds = [
      { idx: 0, kind: 'small', name: '小盲注', short: 'SB', target: base, reward: 3, tag: t1, status: 'current' },
      { idx: 1, kind: 'big',   name: '大盲注', short: 'BB', target: Math.round(base * 1.5), reward: 4, tag: t2, status: 'upcoming' },
      { idx: 2, kind: 'boss',  name: bb.name, short: 'BOSS', target: bb.target, reward: bb.reward, boss: bb.boss, status: 'upcoming',
        ...(bb.boss2 ? { boss2: bb.boss2, duo: bb.duo, duoK: bb.duoK } : {}) },
    ];
    this.blindIdx = 0;
  }
  _markBossUsed(x) {
    if (x.special) return;
    const used = x.finisher ? this.usedFinisherIds : this.usedBossIds;
    if (!used.includes(x.id)) used.push(x.id);
  }
  // Does this floor seat two Bosses? Some always do; after the last floor it is a toss-up.
  _duoFloor() {
    if (this.classic) return false;
    return DUO_FLOORS.includes(this.ante) || (this.ante > LAST_FLOOR && Math.random() < DUO_ENDLESS);
  }
  // A pair that fits the floor: one not met this run if possible, and never with a Boss a locked partner waits behind.
  _pickDuo(meta = loadMeta(), floor = Math.max(5, this.ante)) {
    const held = new Set(DECKS.filter((d) => d.unlock && d.unlock.boss && d.unlock.ante > this.ante && !isDeckUnlocked(d.id, meta)).map((d) => d.unlock.boss));
    const fits = BOSS_DUOS.filter((d) => !d.floor && (d.min || 1) <= floor && !held.has(d.a) && !held.has(d.b));
    const fresh = fits.filter((d) => !(this.usedDuoIds || []).includes(d.id));
    const unseen = fresh.filter((d) => !this.usedBossIds.includes(d.a) && !this.usedBossIds.includes(d.b));
    const d = pick(unseen.length ? unseen : fresh.length ? fresh : fits);
    if (d) this.usedDuoIds = [...new Set([...(this.usedDuoIds || []), d.id])];
    return d || null;
  }

  _rollAnteVoucher() {
    const avail = VOUCHERS.filter((v) => !this.vouchers.includes(v.id));
    this.shopVoucher = avail.length ? { kind: 'voucher', id: pick(avail).id, bought: false } : null;
  }

  selectBlind() {
    if (this.phase !== 'blinds' || this.pendingEvent) return;
    const b = this.anteBlinds[this.blindIdx];
    this.currentBlind = b;
    this.phase = 'play';
    this.bossDisabled = false;
    this.roundScore = 0;
    this.round++;
    this.usedHandsThisRound = [];
    this.disabledJokerUid = null;
    this.disabledJokerUid2 = null;
    this.houseSuit2 = null;
    this.bossBroken = false;
    this.bossPhase2 = false;
    this.pendingBreak = null;
    this.headKeyUid = null;
    this.waterLevel = 0;
    this.manacleSlack = 0;
    this.mouthEaten = 0;
    this.roundCardsDiscarded = 0;
    this.crapsFace = 0;
    this.puppetUid = null;
    this.dominoRanks = null;
    this.metroLast = 0;
    this.stuckUids = [];
    this.crownBest = null;
    this.frozenJokerUids = [];
    this.faceDownUids = [];
    this.forcedUid = null;
    this.jokerOrderLocked = false;
    this.mouthHandId = null;
    this.oxHandId = null;
    this.leafActive = false;
    this.weakHits2 = 0;
    this.bossOut = [];
    this.roundBreaks = 0;
    this.bossesGone = 0;
    this.fateFollowed = 0;
    this.parrotSaid = [];
    this.gearJam = [];
    this.gearStep = 0;
    this.coinStopped = [];
    this.holeUids = [];
    this.fateHand = null;
    this.fateStreak = 0;
    this._scoring = false;
    this.heatMult = 0;
    this.overtimeOn = false;
    this.roundHands = 0;
    this.extraDealt = 0;
    this.skillUsed = false;
    this.hurl = false;
    this.rescued = 0;
    this.moonlit = false;
    const moon = this.deckId === 'moon' ? MOONS[this.moonNight++ % MOONS.length] : null;
    if (moon?.x) this.moonlit = true;
    this.roundDiscards = 0;
    this.castleSuit = pick(SUITS);
    this.ancientSuit = pick(SUITS.filter((x) => x !== this.ancientSuit));
    for (const j of this.jokers) { if (j.id === 'hit_road' || j.id === 'phoenix') j.state.xmult = 1; if (j.id === 'slow_match') j.state.mult = 0; }
    this.mailRank = pick([...new Set(this.deck.filter((c) => !isStone(c)).map((c) => c.rank))]) || pick(RANKS);
    this.todoHand = pick(HAND_ORDER.filter((h) => !HANDS[h].secret && h !== this.todoHand));
    this.prophetHand = pick(['pair', 'two_pair', 'three_of_a_kind', 'straight', 'flush', 'full_house', 'high_card'].filter((h) => h !== this.prophetHand));
    this.prophetDone = false;
    const idol = pick(this.deck.filter((c) => !isStone(c)));
    this.idolCard = idol ? { rank: idol.rank, suit: idol.suit } : { rank: pick(RANKS), suit: pick(SUITS) };
    this.selectedUids = [];
    this.played = [];
    this.discardPile = [];

    if (b.kind === 'boss') {
      const meta = loadMeta();
      const fresh = this.bossesOf(b).filter((x) => !meta.bossesSeen[x.id]);
      if (fresh.length) { for (const x of fresh) meta.bossesSeen[x.id] = 1; saveMeta(meta); }
    }
    this.targetScore = this.blindTarget(b);
    if (moon?.target) this.targetScore = Math.round(this.targetScore * moon.target);
    this.weakHits = 0;
    // Sow Discord: one of the two walks out before the first card is dealt
    if (b.boss2 && this.hasJoker('sow_discord')) { const x = pick(this.bossesOf(b)); this.bossOut = [x.id]; this._note = `離間計：${x.name}拂袖而去！`; }
    const on = (id) => this.bossOn(id);
    this.handsLeft = on('needle') ? this.bp('needleHands', 1) : this.getMaxHands();
    this.discardsLeft = on('water') ? Math.min(this.bp('waterDiscards', 0), this.getMaxDiscards()) : this.getMaxDiscards();
    if (on('water')) this.waterLevel = this.bp('waterStart', 0);
    if (on('flint')) this.discardsLeft = Math.max(0, this.discardsLeft + this.bp('flintDiscards', 0));
    const burglars = this.countJoker('burglar');
    if (burglars > 0) { this.handsLeft += 3 * burglars; this.discardsLeft = 0; }
    if (on('ox')) {
      this.oxHandId = this.mostPlayedHandId();
      this.oxHandId2 = this.bp('oxTwo', false) ? this._oxSecond(this.oxHandId) : null; // 瘋牛 also watches the runner-up
    }
    this.eyeBanHand = on('eye') && this.bp('eyeBan', false) ? this.mostPlayedHandId() : null;
    if (on('mouth') && this.bp('mouthPick', false)) this.mouthHandId = this.mostPlayedHandId();
    if (on('frost') && this.bp('frostStart', 0)) this.frozenJokerUids = this.jokers.slice(0, this.bp('frostStart', 0)).map((j) => j.uid);
    if (on('leaf')) this.leafActive = this.jokers.length > 0;
    if (on('acorn') && this.jokers.length > 1) { shuffle(this.jokers); this.jokerOrderLocked = true; }
    this.houseSuit = on('house') ? pick(SUITS) : null;
    this.needleHand = on('needle') && this.bp('needleMult', 2) > 1 ? pick(BOSS_CALL_HANDS) : null;
    this.psychicHand = on('psychic') ? pick(this.bp('psyPool', BOSS_PROPHECY_HANDS)) : null;
    if (on('craps')) this._rollCraps();
    if (on('gears') && this.jokers.length > 1) this.jokerOrderLocked = true;
    if (on('fate')) this._writeFate();
    // Jokers that act when a blind is selected
    for (const j of this.jokers) this._onJokerGained(j);
    for (const j of [...this.jokers]) {
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'riffraff') {
        for (let k = 0; k < 2 && this.jokers.length < this.getMaxJokers(); k++) this.jokers.push(this._makeJoker(this._pickRandomJoker('common').id));
      }
      if (j.id === 'shapeshifter') {
        const pool = SHAPE_POOL.filter((id) => JOKER_MAP[id] && id !== j.state.form);
        j.state.form = pick(pool);
      }
      if (j.id === 'cartomancer' && this.consumables.length < this.maxCons) this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
      if (j.id === 'zodiac_wheel' && this.consumables.length < this.maxCons) this.consumables.push(this._makeConsumable('sign', this._randomSignId()));
      if (j.id === 'marble') { this.deck.push({ uid: this._uid(), suit: pick(SUITS), rank: pick(RANKS), enh: 'stone', ed: null, seal: null, extraChips: 0 }); this._onCardAdded(); }
    }

    if (this.stageRuleId() === 'almanac' && this.consumables.length < this.maxCons) this.consumables.push(this._makeConsumable('planet', this._pickRandomPlanet().id));
    this._refreshGears();

    this._chargeHand(1, this.deck); // a night's rest: every Battery card starts the round with one more charge
    this.drawPile = shuffle([...this.deck]);
    this.hand = [];
    // The Ferryman: the spirits are already on the other side when the round begins
    if (this.hasJoker('charon')) {
      const over = this.drawPile.filter((c) => c.enh === 'spirit');
      if (over.length) { this.drawPile = this.drawPile.filter((c) => c.enh !== 'spirit'); this.discardPile.push(...over); }
    }
    this._drawToFull(true);
    if (on('abyss')) this._openHole();
    if (on('printer') && this.bp('junkStart', 0)) { this._stuffJunk(this.bp('junkStart', 0)); this.sortHand(); }
    // Pyrotechnist: one plain card in the hand gets a fuse
    for (const j of this.jokers) {
      if (j.id !== 'pyrotechnist' || this.isJokerDisabled(j)) continue;
      const c = pick(this.hand.filter((x) => !x.enh && !this.isFaceDown(x)));
      if (c) c.enh = 'bomb';
    }
    // Cuckoo: an egg in the hand — a wild card that exists for this round only (it is not in the deck)
    for (const j of this.jokers) {
      if (j.id !== 'cuckoo' || this.isJokerDisabled(j)) continue;
      this.hand.push({ uid: this._uid(), suit: pick(SUITS), rank: pick(RANKS), enh: 'wild', ed: null, seal: null, extraChips: 0, egg: true });
    }
    if (this.jokers.some((j) => j.id === 'cuckoo')) this.sortHand();
    // Certificate: a sealed card joins the deck and is dealt straight into the opening hand
    for (const j of this.jokers) {
      if (j.id !== 'certificate' || this.isJokerDisabled(j)) continue;
      const c = this._addCardToDeck(pick(RANKS), pick(SUITS), null, null, pick(this._sealIds()));
      this.drawPile = this.drawPile.filter((x) => x !== c);
      this.hand.push(c);
    }
    this._pickDisabledJokerIfHeart();
    this.save();
  }

  skipBlind() {
    if (this.phase !== 'blinds' || this.pendingEvent) return null;
    const b = this.anteBlinds[this.blindIdx];
    if (!b || b.kind === 'boss') return null;
    b.status = 'done';
    this.skips++;
    const got = this._grantTag(b.tag);
    const msg = got.kept ? `跳過！獲得【${b.tag.name}】` : got.msg;
    if (this.hasVoucher('staff_door')) { // in through the back: the shop is open even though nobody was beaten
      this._enterShop(); // leaving it moves on to the next blind, as always
      return msg;
    }
    this.blindIdx++;
    if (this.anteBlinds[this.blindIdx]) this.anteBlinds[this.blindIdx].status = 'current';
    this.save();
    return msg;
  }

  // Hand over a tag: some act at once, the rest wait in this.tags for their moment.
  _grantTag(tag) {
    if (tag.id === 'economy') {
      const gain = Math.min(40, this.money);
      this.money += gain;
      return { msg: `雙倍標籤！獲得 +$${gain}` };
    }
    if (tag.id === 'speed_tag') {
      const gain = this.skips * 5;
      this.money += gain;
      return { msg: `極速標籤！獲得 +$${gain}` };
    }
    if (tag.id === 'planet_tag') {
      const pool = PLANETS.filter((p) => !p.secret || this.handPlayed[p.hand] > 0);
      const pl = pick(pool);
      this.handLevels[pl.hand] += 2;
      return { msg: `天體標籤！${HANDS[pl.hand].name} 連升 2 級！` };
    }
    if (tag.id === 'tarot_tag') {
      let added = 0;
      for (let i = 0; i < 2; i++) {
        if (this.consumables.length < this.maxCons) {
          this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
          added++;
        }
      }
      return { msg: `魔術標籤！獲得 ${added} 張隨機塔羅牌` };
    }
    this.tags.push(tag.id);
    return { msg: `獲得【${tag.name}】：${tag.desc}`, kept: true };
  }

  _pickDisabledJokerIfHeart() {
    this.disabledJokerUid2 = null;
    if (this.bossOn('heart') && this.jokers.length > 0) {
      const two = shuffle([...this.jokers]);
      this.disabledJokerUid = two[0].uid;
      if (this.bossPhase2 && two[1]) this.disabledJokerUid2 = two[1].uid;
    } else {
      this.disabledJokerUid = null;
    }
  }

  // Bell finisher: one random hand card is always force-selected.
  _ensureForced() {
    if (!this.bossOn('bell') || this.hand.length === 0) { this.forcedUid = null; return; }
    if (!this.hand.some((c) => c.uid === this.forcedUid)) this.forcedUid = pick(this.hand).uid;
    if (!this.selectedUids.includes(this.forcedUid)) this.selectedUids.unshift(this.forcedUid);
  }

  // The Boxer's knocked-down hand levels come back once the fight is over.
  _repayArm() {
    for (const [id, n] of Object.entries(this.armDebt || {})) this.handLevels[id] = (this.handLevels[id] || 1) + n;
    this.armDebt = {};
  }
  // x: the Boss to knock out; without one, every Boss at the table.
  _disableBoss(x = null) {
    const b = this.currentBlind;
    if (!b || b.kind !== 'boss') return;
    const going = this.bossesOf(b).filter((o) => !x || o.id === x.id);
    const was = this.bossIds();
    if (b.boss2) {
      this.bossOut = [...new Set([...(this.bossOut || []), ...going.map((o) => o.id)])];
      if (this.bossesOf(b).every((o) => this.bossOut.includes(o.id))) this.bossDisabled = true;
    } else this.bossDisabled = true;
    for (const { id } of going) {
      if (was.includes(id)) {
        if (id === 'water' && this.countJoker('burglar') === 0) this.discardsLeft = Math.max(this.discardsLeft, this.getMaxDiscards());
        if (id === 'needle') this.handsLeft += Math.max(0, this.getMaxHands() - this.bp('needleHands', 1));
      }
      if (id === 'arm') this._repayArm();
      if (id === 'heart') { this.disabledJokerUid = null; this.disabledJokerUid2 = null; }
      if (id === 'house') { this.houseSuit = null; this.houseSuit2 = null; }
      if (id === 'head') this.headKeyUid = null;
      if (id === 'water') this.waterLevel = 0;
      if (id === 'frost') this.frozenJokerUids = [];
      if (id === 'mask' || id === 'curtain') this.faceDownUids = this.bossOn('mask') || this.bossOn('curtain') ? this.faceDownUids.filter((u) => this.bossOn('mask') && this._veils(this.hand.find((c) => c.uid === u))) : [];
      if (id === 'leaf') this.leafActive = false;
      if (id === 'bell') this.forcedUid = null;
      if (id === 'acorn' || id === 'gears') { this.jokerOrderLocked = this.bossOn('acorn') || (this.bossOn('gears') && this.jokers.length > 1); }
      if (id === 'gears') this.gearJam = [];
      if (id === 'mouth') this.mouthHandId = null;
      if (id === 'coinbox') this.coinStopped = [];
      if (id === 'parrot') this.parrotSaid = [];
      if (id === 'printer') this.hand = this.hand.filter((c) => !isJunk(c));
      if (id === 'abyss') this._fillHole();
    }
    this.targetScore = Math.min(this.targetScore, Math.round(getAnteBase(this.ante) * this.bossMult(b, b.boss2 ? this.bossOut : [b.boss.id]) * (b.targetMod || 1)));
    if (this.phase === 'play') this._drawToFull();
  }

  _drawToFull(initial = false) {
    const on = this.bossIds();
    const size = this.getHandSize() + (initial && this.hasVoucher('welcome') ? 3 : 0) + (initial && this.stageRuleId() === 'tailwind' ? 2 : 0);
    const limit = !initial && on.includes('serpent') ? this.bp('serpentN', 3) : Infinity;
    const curtain = on.includes('curtain') ? this.bp('curtainMode', 'open') : null;
    const mask = on.includes('mask');
    let drawn = 0;
    // Magnet: pull one card that pairs with something already in hand to the top of the pile
    if (!initial && this.handLoad() < size && this.jokers.some((j) => j.id === 'magnet' && !this.isJokerDisabled(j))) {
      const ranks = new Set(this.hand.filter((c) => !isStone(c)).map((c) => c.rank));
      const k = this.drawPile.findIndex((c) => !isStone(c) && ranks.has(c.rank));
      if (k >= 0) this.drawPile.push(this.drawPile.splice(k, 1)[0]);
    }
    while (this.handLoad() < size && this.drawPile.length > 0 && drawn < limit) {
      const c = this.drawPile.pop();
      const veiled = curtain === 'open' ? initial : curtain === 'later' ? !initial : curtain === 'half' ? Math.random() < 0.5 : false;
      if (veiled || (mask && this._veils(c))) this.faceDownUids.push(c.uid);
      this.hand.push(c);
      drawn++;
    }
    this.sortHand();
    this._refreshBossMarks();
    this._ensureForced();
  }

  // Mask: is this one of the cards it deals face down?
  _veils(c) {
    if (!c || isStone(c)) return false;
    const mode = this.bp('maskMode', 'face');
    return mode === 'low' ? c.rank >= 2 && c.rank <= 6 : mode === 'faceAce' ? isFaceCard(c) || c.rank === 14 : isFaceCard(c);
  }
  // Abyss: all but a few cards of the draw pile fall into the hole; they come back when it is filled.
  _openHole() {
    const keep = this.bp('holeN', 14);
    if (this.drawPile.length <= keep) return;
    const gone = this.drawPile.splice(0, this.drawPile.length - keep); // the top of the pile (its end) stays
    this.holeUids = gone.map((c) => c.uid);
  }
  _fillHole() {
    const ids = new Set(this.holeUids || []);
    if (ids.size) this.drawPile = shuffle([...this.drawPile, ...this.deck.filter((c) => ids.has(c.uid))]);
    this.holeUids = [];
  }
  // Copier: waste paper in the hand. It is not in the deck and is gone after the round.
  _stuffJunk(n) {
    for (let i = 0; i < n; i++) this.hand.push({ uid: this._uid(), suit: 'S', rank: 2, enh: 'junk', ed: null, seal: null, extraChips: 0 });
  }
  // Gears: which Jokers are caught between the teeth right now
  _refreshGears() {
    const len = this.jokers.length;
    if (!this.bossOn('gears') || len < 2) { this.gearJam = []; return; }
    const n = Math.min(this.bp('gearN', 1), len - 1), line = this.bp('gearLeft', false) ? this.jokers : [...this.jokers].reverse();
    this.gearJam = Array.from({ length: n }, (_, i) => line[((this.gearStep || 0) + i) % len].uid);
  }
  _turnGears() {
    this.gearStep = (this.gearStep || 0) + 1;
    this._refreshGears();
  }
  // Fate: the hand she has written down for you (never the same one twice running)
  _writeFate() { this.fateHand = pick(FATE_HANDS.filter((h) => h !== this.fateHand)); }
  // How likely a scoring card is to vanish at Chance's table (Loaded Dice and good luck halve it)
  vanishOdds() {
    const alone = this.currentBlind?.boss2 && !this.bossOn('fate');
    return (alone ? 1 / 2 : this.bossPhase2 ? 1 / 3 : 1 / 4) / (2 ** this.countJoker('dice') * (this._fx('luck') || 1));
  }

  sortHand(mode = this.sortMode) {
    this.sortMode = mode;
    const suitOrd = { S: 0, H: 1, C: 2, D: 3 };
    const fd = new Set(this.faceDownUids || []);
    // Face-down cards sit on the right in a scrambled order so position leaks nothing.
    const scramble = (c) => ((parseInt(String(c.uid).slice(1), 10) || 0) * 2654435761 + this.round * 40503) % 9973;
    this.hand.sort((a, b) => {
      const fa = fd.has(a.uid) ? 1 : 0, fb = fd.has(b.uid) ? 1 : 0;
      if (fa !== fb) return fa - fb;
      if (fa) return scramble(a) - scramble(b);
      if (isJunk(a) !== isJunk(b)) return isJunk(a) ? 1 : -1; // waste paper at the end
      if (mode === 'rank') return b.rank - a.rank || suitOrd[a.suit] - suitOrd[b.suit];
      return suitOrd[a.suit] - suitOrd[b.suit] || b.rank - a.rank;
    });
  }

  toggleSelect(uid) {
    if (uid === this.forcedUid && this.phase === 'play') return null;
    if (this.isStuck(uid)) return null;
    const idx = this.selectedUids.indexOf(uid);
    if (idx >= 0) {
      this.selectedUids.splice(idx, 1);
      return false;
    }
    if (this.selectedUids.length >= 5) return null;
    this.selectedUids.push(uid);
    return true;
  }

  // Domino: a rank links to the last hand when it matches one of its ranks or sits right next to it (A wraps to 2 and K).
  dominoLinks(rank) {
    const strict = this.bp('dominoStrict', false);
    return (this.dominoRanks || []).some((r) => { const d = Math.abs(r - rank); return (d <= 1 && !(strict && d === 0)) || d === 12; });
  }
  // The hand played most often after `top` (for 瘋牛); a pair or a high card when nothing else has been played
  _oxSecond(top) {
    const rest = HAND_ORDER.filter((h) => h !== top && (this.handPlayed[h] || 0) > 0).sort((x, y) => (this.handPlayed[y] || 0) - (this.handPlayed[x] || 0));
    return rest[0] || (top === 'pair' ? 'high_card' : 'pair');
  }
  // Mind Reader: how many cards a hand may hold in her current form
  _psyOk(n) { const max = this.bp('psyMax', 0); return max ? n <= max : n === this.bp('psyN', 5); }
  // Tide: is hand number n (1-based) a high tide?
  _tideHigh(n) { return (n % 2 === 1) !== !!this.bp('tideFlip', false); }
  // Metronome: does a hand of n cards break the pattern set by the last one?
  _metroMiss(n) {
    const last = this.metroLast, mode = this.bp('metroMode', 'up');
    if (!last) return false;
    if (mode === 'down') return last > 1 && n >= last;
    if (mode === 'diff') return n === last;
    return last < 5 && n <= last;
  }
  // A web never holds the whole hand: when every card left is stuck (say the free ones were just destroyed), none of them is.
  isStuck(uid) {
    const st = this.stuckUids || [];
    return st.length > 0 && this.bossOn('spider') && st.includes(uid) && this.hand.some((c) => !st.includes(c.uid));
  }
  getSelectedCards(source = this.hand) {
    // Preserve left-to-right visual order from hand
    const set = new Set(this.selectedUids);
    return source.filter((c) => set.has(c.uid));
  }

  previewSelected() {
    const sel = this.getSelectedCards();
    if (sel.length === 0) return null;
    if (sel.some((c) => this.isFaceDown(c))) return { hidden: true };
    const ev = evaluateHand(this.hurl ? [...sel, ...this.carried()] : sel, this._evalOpts());
    if (!ev) return null;
    const st = this.getHandStats(ev.id);
    if (this.bossOn('flint')) {
      st.chips = Math.max(1, Math.round(st.chips * this.bp('flintChips', 0.5)));
      st.mult = Math.max(1, Math.round(st.mult * this.bp('flintMult', 0.5)));
    }
    return { ...ev, ...st };
  }

  canPlay() {
    const n = this.getSelectedCards().length;
    return this.phase === 'play' && this.handsLeft > 0 && n >= 1 && n <= 5;
  }
  canDiscard() {
    const n = this.getSelectedCards().length;
    return this.phase === 'play' && this.discardsLeft > 0 && n >= 1 && n <= 5;
  }

  // A round with no card left to play can never be finished: refill an emptied hand,
  // and end the run if the whole deck is gone.
  _checkOutOfCards() {
    if (this.phase !== 'play') return false;
    if (this.hand.length === 0 && this.drawPile.length > 0) this._drawToFull();
    if (this.hand.length === 0) {
      this.phase = 'gameover';
      BalatroRun.clearSave();
      return true;
    }
    return false;
  }

  discardSelected() {
    if (!this.canDiscard()) return { events: [] };
    const sel = this.getSelectedCards();
    const events = [];
    const set = new Set(this.selectedUids);
    this.hand = this.hand.filter((c) => !set.has(c.uid));
    this.selectedUids = [];
    this.faceDownUids = this.faceDownUids.filter((u) => !set.has(u));
    // Meng Po's soup: the round's first discard is on the house
    const onTheHouse = (this.roundDiscards || 0) === 0 && this.hasJoker('meng_po');
    if (onTheHouse) events.push({ kind: 'joker_info', uid: this.jokers.find((j) => j.id === 'meng_po' && !this.isJokerDisabled(j)).uid, text: '這碗免費' });
    else this.discardsLeft--;
    this.stats.cardsDiscarded += sel.length;
    this.roundCardsDiscarded = (this.roundCardsDiscarded || 0) + sel.length;
    this.anteDiscardedUids = this.anteDiscardedUids || [];
    for (const c of sel) if (!this.anteDiscardedUids.includes(c.uid)) this.anteDiscardedUids.push(c.uid);
    {
      // Boss weak points reached by discarding, and the Hourglass running backwards
      const on = this.bossIds();
      const hit = {
        club: () => sel.filter((c) => !isStone(c) && cardHasSuit(c, 'C')).length >= 3 && '草拔乾淨了',
        eye: () => sel.length >= 5 && '五張牌擋住了他的視線',
        plant: () => sel.filter((c) => this._plantEats(c)).length >= this.bp('plantNeed', 2) && '牠吃飽睡著了',
        flint: () => this.roundCardsDiscarded >= this.bp('flintNeed', 6) && '火石磨鈍了',
        printer: () => sel.filter(isJunk).length >= this.bp('junkNeed', 3) && '影印機卡紙了',
      };
      const broke = [];
      for (const x of this.bossesOf()) {
        const br = on.includes(x.id) && hit[x.id] && hit[x.id]();
        if (br && this._weakOpen(false, x)) broke.push([br, x]);
      }
      if (on.includes('craps')) {
        this._rollCraps();
        events.push({ kind: 'info', uid: null, text: `骰子重擲：🎲${this.crapsFace} 點 ×${this.crapsFactor()}` });
      }
      if (on.includes('hourglass')) {
        const full = this.blindTarget(this.currentBlind);
        const before = this.targetScore;
        this.targetScore = Math.max(Math.round(full * this.bp('hgFloor', 0.8)), this.targetScore - Math.round(full * this.bp('hgStep', 0.1)));
        if (this.targetScore !== before) events.push({ kind: 'info', uid: null, text: `${this.targetScore < before ? '沙漏倒轉' : '沙子倒著流'}：目標 ${fmtBig(this.targetScore)}` });
      }
      const said = broke.map(([br, x]) => this._breakBoss(br, x)).filter(Boolean);
      if (said.length) this._note = said.join('　');
    }
    const firstDiscard = (this.roundDiscards || 0) === 0;
    this.roundDiscards = (this.roundDiscards || 0) + 1;
    const traded = firstDiscard && sel.length === 1 && this.hasJoker('trading') ? sel[0] : null;
    const hasSuit = this._suitFn();
    if (this.stageRuleId() === 'heat') {
      this.heatMult += 3;
      events.push({ kind: 'info', uid: null, text: `鍋爐餘熱 +${this.heatMult} 倍率` });
    }

    for (const c of sel) {
      if (c.seal === 'purple' && !this.isCardDebuffed(c) && this.consumables.length < this.maxCons) {
        const t = this._makeConsumable('tarot', pick(TAROTS).id);
        this.consumables.push(t);
        events.push({ kind: 'info', uid: c.uid, text: `紫蠟封→${TAROT_MAP[t.id].name}` });
      }
      for (const j of this.jokers) {
        if (this.isJokerDisabled(j)) continue;
        if (j.id === 'castle' && hasSuit(c, this.castleSuit) && !this.isCardDebuffed(c)) {
          j.state.chips = (j.state.chips || 0) + 3;
          events.push({ kind: 'joker_info', uid: j.uid, text: '+3 籌碼' });
        }
        if (j.id === 'hit_road' && c.rank === 11 && !isStone(c)) {
          j.state.xmult = +((j.state.xmult || 1) + 0.5).toFixed(2);
          events.push({ kind: 'joker_info', uid: j.uid, text: `×${j.state.xmult}` });
        }
      }
      if (c.rank === this.mailRank && !isStone(c)) {
        const pay = 4 * this.jokers.filter((j) => j.id === 'mail' && !this.isJokerDisabled(j)).length;
        if (pay > 0) { this.money += pay; events.push({ kind: 'info', uid: c.uid, text: `回郵 +$${pay}` }); }
      }
      if (c.enh === 'bomb' && !this.isCardDebuffed(c)) {
        // Slow Match: a bomb thrown away goes off as well
        const lit = this.jokers.filter((j) => j.id === 'slow_match' && !this.isJokerDisabled(j));
        if (lit.length) {
          for (const j of lit) { j.state.mult = (j.state.mult || 0) + 20; events.push({ kind: 'joker_info', uid: j.uid, text: `轟！+${j.state.mult}` }); }
          this.deck = this.deck.filter((x) => x.uid !== c.uid);
          events.push({ kind: 'info', uid: c.uid, text: '炸掉了！' });
          this._onCardsDestroyed([c], events);
          continue;
        }
      }
      if (c === traded) {
        // Card Trader: the lone first discard is destroyed for cash instead of going to the pile
        this.deck = this.deck.filter((x) => x.uid !== c.uid);
        this._onCardsDestroyed([c], events);
        const pay = 3 * this.countJoker('trading');
        this.money += pay;
        events.push({ kind: 'info', uid: c.uid, text: `換牌商：摧毀 +$${pay}` });
        continue;
      }
      this.discardPile.push(c);
    }
    // Solar Panel: the batteries still in hand top up; Soul Banner: one plain card goes down as a spirit
    for (const j of this.jokers) {
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'solar_panel' && this._chargeHand(1) > 0) events.push({ kind: 'joker_info', uid: j.uid, text: '曬一下 +1 格' });
      if (j.id === 'soul_banner' && firstDiscard) {
        const c = pick(sel.filter((x) => !x.enh && this.discardPile.includes(x) && this.deck.includes(x)));
        if (c) { c.enh = 'spirit'; events.push({ kind: 'joker_info', uid: j.uid, text: `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]} 化為亡魂` }); }
      }
    }
    for (const j of this.jokers) {
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'jenga' && (j.state.xmult || 1) > 1 && Math.random() < 1 / 6) {
        j.state.xmult = 1;
        events.push({ kind: 'joker_info', uid: j.uid, text: '嘩啦——倒了！' });
      }
      if (j.id === 'phoenix' && sel.length) {
        j.state.xmult = +((j.state.xmult || 1) + 0.15 * sel.length).toFixed(2);
        events.push({ kind: 'joker_info', uid: j.uid, text: `火焰 ×${j.state.xmult.toFixed(2)}` });
      }
      if (j.id === 'paper_crane') {
        j.state.folds = (j.state.folds || 0) + sel.length;
        while (j.state.folds >= 8) {
          j.state.folds -= 8;
          this.handsLeft += 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: '紙鶴許願：+1 次出牌！' });
        }
      }
      if (j.id === 'faceless' && sel.filter((c) => isFaceCard(c)).length >= 3) {
        this.money += 5;
        events.push({ kind: 'joker_info', uid: j.uid, text: '+$5' });
      }
      if (j.id === 'burnt' && firstDiscard) {
        const dev = evaluateHand(sel, this._evalOpts());
        if (dev) {
          this.handLevels[dev.id] = (this.handLevels[dev.id] || 1) + 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: `${HANDS[dev.id].name} Lv.${this.handLevels[dev.id]}` });
        }
      }
    }
    for (let i = this.jokers.length - 1; i >= 0; i--) {
      const j = this.jokers[i];
      if (this.isJokerDisabled(j)) continue;
      // Green joker -1 mult on discard
      if (j.id === 'green' && (j.state.mult || 0) > 0) {
        j.state.mult--;
        events.push({ kind: 'joker_info', uid: j.uid, text: '-1 倍率' });
      }
      // Ramen cools down with every discarded card
      if (j.id === 'ramen') {
        j.state.xmult = +((j.state.xmult ?? 2) - 0.01 * sel.length).toFixed(2);
        if (j.state.xmult <= 1) {
          events.push({ kind: 'joker_info', uid: j.uid, text: '吃完了！' });
          this.jokers.splice(i, 1);
        } else {
          events.push({ kind: 'joker_info', uid: j.uid, text: `×${j.state.xmult.toFixed(2)}` });
        }
      }
    }
    this._drawToFull();
    if (this._checkOutOfCards()) return { events, outcome: 'gameover' };
    this.save();
    return { events };
  }

  // How much a Battery card can hold, and what charging the ones in hand comes to
  batteryMax() { return (this.hasJoker('perpetual') ? BATTERY_MAX_EVER : BATTERY_MAX) + CHARGER_MORE * this.countJoker('charger'); }
  _chargeHand(n, cards = this.hand) {
    const step = n + this.countJoker('charger'), max = this.batteryMax();
    let got = 0;
    for (const c of cards) {
      if (c.enh !== 'battery' || this.isCardDebuffed(c) || (c.charge || 0) >= max) continue;
      c.charge = Math.min(max, (c.charge || 0) + step);
      got++;
    }
    return got;
  }

  // Evaluates played cards, mutates run state safely, and returns an ordered event list for animated playback.
  playSelected() {
    if (!this.canPlay()) return null;
    const rocks = this.hurl ? this.carried() : []; // 磐爺 throws them in on top: they score, but they are not among the cards you play
    const count = this.getSelectedCards().length;
    const played = [...this.getSelectedCards(), ...rocks];
    const set = new Set(played.map((c) => c.uid));
    if (rocks.length) { this.hurl = false; this.skillUsed = true; }
    this.hand = this.hand.filter((c) => !set.has(c.uid));
    this.selectedUids = [];
    const faceDownPlayed = played.slice(0, count).filter((c) => (this.faceDownUids || []).includes(c.uid)).length;
    this.faceDownUids = this.faceDownUids.filter((u) => !set.has(u));
    this.played = played;
    this.handsLeft--;
    this._luckHits = 0;
    const overtime = !!this.overtimeOn; // this is the extra hand of an overtime
    this.overtimeOn = false;
    // All In: every hand that was left rides on this one
    let allInMult = 0;
    if (this.hasJoker('all_in')) { const n = this.handsLeft + 1; allInMult = n * n; this.handsLeft = 0; }
    this.stats.handsPlayed++;
    const firstHand = (this.roundHands || 0) === 0;
    this.roundHands = (this.roundHands || 0) + 1;
    if (this.deckId === 'blue') this.extraDealt = Math.min(BLUE_EXTRA_MAX, (this.extraDealt || 0) + 1);

    this._scoring = true; // "this hand" now means the one being scored (see _nth)
    const active = this.bossIds();
    const on = (id) => active.includes(id);
    const isBossRound = this.currentBlind?.kind === 'boss';
    const isFinalHand = this.handsLeft === 0;
    const events = [];

    const ev = evaluateHand(played, this._evalOpts());
    this.lastHandId = ev.id;
    // Splash: every played card scores, whether or not it is part of the hand
    if (this.jokers.some((j) => j.id === 'splash' && !this.isJokerDisabled(j))) {
      ev.scoringCards = [...played];
      ev.scoringIds = new Set(played.map((c) => c.uid));
    }

    // ----- Boss weak points (破綻): the ability ends once this hand is finished -----
    this.pendingBreak = null;   // text of the first weak point this hand hits
    this.pendingBreaks = [];    // { id, text } of every one (two Bosses can be hit by the same hand)
    const recent = this.usedHandsThisRound || [];
    const cnt = (fn) => played.filter(fn).length, own = ev.scoringCards.filter((c) => !rocks.includes(c)).length;
    const weakHit = (id) => {
      if (id === 'hook' && count === 5 && own === 5) return '五張牌一起出手，勾爪卡進了牌堆';
      if (id === 'water' && ev.contains.three_of_a_kind) return '水門打開了';
      if (id === 'goad' && cnt((c) => !isStone(c) && cardHasSuit(c, 'S')) >= 3) return '馬鞭被扯斷了';
      if (id === 'head' && this.headKeyUid && count === 1 && played[0].uid === this.headKeyUid) return '找到鑰匙，鎖打開了';
      if (id === 'manacle' && ev.contains.two_pair) return '鐐銬斷了';
      if (id === 'psychic' && this._psyOk(count) && ev.id === this.psychicHand) return '預言應驗了';
      if (id === 'pillar' && count === 5 && played.slice(0, count).every((c) => this._pillarHit(c))) return '回音太吵，石柱自己裂了';
      if (id === 'curtain' && count >= 2 && faceDownPlayed === count) return '盲打成功，幕拉開了';
      if (id === 'serpent' && played.some((c) => !isStone(c) && c.rank === 7)) return '打蛇打七寸';
      if (id === 'mouth' && ev.id === 'full_house') return '滿桌菜，他吃撐了';
      if (id === 'arm' && recent.length >= 2 && HAND_ORDER.indexOf(recent[recent.length - 2]) > HAND_ORDER.indexOf(recent[recent.length - 1]) && HAND_ORDER.indexOf(recent[recent.length - 1]) > HAND_ORDER.indexOf(ev.id)) return '他跟不上你的步法';
      if (id === 'mask' && faceDownPlayed >= 2) return '面具被揭穿了';
      if (id === 'tooth' && count === 1) return '一張牌，鉗子夾不住';
      if (id === 'ox' && (this.handPlayed[ev.id] || 0) === 0) return '你晃過了蠻牛';
      if (id === 'magnet' && cnt((c) => this._magnetHits(c)) >= this.bp('magnetNeed', 3)) return '電路過載短路';
      if (id === 'frost' && cnt((c) => !isStone(c) && (cardHasSuit(c, 'H') || cardHasSuit(c, 'D'))) >= 4) return '冰霜融化了';
      if (id === 'craps' && cnt((c) => !isStone(c) && c.rank === (this.crapsFace === 1 ? 14 : this.crapsFace)) >= 2) return '骰子被你沒收了';
      if (id === 'tide' && !this._tideHigh(this.roundHands) && count === 1) return '潮水撲了個空';
      if (id === 'puppet' && this.puppetUid && ev.scoringIds.has(this.puppetUid)) return '絲線斷了';
      if (id === 'domino' && ev.contains.straight) return '骨牌一路倒光';
      if (id === 'metronome' && count === 4 && own === 4) return '四四拍收尾，指揮棒放下了';
      if (id === 'spider' && cnt((c) => !isStone(c) && c.rank === 8) >= 2) return '八隻腳全被你踩住';
      if (id === 'scales' && count === 4 && this._balance(played) === 0) return '天秤停在正中間';
      if (id === 'gears' && ev.contains.straight) return '齒輪一格一格卡死了';
      if (id === 'parrot' && cnt((c) => this._parroted(c)) >= 2) return '牠的舌頭打結了';
      if (id === 'clipper' && count === 3 && own === 3) return '票根剛好用完';
      if (id === 'turnstile' && cnt((c) => isFaceCard(c)) >= 3) return '貴賓不用排隊';
      if (id === 'coinbox' && count === 2 && ev.id === 'pair') return '它找不開零錢';
      if (id === 'abyss' && count === 5 && own <= 2) return '你丟下去的牌把洞填滿了';
      if (id === 'sun_orb' && this.isDay() && cnt((c) => !isStone(c) && (cardHasSuit(c, 'H') || cardHasSuit(c, 'D'))) >= 5) return '太陽提早下山了';
      if (id === 'moon_orb' && !this.isDay() && cnt((c) => !isStone(c) && (cardHasSuit(c, 'S') || cardHasSuit(c, 'C'))) >= 5) return '月亮提早落下了';
      return null;
    };
    const willBreak = (x, text) => {
      if (!this._weakOpen(true, x) || this.pendingBreaks.some((p) => p.id === x.id)) return false;
      this.pendingBreaks.push({ id: x.id, text });
      if (!this.pendingBreak) this.pendingBreak = text;
      const left = this.weakLeft(x);
      events.push({ kind: 'banner', text: left > 1 ? `裂痕！${text}（還差 ${left - 1} 次）` : `破綻！${text}` });
      return true;
    };
    for (const x of this.bossesOf()) {
      const br = on(x.id) && weakHit(x.id);
      if (br) willBreak(x, br);
    }
    const breaking = (id) => this.pendingBreaks.some((p) => p.id === id);

    // ----- Boss effects that fire as the hand is played -----
    if (on('goad')) {
      const lash = Math.min(Math.max(0, this.money), cnt0(played, (c) => !isStone(c) && cardHasSuit(c, 'S')));
      if (lash > 0) { this.money -= lash; events.push({ kind: 'debuff', text: `馬鞭：-$${lash}` }); }
    }
    this.toothUnpaid = null;
    if (on('tooth') && !breaking('tooth')) {
      // 金牙 only bills face cards and aces, at a higher fee
      const fee = this.bp('toothFee', 1);
      const billed = this.bp('toothFace', false) ? played.filter((c) => !isStone(c) && (isFaceCard(c) || c.rank === 14)) : played;
      const covered = Math.min(billed.length, Math.floor(Math.max(0, this.money) / fee));
      if (covered > 0) {
        this.money -= covered * fee;
        events.push({ kind: 'debuff', text: `牙醫：-$${covered * fee}` });
      }
      if (covered < billed.length) {
        this.toothUnpaid = billed.slice(covered).map((c) => c.uid);
        events.push({ kind: 'banner', text: `牙醫：付不出錢，${billed.length - covered} 張牌不計分` });
      }
    }

    const oxHit = on('ox') && !breaking('ox') && (ev.id === this.oxHandId || ev.id === this.oxHandId2);
    if (oxHit && !this.bp('oxScore', 0) && this.money > 0) {
      const keep = this.bp('oxKeep', 0);
      this.money = Math.floor(this.money * keep);
      events.push({ kind: 'banner', text: `蠻牛：打出最常用的【${HANDS[ev.id].name}】，金錢${keep ? '減半' : '歸零'}！` });
    }
    if (on('arm') && (this.bp('armFirst', false) || (this.usedHandsThisRound || []).includes(ev.id)) && (this.handLevels[ev.id] || 1) > 1) {
      const drop = Math.min(this.bp('armN', 1), (this.handLevels[ev.id] || 1) - 1);
      this.handLevels[ev.id] -= drop;
      this.armDebt = this.armDebt || {};
      this.armDebt[ev.id] = (this.armDebt[ev.id] || 0) + drop;
      events.push({ kind: 'banner', text: `重拳：${HANDS[ev.id].name} 降為 Lv.${this.handLevels[ev.id]}` });
    }
    // Coin Box: every Joker wants its coin; once the money is gone the ones on the right stand still
    this.coinStopped = [];
    if (on('coinbox') && !breaking('coinbox')) {
      const fee = this.bp('coinFee', 1);
      const due = this.jokers.filter((j) => !this.isJokerDisabled(j) && (!this.bp('coinRare', false) || JOKER_MAP[j.id]?.rarity !== 'common'));
      const paid = Math.min(due.length, Math.floor(Math.max(0, this.money) / fee));
      if (paid > 0) { this.money -= paid * fee; events.push({ kind: 'debuff', text: `投幣：-$${paid * fee}` }); }
      if (paid < due.length) {
        this.coinStopped = due.slice(paid).map((j) => j.uid);
        events.push({ kind: 'banner', text: `投幣機：錢不夠，${due.length - paid} 張小丑牌停擺` });
      }
    }
    // Zodiac cards used for "the next hand you play": this is it
    const next = this.nextHand || {};
    this.nextHand = null;
    // Astronaut: a lucky launch levels the hand up before it is scored
    for (const j of this.jokers) {
      if (j.id !== 'space' || this.isJokerDisabled(j) || !this.luck(0.25)) continue;
      this.handLevels[ev.id] = (this.handLevels[ev.id] || 1) + 1;
      events.push({ kind: 'joker_info', uid: j.uid, text: `${HANDS[ev.id].name} Lv.${this.handLevels[ev.id]}` });
    }
    const st = this.getHandStats(ev.id);

    // ----- Boss effects that void the whole hand -----
    let blockMsg = null;
    const eyeMax = this.bp('eyeMax', 1);
    if (on('eye') && this.eyeBanHand && ev.id === this.eyeBanHand) {
      blockMsg = `靈視眼：他盯死了【${HANDS[ev.id].name}】！得分 0`;
    } else if (on('eye') && this.usedHandsThisRound.filter((h) => h === ev.id).length >= eyeMax) {
      blockMsg = eyeMax > 1 ? `靈視眼：同一種牌型最多打 ${eyeMax} 次！得分 0` : '靈視眼：不可重複打出相同牌型！得分 0';
    } else if (on('psychic') && !this._psyOk(count)) {
      blockMsg = this.bp('psyMax', 0) ? `讀心者：最多只能打出 ${this.bp('psyMax', 0)} 張牌！得分 0` : `讀心者：必須剛好打出 ${this.bp('psyN', 5)} 張牌！得分 0`;
    } else if (on('mouth') && this.mouthHandId && this.mouthHandId !== ev.id) {
      blockMsg = `巨口：本回合只有【${HANDS[this.mouthHandId].name}】能得分！得分 0`;
    }
    const crownIdx = HAND_ORDER.indexOf(ev.id);
    const crownShort = on('crown') && this.crownBest != null && crownIdx >= this.crownBest;
    if (!blockMsg && crownShort && this.bossPhase2) blockMsg = `黃金王冠：牌型要大過【${HANDS[HAND_ORDER[this.crownBest]].name}】！得分 0`;
    const mouthWasLocked = on('mouth') && !!this.mouthHandId;
    if (on('mouth') && !this.mouthHandId) this.mouthHandId = ev.id;

    const playedBefore = this.usedHandsThisRound.includes(ev.id);
    const prevCounts = { ...this.handPlayed };
    if (!blockMsg) {
      this.usedHandsThisRound.push(ev.id);
      this.handPlayed[ev.id] = (this.handPlayed[ev.id] || 0) + 1;
    }

    let chips = blockMsg ? 0 : st.chips;
    let mult = blockMsg ? 0 : st.mult;
    if (!blockMsg && on('flint')) {
      chips = Math.max(1, Math.round(chips * this.bp('flintChips', 0.5)));
      mult = Math.max(1, Math.round(mult * this.bp('flintMult', 0.5)));
    }
    if (!blockMsg && mouthWasLocked) {
      this.mouthEaten = (this.mouthEaten || 0) + 1;
      mult += 5 * this.mouthEaten;
      events.push({ kind: 'mult', text: `越吃越香 +${5 * this.mouthEaten}`, chips, mult });
    }
    const startChips = chips, startMult = mult;
    let surge = 0; // how many bars 阿伏 put into this hand
    const rule = this.stageRuleId();
    const hasSuit = this._suitFn(); // the Prism makes every card of yours every suit
    const prism = hasSuit !== cardHasSuit;
    const looksBefore = {}; // uid -> { enh } or { ed }: what a played card looked like before this hand changed it

    if (blockMsg) {
      events.push({ kind: 'banner', text: blockMsg, chips: 0, mult: 0 });
    } else {
      const off = (j) => this.isJokerDisabled(j);

      // Pre-play scaling (own Jokers only — copies never grow someone else's counter)
      for (const j of this.jokers) {
        if (off(j)) continue;
        if (j.id === 'sculptor' && firstHand && count === 1 && !played[0].enh && !this.isCardDebuffed(played[0])) {
          played[0].enh = pick(RANDOM_ENHANCEMENTS);
          events.push({ kind: 'joker_info', uid: j.uid, text: `雕成${ENHANCEMENTS[played[0].enh].name}！` });
        }
        if (j.id === 'orion_belt' && ev.contains.three_of_a_kind) {
          j.state.xmult = +((j.state.xmult || 1) + 0.1).toFixed(2);
          events.push({ kind: 'joker_info', uid: j.uid, text: `三星連線 ×${j.state.xmult.toFixed(1)}` });
        }
        if (j.id === 'southern_cross' && ev.contains.four_of_a_kind && this.consumables.length < this.maxCons) {
          const t = this._randomSignId();
          this.consumables.push(this._makeConsumable('sign', t));
          events.push({ kind: 'joker_info', uid: j.uid, text: `+${SIGN_MAP[t].name}` });
        }
        if (j.id === 'bulk_buy' && ev.contains.four_of_a_kind) { this.money += 4; events.push({ kind: 'gold', target: 'joker', uid: j.uid, val: 4, text: '+$4' }); }
        if (j.id === 'green') {
          j.state.mult = (j.state.mult || 0) + 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: '+1 倍率' });
        } else if (j.id === 'runner' && ev.contains.straight) {
          j.state.chips = (j.state.chips || 0) + 15;
          events.push({ kind: 'joker_info', uid: j.uid, text: '+15 籌碼' });
        } else if (j.id === 'obelisk') {
          const maxPrev = Math.max(0, ...Object.values(prevCounts));
          if ((prevCounts[ev.id] || 0) >= maxPrev) {
            if ((j.state.xmult || 1) > 1) events.push({ kind: 'joker_info', uid: j.uid, text: '重置！' });
            j.state.xmult = 1;
          } else {
            j.state.xmult = +((j.state.xmult || 1) + 0.2).toFixed(2);
            events.push({ kind: 'joker_info', uid: j.uid, text: '+×0.2' });
          }
        } else if (j.id === 'midas') {
          let turned = 0;
          for (const c of ev.scoringCards) {
            if (isFaceCard(c) && c.enh !== 'gold' && !this.isCardDebuffed(c)) { c.enh = 'gold'; turned++; }
          }
          if (turned > 0) events.push({ kind: 'joker_info', uid: j.uid, text: '點石成金！' });
        } else if (j.id === 'todo') {
          if (ev.id === this.todoHand) { this.money += 5; events.push({ kind: 'joker_info', uid: j.uid, text: '+$5' }); }
        } else if (j.id === 'superposition') {
          if (ev.contains.straight && ev.scoringCards.some((c) => c.rank === 14 && !isStone(c)) && this.consumables.length < this.maxCons) {
            this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
            events.push({ kind: 'joker_info', uid: j.uid, text: '+塔羅牌' });
          }
        } else if (j.id === 'seance') {
          if (ev.id === 'straight_flush' && this.consumables.length < this.maxCons) {
            this.consumables.push(this._makeConsumable('spectral', this._randomSpectralId(false)));
            events.push({ kind: 'joker_info', uid: j.uid, text: '+幻靈牌' });
          }
        } else if (j.id === 'loyalty') {
          j.state.fire = (j.state.left ?? 5) <= 0 ? 1 : 0; // numeric, like every other Joker counter
          if (j.state.fire) j.state.left = 5; else j.state.left = (j.state.left ?? 5) - 1;
          if (!j.state.fire && j.state.left === 0) events.push({ kind: 'joker_info', uid: j.uid, text: '下一手！' });
        } else if (j.id === 'trousers') {
          if (ev.id === 'two_pair' || ev.id === 'full_house') {
            j.state.mult = (j.state.mult || 0) + 2;
            events.push({ kind: 'joker_info', uid: j.uid, text: '+2 倍率' });
          }
        } else if (j.id === 'square') {
          if (count === 4) {
            j.state.chips = (j.state.chips || 0) + 4;
            events.push({ kind: 'joker_info', uid: j.uid, text: '+4 籌碼' });
          }
        } else if (j.id === 'vagabond') {
          if (this.money <= 4 && this.consumables.length < this.maxCons) {
            this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
            events.push({ kind: 'joker_info', uid: j.uid, text: '+塔羅牌' });
          }
        } else if (j.id === 'ride_bus') {
          if (ev.scoringCards.some((c) => isFaceCard(c))) {
            if ((j.state.mult || 0) > 0) events.push({ kind: 'joker_info', uid: j.uid, text: '歸零！' });
            j.state.mult = 0;
          } else {
            j.state.mult = (j.state.mult || 0) + 1;
            events.push({ kind: 'joker_info', uid: j.uid, text: '+1 倍率' });
          }
        }
        if (j.id === 'one_sword') {
          if (j.state.hand === ev.id) {
            j.state.xmult = +((j.state.xmult || 1) + 0.15).toFixed(2);
            events.push({ kind: 'joker_info', uid: j.uid, text: `磨利 ×${j.state.xmult.toFixed(2)}` });
          } else {
            if ((j.state.xmult || 1) > 1) events.push({ kind: 'joker_info', uid: j.uid, text: '換招：歸零！' });
            j.state.hand = ev.id; j.state.xmult = 1;
          }
        }
        if (j.id === 'pinata') {
          j.state.hits = (j.state.hits || 0) + 1;
          if (j.state.hits >= 8) {
            j._burst = true;
            this.money += 12;
            const room = this.consumables.length < this.maxCons;
            if (room) this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
            events.push({ kind: 'banner', text: `皮納塔爆開了！+$12${room ? '，掉出 1 張塔羅牌' : ''}` });
          } else events.push({ kind: 'joker_info', uid: j.uid, text: `敲！${j.state.hits}/8` });
        }
        if (j.id === 'chain_letter') {
          if (this.lastPlayedCount && count === this.lastPlayedCount) {
            j.state.chain = (j.state.chain || 0) + 1;
            this.money += j.state.chain;
            events.push({ kind: 'joker_info', uid: j.uid, text: `連鎖 ${j.state.chain}：+$${j.state.chain}` });
          } else {
            if ((j.state.chain || 0) > 0) events.push({ kind: 'joker_info', uid: j.uid, text: '斷了！' });
            j.state.chain = 0;
          }
        }
        if (j.id === 'jenga') { j.state.xmult = +((j.state.xmult || 1) + 0.25).toFixed(2); events.push({ kind: 'joker_info', uid: j.uid, text: `疊到 ×${j.state.xmult}` }); }
        if (j.id === 'yo_yo') j.state.swing = !!j.state.up; // this hand uses the side it was on; flips after
        if (j.id === 'vampire') {
          let bit = 0;
          for (const c of ev.scoringCards) if (c.enh && c.enh !== 'stone' && !this.isCardDebuffed(c)) { c.enh = null; bit++; }
          if (bit) { j.state.xmult = +((j.state.xmult || 1) + 0.1 * bit).toFixed(2); events.push({ kind: 'joker_info', uid: j.uid, text: `吸了 ${bit} 張！×${j.state.xmult}` }); }
        }
        if (j.id === 'prophet' && !this.prophetDone && ev.id === this.prophetHand) {
          this.prophetDone = true;
          this.handLevels[ev.id] = (this.handLevels[ev.id] || 1) + 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: `預言應驗：${HANDS[ev.id].name} 升 1 級` });
        }
        if (j.id === 'black_cat') {
          const before = j.state.count || 0;
          j.state.count = before + count;
          j.state.lucky = Math.floor(j.state.count / 13) > Math.floor(before / 13);
        }
        if (j.id === 'stamp_album') {
          const seen = new Set(j.state.seen || []);
          const n0 = seen.size;
          for (const c of played) if (!isStone(c)) seen.add(`${c.suit}${c.rank}`);
          j.state.seen = [...seen];
          if (seen.size > n0) events.push({ kind: 'joker_info', uid: j.uid, text: `集到 ${seen.size - n0} 張新郵票` });
        }
      }
      if (this.jokers.some((j) => j._burst)) this.jokers = this.jokers.filter((j) => !j._burst);

      // Resolve copy Jokers: Blueprint → right neighbour, Brainstorm → leftmost (cycle-safe).
      const resolve = (idx, from = -1) => {
        const seen = new Set(from >= 0 ? [from] : []);
        let cur = this.jokers[idx];
        while (cur && !seen.has(idx)) {
          if (off(cur)) return null;
          seen.add(idx);
          if (cur.id === 'blueprint') idx += 1;
          else if (cur.id === 'brainstorm') idx = 0;
          else if (cur.id === 'reflection') idx = this.jokers.length - 1;
          else if (cur.id === 'understudy' && idx > 0 && this.jokers[idx - 1] && off(this.jokers[idx - 1])) return this.jokers[idx - 1]; // steps in for a silenced neighbour
          else if (cur.id === 'shapeshifter') return { ...cur, id: cur.state?.form || 'joker', state: {} }; // wears this round's form
          else return cur;
          cur = this.jokers[idx];
        }
        return null;
      };
      // What each slot does this hand: itself, what it copies, or for Janus both of its neighbours (never itself, never back through itself).
      const effLists = this.jokers.map((j, i) => {
        if (off(j)) return [];
        if (j.id !== 'janus') { const e = resolve(i); return e ? [e] : []; }
        return [i - 1, i + 1].filter((k) => k >= 0 && k < this.jokers.length).map((k) => resolve(k, i)).filter((e) => e && e !== j && e.id !== 'janus');
      });
      const effs = effLists.flat();
      const countEff = (id) => effs.reduce((n, e) => n + (e && e.id === id ? 1 : 0), 0);

      const chadCount = countEff('chad') * 2;
      const hackCount = countEff('hack');
      const sockCount = countEff('sock');
      const duskCount = isFinalHand ? countEff('dusk') : 0;
      const phantomCount = countEff('phantom');
      const mimeCount = countEff('mime');
      const selzerCount = countEff('selzer');
      const toppleCount = ev.contains.straight ? countEff('topple') : 0;
      const skipCount = countEff('skipping_stone');
      const bangCount = countEff('big_bang');
      const discoHits = {};
      // Clipper: only so many scoring cards get through; Chance: any of them may vanish
      const cut = new Set(), gone = new Set();
      if (on('clipper') && !breaking('clipper')) {
        const k = this.clipN(), list = ev.scoringCards;
        for (const c of this.bp('clipSide', 'left') === 'right' ? list.slice(0, Math.max(0, list.length - k)) : list.slice(k)) cut.add(c.uid);
      }
      if (on('chance')) {
        const p = this.vanishOdds();
        for (const c of ev.scoringCards) if (Math.random() < p) gone.add(c.uid);
        if (ev.scoringCards.length >= 5 && gone.size === 0) willBreak(this.bossesOf().find((x) => x.id === 'chance'), '五張牌一張都沒少，她的骰子裂了');
      }
      const bombs = [], drained = new Set();

      // DNA: a lone card played as the round's first hand is cloned into the deck and the hand
      if (firstHand && count === 1) {
        this.jokers.forEach((j, ji) => {
          if (off(j)) return;
          for (const de of effLists[ji]) {
          if (de.id !== 'dna') continue;
          const src = played[0];
          const copy = this._addCardToDeck(src.rank, src.suit, src.enh, src.ed, src.seal, src.extraChips || 0);
          this.drawPile = this.drawPile.filter((c) => c !== copy);
          this.hand.push(copy);
          events.push({ kind: 'joker_info', uid: j.uid, text: '複製！' });
          }
        });
      }
      const FIB = new Set([14, 2, 3, 5, 8]);

      let firstFaceTriggered = false;
      const glassBrokenUids = new Set();

      // Stage rule "boiler heat": Mult banked by this round's discards
      if (rule === 'heat' && this.heatMult > 0) {
        mult += this.heatMult;
        events.push({ kind: 'mult', text: `餘熱 +${this.heatMult}`, chips, mult });
      }

      // 1. Score each scoring played card (left to right)
      const lastOwn = Math.max(...ev.scoringCards.map((c, i) => (rocks.includes(c) ? -1 : i))); // the last one that was not thrown in by 磐爺
      ev.scoringCards.forEach((c, sIdx) => {
        if (this.isCardDebuffed(c) || cut.has(c.uid) || gone.has(c.uid)) {
          events.push({ kind: 'debuff', target: 'card', uid: c.uid, text: gone.has(c.uid) ? '消失了！' : cut.has(c.uid) ? '剪掉！' : '失效！', chips, mult });
          return;
        }
        const stone = isStone(c);
        const rk = stone ? 0 : c.rank; // Stone cards have no rank for any rank-based effect
        const reps = 1 + (c.seal === 'red' ? 1 : 0) + (sIdx === 0 ? chadCount : 0)
          + (rk >= 2 && rk <= 5 ? hackCount : 0)
          + (isFaceCard(c) ? sockCount : 0)
          + duskCount + phantomCount
          + (rule === 'mirror' && sIdx === 0 ? 1 : 0)
          + selzerCount + toppleCount
          + (stone ? skipCount : 0)
          + (c.enh === 'twin' ? 1 : 0)
          + (rule === 'thread' && sIdx === lastOwn ? 1 : 0)
          + (next.rep || 0);
        for (let rep = 0; rep < reps; rep++) {
          if (rep > 0) events.push({ kind: 'retrigger', target: 'card', uid: c.uid, text: '再次觸發！', chips, mult });
          const baseC = (stone ? 50 : (RANK_CHIPS[c.rank] || 0)) + (c.extraChips || 0);
          chips += baseC;
          events.push({ kind: 'chip', target: 'card', uid: c.uid, val: baseC, text: `+${baseC}`, chips, mult });
          if (rule === 'bloom' && !stone && (hasSuit(c, 'H') || hasSuit(c, 'D'))) {
            chips += 20;
            events.push({ kind: 'chip', target: 'card', uid: c.uid, val: 20, text: '花香 +20', chips, mult });
          }

          if (c.enh === 'bonus') {
            chips += 30;
            events.push({ kind: 'chip', target: 'card', uid: c.uid, val: 30, text: '+30', chips, mult });
          } else if (c.enh === 'mult') {
            mult += 4;
            events.push({ kind: 'mult', target: 'card', uid: c.uid, val: 4, text: '+4', chips, mult });
          } else if (c.enh === 'glass') {
            mult = +(mult * 2).toFixed(2);
            events.push({ kind: 'xmult', target: 'card', uid: c.uid, val: 2, text: '×2', chips, mult });
          } else if (c.enh === 'bomb') {
            const f = (c.lit != null ? FUSE[c.fuse || 0] : BOMB_X) + bangCount;
            mult = +(mult * f).toFixed(2);
            events.push({ kind: 'xmult', target: 'card', uid: c.uid, val: f, text: `轟！×${f}`, chips, mult });
          } else if (c.enh === 'battery' && (c.charge || 0) > 0) {
            const f = +(1 + BATTERY_STEP * c.charge).toFixed(2);
            mult = +(mult * f).toFixed(2);
            drained.add(c);
            events.push({ kind: 'xmult', target: 'card', uid: c.uid, val: f, text: `⚡${c.charge} ×${f}`, chips, mult });
          } else if (c.enh === 'lucky') {
            let wins = 0;
            if (this.luck(0.2)) {
              mult += 20; wins++;
              events.push({ kind: 'mult', target: 'card', uid: c.uid, val: 20, text: '+20', chips, mult });
            }
            if (this.luck(1 / 15)) {
              this.money += 20; wins++;
              events.push({ kind: 'gold', target: 'card', uid: c.uid, val: 20, text: '+$20', chips, mult });
            }
            if (wins > 0) for (const lj of this.jokers) {
              if (lj.id !== 'lucky_cat' || off(lj)) continue;
              lj.state.xmult = +((lj.state.xmult || 1) + 0.25 * wins).toFixed(2);
              events.push({ kind: 'joker_info', uid: lj.uid, text: `×${lj.state.xmult}` });
            }
          }

          if (c.ed === 'foil') {
            chips += 50;
            events.push({ kind: 'chip', target: 'card', uid: c.uid, val: 50, text: '+50', chips, mult });
          } else if (c.ed === 'holo') {
            mult += 10;
            events.push({ kind: 'mult', target: 'card', uid: c.uid, val: 10, text: '+10', chips, mult });
          } else if (c.ed === 'poly') {
            mult = +(mult * 1.5).toFixed(2);
            events.push({ kind: 'xmult', target: 'card', uid: c.uid, val: 1.5, text: '×1.5', chips, mult });
          }

          if (c.seal === 'gold') {
            this.money += 3;
            events.push({ kind: 'gold', target: 'card', uid: c.uid, val: 3, text: '+$3', chips, mult });
          }
          if (c.seal === 'green' && this.consumables.length < this.maxCons && this.luck(1 / 3)) {
            const t = this._randomSignId();
            this.consumables.push(this._makeConsumable('sign', t));
            events.push({ kind: 'info', uid: c.uid, text: `綠蠟封→${SIGN_MAP[t].name}` });
          }

          // On-scored card Joker triggers
          const isFirstFace = isFaceCard(c) && !firstFaceTriggered;
          this.jokers.forEach((j, ji) => {
            if (off(j)) return;
            for (const eff of effLists[ji]) {
            const jC = (v) => { chips += v; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: `+${v}`, chips, mult }); };
            const jM = (v) => { mult += v; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: `+${v}`, chips, mult }); };
            if (eff.id === 'disco') { discoHits[ji] = (discoHits[ji] || 0) + 1; jM(discoHits[ji]); }
            if (eff.id === 'greedy' && hasSuit(c, 'D')) jM(3);
            if (eff.id === 'lusty' && hasSuit(c, 'H')) jM(3);
            if (eff.id === 'wrathful' && hasSuit(c, 'S')) jM(3);
            if (eff.id === 'gluttonous' && hasSuit(c, 'C')) jM(3);
            if (eff.id === 'even_steven' && rk >= 2 && rk <= 10 && rk % 2 === 0) jM(4);
            if (eff.id === 'odd_todd' && ((rk <= 9 && rk % 2 === 1) || rk === 14)) jC(31);
            if (eff.id === 'scholar' && rk === 14) { jC(20); jM(4); }
            if (eff.id === 'smiley' && isFaceCard(c)) jM(5);
            if (eff.id === 'scary_face' && isFaceCard(c)) jC(30);
            if (eff.id === 'walkie' && (rk === 10 || rk === 4)) { jC(10); jM(4); }
            if (eff.id === 'fibonacci' && FIB.has(rk)) jM(8);
            if (eff.id === 'royal_pair' && (rk === 13 || rk === 12)) {
              mult = +(mult * 2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×2', chips, mult });
            }
            if (eff.id === 'arrowhead' && hasSuit(c, 'S')) {
              chips += 50;
              events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: '+50', chips, mult });
            }
            if (eff.id === 'onyx' && hasSuit(c, 'C')) {
              mult += 7;
              events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+7', chips, mult });
            }
            if (eff.id === 'rough_gem' && hasSuit(c, 'D')) {
              this.money += 1;
              events.push({ kind: 'gold', target: 'joker', uid: j.uid, val: 1, text: '+$1', chips, mult });
            }
            if (eff.id === 'idol' && this.idolCard && c.rank === this.idolCard.rank && hasSuit(c, this.idolCard.suit)) {
              mult = +(mult * 2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×2', chips, mult });
            }
            if (eff.id === 'business' && isFaceCard(c) && this.luck(0.5)) {
              this.money += 2;
              events.push({ kind: 'gold', target: 'joker', uid: j.uid, val: 2, text: '+$2', chips, mult });
            }
            if (eff.id === 'golden_ticket' && c.enh === 'gold') {
              this.money += 4;
              events.push({ kind: 'gold', target: 'joker', uid: j.uid, val: 4, text: '+$4', chips, mult });
            }
            if (eff.id === 'eight_ball' && rk === 8 && this.consumables.length < this.maxCons && this.luck(0.25)) {
              this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
              events.push({ kind: 'joker_info', uid: j.uid, text: '+塔羅牌' });
            }
            if (eff.id === 'ancient' && hasSuit(c, this.ancientSuit)) {
              mult = +(mult * 1.5).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult });
            }
            if (eff.id === 'bloodstone' && hasSuit(c, 'H') && this.luck(0.5)) {
              mult = +(mult * 1.5).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult });
            }
            if (eff.id === 'golem' && stone) {
              mult = +(mult * 1.25).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.25', chips, mult });
            }
            if (eff.id === 'gemini' && c.enh === 'twin') {
              mult = +(mult * 1.5).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult });
            }
            if (j.id === 'pet_rock' && stone) {
              j.state.mult = (j.state.mult || 0) + 1;
              events.push({ kind: 'joker_info', uid: j.uid, text: '+1 倍率' });
            }
            if (eff.id === 'geode' && stone && !c.ed && this.luck(1 / 5)) {
              if (!(c.uid in looksBefore)) looksBefore[c.uid] = { ed: null };
              c.ed = pick(RANDOM_EDITIONS);
              events.push({ kind: 'card_change', uid: c.uid, text: `裂出${EDITIONS[c.ed].name}！` });
              events.push({ kind: 'joker_info', uid: j.uid, text: '水晶！' });
            }
            if (j.id === 'beehive' && rk === 6) {
              j.state.chips = (j.state.chips || 0) + 6;
              events.push({ kind: 'joker_info', uid: j.uid, text: '+6 籌碼' });
            }
            if (j.id === 'wee' && rk === 2) {
              j.state.chips = (j.state.chips || 0) + 8;
              events.push({ kind: 'joker_info', uid: j.uid, text: '+8 籌碼' });
            }
            if (eff.id === 'hiker') {
              c.extraChips = (c.extraChips || 0) + 5;
              events.push({ kind: 'joker_info', uid: j.uid, text: '永久 +5' });
            }
            if (eff.id === 'photograph' && isFirstFace) {
              mult = +(mult * 2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×2', chips, mult });
            }
            if (eff.id === 'gougu' && rk >= 3 && rk <= 5) {
              mult = +(mult * 2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×2', chips, mult });
            }
            }
          });
        }
        if (isFaceCard(c)) firstFaceTriggered = true;
        if (c.enh === 'glass' && Math.random() < 0.25) glassBrokenUids.add(c.uid);
        if (c.enh === 'bomb') {
          bombs.push(c);
          const saves = this.jokers.filter((j) => j.id === 'defuser' && !off(j));
          const saver = saves.find(() => this.luck(0.5));
          if (saver) events.push({ kind: 'joker_info', uid: saver.uid, text: '拆掉了！' });
          else glassBrokenUids.add(c.uid);
        }
      });
      // Batteries give up their charge once the hand is done with them
      if (drained.size && !this.hasJoker('perpetual')) {
        const keep = this.hasJoker('power_strip');
        let let_go = 0;
        for (const c of drained) looksBefore[c.uid] = { ...(looksBefore[c.uid] || {}), charge: c.charge }; // laid down still lit
        for (const c of drained) { const left = keep ? Math.floor(c.charge / 2) : 0; let_go += c.charge - left; c.charge = left; }
        for (const j of this.jokers) {
          if (j.id !== 'dynamo' || off(j)) continue;
          j.state.mult = (j.state.mult || 0) + let_go;
          events.push({ kind: 'joker_info', uid: j.uid, text: `放電 ${let_go} 格：+${j.state.mult}` });
        }
      }

      // 2. Held-in-hand triggers (Steel ×1.5, Baron King ×1.5, Raised Fist, Red seal retrigger)
      let lowest = null;
      for (const hc of this.hand) {
        if (this.isCardDebuffed(hc) || isStone(hc)) continue;
        if (!lowest || hc.rank < lowest.rank) lowest = hc;
      }
      for (const hc of this.hand) {
        if (this.isCardDebuffed(hc)) continue;
        const reps = 1 + (hc.seal === 'red' ? 1 : 0) + mimeCount;
        for (let rep = 0; rep < reps; rep++) {
          if (hc.enh === 'steel') {
            mult = +(mult * 1.5).toFixed(2);
            events.push({ kind: 'xmult', target: 'hand', uid: hc.uid, text: '×1.5', chips, mult });
          }
          this.jokers.forEach((j, ji) => {
            if (off(j)) return;
            for (const eff of effLists[ji]) {
            if (eff.id === 'octo_dealer') {
              mult = +(mult * 1.2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.2', chips, mult });
            }
            if (eff.id === 'baron' && hc.rank === 13 && !isStone(hc)) {
              mult = +(mult * 1.5).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult });
            }
            if (eff.id === 'tesla_coil' && hc.enh === 'battery' && (hc.charge || 0) > 0) {
              const f = +(1 + 0.15 * hc.charge).toFixed(2);
              mult = +(mult * f).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: `⚡${hc.charge} ×${f}`, chips, mult });
            }
            if (eff.id === 'moai' && hc.enh === 'stone') {
              mult = +(mult * 1.35).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.35', chips, mult });
            }
            if (eff.id === 'reserved' && isFaceCard(hc) && this.luck(0.5)) {
              this.money += 1;
              events.push({ kind: 'gold', target: 'joker', uid: j.uid, val: 1, text: '+$1', chips, mult });
            }
            if (eff.id === 'lantern' && !isStone(hc) && hasSuit(hc, 'H')) {
              mult += 3;
              events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+3', chips, mult });
            }
            if (eff.id === 'shoot_moon' && hc.rank === 12 && !isStone(hc)) {
              mult += 13;
              events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+13', chips, mult });
            }
            if (eff.id === 'raised_fist' && hc === lowest) {
              const v = (RANK_CHIPS[hc.rank] || 0) * 2;
              mult += v;
              events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: `+${v}`, chips, mult });
            }
            }
          });
        }
      }

      // 2½. The spirits in the discard pile (after the cards in hand, before the Jokers)
      const spirits = this.discardPile.filter((c) => c.enh === 'spirit' && !this.isCardDebuffed(c)).length;
      if (spirits > 0) {
        const f = +((this.hasJoker('charon') ? SPIRIT_X_FERRY : SPIRIT_X) ** spirits).toFixed(2);
        mult = +(mult * f).toFixed(2);
        events.push({ kind: 'xmult', text: `亡魂 ${spirits} 張 ×${f}`, chips, mult });
      }

      // 3. Independent Joker triggers (left to right)
      this.jokers.forEach((j, ji) => {
        if (off(j)) return;
        for (const eff of effLists[ji]) {
          const addC = (v) => { if (v > 0) { chips += v; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: `+${v}`, chips, mult }); } };
          const addM = (v) => { if (v > 0) { mult += v; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: `+${v}`, chips, mult }); } };
          const mulM = (v) => { if (v > 1) { mult = +(mult * v).toFixed(2); events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: `×${+v.toFixed(2)}`, chips, mult }); } };
          switch (eff.id) {
            case 'joker': addM(4); break;
            case 'jolly': if (ev.contains.pair) addM(8); break;
            case 'zany': if (ev.contains.three_of_a_kind) addM(12); break;
            case 'mad': if (ev.contains.two_pair) addM(10); break;
            case 'crazy': if (ev.contains.straight) addM(12); break;
            case 'droll': if (ev.contains.flush) addM(10); break;
            case 'sly': if (ev.contains.pair) addC(50); break;
            case 'crafty': if (ev.contains.flush) addC(80); break;
            case 'half': if (count <= 3) addM(20); break;
            case 'banner': addC(this.discardsLeft * 30); break;
            case 'mystic': if (this.discardsLeft === 0) addM(15); break;
            case 'ice_cream': addC(eff.state.chips || 0); break;
            case 'popcorn': addM(eff.state.mult || 0); break;
            case 'gros_michel': addM(15); break;
            case 'cavendish': mulM(3); break;
            case 'green': addM(eff.state.mult || 0); break;
            case 'supernova': addM(this.handPlayed[ev.id] || 0); break;
            case 'constellation': mulM(eff.state.xmult || 1); break;
            case 'steel_joker': mulM(1 + this.deck.filter((c) => c.enh === 'steel').length * 0.2); break;
            case 'duo': if (ev.contains.pair) mulM(2); break;
            case 'tribe': if (ev.contains.flush) mulM(2); break;
            // --- New Jokers ---
            case 'abstract': addM(this.jokers.length * 3); break;
            case 'blue_joker': addC(this.drawPile.length * 2); break;
            case 'runner': addC(eff.state.chips || 0); break;
            case 'bull': addC(Math.max(0, this.money) * 2); break;
            case 'acrobat': if (isFinalHand) mulM(3); break;
            case 'card_sharp': if (playedBefore) mulM(3); break;
            case 'ramen': mulM(eff.state.xmult ?? 2); break;
            case 'trio': if (ev.contains.three_of_a_kind) mulM(3); break;
            case 'family': if (ev.contains.four_of_a_kind) mulM(4); break;
            case 'order': if (ev.contains.straight) mulM(3); break;
            case 'obelisk': mulM(eff.state.xmult || 1); break;
            case 'fortune_teller': addM(this.tarotsUsed || 0); break;
            case 'stone_joker': addC(this.deck.filter((c) => c.enh === 'stone').length * 25); break;
            case 'ringmaster': mulM(eff.state.xmult || 1); break;
            // --- build legends ---
            case 'phoenix': mulM(eff.state?.xmult || 1); break;
            case 'kaleidoscope': mulM(1 + 0.5 * this.kaleidoKinds()); break;
            case 'gavel': mulM(eff.state?.xmult || 1); break;
            case 'all_in': mulM(allInMult); break;
            case 'grimoire': mulM(1 + 0.1 * (this.consUsed || 0)); break;
            case 'pocket_watch': mulM(1 + (this.roundHands || 1)); break;
            case 'one_sword': mulM(eff.state?.xmult || 1); break;
            case 'spirit_stone': mulM(1 + 0.2 * this.deck.filter(isStone).length); break;
            case 'alchemist': mulM(1 + Math.floor(Math.max(0, this.money) / 10) * 0.5); break;
            // --- Build Jokers ---
            case 'wily': if (ev.contains.three_of_a_kind) addC(100); break;
            case 'clever': if (ev.contains.two_pair) addC(80); break;
            case 'devious': if (ev.contains.straight) addC(100); break;
            case 'drivers': if (this.deck.filter((c) => c.enh).length >= 16) mulM(3); break;
            case 'regular': addM(eff.state.mult || 0); break;
            case 'court': {
              const ranks = new Set(played.filter((c) => !isStone(c)).map((c) => c.rank));
              if (ranks.has(11) && ranks.has(12) && ranks.has(13)) mulM(3);
              break;
            }
            case 'loyalty': if (eff.state.fire) mulM(4); break;
            case 'trousers': addM(eff.state.mult || 0); break;
            case 'square': addC(eff.state.chips || 0); break;
            case 'flash': addM(eff.state.mult || 0); break;
            case 'tour_guide': addM(eff.state.mult || 0); break;
            case 'castle': addC(eff.state.chips || 0); break;
            case 'hit_road': mulM(eff.state.xmult || 1); break;
            case 'blackboard': if (this.hand.every((c) => hasSuit(c, 'S') || hasSuit(c, 'C'))) mulM(3); break;
            case 'bootstraps': addM(Math.floor(Math.max(0, this.money) / 5) * 2); break;
            case 'erosion': addM(Math.max(0, this.startSize() - this.deck.length) * 4); break;
            case 'glass_joker': mulM(eff.state.xmult || 1); break;
            case 'hologram': mulM(eff.state.xmult || 1); break;
            case 'flower_pot': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              const wilds = live.filter((c) => c.enh === 'wild').length;
              if (prism ? live.length >= 4 : new Set(live.filter((c) => c.enh !== 'wild').map((c) => c.suit)).size + wilds >= 4) mulM(3);
              break;
            }
            case 'seeing_double': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              if (prism ? live.length >= 2 : live.some((a) => cardHasSuit(a, 'C') && live.some((b) => b !== a && (b.enh === 'wild' || b.suit !== 'C')))) mulM(2);
              break;
            }
            case 'campfire': mulM(eff.state.xmult || 1); break;
            case 'swashbuckler': addM(this.jokers.filter((x) => x !== eff).reduce((n, x) => n + this.sellValue(x), 0)); break;
            case 'stencil': mulM(1 + Math.max(0, this.getMaxJokers() - this.jokers.length)); break;
            case 'baseball': mulM(+(1.5 ** this.jokers.filter((x) => JOKER_MAP[x.id]?.rarity === 'uncommon').length).toFixed(2)); break;
            case 'lucky_cat': mulM(eff.state.xmult || 1); break;
            case 'ride_bus': addM(eff.state.mult || 0); break;
            case 'wee': addC(eff.state.chips || 0); break;
            case 'throwback': mulM(1 + (this.skips || 0) * 0.25); break;
            case 'stuntman': addC(250); break;
            // --- Tower newcomers ---
            case 'detective': mulM(eff.state.xmult || 1); break;
            case 'lighthouse': if (isBossRound) mulM(1.5); break;
            case 'trophy': addM(eff.state.mult || 0); break;
            case 'chameleon': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              addM(4 * Math.max(0, ...SUITS.map((x) => live.filter((c) => hasSuit(c, x)).length)));
              break;
            }
            case 'yinyang': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              const red = live.filter((c) => c.suit === 'H' || c.suit === 'D').length, black = live.length - red;
              if (prism ? live.length >= 2 : red > 0 && black > 0) mulM(prism || red === black ? 2 : 1.5);
              break;
            }
            case 'beat': if (this.lastPlayedCount && count !== this.lastPlayedCount) addM(12); break;
            case 'snowball': mulM(eff.state.xmult || 1); break;
            case 'sprout': addM(eff.state.mult || 0); break;
            case 'piggy': addM(2 * (eff.state.saved || 0)); break;
            case 'roulette': if (this.luck(1 / 6)) mulM(5); break;
            case 'abacus': {
              const pips = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c)).reduce((n, c) => n + (c.rank === 14 ? 11 : Math.min(10, c.rank)), 0);
              if (pips >= 30) mulM(2);
              break;
            }
            case 'beehive': addC(eff.state.chips || 0); break;
            case 'gravekeeper': addM(this.discardPile.length); break;
            case 'candle': addM(6 * this.consumables.length); break;
            // --- fifth wave ---
            case 'curtain_call': if (isFinalHand) {
              const bow = this.hand.filter((h) => !this.isCardDebuffed(h)).reduce((n, h) => n + (isJunk(h) ? 0 : isStone(h) ? 50 : (RANK_CHIPS[h.rank] || 0)), 0);
              if (bow) addC(bow);
              break;
            } break;
            case 'blackjack': {
              const cards = played.filter((c) => !isStone(c));
              let sum = cards.reduce((n, c) => n + (c.rank === 14 ? 1 : Math.min(10, c.rank)), 0);
              for (let a = cards.filter((c) => c.rank === 14).length; a > 0 && sum + 10 <= 21; a--) sum += 10;
              if (sum === 21) mulM(3);
              break;
            }
            case 'black_cat': if (eff.state?.lucky) mulM(3); break;
            case 'stamp_album': addM((eff.state?.seen || []).length); break;
            case 'hot_potato': mulM(3); break;
            case 'jack_box': if (this.luck(1 / 4)) addM(30); break;
            case 'sundial': { const h = new Date().getHours(); if (h >= 6 && h < 18) addC(60); else addM(12); break; }
            case 'tightrope': if (this.money <= 10) mulM(3); break;
            // --- sixth wave ---
            case 'jenga': mulM(eff.state?.xmult || 1); break;
            case 'loan_shark': if (eff.state?.lent && (eff.state.debt || 0) <= 0) mulM(2); break;
            case 'odd_one': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              if (live.length >= 4) { const cnt = {}; for (const c of live) cnt[c.suit] = (cnt[c.suit] || 0) + 1; const v = Object.values(cnt).sort((a, b) => b - a); if (prism || (v.length === 2 && v[1] === 1)) mulM(2.5); }
              break;
            }
            case 'staircase': {
              const rs = new Set(played.filter((c) => !isStone(c)).map((c) => c.rank));
              if (rs.has(14)) rs.add(1);
              let best = 0; for (const r of rs) { if (rs.has(r - 1)) continue; let n = 1; while (rs.has(r + n)) n++; best = Math.max(best, n); }
              if (best >= 2) addM(5 * best);
              break;
            }
            case 'gambler_fallacy': addM(eff.state?.mult || 0); break;
            case 'symphony': { const u = this.usedHandsThisRound; if (u.length >= 3 && new Set(u).size === u.length) mulM(2.5); break; }
            case 'understudy': addM(6); break;
            case 'hydra': addM(10); break;
            case 'magnifier': {
              const live = ev.scoringCards.filter((c) => !isStone(c) && !this.isCardDebuffed(c));
              if (live.length) { const lo = live.reduce((a, c) => (c.rank < a.rank ? c : a)); addC(4 * ((RANK_CHIPS[lo.rank] || 0) + (lo.extraChips || 0))); }
              break;
            }
            case 'yo_yo': addM(eff.state?.swing ? 24 : 4); break;
            case 'nesting_doll': addM(3 * 2 ** ((eff.state?.layer ?? 4) - 1)); break;
            case 'compass': {
              const held = this.hand.filter((c) => !isStone(c));
              addM(6 * SUITS.filter((x) => !held.some((c) => hasSuit(c, x))).length);
              break;
            }
            case 'vampire': mulM(eff.state?.xmult || 1); break;
            case 'ladder': { const u = this.usedHandsThisRound; if (u.length >= 2 && HAND_ORDER.indexOf(u[u.length - 1]) < HAND_ORDER.indexOf(u[u.length - 2])) mulM(2.5); break; }
            case 'parasite': addM(eff.state?.mult || 0); break;
            case 'pet_rock': addM(eff.state?.mult || 0); break;
            // --- second season ---
            case 'powder_keg': mulM(eff.state?.xmult || 1); break;
            case 'chain_blast': if (bombs.length >= 2) mulM(bombs.length >= 3 ? 4 : 2); break;
            case 'slow_match': addM(eff.state?.mult || 0); break;
            case 'dynamo': addM(eff.state?.mult || 0); break;
            case 'seesaw': if (count % 2 === 0) addM(12); else addC(60); break;
            case 'minimalist': mulM(1 + 0.5 * Math.max(0, 5 - count)); break;
            case 'tombstone': addM(3 * this.pileCount(isFaceCard)); break;
            case 'gravedigger': mulM(1 + 0.05 * this.discardPile.length); break;
            case 'wisp': addM(6 * spirits); break;
            case 'one_star': mulM(+(1.5 ** this.trinesNear()).toFixed(2)); break;
            case 'pocket_scope': addM(6 * this.signsUsed.length); break;
            case 'orion_belt': mulM(eff.state?.xmult || 1); break;
            case 'two_birds': mulM(+(1.5 ** (this.roundBreaks || 0)).toFixed(2)); break;
            case 'ophiuchus': mulM(1 + 0.5 * (this.signsUsed.length + this.trines.length)); break;
            case 'matador':
              if (isBossRound) {
                this.money += 3;
                events.push({ kind: 'gold', target: 'joker', uid: j.uid, text: '+$3', chips, mult });
              }
              break;
          }
        }
        // Joker's own edition
        if (j.ed === 'foil') { chips += 50; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: '+50', chips, mult }); }
        if (j.ed === 'holo') { mult += 10; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+10', chips, mult }); }
        if (j.ed === 'poly') { mult = +(mult * 1.5).toFixed(2); events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult }); }
      });

      // Thousand-year Clover: every chance that came good while this hand was scored (wherever the Clover sits)
      if (this._luckHits > 0) {
        this.jokers.forEach((j, ji) => {
          if (off(j)) return;
          for (const eff of effLists[ji]) {
            if (eff.id !== 'clover') continue;
            const f = +(1.3 ** this._luckHits).toFixed(2);
            mult = +(mult * f).toFixed(2);
            events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: `中 ${this._luckHits} 次 ×${f}`, chips, mult });
          }
        });
      }

      if (firstHand && this.hasVoucher('opening_night')) {
        mult = +(mult * 1.5).toFixed(2);
        events.push({ kind: 'xmult', text: '首演之夜 ×1.5', chips, mult });
      }
      if (overtime) {
        mult = +(mult * 2).toFixed(2);
        events.push({ kind: 'xmult', text: '延長賽 ×2', chips, mult });
      }

      // Stage rule "all in": the last hand of the round hits harder
      if (rule === 'allin' && isFinalHand) {
        mult = +(mult * 1.5).toFixed(2);
        events.push({ kind: 'xmult', text: '孤注一擲 ×1.5', chips, mult });
      }

      if (rule === 'windup' && this.roundHands === 3) {
        mult = +(mult * 1.5).toFixed(2);
        events.push({ kind: 'xmult', text: '上緊發條 ×1.5', chips, mult });
      }
      if (rule === 'toss') {
        if (this.luck(0.5)) { mult = +(mult * 2).toFixed(2); events.push({ kind: 'xmult', text: '最後的賭注 ×2', chips, mult }); }
        else events.push({ kind: 'info', uid: null, text: '最後的賭注：沒中' });
      }
      if (this.moonlit) {
        const moon = MOONS.find((m) => m.x);
        mult = +(mult * moon.x).toFixed(2);
        events.push({ kind: 'xmult', text: `${moon.name} ×${moon.x}`, chips, mult });
        this.moonlit = false;
      }
      if (this.rescued && isFinalHand) {
        const f = this.lastStandX();
        mult = +(mult * f).toFixed(2);
        events.push({ kind: 'xmult', text: `${this.rescued} 條命 ×${f}`, chips, mult });
      }
      if (this.armed) {
        const f = this.surgeX();
        mult = +(mult * f).toFixed(2);
        events.push({ kind: 'xmult', text: `放電 ×${f}`, chips, mult });
        surge = this.armed;
        this.armed = 0;
      }
      if (next.x) {
        mult = +(mult * next.x).toFixed(2);
        events.push({ kind: 'xmult', text: `獅子座 ×${next.x}`, chips, mult });
      }

      // Twin Studio: two cards as the round's first hand, and the left one comes out of the darkroom double
      if (firstHand && count === 2 && this.jokers.some((j) => j.id === 'twin_studio' && !off(j))) {
        const c = played[0];
        if (!isStone(c) && c.enh !== 'twin' && !glassBrokenUids.has(c.uid) && this.deck.includes(c)) {
          looksBefore[c.uid] = { enh: c.enh };
          c.enh = 'twin';
          events.push({ kind: 'card_change', uid: c.uid, text: '喀嚓！雙生' });
          events.push({ kind: 'joker_info', uid: this.jokers.find((j) => j.id === 'twin_studio' && !off(j)).uid, text: '喀嚓！' });
        }
      }
      // Electric Eel: one plain card of the round's first hand leaves the water charged
      if (firstHand) for (const j of this.jokers) {
        if (j.id !== 'electric_eel' || off(j)) continue;
        const c = pick(played.filter((x) => !x.enh && !glassBrokenUids.has(x.uid) && this.deck.includes(x)));
        if (!c) continue;
        looksBefore[c.uid] = { ...(looksBefore[c.uid] || {}), enh: c.enh };
        c.enh = 'battery';
        events.push({ kind: 'card_change', uid: c.uid, text: '電到了！' });
        events.push({ kind: 'joker_info', uid: j.uid, text: '滋滋' });
      }

      // Fossil: what was played in the round's first hand and left out of the scoring turns to stone
      const fossil = firstHand ? this.jokers.find((j) => j.id === 'fossil' && !off(j)) : null;
      if (fossil) {
        const turned = played.filter((c) => !ev.scoringIds.has(c.uid) && !isStone(c) && this.deck.includes(c));
        for (const c of turned) {
          looksBefore[c.uid] = { enh: c.enh };
          c.enh = 'stone';
          events.push({ kind: 'card_change', uid: c.uid, text: '石化！' });
        }
        if (turned.length) events.push({ kind: 'joker_info', uid: fossil.uid, text: `石化 ${turned.length} 張` });
      }
      // 朵朵 (painted deck): one plain card from the round's first hand gets an enhancement for good
      if (firstHand && this.deckId === 'painted') {
        const plain = played.filter((c) => !c.enh && !glassBrokenUids.has(c.uid) && this.deck.includes(c));
        if (plain.length) {
          const c = pick(plain);
          looksBefore[c.uid] = { ...(looksBefore[c.uid] || {}), enh: c.enh };
          c.enh = pick(RANDOM_ENHANCEMENTS);
          this.stats.painted = (this.stats.painted || 0) + 1;
          events.push({ kind: 'card_change', uid: c.uid, text: `朵朵上色：${ENHANCEMENTS[c.enh].name}` });
        }
      }
      // Sisyphus: say so now, the stones roll back when the hand is cleared away
      const rolling = played.filter((c) => c.enh === 'stone' && !glassBrokenUids.has(c.uid)).length;
      if (rolling) for (const j of this.jokers) if (j.id === 'sisyphus' && !off(j)) { events.push({ kind: 'joker_info', uid: j.uid, text: `${rolling} 顆滾回牌堆頂` }); break; }

      // Glass shatter events
      for (const uid of glassBrokenUids) {
        events.push({ kind: 'shatter', target: 'card', uid, text: bombs.some((c) => c.uid === uid) ? '炸掉了！' : '碎裂！', chips, mult });
        this.deck = this.deck.filter((c) => c.uid !== uid);
      }
      // Sixth Sense: a lone 6 played as the round's first hand is traded for a Spectral card
      if (firstHand && count === 1 && played[0].rank === 6 && !isStone(played[0]) && !glassBrokenUids.has(played[0].uid)) {
        const sj = this.jokers.find((x) => x.id === 'sixth_sense' && !this.isJokerDisabled(x));
        if (sj && this.consumables.length < this.maxCons) {
          this.consumables.push(this._makeConsumable('spectral', this._randomSpectralId(false)));
          this.deck = this.deck.filter((c) => c.uid !== played[0].uid);
          this._onCardsDestroyed([played[0]], events);
          glassBrokenUids.add(played[0].uid); // keeps it out of the discard pile
          events.push({ kind: 'joker_info', uid: sj.uid, text: '+幻靈牌' });
        }
      }
      const broken = played.filter((c) => (c.enh === 'glass' || c.enh === 'bomb') && glassBrokenUids.has(c.uid));
      if (broken.length) this._onCardsDestroyed(broken, events);
      // The Big Bang: out of every bomb that went off a new one is born, somewhere in the draw pile
      const blown = broken.filter((c) => c.enh === 'bomb').length;
      if (blown) for (const j of this.jokers) {
        if (j.id !== 'big_bang' || off(j)) continue;
        const born = Array.from({ length: blown }, () => ({ uid: this._uid(), suit: pick(SUITS), rank: pick(RANKS), enh: 'bomb', ed: null, seal: null, extraChips: 0 }));
        for (const c of born) { this.deck.push(c); this.drawPile.splice(Math.floor(Math.random() * (this.drawPile.length + 1)), 0, c); this._onCardAdded(); }
        events.push({ kind: 'joker_info', uid: j.uid, text: `誕生 ${born.map((c) => `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`).join(' ')}` });
      }

      // Ice cream melts after hand
      for (let i = this.jokers.length - 1; i >= 0; i--) {
        const j = this.jokers[i];
        if (j.id === 'selzer') {
          j.state.left = (j.state.left ?? 10) - 1;
          if (j.state.left <= 0) {
            events.push({ kind: 'joker_info', uid: j.uid, text: '喝完了！' });
            this.jokers.splice(i, 1);
            continue;
          }
        }
        if (j.id === 'ice_cream') {
          j.state.chips = (j.state.chips || 0) - 5;
          if (j.state.chips <= 0) {
            events.push({ kind: 'joker_info', uid: j.uid, text: '融化了！' });
            this.jokers.splice(i, 1);
          }
        }
      }

      // Keep played intact cards for discard after animation
      this._pendingBrokenUids = glassBrokenUids;
    }

    // Seamstress: the measured hand type is made to fit (×2); Vessel, second phase: it drinks a quarter
    if (!blockMsg && on('needle') && this.needleHand && ev.id === this.needleHand) {
      const nm = this.bp('needleMult', 2);
      mult = +(mult * nm).toFixed(2);
      events.push({ kind: 'xmult', text: `量身訂做 ×${nm}`, chips, mult });
    }
    // The tower newcomers: dice, tides, strings, dominoes, the metronome and the crown
    const bossScale = (f, text) => {
      if (f === 1) return;
      mult = +(mult * f).toFixed(2);
      events.push({ kind: f > 1 ? 'xmult' : 'debuff', text: `${text} ×${f}`, chips, mult });
    };
    if (!blockMsg) {
      if (on('craps') && !breaking('craps')) bossScale(this.crapsFactor(), `骰子 ${this.crapsFace} 點`);
      if (on('tide') && !breaking('tide')) { const hi = this._tideHigh(this.roundHands); bossScale(hi ? this.bp('tideHi', 1.5) : this.bp('tideLo', 0.5), hi ? '漲潮' : '退潮'); }
      if (on('puppet') && !breaking('puppet') && this.puppetUid && !played.some((c) => c.uid === this.puppetUid)) bossScale(this.bp('puppetCut', 0.5), '提線：沒打出被綁的牌');
      if (on('domino') && !breaking('domino') && this.dominoRanks?.length && !played.some((c) => !isStone(c) && this.dominoLinks(c.rank))) bossScale(0.5, '骨牌：接不上');
      if (on('metronome') && !breaking('metronome') && this._metroMiss(count)) bossScale(0.5, `節拍器：${{ up: '沒有漸強', down: '沒有漸弱', diff: '拍子重複了' }[this.bp('metroMode', 'up')]}`);
      if (oxHit && this.bp('oxScore', 0)) bossScale(this.bp('oxScore', 0), `蠻牛：最常用的【${HANDS[ev.id].name}】`);
      if (on('crown') && !breaking('crown') && crownShort) bossScale(0.5, '黃金王冠：牌型不夠大');
    }
    if (!blockMsg && on('scales') && !breaking('scales')) {
      const diff = Math.max(0, this._balance(ev.scoringCards) - this.bp('scFree', 0));
      if (diff) bossScale(+Math.max(0.1, 1 - this.bp('scStep', 0.15) * diff).toFixed(2), `天秤：差 ${diff + this.bp('scFree', 0)} 張`);
    }
    if (!blockMsg && on('fate') && this.fateHand) {
      const hit = holds(ev, this.fateHand);
      this.fateStreak = hit ? (this.fateStreak || 0) + 1 : 0;
      if (hit) this.fateFollowed = (this.fateFollowed || 0) + 1;
      bossScale(hit ? 1.5 : this.bossPhase2 || this.bossAlone(this.currentBlind, this.bossesOf().find((x) => x.id === 'fate')) ? 0.25 : 0.5, hit ? '命運：照著寫的打' : '命運：不照著寫的打');
      if (this.fateStreak >= 2) willBreak(this.bossesOf().find((x) => x.id === 'fate'), '她寫不下去了');
    } else if (blockMsg) this.fateStreak = 0;
    if (on('domino')) { const rs = played.filter((c) => !isStone(c)).map((c) => c.rank); this.dominoRanks = rs.length ? rs : null; }
    if (on('metronome')) this.metroLast = count;
    if (on('crown')) this.crownBest = crownIdx; // the next hand has to outrank this one
    if (!blockMsg && on('vessel') && this.bossPhase2) {
      mult = +(mult * 0.75).toFixed(2);
      events.push({ kind: 'debuff', text: '聖杯吸取 ×0.75', chips, mult });
    }

    // The Pillar remembers every card played this ante
    for (const c of played) if (!this.antePlayedUids.includes(c.uid)) this.antePlayedUids.push(c.uid);

    let handTotal = Math.round(chips * mult);
    // Echo Chamber: a quarter of the last hand rings on into this one
    if (!blockMsg && this.lastHandTotal) {
      for (const j of this.jokers) {
        if (j.id !== 'echo_chamber' || this.isJokerDisabled(j)) continue;
        const echo = Math.round(this.lastHandTotal * 0.25);
        handTotal += echo;
        events.push({ kind: 'joker_info', uid: j.uid, text: `回音 +${fmtBig(echo)}` });
      }
    }
    // Looking Glass: one hand can only fill so much of the target
    if (on('looking_glass')) {
      const cap = Math.round(this.targetScore * (this.bossPhase2 ? 0.3 : 0.4));
      if (handTotal > cap) {
        events.push({ kind: 'banner', text: `琉璃之鏡：反射掉 ${fmtBig(handTotal - cap)} 分，這手只算 ${fmtBig(cap)}` });
        handTotal = cap;
      }
    }
    // Gatekeeper: too small a hand is turned away at the door
    if (on('gatekeeper') && handTotal > 0) {
      const gate = this.bossesOf().find((x) => x.id === 'gatekeeper');
      if (handTotal >= this.targetScore * 0.45) willBreak(gate, '門自己開了');
      if (!breaking('gatekeeper') && handTotal < this.doorNeed()) {
        events.push({ kind: 'banner', text: `天門：這一手至少要 ${fmtBig(this.doorNeed())} 分才算，得分 0` });
        handTotal = 0;
      }
    }
    // Snowball rolls on when the score climbs and melts when it drops
    for (const j of this.jokers) {
      if (j.id !== 'snowball' || this.isJokerDisabled(j) || blockMsg || this.lastHandTotal == null) continue;
      if (handTotal > this.lastHandTotal) { j.state.xmult = +((j.state.xmult || 1) + 0.2).toFixed(2); events.push({ kind: 'joker_info', uid: j.uid, text: `×${j.state.xmult}` }); }
      else if (handTotal < this.lastHandTotal && (j.state.xmult || 1) > 1) { j.state.xmult = 1; events.push({ kind: 'joker_info', uid: j.uid, text: '融化了！' }); }
    }
    for (const j of this.jokers) {
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'yo_yo') j.state.up = !j.state.up;
      if (j.id === 'butterfly' && !blockMsg) {
        const pool = this.hand.filter((c) => !isStone(c) && c.rank < 14);
        if (pool.length) {
          const c = pick(pool); const from = RANK_LABEL[c.rank]; c.rank += 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: `${SUIT_INFO[c.suit].symbol}${from} → ${RANK_LABEL[c.rank]}` });
        }
      }
    }
    this.lastHandTotal = handTotal;
    this.lastPlayedCount = count;
    this.roundScore += handTotal;
    if (on('wall') && handTotal >= this.targetScore / this.bp('wallFrac', 4)) {
      const wall = this.bossesOf().find((x) => x.id === 'wall');
      willBreak(wall, this.weakLeft(wall) > 1 ? '牆上多了一道縫' : '一拳打穿了牆');
    }
    // What the Parrot has just heard (it starts repeating it once the hand is over)
    if (on('parrot')) this._heard = ev.scoringCards.filter((c) => !isStone(c)).map((c) => ({ rank: c.rank, suit: c.suit }));
    if (on('psychic')) this.psychicHand = pick(this.bp('psyPool', BOSS_PROPHECY_HANDS).filter((h) => h !== this.psychicHand));
    if (handTotal > this.stats.bestHand) this.stats.bestHand = handTotal;

    const meta = loadMeta();
    if (handTotal > meta.bestHand) { meta.bestHand = handTotal; saveMeta(meta); }

    return { // _scoring stays on until finishPlayStep: the page is still showing this hand
      evalResult: ev,
      startChips,
      startMult,
      finalChips: chips,
      finalMult: mult,
      handTotal,
      events,
      looksBefore,
      surge,
      bombs: played.filter((c) => c.enh === 'bomb' && this._pendingBrokenUids instanceof Set && this._pendingBrokenUids.has(c.uid)).length, // how many went off
    };
  }

  // Called by UI right after scoring animation completes.
  finishPlayStep() {
    this._scoring = false;
    const broken = this._pendingBrokenUids instanceof Set ? this._pendingBrokenUids : new Set();
    const boomerangs = this.jokers.filter((j) => j.id === 'boomerang' && !this.isJokerDisabled(j)).length;
    const caught = [];
    const uphill = this.hasJoker('sisyphus');
    for (const c of this.played) {
      if (broken.has(c.uid)) continue;
      if (uphill && c.enh === 'stone') this.drawPile.push(c); // Sisyphus: back on top of the pile, to be drawn again
      else if (boomerangs && this.luck(Math.min(1, boomerangs / 4))) { this.hand.push(c); caught.push(c); }
      else this.discardPile.push(c);
    }
    this.played = [];
    this._pendingBrokenUids = null;
    this.toothUnpaid = null;

    this._chargeHand(1); // every Battery card that was held through the hand
    const early = [];
    if (caught.length) early.push(`回力鏢：${caught.map((c) => isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`).join('、')} 飛回手上`);
    for (const p of this.pendingBreaks || []) {
      const n = this._breakBoss(p.text, this.bossesOf().find((x) => x.id === p.id));
      if (n) early.push(n);
      this._note = null;
    }
    this.pendingBreaks = [];
    this.pendingBreak = null;
    if (this.bossOn('parrot')) this._parrotLearns();
    // Finishers turn nastier once you are halfway there
    const angry = this.bossesOf().filter((x) => x.phase2 && this.bossOn(x.id));
    if (angry.length && !this.bossPhase2 && this.roundScore >= this.targetScore / 2 && this.roundScore < this.targetScore) {
      this.bossPhase2 = true;
      early.push(`第二階段！${angry.map((x) => (angry.length > 1 ? `【${x.name}】` : '') + x.phase2).join('　')}`);
      if (angry.some((x) => x.id === 'leaf') && this.jokers.length > 0) this.leafActive = true;
    }

    if (this.roundScore >= this.targetScore) {
      const res = this._winBlind();
      if (early.length && this.cashout) this.cashout.notes.unshift(...early);
      if (early.length && res) res.notes = [...early, ...(res.notes || [])];
      return res;
    }
    // Overtime: out of hands and short of the target, one more is granted (once a floor)
    if (this.handsLeft <= 0 && this.hasVoucher('overtime') && this.overtimeAnte !== this.ante && this.hand.length + this.drawPile.length > 0) {
      this.overtimeAnte = this.ante;
      this.overtimeOn = true;
      this.handsLeft = 1;
      early.push('延長賽！加時 1 手，這一手 ×2 倍率');
    }
    // 小九: everything the cat has left for one more hand
    const saved = this.handsLeft <= 0 && this.deckId === 'nine' && this.lives >= RESCUE && this.hand.length > 0;
    if (saved) {
      this.rescued = this.lives;
      this.lives = 0;
      this.handsLeft = 1;
      early.push(`小九押上 ${this.rescued} 條命：用手上的牌再出 1 手 ×${this.lastStandX()}`);
    }
    if (this.handsLeft <= 0) {
      // Mr. Bones: close enough counts, once
      const bi = this.jokers.findIndex((j) => j.id === 'mr_bones' && !this.isJokerDisabled(j));
      if (bi >= 0 && this.roundScore >= this.targetScore * 0.25) {
        this.jokers.splice(bi, 1);
        const res = this._winBlind();
        if (this.cashout) this.cashout.notes.unshift('骷髏先生替你擋下這一局，然後散成一地骨頭。');
        return res;
      }
      this.phase = 'gameover';
      BalatroRun.clearSave();
      return { outcome: 'gameover' };
    }

    const on = (id) => this.bossOn(id);
    const notes = [...early];
    // 阿轟: the fuse of a card that stayed in the hand burns on, and at the count of three it goes off right there
    for (const c of this.hand.filter((x) => x.lit != null && x.enh === 'bomb')) {
      c.fuse = (c.fuse || 0) + 1;
      if (c.fuse < FUSE.length) continue;
      this.hand = this.hand.filter((x) => x !== c);
      this.deck = this.deck.filter((x) => x.uid !== c.uid);
      this._onCardsDestroyed([c], []);
      notes.push(`阿轟數到三：${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]} 在手上炸掉了`);
    }
    // Boss: The Hook takes the two highest cards left in hand
    if (on('hook')) {
      const taken = this._hookTargets(this.hand, true);
      for (const c of taken) {
        this.hand = this.hand.filter((x) => x !== c);
        this.faceDownUids = this.faceDownUids.filter((u) => u !== c.uid);
        this.discardPile.push(c);
      }
      if (taken.length) notes.push(`收帳人勾走了 ${taken.map((c) => (isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`)).join('、')}`);
    }
    if (on('water') && this.bp('waterRise', 1) > 0) {
      this.waterLevel = (this.waterLevel || 0) + this.bp('waterRise', 1);
      notes.push(`水位上漲：手牌上限 −${this.waterLevel}`);
    }
    if (on('manacle') && this.bp('manacleStep', 1) > 0 && (this.manacleSlack || 0) < this.bp('manacleN', 3)) {
      const before = this.manacleSlack || 0;
      this.manacleSlack = Math.min(this.bp('manacleN', 3), before + this.bp('manacleStep', 1));
      notes.push(`鐐銬鬆開${this.manacleSlack - before > 1 ? '兩' : '一'}節：手牌上限 +${this.manacleSlack - before}`);
    }
    if (on('acorn') && this.bossPhase2 && this.jokers.length > 1) {
      shuffle(this.jokers);
      notes.push('琥珀橡實滾了一圈：小丑牌順序又被打亂');
    }
    // Boss: The Hourglass raises the bar after every hand
    if (on('hourglass')) {
      const step = this.bp('hgStep', 0.1), before = this.targetScore;
      this.targetScore += Math.round(this.currentBlind.target * step);
      if (step < 0) this.targetScore = Math.max(Math.round(this.blindTarget(this.currentBlind) * this.bp('hgFloor', 0.8)), this.targetScore);
      if (this.targetScore !== before) notes.push(`沙漏：目標${this.targetScore > before ? '提高' : '降低'}至 ${fmtBig(this.targetScore)}`);
    }
    // 活牆: the Wall grows a little after every hand
    if (on('wall') && this.bp('wallGrow', 0) > 0) {
      this.targetScore += Math.round(this.currentBlind.target * this.bp('wallGrow', 0));
      notes.push(`牆又長高了：目標 ${fmtBig(this.targetScore)}`);
    }
    // Boss: The Frost freezes the leftmost live Joker (霜降: the rightmost; 冰封 froze two at the start and stops there)
    if (on('frost') && !this.bp('frostStart', 0)) {
      const live = this.jokers.filter((j) => !this.frozenJokerUids.includes(j.uid));
      const victim = this.bp('frostSide', 'left') === 'right' ? live[live.length - 1] : live[0];
      if (victim) {
        this.frozenJokerUids.push(victim.uid);
        notes.push(`寒霜：【${JOKER_MAP[victim.id].name}】被凍結了！`);
      }
    }
    // The House voids a different suit every hand
    if (on('house')) {
      const prev = this.houseSuit;
      const next = shuffle(SUITS.filter((x) => x !== prev));
      this.houseSuit = next[0];
      this.houseSuit2 = this.bossPhase2 ? next[1] : null;
      notes.push(`莊家：這一手 ${[this.houseSuit, this.houseSuit2].filter(Boolean).map((x) => `${SUIT_INFO[x].name} ${SUIT_INFO[x].symbol}`).join('、')} 不算數`);
    }
    // Verdant Leaf can never soft-lock a run that has no Joker left to sell
    if (on('leaf') && this.leafActive && this.jokers.length === 0) {
      this.leafActive = false;
      notes.push('翠綠之葉：沒有小丑牌可賣，效果解除');
    }
    if (on('gears')) {
      this._turnGears();
      const stuck = this.jokers.filter((j) => this.gearJam.includes(j.uid));
      if (stuck.length) notes.push(`齒輪轉了一格：${stuck.map((j) => `【${JOKER_MAP[j.id].name}】`).join('')}被卡住`);
    }
    if (on('abyss') && this.bp('holeSwirl', 0) && this.drawPile.length) {
      const sunk = this.drawPile.splice(0, Math.min(this.bp('holeSwirl', 0), this.drawPile.length));
      this.holeUids = [...(this.holeUids || []), ...sunk.map((c) => c.uid)];
      notes.push(`漩渦又捲走 ${sunk.length} 張牌`);
    }
    if (on('printer')) { const n = this.bp('junkN', 2); this._stuffJunk(n); notes.push(`影印機塞了 ${n} 張廢紙給你`); }
    if (on('fate')) { this._writeFate(); notes.push(`命運寫下了下一手：${HANDS[this.fateHand].name}`); }
    // Raven: the highest card of the discard pile comes back to the hand
    for (const j of this.jokers) {
      if (j.id !== 'raven' || this.isJokerDisabled(j)) continue;
      const c = this.discardPile.filter((x) => !isStone(x)).sort((p, q) => q.rank - p.rank)[0];
      if (!c) continue;
      this.discardPile = this.discardPile.filter((x) => x !== c);
      this.hand.push(c);
      notes.push(`渡鴉叼回了 ${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`);
    }
    if (!saved) this._drawToFull(); // for that one the cards still in the hand have to do
    if (this._checkOutOfCards()) return { outcome: 'gameover' };
    if (on('craps')) {
      this._rollCraps();
      notes.push(`骰子：下一手 🎲${this.crapsFace} 點 ×${this.crapsFactor()}`);
    }
    if (on('spider')) {
      this.stuckUids = (this.stuckUids || []).filter((u) => this.hand.some((c) => c.uid === u));
      const free = this.hand.filter((c) => !this.stuckUids.includes(c.uid));
      if (this.stuckUids.length < this.bp('spiderMax', 3) && free.length > 2) {
        const c = this.bp('spiderSide', 'left') === 'right' ? free[free.length - 1] : free[0];
        this.stuckUids.push(c.uid);
        notes.push(`蛛網黏住了 ${isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`}`);
      }
    }
    this._pickDisabledJokerIfHeart();
    this.save();
    return { outcome: 'continue', notes };
  }

  _winBlind() {
    this._repayArm();
    const b = this.currentBlind;
    const taxman = this.bossOn('taxman') ? this.bossesOf(b).find((x) => x.id === 'taxman') : null;
    b.status = 'done';
    const notes = [];
    for (const c of this.deck) if (c.lit != null) { if (c.enh === 'bomb') c.enh = c.lit || null; delete c.lit; delete c.fuse; } // the fuses 阿轟 lit burn out
    if (this.deckId === 'volt') {
      if (this.armed) { this.volts = Math.min(VOLT_MAX, this.volts + this.armed); this.armed = 0; } // the hand they were meant for never came
      const got = Math.min(VOLT_MAX - this.volts, this.handsLeft + this.discardsLeft);
      if (got > 0) { this.volts += got; notes.push(`阿伏存下 ${got} 格電（${this.volts} / ${VOLT_MAX}）`); }
    }
    if (this.deckId === 'nine' && b.kind === 'boss' && this.lives < LIVES) {
      const back = Math.min(LIVES_BACK, LIVES - this.lives);
      this.lives += back;
      notes.push(`小九補回 ${back} 條命（${this.lives} / ${LIVES}）`);
    }

    // Blue seals & Gold cards in hand
    let goldCards = 0;
    for (const hc of this.hand) {
      if (this.isCardDebuffed(hc)) continue;
      if (hc.enh === 'gold') goldCards += 3;
      if (hc.seal === 'blue' && this.consumables.length < this.maxCons) {
        const pl = PLANETS.find((p) => p.hand === this.lastHandId);
        if (pl) {
          this.consumables.push(this._makeConsumable('planet', pl.id));
          notes.push(`藍蠟封生成【${pl.name}】`);
        }
      }
    }

    // End-of-round Joker effects (Popcorn, Gros Michel, Cavendish, Golden, Egg)
    let goldenBonus = 0, rocketBonus = 0, gifts = 0;
    for (let i = this.jokers.length - 1; i >= 0; i--) {
      const j = this.jokers[i];
      if (j.id === 'golden') goldenBonus += 4;
      if (j.id === 'rocket') rocketBonus += j.state.payout || 1;
      if (j.id === 'gift_card') gifts++;
      if (j.id === 'hit_road' || j.id === 'phoenix') j.state.xmult = 1;
      if (j.id === 'egg') j.state.sellBonus = (j.state.sellBonus || 0) + 3;
      if (j.id === 'turtle_bean') {
        j.state.size = (j.state.size ?? 5) - 1;
        if (j.state.size <= 0) { notes.push('龜豆吃完了！'); this.jokers.splice(i, 1); continue; }
      }
      if (j.id === 'popcorn') {
        j.state.mult -= 4;
        if (j.state.mult <= 0) { notes.push('熱騰爆米花吃光了！'); this.jokers.splice(i, 1); }
      } else if (j.id === 'gros_michel' && Math.random() < 1 / 6) {
        this.grosExtinct = true;
        notes.push('大米歇爾蕉滅絕了！神蕉已加入商店！');
        this.jokers.splice(i, 1);
      } else if (j.id === 'cavendish' && Math.random() < 1 / 1000) {
        notes.push('卡文迪許蕉奇蹟般滅絕了！');
        this.jokers.splice(i, 1);
      }
    }

    if (gifts > 0) {
      for (const it of [...this.jokers, ...this.consumables]) { it.state = it.state || {}; it.state.sellBonus = (it.state.sellBonus || 0) + gifts; }
      notes.push(`禮物卡：所有牌的售價 +$${gifts}`);
    }

    const burnt = new Set();
    for (const [ji, j] of [...this.jokers].entries()) {
      if (this.isJokerDisabled(j)) continue;
      if (j.id === 'vending' && this.money >= 3 && this.consumables.length < this.maxCons) {
        this.money -= 3;
        const it = Math.random() < 0.5 ? this._makeConsumable('tarot', pick(TAROTS).id) : this._makeConsumable('planet', this._pickRandomPlanet().id);
        this.consumables.push(it);
        notes.push(`販賣機掉出了一張${it.kind === 'planet' ? '星球牌' : '塔羅牌'}（−$3）`);
      }
      if (j.id === 'time_capsule') {
        j.state.left = (j.state.left ?? 3) - 1;
        if (j.state.left <= 0) {
          const nd = this._pickRandomJoker('rare');
          const nj = this._makeJoker(nd.id); nj.ed = j.ed;
          this.jokers[this.jokers.indexOf(j)] = nj;
          notes.push(`時光膠囊打開了：裡面是【${nd.name}】！`);
        }
      }
      if (j.id === 'lottery' && this.money >= 1) {
        this.money -= 1;
        if (this.luck(1 / 20)) { this.money += 40; notes.push('樂透中獎了！+$40'); }
      }
      if (j.id === 'stock') {
        const base = Math.max(1, Math.floor((j.cost || 2) / 2));
        const move = pick([-3, -2, -1, 0, 1, 2, 3, 4, 5]);
        const before = j.state.sellBonus || 0;
        j.state.sellBonus = Math.max(1 - base, before + move);
        j.state.last = j.state.sellBonus - before;
        if (j.state.last) notes.push(`股票${j.state.last > 0 ? '漲' : '跌'} $${Math.abs(j.state.last)}（現在可賣 $${this.sellValue(j)}）`);
      }
      if (j.id === 'nesting_doll') {
        j.state.layer = (j.state.layer ?? 4) - 1;
        this.money += 3;
        if (j.state.layer <= 0) { burnt.add(j.uid); notes.push('俄羅斯娃娃打開到最後一層，裡面是 $3。'); }
        else notes.push(`俄羅斯娃娃打開一層：+$3`);
      }
      if (j.id === 'loan_shark' && j.state.lent && j.state.debt > 0) {
        const pay = Math.min(5, j.state.debt, Math.max(0, this.money));
        this.money -= pay; j.state.debt -= pay;
        notes.push(j.state.debt > 0 ? `高利貸收走 $${pay}（還欠 $${j.state.debt}）` : '高利貸還清了：之後 ×2 倍率！');
      }
      if (j.id === 'parasite') {
        const right = this.jokers[this.jokers.indexOf(j) + 1];
        if (right && this.sellValue(right) > 1) {
          right.state = right.state || {};
          right.state.sellBonus = (right.state.sellBonus || 0) - 1;
          j.state.mult = (j.state.mult || 0) + 3;
        }
      }
      if (j.id === 'hot_potato' && ji > 0 && Math.random() < 1 / 3) {
        const left = this.jokers[this.jokers.indexOf(j) - 1];
        if (left && left.id !== 'hot_potato') { burnt.add(left.uid); notes.push(`燙手山芋燙壞了【${JOKER_MAP[left.id].name}】`); }
      }
    }
    if (burnt.size) this.jokers = this.jokers.filter((j) => !burnt.has(j.uid));
    for (const j of this.jokers) {
      if (j.id === 'sprout') j.state.mult = (j.state.mult || 0) + 2;
      if (j.id === 'trophy' && b.kind === 'boss') { j.state.mult = (j.state.mult || 0) + 4; notes.push(`戰利品 +4 倍率（目前 +${j.state.mult}）`); }
      if (j.id === 'piggy' && this.money >= 2) {
        this.money -= 2;
        j.state.saved = (j.state.saved || 0) + 2;
        j.state.sellBonus = (j.state.sellBonus || 0) + 2;
      }
    }
    const rows = [
      { label: `${b.name} 獎勵`, amount: b.reward },
    ];
    const stage = this.stageRuleId();
    // The Taxman's weak point is judged here: out in one hand and nothing is taken (unless he has none this time)
    const taxNoWeak = !!taxman && taxman.weakKind === 'none';
    const taxDue = !!taxman && ((this.roundHands || 0) > 1 || taxNoWeak);
    const taxCut = taxDue ? this.bp('taxCut', 0) : 0;
    if (taxCut > 0) {
      // 查帳: a quarter of what you hold, and the usual pay is left alone
      const lost = Math.min(this.bp('taxMax', 10), Math.floor(Math.max(0, this.money) * taxCut));
      this.money -= lost;
      notes.push(lost > 0 ? `稅吏查帳：抽走 $${lost}。` : '稅吏查帳：你身上沒什麼好抽的。');
    }
    const taxed = taxDue && !taxCut;
    if (taxman && !taxDue) {
      this.bossBroken = true;
      const sleuth = this._onBossBroken();
      if (sleuth) notes.push(`偵探抓到破綻${sleuth.replace('；偵探', '')}`);
      rows.push({ label: '破綻！稅單還來不及開', amount: 3 + (this.hasVoucher('informant') ? 5 : 0) });
    }
    if (taxed) {
      notes.push('稅吏：利息與剩餘出牌獎金被沒收！');
    } else {
      const perHand = this.deckId === 'green' ? 2 : 1;
      if (this.handsLeft > 0 && this.deckId === 'blue') notes.push('阿青的薪水還在抵債：沒打完的手數不折現。');
      else if (this.handsLeft > 0) rows.push({ label: `剩餘出牌 (${this.handsLeft} × $${perHand})`, amount: this.handsLeft * perHand });
      if (stage === 'house') {
        notes.push('莊家的規矩：這張桌上不發利息。');
      } else if (this._fx('noInterest')) {
        notes.push('奇遇的代價：這一關不發利息。');
      } else if (this.deckId === 'green') {
        // Green deck: unspent hands and discards pay instead of interest
      } else {
        const cap = this.getInterestCap();
        // 金滿 (yellow deck) puts up the principal: his $10 always counts when interest is worked out
        const lent = this.deckId === 'yellow' ? YELLOW_PRINCIPAL : 0;
        const interest = Math.min(cap, Math.floor((this.money + lent) / 5));
        if (interest > 0) rows.push({ label: lent ? `利息（連金滿的 $${lent} 本金一起算，每 $5 獲 $1，上限 $${cap}）` : `利息（每 $5 獲 $1，上限 $${cap}）`, amount: interest });
        const moons = this.countJoker('to_moon');
        if (interest > 0 && moons > 0) rows.push({ label: '複利（利息加倍）', amount: interest * moons });
      }
    }
    if (stage === 'ore') {
      const c = pick(this.deck.filter((x) => !x.ed));
      if (c) { c.ed = pick(RANDOM_EDITIONS); notes.push(`月光礦脈：${cardName(c)} 變成【${EDITIONS[c.ed].name}】`); }
    }
    if (stage === 'tip') rows.push({ label: '場地・後巷小費', amount: 2 });
    if (stage === 'deposit' && this.jokers.length > 0) rows.push({ label: `場地・保管回饋 (${this.jokers.length} 張小丑牌)`, amount: this.jokers.length });
    if (goldenBonus > 0) rows.push({ label: '黃金小丑獎勵', amount: goldenBonus });
    if (rocketBonus > 0) rows.push({ label: '火箭', amount: rocketBonus });
    const nines = this.countJoker('cloud9') * this.deck.filter((c) => c.rank === 9 && !isStone(c)).length;
    if (nines > 0) rows.push({ label: '九重天（牌組裡的 9）', amount: nines });
    const saved = (this.roundDiscards || 0) === 0 ? this.countJoker('delayed') * this.discardsLeft * 2 : 0;
    if (saved > 0) rows.push({ label: `延遲享樂（${this.discardsLeft} 次棄牌沒用）`, amount: saved });
    if (b.kind === 'boss' && this.countJoker('bounty') > 0) rows.push({ label: '賞金獵人（Boss 賞金）', amount: 15 * this.countJoker('bounty') });
    const sats = this.countJoker('satellite') * (this.planetTypesUsed || []).length;
    if (sats > 0) rows.push({ label: `人造衛星（${(this.planetTypesUsed || []).length} 種星球牌）`, amount: sats });
    if (goldCards > 0) rows.push({ label: '手中黃金牌獎勵', amount: goldCards });

    if (b.kind === 'boss' && this._fx('bossBonus') > 0) {
      rows.push({ label: '奇遇・寄放的錢連本帶利', amount: this._fx('bossBonus') });
      this.floorFx.bossBonus = 0;
    }
    if (this.wager) { // the side bet rides on the first blind played after it was struck
      const w = this.wager; this.wager = null;
      const won = w.kind === 'noDiscard' ? (this.roundDiscards || 0) === 0 : (this.roundHands || 0) <= w.n;
      if (won) rows.push({ label: `奇遇・對賭贏了（${wagerLabel(w).split('，')[0]}）`, amount: w.win });
      else notes.push(`對賭輸了：沒能${wagerLabel(w).split('，')[0]}。`);
    }
    if (b.kind === 'boss') {
      const invCount = this.tags.filter((t) => t === 'investment').length;
      if (invCount > 0) {
        this.tags = this.tags.filter((t) => t !== 'investment');
        rows.push({ label: `投資標籤 (${invCount} × $20)`, amount: invCount * 20 });
      }
    }

    const total = rows.reduce((s, r) => s + r.amount, 0);
    this.cashout = { rows, total, notes };
    this.phase = 'cashout';
    this.disabledJokerUid = null;
    this.disabledJokerUid2 = null;
    this.frozenJokerUids = [];
    this.faceDownUids = [];
    this.forcedUid = null;
    this.jokerOrderLocked = false;
    this.leafActive = false;
    this.houseSuit = null;
    this.gearJam = [];
    this.coinStopped = [];
    this.selectedUids = [];

    if (b.kind === 'boss') {
      // Record the kill in the profile; a first kill may unlock that Boss's partner deck.
      const meta = loadMeta();
      const joining = [...this.bossesOf(b).map((x) => deckUnlockedByBoss(x.id, meta)), ...decksUnlockedByStage(this.ante, meta)].filter(Boolean);
      for (const x of this.bossesOf(b)) meta.bossesDefeated[x.id] = (meta.bossesDefeated[x.id] || 0) + 1;
      if (b.boss2) meta.duosBeaten[b.duo] = (meta.duosBeaten[b.duo] || 0) + 1;
      meta.stagesCleared[this.ante] = (meta.stagesCleared[this.ante] || 0) + 1;
      saveMeta(meta);
      for (const unlockDeck of joining) {
        this.newUnlocks = [...(this.newUnlocks || []), unlockDeck.id];
        notes.push(`新搭檔加入：解鎖【${unlockDeck.name}】！`);
      }
      this.bossesBeaten = (this.bossesBeaten || 0) + 1;
      if (this.blankLeft > 0) {
        this.blankLeft--;
        if (this.blankLeft === 0) { this.maxJokers++; notes.push('空白券浮出了字：小丑牌欄位 +1 格！'); }
        else notes.push(`空白券上浮出模糊的字跡……還差 ${this.blankLeft} 個 Boss。`);
      }
      for (const j of this.jokers) {
        if (j.id === 'ringmaster') { j.state.xmult = (j.state.xmult || 1) + 1; notes.push(`馬戲團長升為 ×${j.state.xmult}`); }
        if (j.id === 'rocket') { j.state.payout = (j.state.payout || 1) + 2; notes.push(`火箭升級：每回合 +$${j.state.payout}`); }
        if (j.id === 'campfire' && (j.state.xmult || 1) > 1) { j.state.xmult = 1; notes.push('營火熄了，倍率重置'); }
      }
    }
    // The end of an act: shown after the cash-out, once a run
    const act = b.kind === 'boss' ? ACT_ENDS.find((x) => x.ante === this.ante && !this[x.flag]) : null;
    if (act) {
      this[act.flag] = true;
      this.pendingVictory = act.id;
      const meta = loadMeta();
      meta[act.wins] = (meta[act.wins] || 0) + 1;
      meta.bestAnte = Math.max(meta.bestAnte || 1, this.ante);
      saveMeta(meta);
    }
    this.save();
    return { outcome: 'win', notes };
  }

  claimCashout() {
    if (this.phase !== 'cashout' || !this.cashout) return;
    this.money += this.cashout.total;
    this.cashout = null;
    // Legacy saves made before the story update carry no pendingVictory flag.
    if (!this.pendingVictory && !this.victoryKind && this.wonAnte8 && this.ante === 8 && this.blindIdx === 2) this.pendingVictory = 'act1';
    if (this.pendingVictory) {
      this.victoryKind = this.pendingVictory;
      this.pendingVictory = null;
      this.phase = 'victory';
      // Something to take along to where the stairs go on
      this.giftChoices = this.victoryKind === 'act2' || this.victoryKind === 'act3' ? shuffle(ACT_GIFTS.filter((g) => this._giftFits(g.id) && !this.gifts.includes(g.id))).slice(0, 3).map((g) => g.id) : null;
      this.save();
      return;
    }
    this._enterShop();
  }

  // gift: which of the three to take along (they stay on the table if none is named)
  continueEndless(gift = null) {
    if (this.phase !== 'victory') return;
    if (gift && (this.giftChoices || []).includes(gift)) this._takeGift(gift);
    this.giftChoices = null;
    this._enterShop();
  }
  _giftFits(id) { return id !== 'polish' || this.jokers.some((j) => !j.ed); }
  _takeGift(id) {
    this.gifts.push(id);
    if (id === 'chair') this.maxJokers++;
    if (id === 'arm') this.baseHands++;
    if (id === 'eyes') this.handSize += 2;
    if (id === 'pocket') { this.maxCons += 2; while (this.consumables.length < this.maxCons) this.consumables.push(this._makeConsumable('sign', this._randomSignId())); }
    if (id === 'polish') for (const j of shuffle(this.jokers.filter((x) => !x.ed)).slice(0, 2)) j.ed = 'poly';
    if (id === 'score') for (const h of Object.keys(HANDS)) this.handLevels[h] = (this.handLevels[h] || 1) + 3;
  }

  // ===== Zodiac cards =====
  _randomSignId() { return pick(SIGNS).id; }
  // The star chart: every grand trine, which of its signs are lit, and whether it has paid out
  starChart() { return TRINES.map((t) => ({ ...t, have: t.signs.filter((id) => this.signsUsed.includes(id)), done: this.trines.includes(t.id) })); }
  trinesNear() { return this.starChart().filter((t) => t.done || t.signs.length - t.have.length === 1).length; }
  _applySign(it, sel) {
    const t = SIGN_MAP[it.id];
    if (!t) return { ok: false };
    if (t.minSel > 0 && (sel.length < t.minSel || sel.length > t.maxSel)) return { ok: false, reason: `請先選取 ${t.minSel === t.maxSel ? t.minSel : `${t.minSel}～${t.maxSel}`} 張手牌！` };
    if (t.minSel > 0 && sel.some(isJunk)) return { ok: false, reason: '廢紙沒辦法加工！' };
    let msg = '';
    if (t.enh) {
      for (const c of sel) { c.enh = t.enh; if (t.enh === 'battery') c.charge = Math.max(c.charge || 0, 2); }
      msg = `${t.name}：變成【${ENHANCEMENTS[t.enh].name}】！`;
    } else if (t.seal) {
      for (const c of sel) c.seal = t.seal;
      if (t.money) this.money += t.money;
      msg = `${t.name}：${t.money ? `+$${t.money}，` : ''}蓋上【${SEALS[t.seal].name}】！`;
    } else if (t.floor) {
      const [key, n] = t.floor;
      if (!this.floorFx || this.floorFx.ante !== this.ante) this.floorFx = { ante: this.ante };
      const f = this.floorFx;
      if (key === 'discount') { f.discount = +((f.discount || 1) * n).toFixed(3); this._repriceShop(n); } else f[key] = (f[key] || 0) + n;
      if (this.phase === 'play') {
        if (key === 'hands') this.handsLeft += n;
        if (key === 'handSize') this._drawToFull();
      }
      msg = `${t.name}：${strip(t.desc)}`;
    } else if (t.next) {
      const [key, n] = t.next;
      this.nextHand = this.nextHand || {};
      this.nextHand[key] = key === 'x' ? (this.nextHand.x || 1) * n : (this.nextHand[key] || 0) + n;
      msg = `${t.name}：${strip(t.desc)}`;
    } else if (t.copy) {
      if (!this.lastSign) return { ok: false, reason: '這一局還沒用過別的星座牌！' };
      if (this.consumables.length >= this.maxCons) return { ok: false, reason: '消耗牌欄位已滿！' };
      this.consumables.push(this._makeConsumable('sign', this.lastSign));
      msg = `${t.name}：變成了【${SIGN_MAP[this.lastSign].name}】！`;
    }
    if (!t.copy) this.lastSign = t.id;
    for (const j of this.jokers) if (j.id === 'constellation') j.state.xmult = +((j.state.xmult || 1) + 0.15).toFixed(2);
    return { ok: true, kind: 'sign', msg: msg + this._lightSign(t) };
  }
  // A used sign lights up on the star chart; a grand trine that is now complete pays out.
  _lightSign(t) {
    if (this.signsUsed.includes(t.id)) return '';
    this.signsUsed.push(t.id);
    return this._payTrine(TRINE_MAP[t.el]);
  }
  _payTrine(tr) {
    if (this.trines.includes(tr.id) || !tr.signs.every((id) => this.signsUsed.includes(id))) return '';
    this.trines.push(tr.id);
    let won = tr.desc;
    if (tr.id === 'fire') { this.baseHands++; if (this.phase === 'play') this.handsLeft++; }
    if (tr.id === 'earth') this.maxJokers++;
    if (tr.id === 'air') for (const h of Object.keys(HANDS)) this.handLevels[h] = (this.handLevels[h] || 1) + 2;
    if (tr.id === 'water') {
      const j = pick(this.jokers.filter((x) => x.ed !== 'neg'));
      if (j) { j.ed = 'neg'; won = `【${JOKER_MAP[j.id].name}】變成負片，小丑牌欄位 +1`; } else { this.money += 25; won = '獲得 $25'; }
    }
    this.newTrine = { id: tr.id, won }; // the page shows it once (takeTrine)
    return `　${tr.name}大三角：${won}`;
  }
  takeTrine() { const t = this.newTrine || null; this.newTrine = null; return t; }
  // Taurus, used inside a shop: what is already on the shelves gets cheaper too
  _repriceShop(k) {
    if (this.phase !== 'shop' && this.phase !== 'pack') return;
    for (const x of [...this.shopMain, ...this.shopPacks]) if (x && !x.bought && x.price > 0) x.price = Math.max(1, Math.floor(x.price * k));
  }

  // ===== SHOP =====
  _rollEdition(force = null) {
    if (force) return force;
    const r = Math.random() / (this.hasVoucher('neon_sign') ? 3 : 1);
    if (r < 0.015) return 'poly';
    if (r < 0.04) return 'holo';
    if (r < 0.08) return 'foil';
    return null;
  }

  _makeJoker(id, forceEd = null) {
    const def = JOKER_MAP[id];
    const ed = forceEd === 'none' ? null : this._rollEdition(forceEd);
    const edExtra = ed === 'neg' ? 5 : ed === 'poly' ? 4 : ed === 'holo' ? 3 : ed === 'foil' ? 2 : 0;
    return {
      uid: this._uid(), kind: 'joker', id,
      cost: def.cost + edExtra,
      ed,
      state: def.init ? { ...def.init } : {},
    };
  }

  _makeConsumable(kind, id) {
    return { uid: this._uid(), kind, id, cost: kind === 'spectral' ? 4 : 3 };
  }

  // The Soul is a rare pull; everything else is equally likely.
  _randomSpectralId(allowSoul = true) {
    if (allowSoul && Math.random() < 0.04) return 'soul';
    return pick(SPECTRALS.filter((x) => !x.rare)).id;
  }

  // The Legendary Jokers not held yet, each with its odds of being the one that turns up:
  // the legend of a build the run is already on is SHOP_LEGEND_BIAS times likelier than the rest.
  legendPool() {
    const owned = new Set(this.jokers.map((j) => j.id));
    const mine = new Set(BUILDS.filter((b) => b.legend && this._onBuild(b.id)).map((b) => b.legend));
    return JOKERS.filter((j) => j.rarity === 'legendary' && !owned.has(j.id) && !(this.classic && j.s2)).map((j) => ({ def: j, w: mine.has(j.id) ? (this.classic ? 4 : SHOP_LEGEND_BIAS) : 1 }));
  }
  _pickLegend() {
    const pool = this.legendPool();
    if (!pool.length) return null;
    let r = Math.random() * pool.reduce((n, x) => n + x.w, 0);
    for (const x of pool) { r -= x.w; if (r < 0) return x.def; }
    return pool[pool.length - 1].def;
  }

  // shopShelf: the pick is for a shop shelf, the one place besides The Soul where a Legendary Joker can turn up
  // Some Jokers do nothing without a certain kind of card: they only turn up once the deck holds one.
  _fitsDeck(j) { return !j.wants || this.deck.some((c) => c.enh === j.wants) || (j.wants === 'bomb' && this.deckId === 'powder'); } // 阿轟 makes his own
  _pickRandomJoker(rarityOverride = null, shopShelf = false) {
    const owned = new Set(this.jokers.map((j) => j.id));
    let rarity = rarityOverride;
    const vip = shopShelf && this.hasVoucher('vip_card'); // twice the rare and legendary odds
    if (!rarity && shopShelf && Math.random() < SHOP_LEGEND_RATE * (vip ? 2 : 1)) {
      const legend = this._pickLegend();
      if (legend) return legend;
    }
    if (!rarity) {
      const r = Math.random();
      rarity = vip ? (r < 0.63 ? 'common' : r < 0.86 ? 'uncommon' : 'rare') : r < 0.68 ? 'common' : r < 0.93 ? 'uncommon' : 'rare';
    }
    const all = this.classic ? JOKERS.filter((j) => !j.s2) : JOKERS.filter((j) => this._fitsDeck(j));
    let pool = all.filter((j) => j.rarity === rarity && !owned.has(j.id) && (!j.hiddenUntil || this[j.hiddenUntil]));
    // Otherwise Legendary Jokers never appear by chance.
    if (pool.length === 0) pool = all.filter((j) => j.rarity !== 'legendary' && !owned.has(j.id) && (!j.hiddenUntil || this[j.hiddenUntil]));
    if (pool.length === 0) pool = [JOKER_MAP.joker];
    return pick(pool);
  }

  _pickRandomPlanet() {
    const pool = PLANETS.filter((p) => !p.secret || this.handPlayed[p.hand] > 0);
    return pick(pool);
  }

  _enterShop() {
    this.phase = 'shop';
    this.rerollCost = this.rerollBase;
    this.spinUsed = false;
    this.shopHalfOff = this.tags.includes('coupon');
    this.tags = this.tags.filter((t) => t !== 'coupon');
    this._stockShopMain(true);
    const packs = this._packPool();
    const p1 = pick(packs);
    const p2 = pick(packs.filter((p) => p.id !== p1.id));
    this.shopPacks = [
      { uid: this._uid(), id: p1.id, price: this.priceOf(p1.cost, true), bought: false },
      { uid: this._uid(), id: p2.id, price: this.priceOf(p2.cost, true), bought: false },
    ];
    this.shopSpent = false;
    this._freePack();
    this.save();
  }

  _stockShopMain(isInitial = false) {
    this.shopMain = [];
    const wantHolo = this.tags.includes('holo_tag');
    const wantRare = this.tags.includes('rare_tag');
    let usedHolo = false, usedRare = false;
    for (let i = 0; i < this.shopSlots; i++) {
      const r = Math.random();
      if (i === 0 && (wantRare || wantHolo || r < 0.72)) {
        const def = this._pickRandomJoker(wantRare && !usedRare ? 'rare' : null, true);
        if (wantRare && !usedRare) usedRare = true;
        const jk = this._makeJoker(def.id, wantHolo && !usedHolo ? 'holo' : null);
        if (wantHolo && !usedHolo) usedHolo = true;
        this.shopMain.push({ item: jk, price: this.priceOf(jk.cost, isInitial), bought: false });
      } else if (this.spectralRate && Math.random() < this.spectralRate) {
        const sp = this._makeConsumable('spectral', this._randomSpectralId());
        this.shopMain.push({ item: sp, price: this.priceOf(sp.cost, isInitial), bought: false });
      } else if (!this.classic && Math.random() < SIGN_SHOP_RATE) {
        const sg = this._makeConsumable('sign', this._randomSignId());
        this.shopMain.push({ item: sg, price: this.priceOf(sg.cost, isInitial), bought: false });
      } else if (r < 0.56) {
        const def = this._pickRandomJoker(null, true);
        const jk = this._makeJoker(def.id);
        this.shopMain.push({ item: jk, price: this.priceOf(jk.cost, isInitial), bought: false });
      } else if (r < 0.78) {
        const pl = this._makeConsumable('planet', this._pickRandomPlanet().id);
        this.shopMain.push({ item: pl, price: this.priceOf(pl.cost, isInitial), bought: false });
      } else {
        const tr = this._makeConsumable('tarot', pick(TAROTS).id);
        this.shopMain.push({ item: tr, price: this.priceOf(tr.cost, isInitial), bought: false });
      }
    }
    if (usedHolo) this.tags = this.tags.filter((t) => t !== 'holo_tag');
    if (usedRare) this.tags = this.tags.filter((t) => t !== 'rare_tag');
  }

  // Test sandbox (?test=jokers): freely add any Joker, duplicates allowed.
  // A Negative edition may be added even when the tray is full (it expands it).
  addTestJoker(id, edition = null) {
    if (!this.testMode || !JOKER_MAP[id]) return { ok: false, reason: '非測試模式' };
    if (edition !== 'neg' && this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！先賣掉或清空' };
    const jk = this._makeJoker(id, edition || 'none');
    this.jokers.push(jk);
    this._onJokerGained(jk);
    return { ok: true, joker: jk };
  }
  clearTestJokers() {
    if (!this.testMode) return false;
    this.jokers = [];
    return true;
  }

  rerollShop() {
    const price = this.rerollPrice();
    if (this.phase !== 'shop' || (price > 0 && this.money < price)) return false;
    if (price > 0) { this.money -= price; this.rerollCost++; this._spent(price); }
    else if (this.stageRuleId() === 'spin' && !this.spinUsed) this.spinUsed = true;
    else this.freeRerolls--;
    for (const j of this.jokers) if (j.id === 'flash') j.state.mult = (j.state.mult || 0) + 2;
    this.shopHalfOff = false;
    this._stockShopMain(false);
    this.save();
    return true;
  }

  buyShopMain(idx, useImmediately = false) {
    const slot = this.shopMain[idx];
    if (!slot || slot.bought || this.money < slot.price) return { ok: false };
    const it = slot.item;
    if (it.kind === 'joker') {
      if (this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！' };
      this.money -= slot.price;
      slot.bought = true;
      it.paid = slot.price;
      this.jokers.push(it);
      this._onJokerGained(it);
      this._spent(slot.price);
      this.save();
      return { ok: true, kind: 'joker' };
    }
    if (useImmediately && this.canUseNow(it)) {
      // Pay first (so effects like "money becomes 0" apply to what is left), refund if it cannot be used.
      this.money -= slot.price;
      const res = this._applyConsumable(it, []);
      if (!res.ok) { this.money += slot.price; return res; }
      slot.bought = true;
      this._spent(slot.price);
      this.save();
      return { ok: true, kind: it.kind, msg: res.msg };
    }
    if (this.consumables.length >= this.maxCons) return { ok: false, reason: '消耗牌欄位已滿！' };
    this.money -= slot.price;
    slot.bought = true;
    this.consumables.push(it);
    this._spent(slot.price);
    this.save();
    return { ok: true, kind: it.kind };
  }

  buyVoucher() {
    const sv = this.shopVoucher;
    if (!sv || sv.bought) return { ok: false };
    const def = VOUCHER_MAP[sv.id];
    const price = this.priceOf(def.cost, false);
    if (this.money < price) return { ok: false };
    this.money -= price;
    sv.bought = true;
    this._spent(price);
    this._applyVoucher(def);
    this.save();
    return { ok: true, msg: `啟用優惠券【${def.name}】！` };
  }
  _applyVoucher(def) {
    this.vouchers.push(def.id);
    if (def.id === 'overstock') this.shopSlots++;
    if (def.id === 'clearance') this.discount = 0.75;
    if (def.id === 'seed_money') this.interestCap = 10;
    if (def.id === 'grabber') this.baseHands++;
    if (def.id === 'wasteful') this.baseDiscards++;
    if (def.id === 'paint_brush') this.handSize++;
    if (def.id === 'crystal_ball') this.maxCons++;
    if (def.id === 'reroll_surplus') { this.rerollBase = Math.max(2, this.rerollBase - 2); this.rerollCost = Math.max(2, this.rerollCost - 2); }
    if (def.id === 'free_pack' && (this.phase === 'shop' || this.phase === 'pack')) this._freePack();
    if (def.id === 'blank') this.blankLeft = BLANK_BOSSES;
    if (def.id === 'informant') { // this floor's Boss gives up its plain weak point at once
      const t = this.anteBlinds[2];
      if (t && t.status !== 'done') for (const key of ['boss', 'boss2']) {
        const bs = t[key];
        if (!bs || !bs.weakKind) continue;
        if (bs.weakKind === 'none') t.reward -= WEAK_NONE_REWARD;
        t[key] = makeBossVariant(BOSS_MAP[bs.id], bs.form || 'a', 'std', 1);
      }
    }
  }

  buyPack(idx) {
    const sp = this.shopPacks[idx];
    if (!sp || sp.bought || this.money < sp.price) return false;
    const def = this.packDef(sp.id);
    this.money -= sp.price;
    sp.bought = true;
    this._spent(sp.price);
    for (const j of this.jokers) {
      if (j.id === 'hallucination' && this.consumables.length < this.maxCons && this.luck(0.5)) this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
    }
    const items = [];
    for (let i = 0; i < def.count; i++) {
      if (def.kind === 'tarot') items.push(this._makeConsumable('tarot', pick(TAROTS).id));
      else if (def.kind === 'planet') items.push(this._makeConsumable('planet', this._pickRandomPlanet().id));
      else if (def.kind === 'spectral') items.push(this._makeConsumable('spectral', this._randomSpectralId()));
      else if (def.kind === 'sign') items.push(this._makeConsumable('sign', pick(SIGNS.filter((t) => !items.some((x) => x.id === t.id))).id));
      else if (def.kind === 'joker') items.push(this._makeJoker(this._pickRandomJoker().id));
      else if (def.kind === 'card') {
        const enh = Math.random() < 0.75 ? pick(!this.classic && Math.random() < STYLE_ENH_RATE ? STYLE_ENHANCEMENTS : RANDOM_ENHANCEMENTS) : null;
        const seal = Math.random() < 0.35 ? pick(this._sealIds()) : null;
        const ed = Math.random() < 0.2 ? pick(RANDOM_EDITIONS) : null;
        items.push({ uid: this._uid(), kind: 'card', suit: pick(SUITS), rank: pick(RANKS), enh, seal, ed, extraChips: 0 });
      }
    }
    const sampleHand = def.kind === 'tarot' || def.kind === 'spectral' || def.kind === 'sign' ? shuffle([...this.deck]).slice(0, this.getHandSize()) : [];
    sampleHand.sort((a, b) => b.rank - a.rank);
    this.selectedUids = [];
    this.activePack = { def, items, left: def.choose, hand: sampleHand };
    this.phase = 'pack';
    this.save();
    return true;
  }

  pickFromPack(idx) {
    const pk = this.activePack;
    if (!pk || !pk.items[idx] || pk.left <= 0) return { ok: false };
    const it = pk.items[idx];
    let msg = '';
    if (it.kind === 'joker') {
      if (this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！' };
      this.jokers.push(it);
      this._onJokerGained(it);
      msg = `獲得【${JOKER_MAP[it.id].name}】！`;
    } else if (it.kind === 'card') {
      this.deck.push(it);
      this._onCardAdded();
      msg = '已將強化牌加入牌組！';
    } else {
      const sel = this.getSelectedCards(pk.hand);
      const res = this._applyConsumable(it, sel, pk.hand);
      if (!res.ok) return res;
      msg = res.msg;
      this.selectedUids = [];
    }
    pk.items.splice(idx, 1);
    pk.left--;
    if (pk.left <= 0 || pk.items.length === 0) {
      this.activePack = null;
      this.selectedUids = [];
      this.phase = 'shop';
    }
    this.save();
    return { ok: true, kind: it.kind, msg };
  }

  skipPack() {
    this.activePack = null;
    this.selectedUids = [];
    this.phase = 'shop';
    this.save();
  }

  useConsumable(uid) {
    const idx = this.consumables.findIndex((c) => c.uid === uid);
    if (idx < 0) return { ok: false };
    const [it] = this.consumables.splice(idx, 1);
    const sourceHand = this.phase === 'pack' && this.activePack ? this.activePack.hand : this.hand;
    const sel = this.getSelectedCards(sourceHand);
    const res = this._applyConsumable(it, sel, sourceHand);
    if (!res.ok) {
      this.consumables.splice(idx, 0, it);
      return res;
    }
    if ((it.kind === 'tarot' && TAROT_MAP[it.id].maxSel > 0) || (it.kind === 'spectral' && SPECTRAL_MAP[it.id].maxSel > 0) || (it.kind === 'sign' && SIGN_MAP[it.id].maxSel > 0)) this.selectedUids = [];
    const window_ = this.bossOn('window') ? this.bossesOf().find((x) => x.id === 'window') : null;
    if (window_ && this._weakOpen(false, window_) && (it.kind === 'tarot' || it.kind === 'spectral')) this._breakBoss('魔法震碎了窗戶', window_);
    // 再來一張: one in three stays in its slot for a second use (never a third)
    if (this.hasVoucher('refill') && !it.kept && this.consumables.length < this.maxCons && this.luck(1 / 3)) {
      it.kept = true;
      this.consumables.splice(Math.min(idx, this.consumables.length), 0, it);
      res.msg = `${res.msg || ''}（再來一張！）`;
      res.kept = true;
    }
    if (this.phase === 'play') {
      this.selectedUids = this.selectedUids.filter((u) => this.hand.some((c) => c.uid === u));
      if (this._checkOutOfCards()) return { ...res, outcome: 'gameover' };
      this._refreshBossMarks(); // the hand may have changed under a Boss's marks
      this._ensureForced();
    }
    this.save();
    return res;
  }

  _applyConsumable(it, sel, handRef = null) {
    const res = this._applyConsumableInner(it, sel, handRef);
    if (res.ok) {
      this.consUsed = (this.consUsed || 0) + 1;
      if (it.kind === 'tarot') {
        this.tarotsUsed = (this.tarotsUsed || 0) + 1;
        if (it.id !== 'fool') this.lastConsumable = { kind: 'tarot', id: it.id };
      } else if (it.kind === 'planet') {
        this.lastConsumable = { kind: 'planet', id: it.id };
      }
    }
    return res;
  }

  // Permanently removes cards from the deck and from every pile they may sit in.
  _destroyCards(cards, handRef = null) {
    this._onCardsDestroyed(cards);
    const ids = new Set(cards.map((c) => c.uid));
    const keep = (c) => !ids.has(c.uid);
    this.deck = this.deck.filter(keep);
    this.hand = this.hand.filter(keep);
    this.drawPile = this.drawPile.filter(keep);
    this.discardPile = this.discardPile.filter(keep);
    if (handRef && handRef !== this.hand) {
      for (let i = handRef.length - 1; i >= 0; i--) if (ids.has(handRef[i].uid)) handRef.splice(i, 1);
    }
    this.faceDownUids = (this.faceDownUids || []).filter((u) => !ids.has(u));
    this.selectedUids = this.selectedUids.filter((u) => !ids.has(u));
  }

  // Adds a brand-new card to the deck; mid-round it is shuffled into the draw pile.
  _addCardToDeck(rank, suit, enh = null, ed = null, seal = null, extraChips = 0) {
    const c = { uid: this._uid(), suit, rank, enh, ed, seal, extraChips };
    this.deck.push(c);
    this._onCardAdded();
    if (this.phase === 'play') this.drawPile.splice(Math.floor(Math.random() * (this.drawPile.length + 1)), 0, c);
    return c;
  }

  _applySpectral(it, sel, handRef) {
    const t = SPECTRAL_MAP[it.id];
    const live = this.phase === 'play' ? this.hand : (this.phase === 'pack' && handRef ? handRef : null);
    const done = (msg) => ({ ok: true, kind: 'spectral', msg });
    if (t.minSel > 0 && (sel.length < t.minSel || sel.length > t.maxSel)) return { ok: false, reason: `請先選取 ${t.minSel} 張手牌！` };
    if (t.needsHand && (!live || live.length === 0)) return { ok: false, reason: '需要有手牌時才能使用！' };
    const randomFrom = (arr, n) => shuffle([...arr]).slice(0, n);
    if (t.seal) { sel[0].seal = t.seal; return done(`${t.name}：蓋上【${SEALS[t.seal].name}】！`); }
    switch (t.id) {
      case 'aura': {
        sel[0].ed = pick(RANDOM_EDITIONS);
        return done(`靈光：變成【${EDITIONS[sel[0].ed].name}】！`);
      }
      case 'cryptid': {
        const o = sel[0];
        for (let i = 0; i < 2; i++) this._addCardToDeck(o.rank, o.suit, o.enh, o.ed, o.seal, o.extraChips || 0);
        return done('分身：牌組加入 2 張複本！');
      }
      case 'familiar': {
        this._destroyCards(randomFrom(live, 1), handRef);
        for (let i = 0; i < 3; i++) this._addCardToDeck(pick([11, 12, 13]), pick(SUITS), pick(RANDOM_ENHANCEMENTS));
        return done('使魔：獻出 1 張牌，換來 3 張強化人頭牌！');
      }
      case 'grim': {
        this._destroyCards(randomFrom(live, 1), handRef);
        for (let i = 0; i < 2; i++) this._addCardToDeck(14, pick(SUITS), pick(RANDOM_ENHANCEMENTS));
        return done('冥契：獻出 1 張牌，換來 2 張強化 A！');
      }
      case 'sigil': {
        const suit = pick(SUITS);
        for (const c of live) if (!isStone(c)) c.suit = suit;
        return done(`咒印：手牌全部變成 ${SUIT_INFO[suit].name} ${SUIT_INFO[suit].symbol}！`);
      }
      case 'immolate': {
        const victims = randomFrom(live, 5);
        this._destroyCards(victims, handRef);
        this.money += 20;
        return done(`獻祭：摧毀 ${victims.length} 張牌，獲得 +$20！`);
      }
      case 'wraith': {
        if (this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！' };
        const jk = this._makeJoker(this._pickRandomJoker('rare').id);
        this.jokers.push(jk);
        this.money = 0;
        return done(`幽魂：召來【${JOKER_MAP[jk.id].name}】，金錢歸零！`);
      }
      case 'ectoplasm': {
        const cands = this.jokers.filter((j) => !j.ed);
        if (cands.length === 0) return { ok: false, reason: '沒有無版本的小丑牌！' };
        const jk = pick(cands);
        jk.ed = 'neg';
        this.handSize = Math.max(1, this.handSize - 1);
        return done(`靈質：【${JOKER_MAP[jk.id].name}】變為負片，手牌上限 −1`);
      }
      case 'hex': {
        const cands = this.jokers.filter((j) => !j.ed);
        if (cands.length === 0) return { ok: false, reason: '沒有無版本的小丑牌！' };
        const jk = pick(cands);
        jk.ed = 'poly';
        this.jokers = [jk];
        return done(`妖術：只留下多彩的【${JOKER_MAP[jk.id].name}】！`);
      }
      case 'black_hole': {
        for (const id of Object.keys(HANDS)) this.handLevels[id] = (this.handLevels[id] || 1) + 1;
        return done('黑洞：所有牌型升 1 級！');
      }
      case 'soul': {
        if (this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！' };
        const legend = this._pickLegend();
        if (!legend) return { ok: false, reason: '已擁有所有傳說小丑！' };
        const jk = this._makeJoker(legend.id);
        this.jokers.push(jk);
        this._onJokerGained(jk);
        return done(`靈魂：傳說小丑【${JOKER_MAP[jk.id].name}】降臨！`);
      }
    }
    return { ok: false };
  }

  _applyConsumableInner(it, sel, handRef = null) {
    if (it.kind === 'spectral') return this._applySpectral(it, sel, handRef);
    if (it.kind === 'sign') return this._applySign(it, sel);
    if (it.kind === 'planet') {
      const pl = PLANET_MAP[it.id];
      this.handLevels[pl.hand] = (this.handLevels[pl.hand] || 1) + 1;
      if (!Array.isArray(this.planetTypesUsed)) this.planetTypesUsed = [];
      if (!this.planetTypesUsed.includes(it.id)) this.planetTypesUsed.push(it.id);
      for (const j of this.jokers) {
        if (j.id === 'constellation') j.state.xmult = +((j.state.xmult || 1) + 0.15).toFixed(2);
      }
      return { ok: true, kind: 'planet', msg: `${pl.name}！${HANDS[pl.hand].name} 升至 Lv.${this.handLevels[pl.hand]}` };
    }
    if (it.kind === 'tarot') {
      const t = TAROT_MAP[it.id];
      if (t.minSel > 0) {
        if (sel.length < t.minSel || sel.length > t.maxSel) {
          return { ok: false, reason: `請先選取 ${t.minSel === t.maxSel ? t.minSel : `${t.minSel}～${t.maxSel}`} 張手牌！` };
        }
      }
      if (t.enh) {
        if (sel.some(isJunk)) return { ok: false, reason: '廢紙沒辦法加工！' };
        for (const c of sel) c.enh = t.enh;
        return { ok: true, kind: 'tarot', msg: `${t.name}：已轉為【${ENHANCEMENTS[t.enh].name}】！` };
      }
      if (t.suit) {
        for (const c of sel) c.suit = t.suit;
        return { ok: true, kind: 'tarot', msg: `${t.name}：花色已轉換！` };
      }
      if (t.id === 'hermit') {
        const gain = Math.min(20, this.money);
        this.money += gain;
        return { ok: true, kind: 'tarot', msg: `隱士：獲得 +$${gain}！` };
      }
      if (t.id === 'temperance') {
        const gain = Math.min(50, this.jokers.reduce((s, j) => s + this.sellValue(j), 0));
        this.money += gain;
        return { ok: true, kind: 'tarot', msg: `節制：獲得 +$${gain}！` };
      }
      if (t.id === 'wheel') {
        const cands = this.jokers.filter((j) => !j.ed);
        if (cands.length === 0) return { ok: false, reason: '沒有可加版本的無版本小丑牌！' };
        if (this.luck(1 / 3)) {
          const jk = pick(cands);
          jk.ed = pick(['foil', 'holo', 'poly']);
          return { ok: true, kind: 'tarot', msg: `命運之輪！【${JOKER_MAP[jk.id].name}】變成${EDITIONS[jk.ed].name}！` };
        }
        return { ok: true, kind: 'tarot', msg: '命運之輪：沒中！(Nope!)' };
      }
      if (t.id === 'strength') {
        for (const c of sel) c.rank = c.rank === 14 ? 2 : c.rank + 1;
        return { ok: true, kind: 'tarot', msg: '力量：選中牌點數 +1！' };
      }
      if (t.id === 'hanged') {
        const ids = new Set(sel.map((c) => c.uid));
        this._onCardsDestroyed(sel);
        this.deck = this.deck.filter((c) => !ids.has(c.uid));
        this.hand = this.hand.filter((c) => !ids.has(c.uid));
        this.drawPile = this.drawPile.filter((c) => !ids.has(c.uid));
        this.faceDownUids = (this.faceDownUids || []).filter((u) => !ids.has(u));
        if (handRef) {
          for (let i = handRef.length - 1; i >= 0; i--) if (ids.has(handRef[i].uid)) handRef.splice(i, 1);
        }
        return { ok: true, kind: 'tarot', msg: `倒吊人：永久摧毀 ${sel.length} 張牌！` };
      }
      if (t.id === 'death') {
        const [left, right] = sel;
        left.suit = right.suit; left.rank = right.rank; left.enh = right.enh;
        left.ed = right.ed; left.seal = right.seal; left.extraChips = right.extraChips; left.charge = right.charge || 0;
        return { ok: true, kind: 'tarot', msg: '死神：左側牌已複製右側牌！' };
      }
      if (t.id === 'fool') {
        const last = this.lastConsumable;
        if (!last) return { ok: false, reason: '本局還沒有可以複製的牌！' };
        if (this.consumables.length >= this.maxCons) return { ok: false, reason: '消耗牌欄位已滿！' };
        this.consumables.push(this._makeConsumable(last.kind, last.id));
        const nm = last.kind === 'planet' ? PLANET_MAP[last.id].name : TAROT_MAP[last.id].name;
        return { ok: true, kind: 'tarot', msg: `愚者：複製了【${nm}】！` };
      }
      if (t.id === 'judgement') {
        if (this.jokers.length >= this.getMaxJokers()) return { ok: false, reason: '小丑欄位已滿！' };
        const jk = this._makeJoker(this._pickRandomJoker().id);
        this.jokers.push(jk);
        return { ok: true, kind: 'tarot', msg: `審判：【${JOKER_MAP[jk.id].name}】加入牌區！` };
      }
      if (t.id === 'emperor') {
        let n = 0;
        for (let i = 0; i < 2; i++) if (this.consumables.length < this.maxCons) { this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id)); n++; }
        return { ok: true, kind: 'tarot', msg: `皇帝：生成 ${n} 張塔羅牌！` };
      }
      if (t.id === 'priestess') {
        let n = 0;
        for (let i = 0; i < 2; i++) if (this.consumables.length < this.maxCons) { this.consumables.push(this._makeConsumable('planet', this._pickRandomPlanet().id)); n++; }
        return { ok: true, kind: 'tarot', msg: `女祭司：生成 ${n} 張星球牌！` };
      }
    }
    return { ok: false };
  }

  sellJoker(uid) {
    const idx = this.jokers.findIndex((j) => j.uid === uid);
    if (idx < 0) return 0;
    const jk = this.jokers[idx];
    const val = this.sellValue(jk);
    // The Loan Shark won't let go of you until the debt is covered
    if (jk.id === 'loan_shark' && jk.state.lent && jk.state.debt > this.money + val) {
      this._note = `還欠高利貸 $${jk.state.debt}，錢不夠還，賣不掉！`;
      return 0;
    }
    const inBossRound = this.phase === 'play' && this.currentBlind?.kind === 'boss' && !this.bossDisabled;
    const leafBefore = this.bossOn('leaf');
    const sold = this.jokers[idx];
    let saleNote = null;
    this.jokers.splice(idx, 1);
    if (sold.id === 'last_will') {
      const hid = this.mostPlayedHandId();
      this.handLevels[hid] = (this.handLevels[hid] || 1) + 2;
      saleNote = `遺囑生效：${HANDS[hid].name} 升 2 級（Lv.${this.handLevels[hid]}）`;
    }
    if (sold.id === 'hydra') {
      const heads = [];
      for (let k = 0; k < 2 && this.jokers.length < this.getMaxJokers(); k++) { const nd = this._pickRandomJoker('common'); this.jokers.push(this._makeJoker(nd.id)); heads.push(nd.name); }
      if (heads.length) saleNote = `九頭蛇長出了新的頭：${heads.map((n) => `【${n}】`).join('')}`;
    }
    if (sold.id === 'loan_shark' && sold.state.lent && sold.state.debt > 0) {
      this.money -= sold.state.debt; // covered: the sale was refused above otherwise
      saleNote = `先還清高利貸 $${sold.state.debt}`;
    }
    if (sold.id === 'gacha' && this.jokers.length < this.getMaxJokers()) {
      const nd = this._pickRandomJoker();
      this.jokers.push(this._makeJoker(nd.id));
      saleNote = `扭蛋轉出了【${nd.name}】（${RARITY_INFO[nd.rarity].name}）！`;
    }
    const pawn = 2 * this.countJoker('pawn_ticket');
    this.money += val + pawn;
    this._onSold(this._saleWorth(sold, val + pawn));
    this._note = saleNote || null;
    this._refreshGears();
    if (inBossRound) {
      if (jk.id === 'luchador') {
        this._disableBoss();
        this._note = this.currentBlind.boss2 ? '摔角手：一手一個，兩個 Boss 的效果都失效！' : '摔角手：本回合 Boss 效果失效！';
      } else if (jk.id === 'tamer') {
        // The Boss stays tamed for the rest of this round even after the Tamer leaves.
        this.bossDisabled = true;
      } else if (leafBefore && this.leafActive) {
        this.leafActive = false;
        this._note = '翠綠之葉：所有牌恢復效果！';
      }
    }
    this.save();
    return val + pawn;
  }

  sellConsumable(uid) {
    const idx = this.consumables.findIndex((c) => c.uid === uid);
    if (idx < 0) return 0;
    const val = this.sellValue(this.consumables[idx]) + 2 * this.countJoker('pawn_ticket');
    this.money += val;
    this.consumables.splice(idx, 1);
    this._onSold(val);
    if (this.bossOn('leaf') && this.leafActive && this.bossPhase2) {
      this.leafActive = false;
      this._note = '翠綠之葉：新葉吃下了消耗牌，所有牌恢復效果！';
    }
    this.save();
    return val;
  }

  moveJoker(fromIdx, toIdx) {
    if (this.jokerOrderLocked && this.phase === 'play') return false;
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= this.jokers.length || toIdx >= this.jokers.length || fromIdx === toIdx) return false;
    const [jk] = this.jokers.splice(fromIdx, 1);
    this.jokers.splice(toIdx, 0, jk);
    this.save();
    return true;
  }

  leaveShop() {
    if (this.phase !== 'shop') return;
    this._payGifts();
    if (this.hasVoucher('window_shopping') && !this.shopSpent) { this.money += WINDOW_SHOP_PAY; this.shopPops.push({ at: 'money', text: `櫥窗購物 +$${WINDOW_SHOP_PAY}` }); }
    this.blindIdx++;
    if (this.blindIdx >= 3) {
      this.ante++;
      if (this.deckId === 'powder') this.matches = MATCHES;
      this.rides = 0;
      for (const j of this.jokers) if (j.id === 'regular') j.state.mult = (j.state.mult || 0) + 5;
      const meta = loadMeta();
      if (this.ante > (meta.bestAnte || 1)) { meta.bestAnte = this.ante; saveMeta(meta); }
      this._voucherFloor();
      this._rollAnteBlinds();
      this._rollAnteVoucher();
      this._rollEvent();
    } else if (this.anteBlinds[this.blindIdx]) {
      this.anteBlinds[this.blindIdx].status = 'current';
    }
    this.phase = 'blinds';
    this.save();
  }

  // Vouchers that do something on arriving at a new floor; the blind screen tells what.
  _voucherFloor() {
    const lines = [];
    if (this.hasVoucher('observatory') && Object.values(this.handPlayed).some((n) => n > 0)) {
      const hid = this.mostPlayedHandId();
      this.handLevels[hid] = (this.handLevels[hid] || 1) + 1;
      lines.push(`觀星台：${HANDS[hid].name} 升到 Lv.${this.handLevels[hid]}`);
    }
    if (this.hasVoucher('workshop')) {
      const got = shuffle(this.deck.filter((c) => !c.enh)).slice(0, 2);
      for (const c of got) c.enh = pick(RANDOM_ENHANCEMENTS);
      if (got.length) lines.push(`強化工坊：${got.map((c) => `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]} → ${ENHANCEMENTS[c.enh].name}`).join('、')}`);
    }
    this.floorNews = lines.length ? { ante: this.ante, lines } : null;
  }

  // ===== Tower encounters =====
  _rollEvent() {
    this.pendingEvent = null;
    if (this.ante < 2) return;
    // What can turn up on this floor at all
    let fits = EVENTS.filter((e) => this.ante >= (e.min || 2) && this.ante <= (e.max || Infinity) && (!e.when || e.when(this)));
    if (fits.length === 0) fits = EVENTS.filter((e) => !e.when || e.when(this));
    // Never twice in one run (until the run has been through every one of them)
    let pool = fits.filter((e) => !this.seenEvents.includes(e.id));
    if (pool.length === 0) {
      const again = new Set(fits.map((e) => e.id));
      this.seenEvents = this.seenEvents.filter((id) => !again.has(id));
      pool = fits;
    }
    // Across runs they take turns: the ones this profile has never met come first;
    // after that, only the half met longest ago is in the draw
    const meta = loadMeta();
    const never = pool.filter((e) => !(e.id in meta.eventsSeen));
    const order = [...pool].sort((a, b) => meta.eventsSeen[a.id] - meta.eventsSeen[b.id]);
    const queue = never.length ? never : order.slice(0, Math.max(Math.min(4, order.length), Math.ceil(order.length / 2)));
    // A run that is on a build meets that build's encounters more often: they skip the queue and weigh double
    const mine = pool.filter((e) => e.build && this._onBuild(e.build));
    const draw = [...new Set([...queue, ...mine])];
    const weight = (e) => (e.w || 1) * (mine.includes(e) ? 2 : 1);
    let r = Math.random() * draw.reduce((t, e) => t + weight(e), 0);
    let e = draw[draw.length - 1];
    for (const c of draw) { r -= weight(c); if (r < 0) { e = c; break; } }
    this.seenEvents.push(e.id);
    this.pendingEvent = { id: e.id, fresh: !(e.id in meta.eventsSeen) };
    if (!this.testMode) {
      meta.eventClock = (meta.eventClock || 0) + 1;
      meta.eventsSeen[e.id] = meta.eventClock;
      saveMeta(meta);
    }
  }

  // Is this run being built around that play style? One of its core Jokers is enough;
  // for the Stone build a few Stone cards in the deck count too.
  _onBuild(id) {
    const b = BUILD_MAP[id];
    if (!b) return false;
    if (this.jokers.some((j) => b.core.includes(j.id) || j.id === b.legend)) return true;
    return id === 'stone' && this.deck.filter(isStone).length >= 3;
  }

  // What an encounter left hanging over this floor, for the sidebar: [{ name, desc, good }]
  encounterEffects() {
    const out = [];
    const f = this.floorFx && this.floorFx.ante === this.ante ? this.floorFx : null;
    const sign = (n) => (n > 0 ? `+${n}` : `−${-n}`);
    if (f) {
      if (f.hands) out.push({ name: `出牌 ${sign(f.hands)}`, desc: `這一關每回合 ${sign(f.hands)} 次出牌`, good: f.hands > 0 });
      if (f.discards) out.push({ name: `棄牌 ${sign(f.discards)}`, desc: `這一關每回合 ${sign(f.discards)} 次棄牌`, good: f.discards > 0 });
      if (f.handSize) out.push({ name: `手牌 ${sign(f.handSize)}`, desc: `這一關的手牌上限 ${sign(f.handSize)}`, good: f.handSize > 0 });
      if (f.luck) out.push({ name: `運氣 ×${f.luck}`, desc: `這一關所有對你有利的機率 ×${f.luck}`, good: true });
      if (f.discount) out.push({ name: `商店 ${Math.round(f.discount * 10)} 折`, desc: `這一關的商店全面 ${Math.round(f.discount * 10)} 折`, good: true });
      if (f.interestCap) out.push({ name: `利息上限 +$${f.interestCap}`, desc: `這一關的利息上限 +$${f.interestCap}`, good: true });
      if (f.noInterest) out.push({ name: '不發利息', desc: '這一關過關不發利息', good: false });
      if (f.bossBonus) out.push({ name: `押金 $${f.bossBonus}`, desc: `打敗這一關的 Boss 後領回 $${f.bossBonus}`, good: true });
    }
    if (this.wager) out.push({ name: '對賭中', desc: `下一場盲注：${wagerLabel(this.wager)}`, good: true });
    return out;
  }

  // Bosses the informant could swap in. Empty when this floor's Boss is fixed
  // (the House, or a Boss a still-locked partner is waiting behind).
  _bossSwapPool() {
    const cur = this.anteBlinds[2]?.boss;
    if (!cur || cur.special || this.anteBlinds[2].status === 'done') return [];
    if (this.anteBlinds[2].boss2) return cur.finisher ? [] : BOSS_DUOS.filter((d) => !d.floor && (d.min || 1) <= this.ante && d.id !== this.anteBlinds[2].duo); // a duo makes way for another duo
    const meta = loadMeta();
    const held = new Set(DECKS.filter((d) => d.unlock && d.unlock.boss && !isDeckUnlocked(d.id, meta)).map((d) => d.unlock.boss));
    if (held.has(cur.id)) return [];
    if (cur.finisher) return BOSS_BLINDS.filter((b) => b.finisher && b.id !== cur.id && !held.has(b.id));
    const ok = (b) => !b.finisher && !b.special && (b.minAnte || 1) <= this.ante && b.id !== cur.id && !held.has(b.id);
    const fresh = BOSS_BLINDS.filter((b) => ok(b) && !this.usedBossIds.includes(b.id));
    return fresh.length ? fresh : BOSS_BLINDS.filter(ok);
  }

  _seatBoss(base) {
    const t = this.anteBlinds[2];
    this._markBossUsed(base);
    const bb = this._bossBlind(base, getAnteBase(this.ante));
    t.boss = bb.boss; t.name = bb.name; t.target = bb.target; t.reward = bb.reward;
    delete t.boss2; delete t.duo; delete t.duoK;
  }
  _seatDuo(d) {
    const t = this.anteBlinds[2], a = BOSS_MAP[d.a], b = BOSS_MAP[d.b];
    this._markBossUsed(a); this._markBossUsed(b);
    this.usedDuoIds = [...new Set([...(this.usedDuoIds || []), d.id])];
    const { kind, ...bb } = this._duoBlind(d, a, b, getAnteBase(this.ante), loadMeta());
    Object.assign(t, bb);
  }
  // Could this floor's Boss get company? (not the finishers, not one a locked partner waits behind)
  canDuoUp() {
    const t = this.anteBlinds[2];
    return !this.classic && this.ante >= 3 && !!t && t.status !== 'done' && !t.boss2 && !t.boss.finisher && this._bossSwapPool().length > 0 && BOSS_DUOS.some((d) => !d.floor && (d.min || 1) <= Math.max(5, this.ante));
  }

  // The pending encounter's choices, each marked ok / why-not for the current run state.
  eventChoices() {
    const e = EVENT_MAP[this.pendingEvent?.id];
    if (!e) return null;
    return e.choices.map((c) => {
      let why = null;
      if (c.cost && this.money < c.cost) why = `需要 $${c.cost}`;
      else if (c.need === 'cons' && this.consumables.length >= this.maxCons) why = '消耗牌欄位已滿';
      else if (c.need === 'joker' && this.jokers.length >= this.getMaxJokers()) why = '小丑牌欄位已滿';
      else if (c.need === 'anyJoker' && this.jokers.length === 0) why = '沒有小丑牌';
      else if (c.need === 'plainJoker' && !this.jokers.some((j) => !j.ed)) why = '沒有可以鍍版本的小丑牌';
      else if (c.need === 'anyCons' && this.consumables.length === 0) why = '沒有消耗牌';
      else if (c.need === 'voucher' && VOUCHERS.every((v) => this.vouchers.includes(v.id))) why = '優惠券都拿過了';
      else if (c.need === 'voucherSwap' && (!this.shopVoucher || this.shopVoucher.bought || VOUCHERS.filter((v) => !this.vouchers.includes(v.id)).length < 2)) why = '沒有別張可以換';
      else if (c.need === 'bossSwap' && this._bossSwapPool().length === 0) why = '這一關的 Boss 換不了';
      else if (c.need === 'stone' && !this.deck.some(isStone)) why = '牌組裡沒有石頭牌';
      else if (c.need === 'duo' && (!this.anteBlinds[2]?.boss2 || this.anteBlinds[2].boss.special || this.anteBlinds[2].status === 'done')) why = '這一關不是雙 Boss';
      else if (c.need === 'solo' && (!this.canDuoUp() || this.jokers.length >= this.getMaxJokers())) why = this.canDuoUp() ? '小丑牌欄位已滿' : '這一關的 Boss 不接受邀請';
      return { ...c, ok: !why, why };
    });
  }

  resolveEvent(idx) {
    const e = EVENT_MAP[this.pendingEvent?.id];
    const ch = e ? this.eventChoices()[idx] : null;
    if (!ch || !ch.ok) return null;
    const out = [];
    if (ch.cost) { this.money -= ch.cost; out.push(`支付 $${ch.cost}`); }
    for (const op of ch.ops) this._eventOp(op, out);
    for (const j of this.jokers) {
      if (j.id !== 'tour_guide') continue;
      j.state.mult = (j.state.mult || 0) + 5;
      out.push(`【導遊】記下這段奇遇：倍率 +5（目前 +${j.state.mult}）`);
    }
    this.pendingEvent = null;
    this.save();
    return { event: e, choice: ch, lines: out.length ? out : ['你搖搖頭，繼續往前走。'] };
  }

  _eventOp(op, out) {
    const [kind, a, b, c] = op;
    const sample = (arr, n) => shuffle([...arr]).slice(0, n);
    const real = () => this.deck.filter((x) => !isStone(x));
    const dropCards = (gone) => {
      const set = new Set(gone.map((x) => x.uid));
      this.deck = this.deck.filter((x) => !set.has(x.uid));
      this._onCardsDestroyed(gone);
    };
    switch (kind) {
      case 'money':
        this.money += a; out.push(`獲得 $${a}`); break;
      case 'moneyRange': {
        const n = a + Math.floor(Math.random() * (b - a + 1));
        this.money += n; out.push(`獲得 $${n}`); break;
      }
      case 'moneyPerJoker': {
        const n = Math.min(b, this.jokers.length * a);
        this.money += n; out.push(n ? `獲得 $${n}` : '你沒有小丑牌可以退稅。'); break;
      }
      case 'loseMoney': {
        const n = Math.min(a, Math.max(0, this.money));
        this.money -= n; out.push(n ? `失去 $${n}` : '你身上一毛錢也沒有，逃過一劫。'); break;
      }
      case 'chance': { // [p, text if it comes off, ops, text if not, ops] — a favourable chance, so dice and shrines count
        const hit = this.luck(a);
        out.push(hit ? b : op[4]);
        for (const o of (hit ? c : op[5]) || []) this._eventOp(o, out);
        break;
      }
      case 'oneOf': { // [[weight, text, ops], ...]
        let r = Math.random() * a.reduce((t, x) => t + x[0], 0);
        let got = a[a.length - 1];
        for (const x of a) { r -= x[0]; if (r < 0) { got = x; break; } }
        out.push(got[1]);
        for (const o of got[2]) this._eventOp(o, out);
        break;
      }
      case 'giveCons': {
        let got = 0;
        const def = a === 'tarot' ? TAROT_MAP[b] : a === 'planet' ? PLANET_MAP[b] : SPECTRAL_MAP[b];
        for (let i = 0; i < (c || 1) && this.consumables.length < this.maxCons; i++) { this.consumables.push(this._makeConsumable(a, b)); got++; }
        out.push(got ? `獲得【${def.name}】${got > 1 ? ` × ${got}` : ''}` : '欄位滿了，什麼也沒拿到。');
        break;
      }
      case 'consPlanetMost': {
        const pl = PLANETS.find((p) => p.hand === this.mostPlayedHandId());
        if (pl && this.consumables.length < this.maxCons) { this.consumables.push(this._makeConsumable('planet', pl.id)); out.push(`獲得【${pl.name}】（${HANDS[pl.hand].name}）`); }
        else out.push('欄位滿了，什麼也沒拿到。');
        break;
      }
      case 'consMoney': {
        const n = this.consumables.length;
        this.consumables = [];
        this.money += n * a;
        out.push(n ? `賣掉 ${n} 張消耗牌，獲得 $${n * a}` : '你沒有東西可以賣。');
        break;
      }
      case 'loseCons': {
        const gone = sample(this.consumables, a);
        const set = new Set(gone.map((x) => x.uid));
        this.consumables = this.consumables.filter((x) => !set.has(x.uid));
        const nameOf = (x) => (TAROT_MAP[x.id] || PLANET_MAP[x.id] || SPECTRAL_MAP[x.id] || { name: '消耗牌' }).name;
        out.push(gone.length ? `被搜走了【${gone.map(nameOf).join('】【')}】` : '他什麼也沒搜到。');
        break;
      }
      case 'levelLeast': {
        const seen = HAND_ORDER.filter((h) => !HANDS[h].secret || this.handPlayed[h] > 0);
        const picks = shuffle([...seen]).sort((x, y) => (this.handPlayed[x] || 0) - (this.handPlayed[y] || 0)).slice(0, a);
        for (const id of picks) this.handLevels[id] += b;
        out.push(picks.map((id) => `${HANDS[id].name} 升到 Lv.${this.handLevels[id]}`).join('、'));
        break;
      }
      case 'levelAll': {
        for (const id of HAND_ORDER) this.handLevels[id] += a;
        out.push(`所有牌型 +${a} 級`);
        break;
      }
      case 'destroyLowest': {
        const n = Math.min(a, Math.max(0, this.deck.length - 20));
        const gone = shuffle(real()).sort((x, y) => x.rank - y.rank).slice(0, n);
        dropCards(gone);
        out.push(gone.length ? `移除 ${gone.map(cardName).join('、')}` : '牌組太薄，沒有多餘的牌了。');
        break;
      }
      case 'removeFaces': {
        const n = Math.min(a, Math.max(0, this.deck.length - 20));
        const gone = sample(this.deck.filter((x) => isFaceCard(x)), n);
        dropCards(gone);
        if (gone.length && b) this.money += gone.length * b;
        out.push(gone.length ? `移除 ${gone.map(cardName).join('、')}${b ? `，獲得 $${gone.length * b}` : ''}` : '沒有人頭牌可以剃。');
        break;
      }
      case 'stripEnh': {
        const got = sample(this.deck.filter((x) => x.enh), a);
        const names = got.map((x) => `${cardName(x)}（${ENHANCEMENTS[x.enh].name}）`);
        for (const x of got) x.enh = null;
        this.money += got.length * b;
        out.push(got.length ? `洗掉 ${names.join('、')}，獲得 $${got.length * b}` : '沒有花樣可以洗。');
        break;
      }
      case 'editionFaces': {
        const got = sample(this.deck.filter((x) => isFaceCard(x) && !x.ed), a);
        for (const x of got) x.ed = pick(RANDOM_EDITIONS);
        out.push(got.map((x) => `${cardName(x)} → ${EDITIONS[x.ed].name}`).join('、') || '沒有人頭牌可以梳。');
        break;
      }
      case 'suit': {
        let to = b;
        if (to === 'most') {
          const n = { S: 0, H: 0, D: 0, C: 0 };
          for (const x of real()) n[x.suit]++;
          to = SUITS.reduce((m, su) => (n[su] > n[m] ? su : m), SUITS[0]);
        }
        const got = sample(real().filter((x) => x.suit !== to && x.enh !== 'wild'), a);
        for (const x of got) x.suit = to;
        out.push(got.length ? `${got.length} 張牌染成了${SUIT_INFO[to].name}：${got.map(cardName).join('、')}` : '已經沒有別的顏色可以染了。');
        break;
      }
      case 'rankUp': {
        const got = sample(real().filter((x) => x.rank < 14), a);
        const txt = got.map((x) => { const was = cardName(x); x.rank = Math.min(14, x.rank + b); return `${was} → ${cardName(x)}`; });
        out.push(txt.join('、') || '每張牌都已經到頂了。');
        break;
      }
      case 'copyCards': {
        const best = this.deck.filter((x) => x.enh || x.ed || x.seal);
        const got = sample(b === 'best' && best.length ? best : this.deck, a);
        for (const x of got) this._addCardToDeck(x.rank, x.suit, x.enh, x.ed, x.seal, x.extraChips || 0);
        out.push(got.length ? `多了一張一模一樣的 ${got.map(cardName).join('、')}` : '沒有牌可以印。');
        break;
      }
      case 'addRandomCards': {
        const names = [];
        const stone = b === 'stone' || b === 'stoneEd';
        for (let i = 0; i < a; i++) {
          const x = this._addCardToDeck(pick(RANKS), pick(SUITS), stone ? 'stone' : b === 'enh' ? pick(RANDOM_ENHANCEMENTS) : null, b === 'ed' || b === 'stoneEd' ? pick(RANDOM_EDITIONS) : null);
          names.push(stone ? (x.ed ? EDITIONS[x.ed].name : '') : cardName(x) + (x.enh ? `（${ENHANCEMENTS[x.enh].name}）` : x.ed ? `（${EDITIONS[x.ed].name}）` : ''));
        }
        out.push(stone ? `牌組加入 ${a} 張石頭牌${names.some(Boolean) ? `（${names.filter(Boolean).join('、')}）` : ''}` : `牌組加入 ${names.join('、')}`);
        break;
      }
      // ----- Stone cards -----
      case 'stoneEdition': { // up to a Stone cards with no edition get one (b, or a random one)
        const got = sample(this.deck.filter((x) => isStone(x) && !x.ed), a);
        for (const x of got) x.ed = b || pick(RANDOM_EDITIONS);
        out.push(got.length ? `${got.length} 張石頭牌雕出了${got.map((x) => EDITIONS[x.ed].name).join('、')}` : '沒有石頭牌可以雕。');
        break;
      }
      case 'stoneSeal': {
        const got = sample(this.deck.filter((x) => isStone(x) && !x.seal), a);
        for (const x of got) x.seal = b;
        out.push(got.length ? `${got.length} 張石頭牌蓋上${SEALS[b].name}` : '沒有石頭牌可以蓋。');
        break;
      }
      case 'stonesTo': { // up to a Stone cards become enhancement b: the card underneath shows again
        const got = sample(this.deck.filter(isStone), a);
        for (const x of got) x.enh = b;
        out.push(got.length ? `${got.length} 張石頭牌變成${ENHANCEMENTS[b].name}：${got.map(cardName).join('、')}` : '沒有石頭牌可以點。');
        break;
      }
      case 'removeStones': { // up to a Stone cards leave the deck for $b each; c: even from a 20-card deck
        const n = c ? a : Math.min(a, Math.max(0, this.deck.length - 20));
        const gone = sample(this.deck.filter(isStone), n);
        dropCards(gone);
        if (gone.length && b) this.money += gone.length * b;
        out.push(gone.length ? `移除 ${gone.length} 張石頭牌${b ? `，獲得 $${gone.length * b}` : ''}` : '沒有石頭牌可以拿走。');
        break;
      }
      case 'moneyPerStone': {
        const n = Math.min(b, this.deck.filter(isStone).length * a);
        this.money += n; out.push(n ? `獲得 $${n}` : '你的牌組裡沒有石頭牌，獅子嘴裡什麼也沒掉出來。'); break;
      }
      case 'stoneChips': {
        const got = this.deck.filter(isStone);
        for (const x of got) x.extraChips = (x.extraChips || 0) + a;
        out.push(got.length ? `${got.length} 張石頭牌永久 +${a} 籌碼` : '你的牌組裡沒有石頭牌。'); break;
      }
      case 'jokerBuild': { // a core Joker of build a that the run does not hold yet
        if (this.jokers.length < this.getMaxJokers()) {
          const owned = new Set(this.jokers.map((j) => j.id));
          const pool = BUILD_MAP[a].core.map((id) => JOKER_MAP[id]).filter((j) => j && !owned.has(j.id) && j.rarity !== 'legendary' && (!j.hiddenUntil || this[j.hiddenUntil]));
          const j = this._makeJoker((pool.length ? pick(pool) : this._pickRandomJoker()).id);
          this.jokers.push(j);
          out.push(`獲得【${JOKER_MAP[j.id].name}】`);
        }
        break;
      }
      case 'permChips': {
        const got = sample(real(), a);
        for (const x of got) x.extraChips = (x.extraChips || 0) + b;
        out.push(got.length ? `${got.map(cardName).join('、')} 永久 +${b} 籌碼` : '沒有牌可以刺。');
        break;
      }
      case 'sellBonusAll': {
        for (const j of this.jokers) j.state.sellBonus = (j.state.sellBonus || 0) + a;
        out.push(this.jokers.length ? `${this.jokers.length} 張小丑牌的賣價各 +$${a}` : '你沒有小丑牌。');
        break;
      }
      case 'jokerTrade': {
        if (!this.jokers.length) { out.push('你沒有小丑牌可以換。'); break; }
        const old = this.jokers.reduce((m, j) => (this.sellValue(j) < this.sellValue(m) ? j : m), this.jokers[0]);
        const i = this.jokers.indexOf(old);
        const nj = this._makeJoker(this._pickRandomJoker(a).id);
        this.jokers.splice(i, 1, nj);
        out.push(`交出【${JOKER_MAP[old.id].name}】，換到【${JOKER_MAP[nj.id].name}】`);
        break;
      }
      case 'jokerGamble': {
        const j = pick(this.jokers.filter((x) => !x.ed));
        if (!j) { out.push('沒有小丑牌願意進去。'); break; }
        if (this.luck(a)) { j.ed = b; out.push(`【${JOKER_MAP[j.id].name}】走出來的時候閃閃發亮：獲得${EDITIONS[b].name}版本`); }
        else { this.jokers.splice(this.jokers.indexOf(j), 1); out.push(`箱子打開，裡面是空的。【${JOKER_MAP[j.id].name}】不見了。`); }
        break;
      }
      case 'tag': {
        const tag = SKIP_TAGS.find((t) => t.id === (a === 'random' ? pick(EVENT_TAGS) : a));
        if (tag) out.push(this._grantTag(tag).msg);
        break;
      }
      case 'voucher': {
        const left = VOUCHERS.filter((v) => !this.vouchers.includes(v.id));
        if (!left.length) { out.push('每一種優惠券你都有了。'); break; }
        const def = pick(left);
        this._applyVoucher(def);
        if (this.shopVoucher && !this.shopVoucher.bought && this.shopVoucher.id === def.id) this._rollAnteVoucher();
        out.push(`獲得優惠券【${def.name}】：${def.desc.replace(/<[^>]+>/g, '')}`);
        break;
      }
      case 'rerollVoucher': {
        const cur = this.shopVoucher;
        const left = VOUCHERS.filter((v) => !this.vouchers.includes(v.id) && v.id !== cur?.id);
        if (!cur || cur.bought || !left.length) { out.push('沒有別張可以換。'); break; }
        const def = pick(left);
        out.push(`這一關的優惠券從【${VOUCHER_MAP[cur.id].name}】換成【${def.name}】`);
        this.shopVoucher = { kind: 'voucher', id: def.id, bought: false };
        break;
      }
      case 'floor': {
        if (!this.floorFx || this.floorFx.ante !== this.ante) this.floorFx = { ante: this.ante };
        const f = this.floorFx;
        if (a === 'discount' || a === 'luck') f[a] = +((f[a] || 1) * b).toFixed(3);
        else if (a === 'noInterest') f[a] = 1;
        else f[a] = (f[a] || 0) + b;
        const sign = b > 0 ? `+${b}` : `−${-b}`;
        out.push({ hands: `這一關每回合 ${sign} 次出牌`, discards: `這一關每回合 ${sign} 次棄牌`, handSize: `這一關的手牌上限 ${sign}`,
          luck: `這一關所有對你有利的機率 ×${b}`, discount: `這一關的商店全面 ${Math.round(b * 10)} 折`, interestCap: `這一關的利息上限 +$${b}`,
          noInterest: '這一關過關不發利息', bossBonus: `打敗這一關的 Boss 後領回 $${b}` }[a]);
        break;
      }
      case 'wager':
        this.wager = { kind: a, n: b, win: c };
        out.push(`賭約成立——下一場盲注：${wagerLabel(this.wager)}`);
        break;
      case 'gamble':
        if (this.luck(a)) { this.money += b; out.push(`正面！贏得 $${b}`); }
        else out.push('反面。錢進了他的口袋。');
        break;
      case 'consumable': {
        let got = 0;
        for (let i = 0; i < b && this.consumables.length < this.maxCons; i++) {
          const id = a === 'tarot' ? pick(TAROTS).id : a === 'planet' ? this._pickRandomPlanet().id : a === 'sign' ? this._randomSignId() : this._randomSpectralId(false);
          const it = this._makeConsumable(a, id);
          this.consumables.push(it);
          const def = { tarot: TAROT_MAP, planet: PLANET_MAP, sign: SIGN_MAP, spectral: SPECTRAL_MAP }[a][id];
          out.push(`獲得【${def.name}】`);
          got++;
        }
        if (!got) out.push('欄位滿了，什麼也沒拿到。');
        break;
      }
      case 'levelMost': {
        const id = this.mostPlayedHandId();
        this.handLevels[id] += a;
        out.push(`${HANDS[id].name} 升到 Lv.${this.handLevels[id]}`);
        break;
      }
      case 'levelRandom': {
        const seen = HAND_ORDER.filter((h) => !HANDS[h].secret || this.handPlayed[h] > 0);
        if (a < 0) { // a level lost: never the favourite hand, never below Lv.1
          const id = pick(seen.filter((h) => h !== this.mostPlayedHandId() && this.handLevels[h] > 1));
          if (id) { this.handLevels[id] = Math.max(1, this.handLevels[id] + a); out.push(`${HANDS[id].name} 降到 Lv.${this.handLevels[id]}`); }
          else out.push('別的牌型本來就只有 Lv.1，沒什麼好忘的。');
          break;
        }
        const id = pick(seen);
        this.handLevels[id] += a;
        out.push(`${HANDS[id].name} 升到 Lv.${this.handLevels[id]}`);
        break;
      }
      case 'targetMod': {
        const t = a === 'boss' ? this.anteBlinds[2] : this.anteBlinds[this.blindIdx];
        if (t) {
          t.targetMod = +((t.targetMod || 1) * b).toFixed(3);
          out.push(`${t.name} 的目標分數 ${b >= 1 ? '+' : '−'}${Math.abs(Math.round((b - 1) * 100))}%`);
        }
        break;
      }
      case 'destroyRandom': {
        const gone = sample(this.deck, Math.min(a, Math.max(0, this.deck.length - 20)));
        const set = new Set(gone.map((c) => c.uid));
        this.deck = this.deck.filter((c) => !set.has(c.uid));
        this._onCardsDestroyed(gone);
        out.push(gone.length ? `失去 ${gone.map(cardName).join('、')}` : '牌組太薄，學徒不收。');
        break;
      }
      case 'enhanceRandom': {
        const plain = this.deck.filter((c) => !c.enh);
        const got = sample(plain.length >= a ? plain : this.deck, a);
        const was = got.map(cardName);
        for (const c of got) { c.enh = pick(b || RANDOM_ENHANCEMENTS); if (c.enh === 'battery') c.charge = Math.max(c.charge || 0, 3); }
        out.push(got.map((c, i) => `${was[i]} → ${ENHANCEMENTS[c.enh].name}`).join('、') || '沒有牌可以改。');
        break;
      }
      case 'editionCard': {
        const got = sample(this.deck.filter((c) => !c.ed), a);
        for (const c of got) c.ed = b || pick(RANDOM_EDITIONS);
        out.push(got.map((c) => `${cardName(c)} → ${EDITIONS[c.ed].name}`).join('、') || '沒有牌可以改。');
        break;
      }
      case 'sealRandom': {
        const got = sample(this.deck.filter((c) => !c.seal), a);
        for (const c of got) c.seal = b;
        out.push(got.map((c) => `${cardName(c)} 蓋上${SEALS[b].name}`).join('、') || '沒有牌可以蓋。');
        break;
      }
      case 'addCards': {
        const names = [];
        for (let i = 0; i < b; i++) names.push(cardName(this._addCardToDeck(a, pick(SUITS), pick(RANDOM_ENHANCEMENTS))));
        out.push(`牌組加入 ${names.join('、')}（帶增強效果）`);
        break;
      }
      case 'removeRank': {
        const gone = this.deck.filter((c) => !isStone(c) && c.rank === a).slice(0, b);
        const set = new Set(gone.map((c) => c.uid));
        this.deck = this.deck.filter((c) => !set.has(c.uid));
        this._onCardsDestroyed(gone);
        out.push(gone.length ? `移除 ${gone.map(cardName).join('、')}` : `牌組裡沒有 ${RANK_LABEL[a]} 了。`);
        break;
      }
      case 'jokerEdition': {
        const j = pick(this.jokers.filter((x) => !x.ed));
        if (j) { j.ed = a || pick(RANDOM_EDITIONS); out.push(`【${JOKER_MAP[j.id].name}】獲得${EDITIONS[j.ed].name}版本`); }
        break;
      }
      case 'joker': {
        if (this.jokers.length < this.getMaxJokers()) {
          const j = this._makeJoker(this._pickRandomJoker(a || null).id);
          this.jokers.push(j);
          out.push(`摸到了【${JOKER_MAP[j.id].name}】`);
        }
        break;
      }
      case 'rerollBoss': {
        const pool = this._bossSwapPool();
        const t = this.anteBlinds[2];
        if (pool.length && t) {
          const oldName = t.name;
          if (t.boss2) this._seatDuo(pick(pool)); else this._seatBoss(pick(pool));
          out.push(`${oldName} 被調走了，換成【${t.name}】`);
        }
        break;
      }
      case 'duoUp': { // somebody joins this floor's Boss: it becomes a duo
        const d = this._pickDuo();
        if (!d || !this.canDuoUp()) { out.push('另一個沒有來。'); break; }
        this._seatDuo(d);
        out.push(`這一關的 Boss 變成雙 Boss：【${d.name}】（賞金 $${this.anteBlinds[2].reward}）`);
        break;
      }
      case 'duoSplit': { // one of the two goes home; the other stays, alone
        const t = this.anteBlinds[2];
        if (!t || !t.boss2 || t.status === 'done') { out.push('他們已經和好了。'); break; }
        const [gone, left] = shuffle([t.boss, t.boss2]);
        const pay = t.reward;
        t.boss = left; delete t.boss2; delete t.duo; delete t.duoK;
        t.name = left.name; t.target = Math.min(t.target, Math.round(getAnteBase(this.ante) * left.mult)); t.reward = pay;
        out.push(`${gone.name}氣得走了，只剩【${left.name}】（賞金不變）`);
        break;
      }
      case 'freeRerolls':
        this.freeRerolls += a; out.push(`獲得 ${a} 次免費重擲`); break;
      case 'sellBonus': {
        const j = pick(this.jokers);
        if (j) { j.state.sellBonus = (j.state.sellBonus || 0) + a; out.push(`【${JOKER_MAP[j.id].name}】的賣價 +$${a}`); }
        break;
      }
    }
  }
}

function cnt0(cards, fn) { return cards.filter(fn).length; }
function cardName(c) { return isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`; }
function strip(html) { return String(html).replace(/<[^>]+>/g, ''); }
