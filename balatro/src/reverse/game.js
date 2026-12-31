// 反向小丑牌: the run seen from the other side of the table.
// Challenger is the main game's engine with your arrangements bolted on; House is your side: three leaders,
// black chips, a venue and an encounter for each guest, tricks, house rules, and the duel itself, hand against hand.
// No DOM in here, so whole nights can be played headless.
import { BalatroRun, disableMetaWrites } from '../engine.js';
import { SUITS, SUIT_INFO, HANDS, HAND_ORDER, RANK_LABEL, JOKERS, JOKER_MAP, VOUCHERS, BUILD_MAP, getAnteBase } from '../data.js';
import { cardHasSuit, isFaceCard, isStone } from '../poker.js';
import {
  SAVE_KEY, OLD_SAVE_KEY, META_KEY, climbOf, usualOf, PULL, LEVELS, askOf, RAW, START_CHIPS, INCOME, FALL_PAY, ROUT_PAY, ROUT, HAND_CAP, TRICK_CAP, START_TRICKS,
  RULE_EVERY, TIRED, TIRED_CAP, LAST_STAND, PROMOTE, promoteCost, FULL_ROUND, FACTIONS, FACTION_OF, PACT, HOME_BONUS, MASTER_MAP, LEADERS,
  OPEN_FROM_START, REPORT_ORDER, FORM_WINS, leadOf, leadBoss, formsOf, VENUES, VENUE_MAP, TRAPS, TRAP_MAP, SEEN_THROUGH_PAY, TRICKS, TRICK_MAP,
  HOUSE_RULES, CHALLENGERS, CHALLENGER_MAP, BANNED_JOKERS, BANNED_VOUCHERS,
} from './data.js';
import { decide, shop, useTarots, arrange, bestJoker, jokerWorth, cloneRun, relink } from './ai.js';
import { Table, advise, HAND_SIZE, HANDS_PER_FIGHT, DISCARDS } from './table.js';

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
    run.env = { style: def.style, fx: {}, auras: [], rules: [], hands: 0, fight: null };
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
    const t = getAnteBase(this.ante);
    this.anteBlinds = [0, 1, 2].map((s) => ({ idx: s, slot: s, kind: s ? 'big' : 'small', name: '一路上', short: 'SB', target: Math.round(t * [0.6, 0.9, 1.2][s]), reward: 3 + s, status: 'upcoming' }));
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
  has(aura) { return !!this.env?.auras.includes(aura) && !!this.env.fight; }
  getHandSize() {
    const e = this.env; let n = super.getHandSize();
    if (e?.fight) { n += e.fx.handSize || 0; if (e.rules.includes('cold')) n -= 1; if (this.has('bell')) n -= 1; }
    return Math.max(4, n);
  }
  getMaxDiscards() {
    const e = this.env; let n = super.getMaxDiscards();
    if (e?.fight) { n += e.fx.discards || 0; if (this.has('bell')) n -= 1; }
    return Math.max(0, n);
  }
  getMaxHands() {
    const n = super.getMaxHands();
    return Math.max(1, this.env?.fight ? n + (this.env.hands || 0) : n);
  }
  isJokerDisabled(j) { const f = this.env?.fight; return super.isJokerDisabled(j) || !!(j && f && (f.frozen.includes(j.uid) || f.chill.includes(j.uid) || (f.beat?.left > 0 && f.beat.uid === j.uid))); }
  isCardDebuffed(c) {
    const f = this.env?.fight;
    return super.isCardDebuffed(c) || !!f && (f.suits.some((s) => cardHasSuit(c, s)) || f.wet.includes(c.uid) || (!!this.env.stared && !isStone(c) && c.rank >= 11));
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
    const t = this.targetScore;
    super._disableBoss();
    this.targetScore = t; // a weak point ends the ability; your score stays your score
  }

  selectBlind() {
    const e = this.env, notes = [];
    if (!e.duel) { super.selectBlind(); return notes; } // still on the way up
    e.fight = { frozen: [], chill: [], beat: null, suits: [], wet: [], dull: false, siphon: false, tricks: [] };
    this.currentBlind = this.anteBlinds[this.blindIdx];
    super.selectBlind();
    const freeze = (j, why) => { if (j) { e.fight.frozen.push(j.uid); notes.push(`${why}【${JOKER_MAP[j.id].name}】不能發動`); } };
    if (e.fx.lockLeft) freeze(this.jokers[0], '寄物櫃：');
    if (e.haunted) freeze(this.jokers.find((j) => j.uid === e.haunted), '幽靈附身：');
    if (e.auras.includes('heart')) {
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
    if (!e.fight) return plan;
    let k = 1; const why = [];
    if (fx.firstMul && nth === 1) { k *= fx.firstMul; why.push('鋼琴酒吧：聽得入迷'); }
    if (fx.lateMul && nth >= 3) { k *= fx.lateMul; why.push('打卡室：加班不算分'); }
    if (fx.repeatMul && before.includes(plan.evalResult.id)) { k *= fx.repeatMul; why.push('鏡廳：同樣的牌型'); }
    if (fx.hisMul) { k *= fx.hisMul; why.push('高額桌：他也加碼'); }
    if (e.decay && nth > 1) { k *= Math.max(0.1, 1 - e.decay * (nth - 1)); why.push('高利貸：利滾利'); }
    if (e.fight.dull) { k *= 0.4; e.fight.dull = false; why.push('熱氣：牌面起霧'); }
    const full = plan.handTotal * k;
    if (fx.tax) { k *= 1 - fx.tax; plan.tax = Math.round(full * fx.tax); why.push('稅務窗口：抽稅'); }
    e.fight.chill = [];
    if (e.fight.beat) e.fight.beat.left--;
    if (k !== 1 && plan.handTotal > 0) {
      const now = Math.round(plan.handTotal * k);
      this.roundScore += now - plan.handTotal;
      plan.cut = plan.handTotal - now;
      plan.handTotal = now;
      plan.events.push({ kind: 'banner', text: `${why.join('、')}（得分 ×${+k.toFixed(2)}）` });
    }
    return plan;
  }
  // The target is what you have scored, and you are not done yet: until your last hand is down nobody can win.
  finishPlayStep() {
    const d = this.env?.duel;
    if (d && !d.done) this.targetScore = Math.max(this.targetScore, this.roundScore + 1);
    const r = super.finishPlayStep();
    // what the engine has to say about its own target means nothing here
    if (d && r.notes) r.notes = r.notes.filter((n) => !/^(沙漏：目標|牆又長高了)/.test(n));
    return r;
  }
  _winBlind() {
    const r = super._winBlind(), co = this.cashout;
    co.notes = co.notes.filter((n) => !/新搭檔加入|馬戲團長/.test(n));
    this.newUnlocks = [];
    this.env.fight = null;
    return r;
  }
  claimCashout() {
    if (this.phase !== 'cashout') return;
    this.money = Math.max(0, this.money + this.cashout.total);
    this.cashout = null; this.pendingVictory = null; this.wonAnte8 = true;
    this._enterShop();
  }
  // Lost a fight on the way up: up again, a little poorer. Only the ones who make it knock on your door.
  scrapeBy() {
    this._repayArm();
    Object.assign(this, { played: [], hand: [], selectedUids: [], pendingBreak: null, overtimeOn: false, wager: null });
    this.money += 4;
    this._enterShop();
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
    this._rollAnteBlinds();
    this.phase = 'blinds';
  }
  // n fights of the original tower, played by himself: real hands, real shops, a hand that grows as it would.
  // A generator, so that the page can breathe between two fights.
  * climbing(n) {
    this.env.duel = null; this.env.fight = null;
    if (!n) this.enterFloor(1);
    for (let i = 0; i < n; i++) {
      const slot = i % 3;
      if (slot === 0) this.enterFloor(1 + Math.floor(i / 3));
      this.blindIdx = slot; this.phase = 'blinds';
      arrange(this); this.selectBlind(); useTarots(this);
      if (playOut(this)) this.claimCashout(); else this.scrapeBy();
      shop(this); this.leaveShop();
      yield;
    }
    this._rollAnteBlinds();
    this.phase = 'blinds';
  }
  climb(n) { for (const _ of this.climbing(n)); }

  // Encounter bait: the engine's own operations plus the nastier ones.
  spring(ops) {
    const out = [];
    for (const op of ops) {
      const [k, a, b] = op;
      if (k === 'decay') { this.env.decay = a; out.push(`他每多打一手，得分再少 ${Math.round(a * 100)}%`); }
      else if (k === 'hands') { this.env.hands += a; out.push(`這一場他少 ${-a} 次出牌`); }
      else if (k === 'fx') { this.env.fx[a] = (this.env.fx[a] || 0) + b; out.push(`這一場他的${{ handSize: '手牌上限', discards: '棄牌次數' }[a]} ${b > 0 ? '+' : '−'}${Math.abs(b)}`); }
      else if (k === 'betHand') {
        if (Math.random() < a) { this.env.hands += 1; out.push('……三個 7。這一場他多 1 次出牌。'); }
        else { this.env.hands -= 1; out.push('押下去的那一手，沒有回來：他少 1 次出牌'); }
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
      } else if (k === 'stare') { this.env.stared = true; out.push('這一場他的 J、Q、K、A 都不算分');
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
      } else if (k === 'seize') { const n = this.money; this.money = 0; out.push(n ? `沒收 $${n}` : '他身上沒錢可以收。'); }
      else if (k === 'haunt') {
        const j = pick(this.jokers);
        this.env.haunted = j ? j.uid : null;
        out.push(j ? `【${JOKER_MAP[j.id].name}】這一場不能發動` : '他沒有小丑牌，幽靈無聊地走了。');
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
  return { ...m, beaten: m.beaten || {}, games: m.games || 0, wins: m.wins || 0, sent: m.sent || {}, total: m.total || 0, best: m.best || 0, leads: m.leads || {}, helped: !!m.helped };
}
export function saveMeta(m) { try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch {} }
// Challengers beaten in the first edition of this page count double, so nobody starts over.
export const credit = (m = loadMeta()) => m.total + 2 * Object.keys(m.beaten).length;
export function leaderOpen(id, m = loadMeta()) { const i = REPORT_ORDER.indexOf(id); return i < 0 ? OPEN_FROM_START.includes(id) : credit(m) > i; }
export function leaderNeeds(id, m = loadMeta()) { return Math.max(0, REPORT_ORDER.indexOf(id) + 1 - credit(m)); }
export function formOpen(id, form, m = loadMeta()) { return form === 'a' || (m.leads[id] || 0) >= FORM_WINS; }
export function rankFor(n) { return n >= 16 ? 'SS' : n >= FULL_ROUND ? 'S' : n >= 7 ? 'A' : n >= 4 ? 'B' : 'C'; }

const nice = (x) => { const d = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 2); return Math.round(x / d) * d; };

// ===== Your side: one night =====
export class House {
  constructor(leaders) {
    this.v = 2;
    this.leaders = leaders.slice(0, 3).map((l) => ({ id: l.id, form: l.form || 'a', lv: 0, tired: 0, wins: 0, down: false }));
    this.duty = 0;                 // who is at the table
    this.wave = 0;                 // how many have come up
    this.sent = 0;                 // …and how many went down again
    this.streak = 0;
    this.chips = START_CHIPS;
    this.cards = []; this.tricks = []; this.rules = [];
    this.nextUid = 1;
    this.plan = { venue: null, trap: null };
    this.queue = []; this.seen = [];
    this.phase = 'call';           // call → plan → (trap) → ready → duel → settled → plan | rule | call | over
    this.stats = { spent: 0, tricks: 0, baited: 0, peeks: 0, routs: 0, best: 0, foeBest: 0, closest: null, sent: [], fell: [] };
    this.report = null;
    this.gainTricks(START_TRICKS);
    this.draw('venue'); this.draw('trap');
    this.line();
  }
  has(rule) { return this.rules.filter((r) => r === rule).length; }
  def() { return CHALLENGER_MAP[this.challenger]; }
  lead(i = this.duty) { return this.leaders[i]; }
  standing() { return this.leaders.filter((l) => !l.down); }
  aura(id) { return this.leaders.some((l) => l.id === id && !l.down); }
  auras() { return this.standing().filter((l) => MASTER_MAP[l.id]).map((l) => l.id); }

  // ----- Save -----
  toJSON() { const { run, table, ...rest } = this; return { ...rest, run: run ? { ...run } : null, table: table ? { ...table } : null }; }
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this)); } catch {} }
  static clear() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
  static load() {
    try {
      localStorage.removeItem(OLD_SAVE_KEY);
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d || d.v !== 2 || !Array.isArray(d.leaders) || d.leaders.length !== 3 || !d.leaders.every((l) => LEADERS.includes(l.id)) || (d.challenger && !CHALLENGER_MAP[d.challenger])) return null;
      const g = Object.assign(Object.create(House.prototype), d);
      g.run = d.run ? Challenger.revive(d.run) : null;
      g.table = d.table ? Table.revive(d.table) : null;
      return g;
    } catch { return null; }
  }

  // ----- The stairs: they come by themselves, in no particular order -----
  line() { // keep the next three known; everyone comes once before anyone comes again
    while (this.queue.length < 3) {
      let pool = CHALLENGERS.map((c) => c.id).filter((id) => !this.seen.includes(id));
      if (!pool.length) { this.seen = []; pool = CHALLENGERS.map((c) => c.id).filter((id) => !this.queue.includes(id)); }
      const nth = this.wave + this.queue.length + 1, soon = pool.filter((x) => (CHALLENGER_MAP[x].from || 1) <= nth);
      const id = pick(soon.length ? soon : pool);
      this.queue.push(id); this.seen.push(id);
    }
  }
  income() { return INCOME + 2 * this.has('rent') + (this.aura('crown') ? 2 : 0); }
  // The next one comes up. Heavy: he plays his whole climb first, so the page takes it in small steps.
  call() { for (const _ of this.calling()); return this.phase === 'plan'; }
  async callSoftly(wait) { for (const _ of this.calling()) await wait(); return this.phase === 'plan'; }
  * calling() {
    if (this.phase !== 'call') return;
    this.wave++;
    this.challenger = this.queue.shift();
    this.line();
    this.again = this.stats.sent.filter((id) => id === this.challenger).length;
    this.climbed = climbOf(this.wave);
    let off = Infinity;
    for (let i = 0; i < 5 && off > 0; i++) {
      const run = Challenger.create(this.def());
      yield* run.climbing(this.climbed);
      const r = (yield* weighing(run, 7)) / usualOf(this.climbed), far = Math.max(0, r / LEVELS[1] - 1, LEVELS[0] / r - 1);
      if (far < off) { off = far; this.run = run; }
    }
    this.news = [];
    if (this.aura('leaf') && this.run.deck.length > 26) {
      const gone = this.run.deck.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank).slice(0, 4);
      this.run._destroyCards(gone);
      this.news.push(`落葉吹走了 ${gone.map(cardName).join('、')}`);
    }
    this.chips += this.income();
    if (this.wave > 1) {
      this.gainTricks(1 + (this.aura('house') ? 1 : 0) + this.has('glove'));
      this.draw('venue'); this.draw('trap');
    } else {
      if (this.aura('house')) this.gainTricks(1);
      // the first guest has hardly anything on him yet: nothing in your first hand should be wasted on him
      for (let i = 0; i < this.cards.length; i++) for (let k = 0; k < 30 && this.dud(this.cards[i]); k++) this.cards[i] = this.makeCard(this.cards[i].type);
    }
    for (let i = 0; i < this.has('hire'); i++) this.draw(Math.random() < 0.5 ? 'venue' : 'trap');
    this.crystal = 2 + this.has('scout');
    yield* this.sitting();
  }
  _ask(wave) { return askOf(wave); }
  // Weigh the guest and open the planning for the next fight
  sit() { for (const _ of this.sitting()); }
  * sitting() {
    this.weight = yield* weighing(this.run);
    this.level = +(this.weight / usualOf(this.climbed)).toFixed(3); // against what is usual this late in the night
    this.bar = usualOf(this.climbed) ** (1 - PULL) * this.weight ** PULL;
    this.stake = this.bar * this._ask(this.wave) / RAW;
    this.plan = { venue: null, trap: null };
    this.mods = { mine: 0, last: 1 };
    this.trapResult = null; this.peek = null; this.table = null; this.report = null;
    if (this.lead().down) this.duty = this.leaders.findIndex((l) => !l.down);
    this.phase = 'plan';
    this.save();
  }
  gainTricks(n) {
    const got = [];
    for (let i = 0; i < n && this.tricks.length < TRICK_CAP; i++) {
      const t = pick(TRICKS.filter((x) => this.tricks.filter((y) => y === x.id).length < 2));
      this.tricks.push(t.id); got.push(t.id);
    }
    return got;
  }
  draw(type) {
    if (this.cards.length >= HAND_CAP) return null;
    const c = this.makeCard(type); this.cards.push(c);
    return c;
  }
  makeCard(type) {
    const held = this.cards.filter((c) => c.type === type).map((c) => c.id).concat(this.plan[type]?.id || []);
    const d = pick((type === 'venue' ? VENUES : TRAPS).filter((x) => !held.includes(x.id)));
    return { uid: `r${this.nextUid++}`, type, id: d.id, cost: d.cost };
  }
  costOf(card) { return Math.max(0, card.cost - this.has('regular')); }

  // ----- Planning -----
  setDuty(i) {
    if (this.phase !== 'plan' || !this.leaders[i] || this.leaders[i].down) return false;
    if (i !== this.duty) { this.duty = i; this.peek = null; this.save(); }
    return true;
  }
  place(uid) {
    if (this.phase !== 'plan') return { ok: false };
    const card = this.cards.find((c) => c.uid === uid);
    if (!card) return { ok: false };
    const cur = this.plan[card.type], refund = cur ? this.costOf(cur) : 0;
    if (this.chips + refund < this.costOf(card)) return { ok: false, why: '黑籌碼不夠' };
    if (cur) this.unplace(card.type);
    this.cards = this.cards.filter((c) => c !== card);
    this.chips -= this.costOf(card);
    this.plan[card.type] = card;
    this.peek = null;
    this.save();
    return { ok: true };
  }
  unplace(type) {
    const cur = this.phase === 'plan' ? this.plan[type] : null;
    if (!cur) return false;
    this.chips += this.costOf(cur);
    this.plan[type] = null;
    this.cards.push(cur);
    this.peek = null;
    this.save();
    return true;
  }
  canRedraw() { return this.phase === 'plan' && this.chips >= 1; }
  redraw(uid) {
    const i = this.cards.findIndex((c) => c.uid === uid);
    if (i < 0 || !this.canRedraw()) return null;
    this.chips -= 1;
    const nc = this.makeCard(this.cards[i].type);
    this.cards.splice(i, 1, nc);
    this.save();
    return nc;
  }
  promoteCost(i = this.duty) { return promoteCost(this.leaders[i].lv); }
  promote(i = this.duty) {
    const l = this.leaders[i];
    if (this.phase !== 'plan' || !l || l.down || this.chips < this.promoteCost(i)) return false;
    this.chips -= this.promoteCost(i);
    this.stats.spent += this.promoteCost(i);
    l.lv++; this.peek = null;
    this.save();
    return true;
  }

  // ----- Your own multiplier: the stake on the table × what the leader brings × everything that adds to it -----
  bonuses(i = this.duty, plan = this.plan) {
    const l = this.leaders[i], f = FACTION_OF[l.id], out = [];
    const add = (label, v) => { if (v) out.push({ label, v }); };
    if (f) {
      const n = this.standing().filter((x) => FACTION_OF[x.id] === f).length;
      if (!l.down && n >= 2) add(`${FACTIONS[f].name}默契 ×${n}`, (this.has('pact') ? { 2: 0.35, 3: 0.8 } : PACT)[n]);
      if (plan.venue && VENUE_MAP[plan.venue.id].home === f) add(`${FACTIONS[f].name}主場`, this.has('home') ? 0.5 : HOME_BONUS);
    }
    if (plan.venue && VENUE_MAP[plan.venue.id].mine) add(VENUE_MAP[plan.venue.id].name, VENUE_MAP[plan.venue.id].mine);
    if (this.mods?.mine) add(TRAP_MAP.contract.name, this.mods.mine);
    if (l.lv) add(`提拔 ×${l.lv}`, PROMOTE * l.lv);
    add('加高門檻', 0.12 * this.has('stairs'));
    if (this.has('streak')) add('趁勝追擊', Math.min(0.4, 0.05 * this.streak));
    if (this.standing().length === 1) add('背水一戰', LAST_STAND);
    else if (l.tired) add('連續上場', -TIRED * Math.min(TIRED_CAP, l.tired));
    return { list: out, k: Math.max(0.2, 1 + out.reduce((t, x) => t + x.v, 0)) };
  }
  power(i = this.duty, plan = this.plan) { return this.stake * leadOf(this.leaders[i]).m * this.bonuses(i, plan).k; }
  // What a fight usually comes to for this leader, the rule played well
  expect(i = this.duty, plan = this.plan) { return nice(RAW * this.stake * leadOf(this.leaders[i]).p * this.bonuses(i, plan).k); }

  // How likely the challenger is to take the bait
  baitOdds(trapId) {
    const t = TRAP_MAP[trapId];
    if (t.forced) return 1;
    const tr = this.def().traits[t.lure] || 0;
    let p = 0.35 + 0.17 * tr;
    if (t.lure === 'greed') p += this.run.money < 6 ? 0.15 : this.run.money > 25 ? -0.1 : 0;
    if (t.lure === 'pride') p += this.run.jokers.length >= 4 ? 0.06 : 0;
    if (t.lure === 'vice') p += this.wave >= 6 ? 0.08 : 0;
    if (this.has('sweet')) p += 0.2;
    return Math.max(0.1, Math.min(0.95, p));
  }

  // ----- Opening the doors -----
  _seat(run) { // your arrangements on the challenger's side of the table
    const e = run.env, v = this.plan.venue, boss = leadBoss(this.lead());
    e.rules = this.rules; e.auras = this.auras();
    e.fx = v ? { ...VENUE_MAP[v.id].fx } : {};
    e.hands = 0; e.decay = 0; e.haunted = null; e.stared = false; e.fight = null;
    e.duel = { done: false };
    const target = Math.max(1, Math.round(this.expect()));
    run.anteBlinds = [{ idx: 0, slot: 0, kind: 'boss', name: boss.name, short: 'BOSS', target, reward: 6, boss, status: 'upcoming' }];
    run.blindIdx = 0; run.phase = 'blinds';
  }
  _bait(run, mods, id) {
    const d = TRAP_MAP[id];
    if (Math.random() >= this.baitOdds(id)) { run.money += SEEN_THROUGH_PAY; return { id, bit: false, lines: [`他看穿了，順手撿走桌上的 $${SEEN_THROUGH_PAY}`] }; }
    const lines = [], his = [];
    for (const op of d.ops) {
      if (op[0] === 'mine') { mods.mine += op[1]; lines.push(`這一場你的倍率 +${Math.round(op[1] * 100)}%`); }
      else if (op[0] === 'myLast') { mods.last *= op[1]; lines.push(`你的最後一手倍率 ×${op[1]}`); }
      else if (op[0] === 'seize') { const n = Math.min(op[2], Math.floor(run.money / op[1])); his.push(op); mods.chips = n; if (n) lines.push(`換成你的 ${n} 枚黑籌碼`); }
      else his.push(op);
    }
    return { id, bit: true, lines: [...run.spring(his), ...lines] };
  }
  open() {
    if (this.phase !== 'plan') return null;
    for (const c of [this.plan.venue, this.plan.trap]) if (c) this.stats.spent += this.costOf(c);
    this.hot = !!this.counter({ type: 'lead', ...this.lead() });
    this._seat(this.run);
    if (this.plan.trap) {
      this.trapResult = this._bait(this.run, this.mods, this.plan.trap.id);
      if (this.trapResult.bit) this.stats.baited++;
      if (this.mods.chips) this.chips += this.mods.chips;
      this.phase = 'trap';
    } else this.phase = 'ready';
    this.save();
    return this.trapResult;
  }
  trapDone() { if (this.phase === 'trap') { this.phase = 'ready'; this.save(); } }

  // ----- The duel: you play a hand, they play a hand. What you have scored is what they have to reach. -----
  _table() {
    const last = (1 + 0.4 * this.has('throne')) * this.mods.last;
    return new Table({ leader: this.lead().id, power: this.power(), purse: this.chips,
      size: HAND_SIZE + this.has('dealer') + (this.aura('vessel') ? 1 : 0), hands: HANDS_PER_FIGHT, discards: DISCARDS + this.has('luck') + (this.aura('acorn') ? 1 : 0),
      turns: { first: 1 + 0.35 * this.has('door'), late: 1 + 0.18 * this.has('night'), last } });
  }
  startDuel() {
    if (this.phase !== 'ready') return null;
    const run = this.run;
    arrange(run);
    const notes = run.selectBlind();
    const used = useTarots(run);
    this.table = this._table();
    this.hoped = this.expect();     // what the abilities that ask for a target go by until your last hand is down
    this.phase = 'duel'; this.turn = 'me';
    this.trickReady = true; this.lastTrick = null; this.mirrorUsed = false; this.foeLast = 0; this.sand = 1;
    this._sync(this.table, run, this.hoped);
    this.save();
    return { notes, used };
  }
  // Both sides see where the other one stands
  _sync(t, run, hoped) {
    const left = t.handsLeft, all = left + t.log.length;
    run.env.duel.done = t.done();
    run.targetScore = Math.max(1, Math.round(t.done() ? t.total : t.total + hoped * left / Math.max(1, all)));
    t.foe = run.roundScore;
    t.down = run.jokers.filter((j) => run.isJokerDisabled(j)).length;
  }
  sync() { this._sync(this.table, this.run, this.hoped); }
  myTurn() { return this.phase === 'duel' && this.turn === 'me'; }
  play(uids) {
    if (!this.myTurn()) return null;
    const p = this.table.play(uids);
    if (!p) return null;
    this.chips = this.table.purse;
    this.stats.best = Math.max(this.stats.best, p.total);
    this._next();
    return p;
  }
  toss(uids) {
    const r = this.myTurn() ? this.table.toss(uids) : null;
    if (r) this.save();
    return r;
  }
  hint() { return advise(this.table, 20); }
  // Whose move is it? They hold back while they have no more hands than you: the last word is always theirs.
  _next() {
    this.sync();
    const t = this.table, run = this.run;
    if (run.phase !== 'play') this.turn = 'over';
    else if (t.done()) this.turn = run.roundScore >= t.total ? 'over' : 'foe';
    else this.turn = this.turn === 'me' && run.handsLeft > t.handsLeft ? 'foe' : 'me';
    this.save();
  }
  think() { return foeThinks(this.run, this.table); }
  act(a) {
    const run = this.run;
    if (a.type === 'sell') { const name = JOKER_MAP[a.joker.id].name; run.sellJoker(a.joker.uid); return { ...a, name }; }
    run.selectedUids = a.cards.map((c) => c.uid);
    if (a.type === 'discard') {
      const r = run.discardSelected(), sand = this._grow('discard');
      r.events = r.events.filter((e) => !/^(沙漏倒轉|沙子倒著流)/.test(e.text || ''));
      if (sand) r.events.push({ kind: 'info', uid: null, text: sand });
      this.sync();
      return { ...a, res: r, over: run.phase === 'gameover' };
    }
    if (!run.canPlay()) run.selectedUids = [run.forcedUid || run.hand[0]?.uid].filter(Boolean);
    const cards = run.getSelectedCards(), plan = run.playSelected();
    if (plan) this.stats.foeBest = Math.max(this.stats.foeBest, plan.handTotal);
    return { type: 'play', cards, plan };
  }
  // Two leaders work on what you have already scored: the Hourglass with every move he makes, the living Wall with every hand.
  _grow(how) {
    const run = this.run, t = this.table, id = run.bossId(), was = this.sand || 1;
    let k = 1, name = '';
    if (id === 'hourglass') {
      const step = run.bp('hgStep', 0.1) * (how === 'play' ? 1 : -1);
      this.sand = Math.max(run.bp('hgFloor', 0.8), +(was + step).toFixed(3));
      k = this.sand / was; name = '沙漏';
    } else if (id === 'wall' && how === 'play' && run.bp('wallGrow', 0)) { k = 1 + run.bp('wallGrow', 0); name = '活牆'; }
    if (Math.abs(k - 1) < 1e-6 || !t.total) return null;
    t.total = Math.round(t.total * k);
    return `${name}：莊家的分數 ${k > 1 ? '+' : '−'}${Math.round(Math.abs(k - 1) * 100)}%`; // no 你 here: the page takes that for the challenger
  }
  // After his hand has been shown: what leaks to your side, then whose move it is.
  finishHand(plan) {
    const run = this.run, t = this.table, d = run.env.duel, f = run.env.fight, got = [];
    const take = (label, n) => { n = Math.round(n); if (n > 0) { t.total += n; got.push({ label, n }); } };
    if (plan) {
      take('稅務窗口', plan.tax || 0);
      if (t.rule().tax) take('稅吏', plan.handTotal * t.rule().tax);
      if (f?.siphon) { f.siphon = false; take('分流', plan.handTotal * 0.4); }
      t.foeType = plan.evalResult.id; this.foeLast = plan.handTotal;
    }
    d.done = t.done();
    if (d.done) run.targetScore = Math.max(1, t.total);
    const r = run.finishPlayStep(), sand = run.phase === 'play' ? this._grow('play') : null;
    this.trickReady = true;
    this._next();
    return { ...r, notes: sand ? [...(r.notes || []), sand] : r.notes, got };
  }
  canTrick(id) {
    if (this.phase !== 'duel' || this.turn === 'over' || this.run.phase !== 'play' || !this.trickReady || !this.tricks.includes(id)) return false;
    const t = this.table;
    if (id === 'raise') return !t.done();
    if (id === 'swap') return !t.done() && this.run.hand.some((c) => !isStone(c) && !this.run.isStuck(c.uid));
    if (id === 'erase') return this.foeLast > 0;
    return true;
  }
  useTrick(id) {
    if (!this.canTrick(id)) return null;
    const run = this.run, t = this.table, f = run.env.fight, d = TRICK_MAP[id];
    let msg = d.now;
    const free = run.hand.filter((c) => !run.isStuck(c.uid));
    if (id === 'raise') t.boosts.push({ label: '加碼', k: 1.6 });
    else if (id === 'snatch') {
      const take = free.sort((a, b) => (isStone(b) ? 0 : b.rank) - (isStone(a) ? 0 : a.rank)).slice(0, 3);
      run.hand = run.hand.filter((c) => !take.includes(c));
      run.discardPile.push(...take);
      run.sortHand(); run._refreshBossMarks(); run._ensureForced();
      msg = `抽走 ${take.map(cardName).join('、')}`;
    } else if (id === 'freeze') { const j = bestJoker(run); if (j) { f.chill.push(j.uid); msg = `【${JOKER_MAP[j.id].name}】凍住了`; } else msg = '他沒有小丑牌可以凍。'; }
    else if (id === 'spill') { const wet = shuffle(run.hand.filter((c) => !isStone(c) && !run.isCardDebuffed(c))).slice(0, 5); f.wet.push(...wet.map((c) => c.uid)); msg = wet.length ? `弄濕了 ${wet.map(cardName).join('、')}` : '湯灑了一桌，沒有牌遭殃。'; }
    else if (id === 'dull') f.dull = true;
    else if (id === 'ink') {
      const n = {}; for (const c of run.hand) if (!isStone(c)) n[c.suit] = (n[c.suit] || 0) + 1;
      const s = Object.keys(n).filter((x) => !f.suits.includes(x)).sort((a, b) => n[b] - n[a])[0];
      if (s) { f.suits.push(s); msg = `${SUIT_INFO[s].name} ${SUIT_INFO[s].symbol} 這一場不算分`; }
    } else if (id === 'rush') run.handsLeft = Math.max(1, run.handsLeft - 1);
    else if (id === 'pinch') { const n = Math.min(10, run.money); run.money -= n; this.chips += 3; t.purse = this.chips; msg = `${n ? `摸走 $${n}` : '他身上沒錢，只摸到收據'}，換到 3 枚黑籌碼`; }
    else if (id === 'copies') {
      const top = free.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank).slice(0, 4), was = top.map(cardName);
      for (const c of top) c.rank = 2 + Math.floor(Math.random() * 3);
      run.sortHand(); run._refreshBossMarks();
      msg = was.length ? `${was.join('、')} 變成 ${top.map(cardName).join('、')}` : '他手上沒有牌可以影印。';
    } else if (id === 'mark') run.discardsLeft = 0;
    else if (id === 'swap') {
      const his = free.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank)[0], mine = [...t.hand].sort((a, b) => a.rank - b.rank)[0];
      run._destroyCards([his]);
      run.hand = run.hand.filter((c) => c !== his);
      const put = run._addCardToDeck(mine.rank, mine.suit);
      run.drawPile = run.drawPile.filter((x) => x !== put);
      run.hand.push(put); run.sortHand(); run._refreshBossMarks(); run._ensureForced();
      t.hand = t.hand.filter((c) => c !== mine);
      t.hand.push({ uid: `sw${this.nextUid++}`, suit: his.suit, rank: his.rank, enh: null, ed: null, seal: null });
      if (t.bell === mine.uid) t.bell = t.hand[t.hand.length - 1].uid;
      t.arrange();
      msg = `用 ${cardName(mine)} 換到他的 ${cardName(his)}`;
    } else if (id === 'dark') { for (const c of run.hand) if (!run.faceDownUids.includes(c.uid)) run.faceDownUids.push(c.uid); }
    else if (id === 'erase') { const n = Math.min(run.roundScore, Math.round(this.foeLast / 2)); run.roundScore -= n; this.foeLast -= n; msg = `他的上一手少了 ${n.toLocaleString()} 分`; }
    else if (id === 'siphon') f.siphon = true;
    this.trickReady = false;
    this.stats.tricks++; t.tricks++;
    this.lastTrick = id;
    f.tricks.push(id);
    const back = this.aura('looking_glass') && !this.mirrorUsed;
    if (back) this.mirrorUsed = true;
    else this.tricks.splice(this.tricks.indexOf(id), 1);
    this.sync();
    this.save();
    return { id, msg, back };
  }
  // The cards are down: somebody leaves the table.
  settle() {
    if (this.phase !== 'duel' || this.turn !== 'over') return null;
    const run = this.run, t = this.table, me = this.lead();
    const lost = run.phase === 'cashout' || (run.phase === 'play' && run.roundScore >= t.total);
    if (lost && run.phase === 'play') run._winBlind();
    if (this.standing().length === 1 && !lost) this.stats.solo = (this.stats.solo || 0) + 1;
    const out = { won: !lost, leader: { ...me }, name: leadBoss(me).name, me: t.total, foe: run.roundScore, types: t.log.map((x) => x.type), tossed: t.shed, behind: !!this.behind, foeHands: run.roundHands, chips: 0, rows: [], broke: !!run.bossBroken,
      hot: this.hot, venue: this.plan.venue?.id || null, trap: this.trapResult, who: this.challenger };
    const pay = (label, n) => { if (n) { out.rows.push({ label, n }); out.chips += n; } };
    for (const l of this.leaders) l.tired = l === me ? l.tired + 1 : 0;
    run.env.fight = null; run.env.duel = null;
    if (!lost) {
      this.sent++; this.streak++; me.wins++;
      this.stats.sent.push(this.challenger);
      out.rout = t.total >= ROUT * Math.max(1, run.roundScore);
      if (out.rout) { pay('大勝', ROUT_PAY + 2 * this.has('crowd')); this.stats.routs++; }
      const v = this.plan.venue && VENUE_MAP[this.plan.venue.id];
      if (v?.bounty) pay(v.name, v.bounty);
      this._record(out, me);
      this.phase = 'settled'; this.next = this.sent % RULE_EVERY === 0 ? 'rule' : 'call';
    } else {
      this.streak = 0; me.down = true;
      this.stats.fell.push({ id: me.id, by: this.challenger, wave: this.wave });
      out.gap = run.roundScore / Math.max(1, t.total);
      if (!this.standing().length) { this.finish(); out.end = true; this.report = out; return out; }
      pay('其他首領湊的', FALL_PAY);
      const c = this.draw(this.cards.filter((x) => x.type === 'venue').length <= this.cards.filter((x) => x.type === 'trap').length ? 'venue' : 'trap');
      if (c) out.card = (c.type === 'venue' ? VENUE_MAP : TRAP_MAP)[c.id].name;
      run.claimCashout();
      out.shop = shop(run);
      run.leaveShop();
      run._rollAnteBlinds();
      this.climbed++;                // one fight and one shop further than when he arrived
      this.phase = 'settled'; this.next = 'stay';
    }
    this.chips += out.chips;
    this.report = out;
    this.save();
    return out;
  }
  _record(out, me) {
    const m = loadMeta(), was = LEADERS.filter((id) => leaderOpen(id, m)), learnt = formOpen(me.id, 'b', m);
    m.total++; m.sent[this.challenger] = (m.sent[this.challenger] || 0) + 1;
    m.leads[me.id] = (m.leads[me.id] || 0) + 1;
    m.best = Math.max(m.best, this.sent);
    if (this.sent === FULL_ROUND) { m.wins++; out.round = true; }
    saveMeta(m);
    out.report = LEADERS.filter((id) => leaderOpen(id, m) && !was.includes(id));
    out.learnt = !learnt && formOpen(me.id, 'b', m) && formsOf(me.id).length > 1;
  }
  advance() {
    if (this.phase !== 'settled') return;
    const next = this.next; this.next = null;
    if (next === 'stay') { this.sit(); return; }
    if (next === 'rule') { this.offer = this._offerRules(); this.phase = 'rule'; } else this.phase = 'call';
    this.save();
  }
  _offerRules() {
    const staff = this.standing().filter((l) => FACTION_OF[l.id]), f = staff.map((l) => FACTION_OF[l.id]);
    const fits = { staff: staff.length > 0, pact: new Set(f).size < f.length, fallen: this.leaders.some((l) => l.down) };
    const pool = shuffle(HOUSE_RULES.filter((r) => this.has(r.id) < r.max && (!r.need || fits[r.need])).map((r) => r.id));
    const got = pool.slice(0, 3);
    // someone on the floor: the infirmary is on the list at least every other time
    if (pool.includes('medic') && !got.includes('medic') && Math.random() < 0.5) got[2] = 'medic';
    return got;
  }
  takeRule(id, who = null) {
    if (this.phase !== 'rule' || !this.offer.includes(id)) return false;
    this.rules.push(id);
    if (id === 'scout') this.gainTricks(2);
    if (id === 'medic') { const l = this.leaders[who] && this.leaders[who].down ? this.leaders[who] : this.leaders.find((x) => x.down); if (l) { l.down = false; l.tired = 0; } }
    this.offer = null;
    this.phase = 'call';
    this.save();
    return true;
  }
  finish() {
    this.phase = 'over';
    this.rank = rankFor(this.sent);
    const m = loadMeta();
    this.record = this.sent > (m.bestDone || 0);
    m.bestDone = Math.max(m.bestDone || 0, this.sent);
    m.games++; m.best = Math.max(m.best, this.sent);
    saveMeta(m);
    House.clear();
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
  // Why this card (or this leader's ability) would be wasted on this challenger right now (null = it would not)
  dud(card) {
    const i = this.intel(), run = this.run, none = '他現在一張小丑牌都沒有';
    if (card.type === 'lead') {
      const suit = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suit && card.form !== 'c' && i.suits[suit] === 0) return `他的牌組裡沒有${SUIT_INFO[suit].name}`;
      if (card.id === 'plant' && card.form !== 'c' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'mask' && card.form !== 'b' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'magnet' && (card.form === 'b' ? !run.deck.some((c) => c.ed || c.seal) : i.enh === 0)) return '他的牌組裡沒有這種牌';
      if (['frost', 'heart', 'acorn', 'leaf'].includes(card.id) && !run.jokers.length) return none;
      return null;
    }
    if (card.type === 'venue') return card.id === 'locker' && !run.jokers.length ? none : null;
    if (['saw_box', 'auction', 'ghost'].includes(card.id) && !run.jokers.length) return none;
    if (card.id === 'barber' && !run.jokers.some((j) => (j.state?.mult || 0) > 1 || (j.state?.xmult || 1) > 1 || (j.state?.chips || 0) > 1)) return '他還沒有養大的小丑牌';
    if (card.id === 'fortune' && run.handLevels[run.mostPlayedHandId()] <= 1) return '他最常打的牌型還是 Lv.1';
    if (card.id === 'collector' && i.money < 5) return `他身上只有 $${i.money}`;
    return null;
  }
  // Why it bites this challenger right now (null = nothing special)
  counter(card) {
    const i = this.intel(), run = this.run;
    if (card.type === 'lead') {
      const suitOf = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suitOf && i.suits[suitOf] / i.size >= 0.32) return `他有 ${i.suits[suitOf]} 張${SUIT_INFO[suitOf].name}`;
      if (suitOf) return null;
      const top = i.hands[0];
      if (i.total >= 5 && i.topShare >= 0.45 && ['eye', 'arm'].includes(card.id)) return `他 ${Math.round(i.topShare * 100)}% 都打${top.name}`;
      if (i.total >= 5 && i.topShare < 0.4 && card.id === 'mouth') return '他的牌型很雜';
      if (card.id === 'magnet' && i.enh >= 6) return `他有 ${i.enh} 張增強牌`;
      if (['frost', 'heart'].includes(card.id) && run.jokers.length && run.jokers.length <= 3) return `他只靠 ${run.jokers.length} 張小丑`;
      if (card.id === 'tooth' && i.money <= 4) return '他付不出錢';
      if (card.id === 'plant' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (['water', 'manacle'].includes(card.id) && ['straight', 'flush'].includes(top?.id)) return `他靠${top.name}，最怕手牌少`;
      if (card.id === 'flint' && top && top.lv >= 4) return `${top.name}已經 Lv.${top.lv}`;
      return null;
    }
    if (card.type === 'trap') {
      const p = this.baitOdds(card.id), d = TRAP_MAP[card.id];
      if (card.id === 'dye_vat' && this.challenger === 'checkered') return '他全靠兩種花色';
      if (card.id === 'medusa' && i.faces === 0) return null;
      if (card.id === 'medusa' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (card.id === 'collector' && i.money >= 20) return `他身上有 $${i.money}`;
      if (card.id === 'barber' && run.jokers.some((j) => (j.state?.mult || 0) >= 8 || (j.state?.xmult || 1) >= 1.8 || (j.state?.chips || 0) >= 60)) return '他有養大的小丑牌';
      return !d.forced && p >= 0.7 && !this.dud(card) ? '他很容易上鉤' : null;
    }
    const v = VENUE_MAP[card.id];
    if (v.fx.repeatMul && i.total >= 5 && i.topShare >= 0.5) return `他 ${Math.round(i.topShare * 100)}% 都打${i.hands[0].name}`;
    if (v.fx.lockLeft && run.jokers.length && run.jokers.length <= 3) return `他只靠 ${run.jokers.length} 張小丑`;
    if (v.fx.storm && Object.values(i.suits).filter((n) => n > 0).length === 2) return '他只有兩種花色';
    if (v.fx.toll && i.money <= 4) return '他付不出錢';
    return null;
  }

  // ----- The crystal ball: play the coming fight out many times on copies, no tricks -----
  copy() { // everything a duel can change, twice; nothing of it is saved
    return Object.assign(Object.create(House.prototype), this, {
      run: cloneRun(this.run), table: null, tricks: [], leaders: this.leaders.map((l) => ({ ...l })), mods: { mine: 0, last: 1 }, stats: { ...this.stats }, save() {},
    });
  }
  sample(n = 8) {
    const h = this.copy();
    h.open(); h.trapDone(); h.startDuel();
    return h.playOn(n);
  }
  // Both sides play the rest of this duel by themselves.
  playOn(n = 8) {
    let guard = 300;
    while (this.turn !== 'over' && guard-- > 0) {
      if (this.turn === 'me') {
        const a = advise(this.table, n), u = a.cards.map((c) => c.uid);
        if (a.type === 'discard') this.toss(u); else if (!this.play(u)) break;
      } else {
        const r = this.act(this.think());
        if (r.type === 'play' && r.plan) this.finishHand(r.plan); else if (this.run.phase !== 'play') this._next();
      }
    }
    const run = this.run;
    return { won: !(run.phase === 'cashout' || run.roundScore >= this.table.total), me: this.table.total, foe: run.roundScore };
  }
  async foresee(n = 24, tick = null, wait = null) {
    let won = 0, me = [], foe = [];
    for (let i = 0; i < n; i++) {
      const r = this.sample();
      if (r.won) won++;
      me.push(r.me); foe.push(r.foe);
      if (tick) tick((i + 1) / n);
      if (wait) await wait();
    }
    const mid = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
    return { win: won / n, n, me: mid(me), foe: mid(foe) };
  }
}

// He does not know how far you will get. Until your last hand is down he reckons with a good deal more than it looks like.
function foeThinks(run, t) {
  const real = run.targetScore;
  if (!t.done()) run.targetScore = Math.round(Math.max(real * 1.25, run.roundScore * 1.8));
  const a = decide(run);
  run.targetScore = real;
  return a;
}

// What this challenger usually scores in one whole plain fight right now: the median of a few played out on copies.
export function weigh(run, n = 15) { const g = weighing(run, n); for (;;) { const r = g.next(); if (r.done) return r.value; } }
export function* weighing(run, n = 15) {
  const got = [];
  for (let i = 0; i < n; i++) {
    const c = cloneRun(run);
    c.env.fight = null; c.env.duel = null;
    c.blindIdx = 0; c.phase = 'blinds';
    arrange(c); c.selectBlind(); useTarots(c);
    c.targetScore = 1e15;
    playOut(c);
    got.push(c.roundScore);
    yield;
  }
  return Math.max(60, got.sort((a, b) => a - b)[Math.floor(n / 2)]);
}

// Play the current fight to its end. True if they get past.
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
export { jokerWorth, bestJoker, cloneRun, strip, cardName, nice };
