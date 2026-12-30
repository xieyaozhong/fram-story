// 反向小丑牌: the run seen from the other side of the table.
// Challenger is the main game's engine with your arrangements bolted on; ReverseGame is your side:
// black chips, staff cards, the floor plan, tricks, house rules and the challenger's nerve.
// No DOM in here, so whole games can be played headless.
import { BalatroRun, disableMetaWrites } from '../engine.js';
import {
  SUITS, SUIT_INFO, HANDS, HAND_ORDER, RANK_LABEL, BOSS_MAP, JOKERS, JOKER_MAP, VOUCHERS, BUILD_MAP, RANKS,
} from '../data.js';
import { cardHasSuit, isFaceCard, isStone } from '../poker.js';
import {
  FLOORS, SAVE_KEY, META_KEY, USUAL, BAR_PULL, SLOT_ASK, FLOOR_ASK, SLOT_NAMES, SLOT_PAY, SLOT_NERVE, PITY, SEAT_FLOORS, HAND_CAP, TRICK_CAP,
  FACTIONS, FACTION_OF, PACT, HOME_BONUS, STAFF_COST, STAFF_K, formsFor, staffBoss, MASTERS, MASTER_MAP, SEAT_MULT,
  VENUES, VENUE_MAP, TRAPS, TRAP_MAP, SEEN_THROUGH_PAY, TRICKS, TRICK_MAP, HOUSE_RULES, RULE_MAP,
  CHALLENGERS, CHALLENGER_MAP, BANNED_JOKERS, BANNED_VOUCHERS,
} from './data.js';
import { decide, shop, useTarots, arrange, bestJoker, jokerWorth, cloneRun, relink } from './ai.js';

