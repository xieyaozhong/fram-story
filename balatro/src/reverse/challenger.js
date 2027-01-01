// The one who has come up: the main game's engine playing by itself, with your arrangements bolted on.
// No DOM in here, so whole nights can be played headless.
import { BalatroRun, disableMetaWrites } from '../engine.js';
import { SUITS, SUIT_INFO, HANDS, HAND_ORDER, RANK_LABEL, JOKER_MAP, VOUCHERS, BUILD_MAP, getAnteBase } from '../data.js';
import { cardHasSuit, isStone } from '../poker.js';
import { BANNED_JOKERS, BANNED_VOUCHERS } from './data.js';
import { decide, shop, useTarots, arrange, bestJoker, jokerWorth, cloneRun, relink } from './ai.js';

// This page plays the engine as somebody else: the visitor's own save and records are never touched.
disableMetaWrites();
BalatroRun.clearSave = () => {};

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const cardName = (c) => (isStone(c) ? '石頭牌' : `${SUIT_INFO[c.suit].symbol}${RANK_LABEL[c.rank]}`);

export class Challenger extends BalatroRun {
  static create(def) {
    const run = new Challenger(def.id);
    run.testMode = true;
    run.env = { style: def.style, fx: {}, auras: [], kit: {}, guest: {}, hands: 0, fight: null };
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
  get classic() { return true; } // what the main game's second season added is not for them
  stageRuleId() { return null; }
  _rollEvent() { this.pendingEvent = null; }
  _rollAnteBlinds() {
    let t = getAnteBase(Math.min(12, this.ante)); // past the twelfth floor he still climbs the steep stairs of the old tower
    for (let a = 13; a <= this.ante; a++) t *= 7 + 1.1 * (a - 13);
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
        .filter((j) => j && !owned.has(j.id) && !BANNED_JOKERS.includes(j.id) && j.rarity !== 'legendary' && !j.hiddenUntil && !j.s2);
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
    if (e?.fight) { n += e.fx.handSize || 0; if (this.has('bell')) n -= 1; }
    return Math.max(4, n);
  }
  getMaxDiscards() {
    const e = this.env; let n = super.getMaxDiscards();
    if (e?.fight) { n += (e.fx.discards || 0) + (e.guest?.moreD || 0); if (this.has('bell')) n -= 1; }
    return Math.max(0, n);
  }
  getMaxHands() {
    const n = super.getMaxHands();
    const e = this.env;
    return Math.max(1, e?.fight ? n + (e.hands || 0) + (e.guest?.more || 0) - (e.kit.clock ? 1 : 0) : n);
  }
  isJokerDisabled(j) { const f = this.env?.fight; if (f && this.env.guest?.proof) return false; return super.isJokerDisabled(j) || !!(j && f && (f.frozen.includes(j.uid) || f.chill.includes(j.uid) || f.beats.some((b) => b.left > 0 && b.uid === j.uid))); }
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
    e.fight = { frozen: [], chill: [], beats: [], suits: [], wet: [], dull: false, awe: 0, siphon: false, sealed: false, tricks: [] };
    this.currentBlind = this.anteBlinds[this.blindIdx];
    super.selectBlind();
    const freeze = (j, why) => { if (j) { e.fight.frozen.push(j.uid); notes.push(`${why}【${JOKER_MAP[j.id].name}】不能發動`); } };
    if (e.fx.lockLeft) freeze(this.jokers[0], '寄物櫃：');
    if (e.haunted) freeze(this.jokers.find((j) => j.uid === e.haunted), '幽靈附身：');
    for (let i = 0; i < (e.benched || 0); i++) freeze(pick(this.jokers.filter((j) => !this.isJokerDisabled(j))), '上不了場：');
    const still = (n, why, top = null, left = 2) => { // out of action until so many hands have been played
      const got = top ? [top] : shuffle(this.jokers.filter((x) => !this.isJokerDisabled(x))).slice(0, n);
      for (const j of got) e.fight.beats.push({ uid: j.uid, left });
      if (got.length) notes.push(`${why}${got.map((j) => `【${JOKER_MAP[j.id].name}】`).join('')}${left > 1 ? '兩手之內' : '第一手'}不能發動`);
    };
    if (e.kit.iron && bestJoker(this)) still(1, '釜底抽薪：', bestJoker(this));
    if (e.auras.includes('heart')) still(1, '心跳：');
    if (e.kit.icebox) still(e.kit.icebox, '冰窖：', null, 1);
    if (e.fx.storm) {
      const has = shuffle(SUITS.filter((x) => this.deck.some((c) => cardHasSuit(c, x))));
      const gone = has.slice(0, Math.max(1, Math.min(e.fx.storm, has.length - 1)));
      e.fight.suits.push(...gone);
      notes.push(`颱風夜：${gone.map((s) => `${SUIT_INFO[s].name} ${SUIT_INFO[s].symbol}`).join('、')} 被颳走，不算分`);
    }
    if (e.guest?.loose) { this._disableBoss(); notes.push('他不吃這一套：首領的干擾對他沒有用'); }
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
    if (e.kit.hypno && nth === 1) { k *= 1 - e.kit.hypno; why.push('催眠鐘：還沒醒'); }
    if (e.guest?.mul) k *= e.guest.mul;                       // what he is known for, and how his evening went: no words needed
    if (e.mood) k *= e.mood;
    if (e.kit.bump) k *= 1 - e.kit.bump;
    if (e.decay && nth > 1) { k *= Math.max(0.1, 1 - e.decay * (nth - 1)); why.push('高利貸：利滾利'); }
    if (e.fight.dull) { k *= 0.4; e.fight.dull = false; why.push('熱氣：牌面起霧'); }
    if (e.fight.awe) { k *= e.fight.awe; why.push('好戲在後：他看呆了'); }
    const full = plan.handTotal * k;
    if (fx.tax) { k *= 1 - fx.tax; plan.tax = Math.round(full * fx.tax); why.push('稅務窗口：抽稅'); }
    e.fight.chill = [];
    for (const b of e.fight.beats) b.left--;
    if (k !== 1 && plan.handTotal > 0) {
      const now = Math.round(plan.handTotal * k);
      this.roundScore += now - plan.handTotal;
      plan.cut = plan.handTotal - now;
      plan.handTotal = now;
      if (why.length) plan.events.push({ kind: 'banner', text: `${why.join('、')}（得分 ×${+k.toFixed(2)}）` });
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

// He does not know how far you will get. Until your last hand is down he reckons with a good deal more than it looks like.
export function foeThinks(run, t) {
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
export { decide, shop, useTarots, arrange, bestJoker, jokerWorth, cloneRun };