// This page plays the engine as somebody else: the visitor's own save and records are never touched.
disableMetaWrites();
BalatroRun.clearSave = () => {};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cardName = (c) => (isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`);
const strip = (s) => String(s).replace(/<[^>]+>/g, '');

// ===== The challenger =====
export class Challenger extends BalatroRun {
  static create(def) {
    const run = new Challenger(def.id);
    run.testMode = true;
    run.env = { style: def.style, fx: {}, venue: null, master: null, rules: [], debt: null, firstHands: 0, fight: null };
    for (const id of def.gift || []) run.jokers.push(run._makeJoker(id, 'none'));
    for (const [op, n] of def.start || []) if (op === 'levelMost') run.handLevels.pair += n;
    return run;
  }
  static revive(d) {
    const run = Object.assign(new Challenger(d.deckId), d);
    relink(run);
    return run;
  }
  save() {}
  stageRuleId() { return null; }
  _rollEvent() { this.pendingEvent = null; }
  _rollAnteBlinds() {
    this.anteBlinds = [0, 1, 2].map((s) => ({ idx: s, slot: s, kind: ['small', 'big', 'big'][s], name: SLOT_NAMES[s], short: ['SB', 'BB', 'BOSS'][s], target: 100, reward: SLOT_PAY[s], status: 'upcoming' }));
    this.blindIdx = 0;
  }
  _rollAnteVoucher() {
    const avail = VOUCHERS.filter((v) => !this.vouchers.includes(v.id) && !BANNED_VOUCHERS.includes(v.id));
    this.shopVoucher = avail.length ? { kind: 'voucher', id: pick(avail).id, bought: false } : null;
  }
  _pickRandomJoker(rarity = null, shelf = false) {
    const style = this.env?.style;
    if (!rarity && style && Math.random() < 0.35) {
      const owned = new Set(this.jokers.map((j) => j.id));
      const pool = style.flatMap((b) => [...BUILD_MAP[b].core, ...BUILD_MAP[b].support]).map((id) => JOKER_MAP[id])
        .filter((j) => j && !owned.has(j.id) && !BANNED_JOKERS.includes(j.id) && j.rarity !== 'legendary' && !j.hiddenUntil);
      const r = Math.random(), want = r < 0.62 ? 'common' : r < 0.92 ? 'uncommon' : 'rare';
      const fit = pool.filter((j) => j.rarity === want);
      if (fit.length) return pick(fit);
    }
    for (let i = 0; i < 20; i++) {
      const d = super._pickRandomJoker(rarity, shelf);
      if (!BANNED_JOKERS.includes(d.id)) return d;
    }
    return JOKER_MAP.joker;
  }

  // ----- Your arrangements, where the engine asks for its numbers -----
  slot() { return this.currentBlind?.slot ?? 0; }
  getHandSize() {
    const e = this.env; let n = super.getHandSize();
    if (e) { n += e.fx.handSize || 0; if (e.rules.includes('cold') && this.phase === 'play' && this.slot() === 2) n -= 1; if (e.master === 'bell' && this.phase === 'play' && this.slot() >= 1) n -= 1; }
    return Math.max(4, n);
  }
  getMaxDiscards() {
    const e = this.env; let n = super.getMaxDiscards();
    if (e) { n += e.fx.discards || 0; if (e.master === 'bell' && this.slot() >= 1) n -= 1; }
    return Math.max(0, n);
  }
  getMaxHands() {
    const n = super.getMaxHands();
    return Math.max(1, this.env?.firstHands && this.slot() === 0 ? n + this.env.firstHands : n);
  }
  priceOf(base, first = false) { return Math.max(1, Math.round(super.priceOf(base, first) * (this.env?.fx.price || 1))); }
  isJokerDisabled(j) { const f = this.env?.fight; return super.isJokerDisabled(j) || !!(j && f && (f.frozen.includes(j.uid) || f.chill.includes(j.uid) || (f.beat?.left > 0 && f.beat.uid === j.uid))); }
  isCardDebuffed(c) {
    return super.isCardDebuffed(c) || !!(this.env?.fight?.suits || []).some((s) => cardHasSuit(c, s))
      || !!(this.env?.stared && this.env.fight && !isStone(c) && c.rank >= 11);
  }
  getHandStats(id) {
    const st = super.getHandStats(id), k = this.env?.fight ? this.env.fx.handK : 0;
    if (k) { st.chips = Math.max(1, Math.round(st.chips * k)); st.mult = Math.max(1, +(st.mult * k).toFixed(1)); }
    return st;
  }
  // A dark floor: some of the cards they draw stay face down
  _drawToFull(initial = false) {
    const had = new Set(this.hand.map((c) => c.uid));
    super._drawToFull(initial);
    const p = this.env?.fight && this.phase === 'play' ? this.env.fx.faceDown : 0;
    if (!p) return;
    for (const c of this.hand) if (!had.has(c.uid) && !this.faceDownUids.includes(c.uid) && Math.random() < p) this.faceDownUids.push(c.uid);
    this.sortHand();
  }
  canDiscard() { return super.canDiscard() && this.money >= (this.env?.fx.toll || 0); }
  _disableBoss() {
    const t = this.targetScore, b = this.currentBlind;
    super._disableBoss();
    // Finding a weak point ends the ability; the price on the door stays (only the Wall itself can be knocked down)
    if (b?.plain) this.targetScore = b.boss?.id === 'wall' ? Math.min(t, Math.round(b.plain * (b.targetMod || 1))) : t;
  }

  selectBlind() {
    const e = this.env, notes = [];
    e.fight = { frozen: [], chill: [], beat: null, suits: [], dull: false, tricks: [] };
    this.currentBlind = this.anteBlinds[this.blindIdx];
    super.selectBlind();
    const freeze = (j, why) => { if (j) { e.fight.frozen.push(j.uid); notes.push(`${why}【${JOKER_MAP[j.id].name}】不能發動`); } };
    if (e.fx.lockLeft) freeze(this.jokers[0], '寄物櫃：');
    if (e.haunted) freeze(this.jokers.find((j) => j.uid === e.haunted), '幽靈附身：');
    if (e.master === 'heart' && this.slot() === 2) {
      const j = pick(this.jokers.filter((x) => !this.isJokerDisabled(x)));
      if (j) { e.fight.beat = { uid: j.uid, left: 2 }; notes.push(`心跳：【${JOKER_MAP[j.id].name}】兩手之內不能發動`); }
    }
    if (e.fx.storm) {
      const has = shuffle(SUITS.filter((x) => this.deck.some((c) => cardHasSuit(c, x))));
      const gone = has.slice(0, Math.max(1, Math.min(e.fx.storm, has.length - 1)));
      e.fight.suits.push(...gone);
      notes.push(`颱風夜：${gone.map((s) => `${SUIT_INFO[s].name} ${SUIT_INFO[s].symbol}`).join('、')} 被颳走，不算分`);
    }
    e.fight.notes = notes;
    return notes;
  }
  discardSelected() {
    const toll = this.env?.fx.toll || 0;
    const r = super.discardSelected();
    if (toll) { this.money = Math.max(0, this.money - toll); r.events.push({ kind: 'info', uid: null, text: `收費閘門：−$${toll}` }); }
    return r;
  }
  playSelected() {
    const e = this.env, fx = e?.fx || {};
    const before = [...(this.usedHandsThisRound || [])], nth = (this.roundHands || 0) + 1;
    const plan = super.playSelected();
    if (!plan || !e) return plan;
    let k = 1; const why = [];
    if (fx.firstMul && nth === 1) { k *= fx.firstMul; why.push('鋼琴酒吧：聽得入迷'); }
    if (fx.lateMul && nth >= 3) { k *= fx.lateMul; why.push('打卡室：加班不算分'); }
    if (fx.repeatMul && before.includes(plan.evalResult.id)) { k *= fx.repeatMul; why.push('鏡廳：同樣的牌型'); }
    if (e.fight?.dull) { k *= 0.25; e.fight.dull = false; why.push('熱氣：牌面起霧'); }
    if (e.fight) { e.fight.chill = []; if (e.fight.beat) e.fight.beat.left--; }
    if (k !== 1 && plan.handTotal > 0) {
      const now = Math.round(plan.handTotal * k);
      this.roundScore += now - plan.handTotal;
      plan.cut = plan.handTotal - now;
      plan.handTotal = now;
      plan.events.push({ kind: 'banner', text: `${why.join('、')}（得分 ×${+k.toFixed(2)}）` });
    }
    return plan;
  }
  _winBlind() {
    const e = this.env, fx = e.fx;
    const r = super._winBlind();
    const co = this.cashout;
    co.notes = co.notes.filter((n) => !/新搭檔加入|馬戲團長/.test(n));
    this.newUnlocks = [];
    if (fx.payCut) { co.rows[0].amount = Math.floor(co.rows[0].amount * fx.payCut); co.rows[0].label += '（稅務窗口抽走一半）'; }
    if (fx.pay) co.rows.push({ label: '高額桌的彩頭', amount: fx.pay });
    const cuts = e.rules.filter((x) => x === 'cut').length * 2;
    if (cuts) co.rows.push({ label: '家規・抽成', amount: -cuts });
    if (e.debt && e.debt.left > 0) {
      co.rows.push({ label: '還高利貸', amount: -e.debt.amt });
      if (--e.debt.left <= 0) e.debt = null;
    }
    co.total = co.rows.reduce((s, x) => s + x.amount, 0);
    e.fight = null;
    return r;
  }
  claimCashout() {
    if (this.phase !== 'cashout') return;
    this.money = Math.max(0, this.money + this.cashout.total);
    this.cashout = null; this.pendingVictory = null; this.wonAnte8 = true;
    this._enterShop();
  }
  // Knocked down: no pay, but the climb goes on. Losing stings, and that makes them sharper.
  fallAndRise(grit = true) {
    this._repayArm();
    this.currentBlind.status = 'lost';
    if (this.env) this.env.fight = null;
    Object.assign(this, { played: [], hand: [], selectedUids: [], disabledJokerUid: null, disabledJokerUid2: null, frozenJokerUids: [], faceDownUids: [], forcedUid: null,
      jokerOrderLocked: false, leafActive: false, houseSuit: null, houseSuit2: null, stuckUids: [], pendingBreak: null, overtimeOn: false, wager: null });
    let note = null;
    if (grit) { const h = this.mostPlayedHandId(); this.handLevels[h]++; this.money += PITY; note = `不甘心：${HANDS[h].name} 升到 Lv.${this.handLevels[h]}，樓下的客人湊了 $${PITY} 給他`; }
    this._enterShop();
    return note;
  }
  leaveShop() {
    if (this.phase !== 'shop') return;
    this._payGifts();
    if (this.hasVoucher('window_shopping') && !this.shopSpent) this.money += 5;
    this.shopPops = [];
    this.blindIdx++;
    this.phase = 'blinds';
  }
  enterFloor(floor) {
    if (floor > 1) {
      for (const j of this.jokers) if (j.id === 'regular') j.state.mult = (j.state.mult || 0) + 5;
      this.ante = floor;
      this._voucherFloor();
      this._rollAnteVoucher();
    }
    this.antePlayedUids = []; this.anteDiscardedUids = [];
    this.floorFx = null;
    this.env.firstHands = 0; this.env.haunted = null; this.env.stared = false;
    this.env.fx = {};
    this._rollAnteBlinds();
    this.phase = 'blinds';
  }

  // Encounter bait: the engine's own operations plus the nastier ones.
  spring(ops) {
    const out = [];
    const boss = (k) => { const t = this.anteBlinds[2]; t.targetMod = +((t.targetMod || 1) * k).toFixed(3); };
    for (const op of ops) {
      const [k, a, b] = op;
      if (k === 'debt') { this.env.debt = { amt: a, left: b }; out.push(`接下來 ${b} 場，每過一場還 $${a}`); }
      else if (k === 'floorTarget') { for (const t of this.anteBlinds) t.targetMod = +((t.targetMod || 1) * a).toFixed(3); out.push(`這一關所有目標 +${Math.round((a - 1) * 100)}%`); }
      else if (k === 'bossTarget') { boss(a); out.push(`魔王戰目標 +${Math.round((a - 1) * 100)}%`); }
      else if (k === 'slots') {
        if (Math.random() < 0.1) { this.money += 15; out.push('……三個 7。他贏了 $15。'); }
        else { const n = Math.ceil(this.money * 2 / 3); this.money -= n; out.push(`輸掉 $${n}`); }
      } else if (k === 'sawBest') {
        const j = bestJoker(this);
        if (!j) out.push('他沒有小丑牌可以放進去。');
        else if (Math.random() < a) { this.jokers.splice(this.jokers.indexOf(j), 1); out.push(`【${JOKER_MAP[j.id].name}】沒有走出來`); }
        else { j.ed = 'poly'; out.push(`【${JOKER_MAP[j.id].name}】走出來了，還多了一層光（多彩）`); }
      } else if (k === 'auction') {
        const j = [...this.jokers].sort((x, y) => this.sellValue(y) - this.sellValue(x))[0];
        if (!j) out.push('他沒有小丑牌可以賣。');
        else { const n = this.sellValue(j) * a; this.jokers.splice(this.jokers.indexOf(j), 1); this.money += n; out.push(`【${JOKER_MAP[j.id].name}】賣了 $${n}`); }
      } else if (k === 'scramble') {
        const got = shuffle(this.deck.filter((c) => !isStone(c))).slice(0, a);
        for (const c of got) c.suit = pick(SUITS);
        out.push(`${got.length} 張牌的花色被打亂`);
      } else if (k === 'stare') { this.env.stared = true; out.push('這一關 J、Q、K、A 都不算分');
      } else if (k === 'shave') {
        let n = 0;
        for (const j of this.jokers) {
          const s = j.state || {}; const was = JSON.stringify(s);
          if (s.mult > 0) s.mult = Math.floor(s.mult * a);
          if (s.chips > 0) s.chips = Math.floor(s.chips * a);
          if (s.xmult > 1) s.xmult = +(1 + (s.xmult - 1) * a).toFixed(2);
          if (JSON.stringify(s) !== was) n++;
        }
        out.push(n ? `${n} 張小丑牌的成長被剃掉一半` : '他的小丑牌都沒什麼好剃的。');
      } else if (k === 'misfortune') {
        const h = this.mostPlayedHandId(), was = this.handLevels[h];
        this.handLevels[h] = Math.max(1, was - a);
        const o = pick(HAND_ORDER.filter((x) => x !== h && !HANDS[x].secret));
        this.handLevels[o]++;
        out.push(`${HANDS[h].name} Lv.${was} → Lv.${this.handLevels[h]}`, `${HANDS[o].name} 升到 Lv.${this.handLevels[o]}`);
      } else if (k === 'firstHands') { this.env.firstHands = a; out.push('第一場少 1 次出牌'); }
      else if (k === 'seize') { const n = Math.min(b, Math.floor(this.money * a)); this.money -= n; out.push(n ? `沒收 $${n}` : '他身上沒錢可以收。'); }
      else if (k === 'haunt') {
        const j = pick(this.jokers);
        this.env.haunted = j ? j.uid : null;
        out.push(j ? `【${JOKER_MAP[j.id].name}】這一關不能發動` : '他沒有小丑牌，幽靈無聊地走了。');
      } else this._eventOp(op, out);
    }
    return out;
  }
}

// ===== Records of this page =====
export function loadMeta() {
  let m = null;
  try { m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch {}
  if (!m || typeof m !== 'object') m = {};
  return { beaten: m.beaten || {}, games: m.games || 0, wins: m.wins || 0, seenHelp: !!m.seenHelp };
}
export function saveMeta(m) { try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch {} }
const beatenCount = (m) => Object.keys(m.beaten).length;
// Three challengers wait at the door to begin with; each new one sent home lets the next in.
export function challengerOpen(id, m = loadMeta()) { return CHALLENGERS.findIndex((c) => c.id === id) < 3 + beatenCount(m); }
export function masterNeeds(id) { const shut = MASTERS.filter((x) => !x.open); const i = shut.findIndex((x) => x.id === id); return i < 0 ? 0 : i + 1; }
export function masterOpen(id, m = loadMeta()) { return beatenCount(m) >= masterNeeds(id); }
export function rankFor(floor) { return floor <= 5 ? 'S' : floor === 6 ? 'A' : floor === 7 ? 'B' : 'C'; }

// ===== Your side =====
export class ReverseGame {
  constructor(masterId, challengerId) {
    this.v = 1;
    this.master = masterId;
    this.challenger = challengerId;
    this.floor = 0;
    this.chips = 0;
    this.nerve = this.def().nerve;
    this.cards = [];
    this.rules = [];
    this.tricks = [];
    this.nextUid = 1;
    this.plan = { slots: [null, null, null], venue: null, trap: null };
    this.crystal = 0;
    this.mirrorUsed = false;
    this.phase = 'plan';          // plan → trap → ready → fight → settled → (ready | rule | won | lost)
    this.stats = { falls: 0, lastHands: 0, tricks: 0, baited: 0, spent: 0, peeks: 0, staff: {}, best: 0 };
    this.report = null;
    this.run = Challenger.create(this.def());
    this.run.env.master = masterId;
    this.tricks.push(MASTER_MAP[masterId].signature);
    this.nextFloor();
  }
  def() { return CHALLENGER_MAP[this.challenger]; }
  masterDef() { return MASTER_MAP[this.master]; }
  has(rule) { return this.rules.filter((r) => r === rule).length; }

  // ----- Save -----
  toJSON() { const { run, ...rest } = this; return { ...rest, run: { ...run } }; }
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this)); } catch {} }
  static clear() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
  static load() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 1 || !CHALLENGER_MAP[d.challenger] || !MASTER_MAP[d.master]) return null;
      const g = Object.assign(Object.create(ReverseGame.prototype), d);
      g.run = Challenger.revive(d.run);
      return g;
    } catch { return null; }
  }

  // ----- A new floor -----
  income(floor = this.floor) { return 6 + Math.ceil(floor / 2) + 2 * this.has('rent') + (this.master === 'crown' ? 1 : 0); }
  cap() { return HAND_CAP + (this.master === 'acorn' ? 3 : 0); }
  nextFloor() {
    this.floor++;
    this.news = [];
    this.chips += this.income();
    this.run.env.rules = this.rules;
    this.run.enterFloor(this.floor);
    if (this.master === 'leaf' && this.run.deck.length > 24) {
      const gone = this.run.deck.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank).slice(0, 2);
      this.run._destroyCards(gone);
      if (gone.length) this.news.push(`落葉吹走了 ${gone.map(cardName).join('、')}`);
    }
    this.weight = weigh(this.run);
    const grown = this.floor > 1 ? this.bar * USUAL[this.floor] / USUAL[this.floor - 1] : USUAL[1];
    this.bar = grown ** (1 - BAR_PULL) * this.weight ** BAR_PULL;
    this.crystal = 2 + (this.master === 'house' ? 2 : 0) + 2 * this.has('scout');
    this.mirrorUsed = false;
    this.freeRedraws = this.master === 'crown' ? 2 : 0;
    this.peek = null;
    const nTricks = 1 + (this.master === 'house' ? 1 : 0) + this.has('glove');
    if (this.floor > 1 || this.master === 'house') this.gainTricks(this.floor > 1 ? nTricks : 1);
    this.plan = { slots: [null, null, null], venue: null, trap: null };
    if (this.isSeat()) this.plan.slots[2] = { type: 'seat' };
    const staff = 3 + this.has('hire') + (this.master === 'acorn' ? 1 : 0) + (this.floor === 1 ? 1 : 0);
    for (let i = 0; i < staff; i++) this.draw('staff');
    this.draw('venue');
    this.draw('trap');
    this.fightLog = [];
    this.phase = 'plan';
    this.save();
  }
  isSeat(floor = this.floor) { return SEAT_FLOORS.includes(floor); }
  gainTricks(n) {
    const got = [];
    for (let i = 0; i < n && this.tricks.length < TRICK_CAP; i++) {
      const pool = TRICKS.filter((t) => this.tricks.filter((x) => x === t.id).length < 2);
      const t = pick(pool); this.tricks.push(t.id); got.push(t.id);
    }
    return got;
  }
  draw(type, free = false) {
    if (!free && this.cards.length >= this.cap()) return null;
    const c = this.makeCard(type);
    if (c) this.cards.push(c);
    return c;
  }
  makeCard(type) {
    const held = new Set(this.cards.filter((c) => c.type === type).map((c) => c.id));
    const placed = type === 'staff' ? this.plan.slots.filter((c) => c?.type === 'staff').map((c) => c.id) : [this.plan[type]?.id];
    const free = (id) => !held.has(id) && !placed.includes(id);
    const uid = `r${this.nextUid++}`;
    if (type === 'staff') {
      const ids = Object.keys(STAFF_COST).filter(free);
      const id = pick(ids), form = pick(formsFor(id, this.floor));
      let weak = 'std', need = 1;
      if (BOSS_MAP[id].weak && this.floor >= 2 && id !== 'taxman') {
        const r = Math.random();
        if (r < 0.2) { weak = 'multi'; need = 2; } else if (r < 0.32) weak = 'none';
      }
      return { uid, type, id, form, weak, need, cost: STAFF_COST[id] + (weak === 'none' ? 1 : 0) };
    }
    const pool = (type === 'venue' ? VENUES : TRAPS).filter((x) => free(x.id));
    const d = pick(pool);
    return { uid, type, id: d.id, cost: d.cost };
  }
  costOf(card) { return Math.max(0, card.cost - (card.type !== 'staff' && this.has('regular') ? 1 : 0)); }

  // ----- Planning -----
  place(uid, where) {
    if (this.phase !== 'plan') return { ok: false };
    const i = this.cards.findIndex((c) => c.uid === uid);
    const card = this.cards[i];
    if (!card) return { ok: false };
    const isSlot = typeof where === 'number';
    if (card.type === 'staff' ? !isSlot : where !== card.type) return { ok: false, why: '放不進這個位置' };
    const cur = isSlot ? this.plan.slots[where] : this.plan[where];
    if (cur?.type === 'seat') return { ok: false, why: '這一關的魔王是你自己' };
    const refund = cur ? this.costOf(cur) : 0;
    if (this.chips + refund < this.costOf(card)) return { ok: false, why: '黑籌碼不夠' };
    if (cur) this.unplace(where);
    this.cards.splice(this.cards.findIndex((c) => c.uid === uid), 1);
    this.chips -= this.costOf(card);
    if (isSlot) this.plan.slots[where] = card; else this.plan[where] = card;
    this.peek = null;
    this.save();
    return { ok: true };
  }
  unplace(where) {
    if (this.phase !== 'plan') return false;
    const isSlot = typeof where === 'number';
    const cur = isSlot ? this.plan.slots[where] : this.plan[where];
    if (!cur || cur.type === 'seat') return false;
    this.chips += this.costOf(cur);
    if (isSlot) this.plan.slots[where] = null; else this.plan[where] = null;
    this.cards.push(cur);
    this.peek = null;
    this.save();
    return true;
  }
  swapSlots(a, b) {
    const s = this.plan.slots;
    if (this.phase !== 'plan' || s[a]?.type === 'seat' || s[b]?.type === 'seat') return false;
    [s[a], s[b]] = [s[b], s[a]]; this.peek = null; this.save();
    return true;
  }
  redrawCost() { return this.freeRedraws > 0 ? 0 : 1; }
  canRedraw() { return this.phase === 'plan' && this.chips >= this.redrawCost(); }
  redraw(uid) {
    const i = this.cards.findIndex((c) => c.uid === uid);
    if (i < 0 || !this.canRedraw()) return null;
    if (this.freeRedraws > 0) this.freeRedraws--; else this.chips -= 1;
    const nc = this.makeCard(this.cards[i].type);
    this.cards.splice(i, 1, nc);
    this.save();
    return nc;
  }
  // Everything that raises (or lowers) the bar of one fight: [{ label, pct }] and the total factor
  bonuses(slot, plan = this.plan) {
    const out = [];
    const add = (label, v) => { if (v) out.push({ label, v }); };
    add('加高門檻', 0.1 * this.has('stairs'));
    if (slot === 0) add('門房', 0.22 * this.has('door'));
    if (slot === 1) add('夜班', 0.2 * this.has('night'));
    if (slot === 2) add('王座', 0.18 * this.has('throne'));
    if (this.master === 'vessel') add('滿溢', 0.08);
    const me = plan.slots[slot];
    if (me?.type === 'staff') {
      const f = FACTION_OF[me.id];
      const n = plan.slots.filter((c) => c?.type === 'staff' && FACTION_OF[c.id] === f).length;
      if (n >= 2) add(`${FACTIONS[f].name}默契 ×${n}`, (this.has('pact') ? { 2: 0.35, 3: 0.8 } : PACT)[n]);
      if (plan.venue && VENUE_MAP[plan.venue.id].home === f) add(`${FACTIONS[f].name}主場`, this.has('home') ? 0.45 : HOME_BONUS);
    }
    const venueMul = plan.venue ? VENUE_MAP[plan.venue.id].fx.targetMul || 1 : 1;
    if (venueMul !== 1) add(VENUE_MAP[plan.venue.id].name, venueMul - 1);
    return { list: out, k: 1 + out.reduce((t, x) => t + x.v, 0) };
  }
  staffK(card) { return card?.type === 'staff' ? STAFF_K[card.form && card.form !== 'a' ? `${card.id}-${card.form}` : card.id] || 1 : 1; }
  bossFor(card) {
    if (!card) return null;
    if (card.type === 'seat') return { ...BOSS_MAP[this.master], mult: SEAT_MULT[this.master] || BOSS_MAP[this.master].mult };
    return staffBoss(card);
  }
  targetOf(slot, plan = this.plan) {
    const boss = this.bossFor(plan.slots[slot]);
    const plain = (this.bar / this.def().skill) * SLOT_ASK[slot] * FLOOR_ASK[this.floor] * this.bonuses(slot, plan).k;
    const nice = (x) => { const d = 10 ** Math.max(0, Math.floor(Math.log10(x)) - 2); return Math.round(x / d) * d; };
    return { plain: nice(plain), target: nice(plain * (boss ? boss.mult / 2 : 1) * this.staffK(plan.slots[slot])), boss };
  }
  _build(run) {
    const p = this.plan, e = run.env;
    e.rules = this.rules; e.master = this.master; e.firstHands = 0;
    e.venue = p.venue?.id || null;
    e.fx = p.venue ? { ...VENUE_MAP[p.venue.id].fx } : {};
    run.anteBlinds = [0, 1, 2].map((s) => {
      const t = this.targetOf(s);
      return { idx: s, slot: s, kind: t.boss ? 'boss' : ['small', 'big', 'big'][s], name: t.boss ? t.boss.name : SLOT_NAMES[s], short: ['SB', 'BB', 'BOSS'][s],
        target: t.target, plain: t.plain, reward: SLOT_PAY[s] + (t.boss?.weakKind === 'none' ? 3 : 0), boss: t.boss, status: 'upcoming' };
    });
    if (e.fx.noInterest) run.floorFx = { ...(run.floorFx || {}), ante: run.ante, noInterest: 1 };
    run.blindIdx = 0;
    run.phase = 'blinds';
  }
  // How likely the challenger is to take the bait
  baitOdds(trapId) {
    const t = TRAP_MAP[trapId];
    if (t.forced) return 1;
    const tr = this.def().traits[t.lure] || 0;
    let p = 0.3 + 0.17 * tr;
    if (t.lure === 'greed') p += this.run.money < 6 ? 0.18 : this.run.money > 25 ? -0.12 : 0;
    if (t.lure === 'pride') p += this.run.jokers.length >= 4 ? 0.06 : 0;
    if (t.lure === 'vice') p += this.stats.falls >= 1 ? 0.1 : 0;
    if (this.has('sweet')) p += 0.2;
    return Math.max(0.1, Math.min(0.95, p));
  }

  // ----- Opening the doors -----
  open() {
    if (this.phase !== 'plan') return null;
    for (const c of [...this.plan.slots, this.plan.venue, this.plan.trap]) if (c && c.type !== 'seat') this.stats.spent += this.costOf(c);
    for (const c of this.plan.slots) if (c?.type === 'staff') this.stats.staff[c.id] = this.stats.staff[c.id] || 0;
    this.hot = this.plan.slots.map((c) => !!(c?.type === 'staff' && this.counter(c)));
    this._build(this.run);
    this.slot = 0;
    this.fightLog = [null, null, null];
    this.trapResult = null;
    if (this.plan.trap) {
      const d = TRAP_MAP[this.plan.trap.id];
      const bit = Math.random() < this.baitOdds(d.id);
      let lines;
      if (bit) { lines = this.run.spring(d.ops); this.stats.baited++; }
      else { this.run.money += SEEN_THROUGH_PAY; lines = [`他看穿了，順手撿走桌上的 $${SEEN_THROUGH_PAY}`]; }
      this.trapResult = { id: d.id, bit, lines };
      this.phase = 'trap';
    } else this.phase = 'ready';
    this.save();
    return this.trapResult;
  }
  trapDone() { if (this.phase === 'trap') { this.phase = 'ready'; this.save(); } }

  // ----- One fight -----
  startFight() {
    if (this.phase !== 'ready') return null;
    this.run.blindIdx = this.slot;
    this.run.phase = 'blinds';
    arrange(this.run);
    const notes = this.run.selectBlind();
    this.phase = 'fight';
    this.trickReady = true;
    this.lastTrick = null;
    return { notes, used: useTarots(this.run) };
  }
  // Decide without doing it, so the page can show them thinking.
  think() { return decide(this.run); }
  act(a) {
    const run = this.run;
    if (a.type === 'sell') { const name = JOKER_MAP[a.joker.id].name; run.sellJoker(a.joker.uid); return { ...a, name }; }
    run.selectedUids = a.cards.map((c) => c.uid);
    if (a.type === 'discard') { const r = run.discardSelected(); return { ...a, res: r, over: run.phase === 'gameover' }; }
    if (!run.canPlay()) run.selectedUids = [run.forcedUid || run.hand[0]?.uid].filter(Boolean);
    const cards = run.getSelectedCards();
    const plan = run.playSelected();
    if (plan) this.stats.best = Math.max(this.stats.best, plan.handTotal);
    return { type: 'play', cards, plan };
  }
  // After a played hand has been shown. 'continue' | 'win' | 'gameover'
  finishHand() {
    const r = this.run.finishPlayStep();
    this.trickReady = true;
    return r;
  }
  canTrick(id) { return this.phase === 'fight' && this.run.phase === 'play' && this.trickReady && this.tricks.includes(id); }
  useTrick(id) {
    if (!this.canTrick(id)) return null;
    const run = this.run, f = run.env.fight, d = TRICK_MAP[id];
    let msg = d.now;
    if (id === 'raise') run.targetScore = Math.round(run.targetScore * 1.3);
    else if (id === 'snatch') {
      const take = run.hand.filter((c) => !run.isStuck(c.uid)).sort((a, b) => (isStone(b) ? 0 : b.rank) - (isStone(a) ? 0 : a.rank)).slice(0, 3);
      run.hand = run.hand.filter((c) => !take.includes(c));
      run.discardPile.push(...take);
      run.sortHand(); run._refreshBossMarks(); run._ensureForced();
      msg = `抽走 ${take.map(cardName).join('、')}`;
    } else if (id === 'freeze') { const j = bestJoker(run); if (j) { f.chill.push(j.uid); msg = `【${JOKER_MAP[j.id].name}】凍住了`; } else msg = '他沒有小丑牌可以凍。'; }
    else if (id === 'spill') run.discardsLeft = Math.max(0, run.discardsLeft - 3);
    else if (id === 'dull') f.dull = true;
    else if (id === 'ink') {
      const n = {}; for (const c of run.hand) if (!isStone(c)) n[c.suit] = (n[c.suit] || 0) + 1;
      const s = Object.keys(n).filter((x) => !f.suits.includes(x)).sort((a, b) => n[b] - n[a])[0];
      if (s) { f.suits.push(s); msg = `${SUIT_INFO[s].name} ${SUIT_INFO[s].symbol} 這一場不算分`; }
    } else if (id === 'rush') run.handsLeft = Math.max(1, run.handsLeft - 1);
    else if (id === 'pinch') { const n = Math.min(10, run.money); run.money -= n; this.chips += 2; msg = n ? `摸走 $${n}，換到 2 枚黑籌碼` : '他身上沒錢，你自己掏了 2 枚黑籌碼出來。'; }
    else if (id === 'water_deck') {
      const got = Array.from({ length: 8 }, () => run._addCardToDeck(2 + Math.floor(Math.random() * 3), pick(SUITS)));
      for (const c of got.slice(0, 4)) { run.drawPile = run.drawPile.filter((x) => x !== c); run.drawPile.push(c); }
    } else if (id === 'mark') { run.discardsLeft = 0; run.targetScore = Math.round(run.targetScore * 1.05); }
    this.trickReady = false;
    this.stats.tricks++;
    this.lastTrick = id;
    f.tricks.push(id);
    const back = this.master === 'looking_glass' && !this.mirrorUsed;
    if (back) this.mirrorUsed = true;
    else this.tricks.splice(this.tricks.indexOf(id), 1);
    return { id, msg, back };
  }
  // The fight is over: count the damage, send them shopping, move on.
  settle() {
    if (this.phase !== 'fight') return null;
    const run = this.run, won = run.phase === 'cashout';
    const b = run.currentBlind, slot = this.slot;
    const out = { slot, won, name: b.name, score: run.roundScore, target: run.targetScore, hands: run.roundHands, handsLeft: run.handsLeft, nerve: 0, chips: 0, rows: [], notes: [], broke: !!run.bossBroken };
    const card = this.plan.slots[slot];
    if (won) {
      out.rows = run.cashout.rows; out.pay = run.cashout.total; out.notes = run.cashout.notes;
      if (run.handsLeft === 0) { out.chips = 1 + this.has('crowd'); this.stats.lastHands++; }
      run.claimCashout();
    } else {
      out.nerve = Math.min(this.nerve, SLOT_NERVE[slot]);
      this.nerve -= out.nerve;
      out.chips = 1;
      this.stats.falls++;
      if (card?.type === 'staff') this.stats.staff[card.id] = (this.stats.staff[card.id] || 0) + 1;
      out.grit = run.fallAndRise(!this.has('cruel'));
    }
    this.chips += out.chips;
    this.fightLog[slot] = { won, nerve: out.nerve };
    if (this.nerve <= 0) { this.finish(true); out.end = 'won'; this.report = out; return out; }
    if (won && slot === 2 && this.floor === FLOORS) { this.finish(false); out.end = 'lost'; this.report = out; return out; }
    out.before = run.jokers.map((j) => j.id);
    out.shop = shop(run);
    run.leaveShop();
    this.report = out;
    this.phase = 'settled';
    // Knocked down at the very top: they get up and sit down again
    if (!won && slot === 2 && this.floor === FLOORS) { out.rematch = true; this.next = 'again'; }
    else this.next = slot < 2 ? 'fight' : 'floor';
    this.save();
    return out;
  }
  advance() {
    if (this.phase !== 'settled') return;
    if (this.next === 'fight') { this.slot++; this.phase = 'ready'; }
    else if (this.next === 'again') { this.phase = 'ready'; }
    else { this.offer = this._offerRules(); this.phase = 'rule'; }
    this.next = null;
    this.save();
  }
  _offerRules() {
    const pool = HOUSE_RULES.filter((r) => this.has(r.id) < r.max);
    return shuffle(pool).slice(0, 3).map((r) => r.id);
  }
  takeRule(id) {
    if (this.phase !== 'rule' || !this.offer.includes(id)) return false;
    this.rules.push(id);
    if (id === 'scout') this.gainTricks(2);
    this.offer = null;
    this.nextFloor();
    return true;
  }
  finish(won) {
    this.phase = won ? 'won' : 'lost';
    this.endFloor = this.floor;
    this.rank = won ? rankFor(this.floor) : null;
    const m = loadMeta();
    m.games++;
    if (won) {
      const before = { c: CHALLENGERS.filter((c) => challengerOpen(c.id, m)).map((c) => c.id), k: MASTERS.filter((x) => masterOpen(x.id, m)).map((x) => x.id) };
      m.wins++;
      const old = m.beaten[this.challenger];
      const better = !old || 'SABC'.indexOf(this.rank) < 'SABC'.indexOf(old.rank) || (this.rank === old.rank && this.floor < old.floor);
      if (better) m.beaten[this.challenger] = { rank: this.rank, floor: this.floor, master: this.master };
      this.unlocked = { challengers: CHALLENGERS.filter((c) => challengerOpen(c.id, m) && !before.c.includes(c.id)).map((c) => c.id), masters: MASTERS.filter((x) => masterOpen(x.id, m) && !before.k.includes(x.id)).map((x) => x.id) };
    }
    saveMeta(m);
    ReverseGame.clear();
  }

  // ----- Reading the challenger -----
  intel() {
    const run = this.run, deck = run.deck.filter((c) => !isStone(c));
    const suits = Object.fromEntries(SUITS.map((s) => [s, deck.filter((c) => cardHasSuit(c, s)).length]));
    const played = Object.entries(run.handPlayed).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    const total = played.reduce((t, x) => t + x[1], 0);
    return {
      size: run.deck.length, suits, faces: deck.filter((c) => isFaceCard(c)).length, enh: run.deck.filter((c) => c.enh).length,
      stones: run.deck.length - deck.length, money: run.money,
      hands: played.slice(0, 3).map(([id, n]) => ({ id, name: HANDS[id].name, lv: run.handLevels[id], n, pct: n / total })),
      topShare: total ? played[0][1] / total : 0, total,
    };
  }
  // Why this card would be wasted on this challenger right now (null = it would not)
  dud(card) {
    const i = this.intel(), run = this.run, none = '他現在一張小丑牌都沒有';
    if (card.type === 'staff') {
      const suit = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suit && card.form !== 'c' && i.suits[suit] === 0) return `他的牌組裡沒有${SUIT_INFO[suit].name}`;
      if (card.id === 'plant' && card.form !== 'c' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'mask' && card.form !== 'b' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'magnet' && (card.form === 'b' ? !run.deck.some((c) => c.ed || c.seal) : i.enh === 0)) return '他的牌組裡沒有這種牌';
      if (card.id === 'frost' && !run.jokers.length) return none;
      return null;
    }
    if (card.type === 'venue') return card.id === 'locker' && !run.jokers.length ? none : null;
    if (['saw_box', 'auction', 'ghost'].includes(card.id) && !run.jokers.length) return none;
    if (card.id === 'barber' && !run.jokers.some((j) => (j.state?.mult || 0) > 1 || (j.state?.xmult || 1) > 1 || (j.state?.chips || 0) > 1)) return '他還沒有養大的小丑牌';
    if (card.id === 'fortune' && run.handLevels[run.mostPlayedHandId()] <= 1) return '他最常打的牌型還是 Lv.1';
    if (['slot', 'collector'].includes(card.id) && i.money < 5) return `他身上只有 $${i.money}`;
    return null;
  }
  // Why this card bites this challenger right now (null = nothing special)
  counter(card) {
    const i = this.intel(), run = this.run;
    if (card.type === 'staff') {
      const suitOf = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suitOf && i.suits[suitOf] / i.size >= 0.32) return `他有 ${i.suits[suitOf]} 張${SUIT_INFO[suitOf].name}`;
      if (suitOf && i.suits[suitOf] === 0) return null;
      const top = i.hands[0];
      if (i.total >= 5 && i.topShare >= 0.45 && ['eye', 'arm'].includes(card.id)) return `他 ${Math.round(i.topShare * 100)}% 都打${top.name}`;
      if (i.total >= 5 && i.topShare < 0.4 && card.id === 'mouth') return '他的牌型很雜';
      if (card.id === 'magnet' && i.enh >= 6) return `他有 ${i.enh} 張增強牌`;
      if (card.id === 'frost' && run.jokers.length && run.jokers.length <= 3) return `他只靠 ${run.jokers.length} 張小丑`;
      if (card.id === 'taxman' && i.money >= 20) return `他身上有 $${i.money}`;
      if (card.id === 'ox' && i.money >= 15 && run.jokers.some((j) => ['bootstraps', 'bull', 'alchemist', 'piggy'].includes(j.id))) return '他靠存款算分';
      if (card.id === 'tooth' && i.money <= 4) return '他付不出錢';
      if (card.id === 'plant' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (['water', 'manacle'].includes(card.id) && ['straight', 'flush'].includes(top?.id)) return `他靠${top.name}，最怕手牌少`;
      if (card.id === 'flint' && top && top.lv >= 4) return `${top.name}已經 Lv.${top.lv}`;
      return null;
    }
    if (card.type === 'trap') {
      const p = this.baitOdds(card.id);
      const d = TRAP_MAP[card.id];
      if (card.id === 'dye_vat' && this.challenger === 'checkered') return '他全靠兩種花色';
      if (card.id === 'medusa' && i.faces === 0) return null;
      if (card.id === 'medusa' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (card.id === 'barber' && run.jokers.some((j) => (j.state?.mult || 0) >= 8 || (j.state?.xmult || 1) >= 1.8 || (j.state?.chips || 0) >= 60)) return '他有養大的小丑牌';
      return !d.forced && p >= 0.7 ? '他很容易上鉤' : null;
    }
    const v = VENUE_MAP[card.id];
    if (v.fx.repeatMul && i.total >= 5 && i.topShare >= 0.5) return `他 ${Math.round(i.topShare * 100)}% 都打${i.hands[0].name}`;
    if (v.fx.lockLeft && run.jokers.length && run.jokers.length <= 3) return `他只靠 ${run.jokers.length} 張小丑`;
    if (v.fx.storm && Object.values(i.suits).filter((n) => n > 0).length === 2) return '他只有兩種花色';
    if (v.fx.toll && i.money <= 4) return '他付不出錢';
    if (v.fx.noInterest && i.money >= 25) return `他身上有 $${i.money}`;
    return null;
  }

  // ----- The crystal ball: play the coming floor out many times on copies -----
  _sample() {
    const run = cloneRun(this.run);
    const from = this.phase === 'plan' ? 0 : this.slot;
    if (this.phase === 'plan') {
      this._build(run);
      if (this.plan.trap) {
        const d = TRAP_MAP[this.plan.trap.id];
        if (Math.random() < this.baitOdds(d.id)) run.spring(d.ops); else run.money += SEEN_THROUGH_PAY;
      }
    }
    const res = [null, null, null];
    for (let s = from; s < 3; s++) {
      run.blindIdx = s; run.phase = 'blinds';
      arrange(run);
      run.selectBlind();
      useTarots(run);
      const ok = playOut(run);
      res[s] = ok;
      if (s === 2) break;
      if (ok) run.claimCashout(); else run.fallAndRise(!this.has('cruel'));
      shop(run);
      run.leaveShop();
    }
    return res;
  }
  async foresee(n = 24, tick = null, wait = null) {
    const sum = [0, 0, 0], cnt = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const r = this._sample();
      r.forEach((ok, s) => { if (ok !== null) { cnt[s]++; if (ok) sum[s]++; } });
      if (tick) tick((i + 1) / n);
      if (wait) await wait();
    }
    const pass = sum.map((x, s) => (cnt[s] ? x / cnt[s] : null));
    return { pass, n, nerve: pass.reduce((t, p, s) => t + (p === null ? 0 : (1 - p) * SLOT_NERVE[s]), 0) };
  }
}

// What this challenger usually scores in one whole fight right now: the median of a few played out on copies.
export function weigh(run, n = 15) {
  const got = [];
  for (let i = 0; i < n; i++) {
    const c = cloneRun(run);
    c.env.fx = {}; c.env.firstHands = 0;
    c.blindIdx = 0; c.phase = 'blinds';
    arrange(c); c.selectBlind(); useTarots(c);
    c.targetScore = 1e15;
    playOut(c);
    got.push(c.roundScore);
  }
  return Math.max(60, got.sort((a, b) => a - b)[Math.floor(n / 2)]);
}

// Play the current fight to its end with no tricks. True if they get past.
export function playOut(run) {
  let guard = 60;
  while (run.phase === 'play' && guard-- > 0) {
    const a = decide(run);
    if (a.type === 'sell') { run.sellJoker(a.joker.uid); continue; }
    run.selectedUids = a.cards.map((c) => c.uid);
    if (a.type === 'discard') { run.discardSelected(); continue; }
    if (!run.canPlay()) run.selectedUids = [run.forcedUid || run.hand[0]?.uid].filter(Boolean);
    if (!run.playSelected()) break;
    run.finishPlayStep();
  }
  return run.phase === 'cashout';
}
export { jokerWorth, bestJoker, cloneRun, strip };
