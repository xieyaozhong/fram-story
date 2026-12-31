// Your side of the table: a hand dealt from your own shoe, four hands and three discards. No Jokers:
// chips × mult as any first-day player would score them, times your own multiplier.
// No DOM in here. Everything on a Table is plain data, so a fight can be saved between two moves.
import { HANDS, HAND_ORDER, RANK_CHIPS, SUITS, RANKS } from '../data.js';
import { RULES, ORD, DICE, isSuit, isFace, atLast } from './leaders.js';

export const HAND_SIZE = 8, HANDS_PER_FIGHT = 4, DISCARDS = 3;
const shuffle = (a, rnd = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const die = () => 1 + Math.floor(Math.random() * 6);

// ===== The shoe: fifty-two cards to begin with, yours to work on =====
// What a worked-on card does for the dealer. (The names and looks are the main game's; the effects are the house's own.)
export const MARKS = {
  mult:  { name: '倍率牌', add: 0.1, desc: '計分時，倍率 +10%' },
  glass: { name: '玻璃牌', x: 1.25, desc: '計分時，倍率 ×1.25；打完有 1/5 機率碎掉' },
  steel: { name: '鋼鐵牌', held: 0.12, desc: '留在手上時，倍率 +12%' },
  lucky: { name: '幸運牌', desc: '計分時，1/4 機率倍率 +50%，1/10 機率拿 3 枚黑籌碼' },
  wild:  { name: '萬能牌', desc: '四種花色都算' },
  gold:  { name: '黃金牌', desc: '打完一場還留在手上，就拿 2 枚黑籌碼' },
};
export const STAMPS = {
  red:    { name: '紅蠟封', desc: '計分時，籌碼和加成都再算 1 次' },
  blue:   { name: '藍蠟封', desc: '計分時，凍住他隨機 1 張小丑牌，直到他打完下一手' },
  purple: { name: '紫蠟封', desc: '被你棄掉時，拿 1 張暗手' },
  gold:   { name: '金蠟封', desc: '計分時，拿 1 枚黑籌碼' },
};
export const GLASS_BREAK = 0.2, LUCKY = 0.25, LUCKY_ADD = 0.5, LUCKY_PAY = 0.1, LUCKY_CHIPS = 3, GOLD_PAY = 2;
export const newShoe = () => SUITS.flatMap((s) => RANKS.map((r) => ({ uid: `h${s}${r}`, suit: s, rank: r, enh: null, ed: null, seal: null })));
export const marked = (c) => !!(c.enh || c.seal);

// ===== What one to five cards make =====
// The same answers as poker.js, but quick enough to try thousands of hands.
const cnt = new Int8Array(15);
export function quick(cards) {
  const k = cards.length;
  let hi = 0, lo = 99, sum = 0, flush = k === 5, suit = null;
  for (const c of cards) {
    cnt[c.rank]++; sum += c.rank; if (c.rank > hi) hi = c.rank; if (c.rank < lo) lo = c.rank;
    if (c.enh !== 'wild' && !c.any) { if (suit === null) suit = c.suit; else if (suit !== c.suit) flush = false; }
  }
  let a = 0, b = 0, ra = 0, rb = 0;
  for (const c of cards) {
    const n = cnt[c.rank];
    if (!n) continue;
    cnt[c.rank] = 0;
    if (n > a || (n === a && c.rank > ra)) { b = a; rb = ra; a = n; ra = c.rank; } else if (n > b || (n === b && c.rank > rb)) { b = n; rb = c.rank; }
  }
  const straight = k === 5 && a === 1 && (hi - lo === 4 || (hi === 14 && lo === 2 && sum === 28));
  let type, all = false, r1 = ra, r2 = 0, n = a;
  if (flush && straight) { type = 'straight_flush'; all = true; } else if (a >= 4) type = 'four_of_a_kind';
  else if (a === 3 && b === 2) { type = 'full_house'; all = true; } else if (flush) { type = 'flush'; all = true; }
  else if (straight) { type = 'straight'; all = true; } else if (a === 3) type = 'three_of_a_kind';
  else if (a === 2 && b === 2) { type = 'two_pair'; r2 = rb; n = 4; } else if (a === 2) type = 'pair'; else type = 'high_card';
  if (all) n = 5;
  return { type, ord: ORD[type], all, r1, r2, n };
}
const hits = (x, c) => x.all || c.rank === x.r1 || c.rank === x.r2;
export function rawChips(cards, x) { // plain cards, nothing done to them
  let s = HANDS[x.type].chips;
  for (const c of cards) if (hits(x, c)) s += RANK_CHIPS[c.rank];
  return s;
}
export const TYPES = HAND_ORDER.filter((h) => h in ORD);
// Practice at one hand type (星球牌): what every level after the first adds to your multiplier when you play it
export const TRAIN = { high_card: 0.25, pair: 0.2, two_pair: 0.2, three_of_a_kind: 0.28, straight: 0.35, flush: 0.32, full_house: 0.35, four_of_a_kind: 0.45, straight_flush: 0.7 };

// ===== What your school and your cards add, as { id, on, v }: v times one of these (or, with x: true, the multiplier times v that often) =====
const WHEN = { // only asks how the fight stands
  trick: (t) => t.tricks, block: (t) => t.blocked, shed: (t) => t.shed, behind: (t) => +(t.total < t.foe),
  first: (t) => +(t.n === 1), late: (t) => +(t.n >= 3), last: (t) => +atLast(t), recall: (t) => (atLast(t) ? new Set(t.types).size : 0),
  sly: (t) => +t.sly, spring: (t) => t.sprung, kept: (t) => t.discardsLeft, empty: (t) => +(t.discardsLeft === 0), nth: (t) => t.n - 1,
  mess: (t) => t.foeShed, roll: (t) => t.roll, fifth: (t) => +((t.past + t.n) % 5 === 0), stash: (t) => t.stash,
};
export const DRILL_CAP = 12;
const PAIRED = { pair: 1, two_pair: 1, three_of_a_kind: 1, full_house: 1, four_of_a_kind: 1 }, THREE = { three_of_a_kind: 1, full_house: 1, four_of_a_kind: 1 };
const TYPED = { // …and which hand is being played
  drill: (t, type) => Math.min(DRILL_CAP, t.seen[type] || 0), again: (t, type) => +t.types.includes(type), fav: (t, type) => +(t.fav === type), echo: (t, type) => +(t.foeType === type),
  pairs: (t, type) => PAIRED[type] || 0, three: (t, type) => THREE[type] || 0, run: (t, type) => +(type === 'straight' || type === 'straight_flush'), suited: (t, type) => +(type === 'flush' || type === 'straight_flush'),
};
const EACH = { // …for every card that scores
  H: (c) => +isSuit(c, 'H'), S: (c) => +isSuit(c, 'S'), D: (c) => +isSuit(c, 'D'), C: (c) => +isSuit(c, 'C'), face: (c) => +isFace(c), low: (c) => +(c.rank <= 5), star: (c, t) => +(c.rank === t.star), mark: (c) => +marked(c),
};
const HOLD = { king: (c) => +(c.rank === 13) }; // …for every card that stays in your hand
const SHAPE = { few: (n) => +(n <= 3) };        // …by how many cards go down
const COUNT = { bow: (t) => +atLast(t) };       // …times the cards that score, when this says so
export const knows = (on) => !!(WHEN[on] || TYPED[on] || EACH[on] || HOLD[on] || SHAPE[on] || COUNT[on]);

export function favourite(count) { // the hand type played most often tonight; the bigger one if two are level
  let best = null;
  for (const h of TYPES) if (count[h] && (!best || count[h] > count[best] || (count[h] === count[best] && ORD[h] > ORD[best]))) best = h;
  return best;
}

const Q = Symbol('worth'); // what a card is good for in this fight, worked out once
// What some special guests do to your hands (guests.js)
const GUEST = {
  once: (t, x) => (t.types.includes(x.type) ? 0.5 : 1), slow: (t) => (t.n === 1 ? 0.5 : 1), damp: (t) => (atLast(t) ? 0.5 : 1),
};

export class Table {
  // Your own multiplier for a hand is base × (1 + add + what the hand itself adds) × mults × the leaders' rules × boosts.
  // base: the stake times what the leader was born with; add, mults: everything that is settled before the first card.
  constructor({ leader, second = null, base = 1, add = 0, mults = [], kit = [], lastX = 1, size = HAND_SIZE, opening = 0, more = 0, hands = HANDS_PER_FIGHT, discards = DISCARDS,
    purse = 0, seen = {}, count = {}, levels = {}, deep = false, shoe = null, star = 0, past = 0, goat = 0, nonstop = false, faceless = false, guest = [], off = null, fog = 0, stash = 0 }) {
    Object.assign(this, { leader, second, base, add, mults, kit, lastX, size, more, handsLeft: hands, discardsLeft: discards, purse, seen: { ...seen }, count: { ...count }, levels: { ...levels }, deep, star, past, goat, nonstop, faceless, guest, off, fog, stash });
    this.total = 0; this.foe = 0; this.foeType = null; this.foeShed = 0; this.down = 0; this.blocked = 0; // what the rules may ask about the other side
    this.n = 1; this.last = null; this.types = []; this.log = [];
    this.shed = 0; this.fed = 0; this.tricks = 0; this.fresh = true; this.sly = false; this.sprung = 0;
    this.boosts = [];                       // waiting for the next hand: [{ label, k }]
    this.sort = 'rank';
    this.draw = shuffle((shoe || newShoe()).map((c) => ({ ...c })));
    for (const c of this.draw) this.dress(c);
    this.hand = [];
    this.tune(); this.fill(opening);
  }
  static revive(d) { const t = Object.assign(Object.create(Table.prototype), d); for (const c of [...t.draw, ...t.hand]) t.weigh(c); return t; }
  dress(c) { // what tonight's legend and tonight's guest make of a card
    if (this.faceless) { c.face = true; if (c.rank >= 11 && c.rank <= 13) c.any = true; }
    if (this.off && this.off.some((o) => (o === 'face' ? isFace(c) : isSuit(c, o)))) c.off = true;
    this.weigh(c);
  }
  weigh(c) {
    const q = { r: c.rank, base: RANK_CHIPS[c.rank], c: 0, s0: 0, x0: 1, s: 0, x: 1, h: 0, hx: 1 };
    if (!c.off) {
      const m = MARKS[c.enh] || {}, times = c.seal === 'red' ? 2 : 1;
      q.s0 = m.add || 0; q.x0 = m.x || 1; q.h = m.held || 0;
      for (const e of this.kit) {
        if (EACH[e.on]) q.s0 += e.v * EACH[e.on](c, this);
        else if (HOLD[e.on]) { const n = HOLD[e.on](c, this); if (n) { if (e.x) q.hx *= e.v; else q.h += e.v; } }
      }
      q.c = q.base * times; q.s = q.s0 * times; q.x = q.x0 ** times;
    } else q.base = 0;
    c[Q] = q;
  }
  get power() { return this.base * Math.max(0.2, 1 + this.add) * this.mults.reduce((k, m) => k * m.k, 1); }
  rules() { return this.second ? [RULES[this.leader], RULES[this.second]] : [RULES[this.leader]]; }
  uses(id) { return this.leader === id || this.second === id; }
  get tax() { return this.rules().reduce((n, r) => n + (r.tax || 0), 0); }
  get toll() { return this.rules().reduce((n, r) => n + (r.toll || 0), 0); }
  // The part that depends on the hand type changes only when a hand has been played, by you or by him
  tune() {
    this.fav = favourite(this.count);
    this.typed = {};
    for (const h of TYPES) {
      let n = TRAIN[h] * ((this.levels[h] || 1) - 1);
      for (const e of this.kit) if (TYPED[e.on]) n += e.v * TYPED[e.on](this, h);
      if (n) this.typed[h] = n;
    }
  }
  fill(extra = 0) {
    while (this.hand.length < this.size + extra && this.draw.length) { const c = this.draw.pop(); if (this.fog && Math.random() < this.fog) c.dark = true; this.hand.push(c); }
    this.arrange();
    this.roll = Math.random();
    if (this.uses('bell')) this.bell = this.hand.length ? this.hand[Math.floor(Math.random() * this.hand.length)].uid : null;
    if (this.uses('craps')) this.die = die();
  }
  arrange(by = this.sort) {
    this.sort = by;
    const s = (c) => (c.dark ? 9 : SUITS.indexOf(c.suit)), r = (c) => (c.dark ? 0 : c.rank);
    this.hand.sort(by === 'suit' ? (a, b) => s(a) - s(b) || r(b) - r(a) : (a, b) => r(b) - r(a) || s(a) - s(b));
  }
  done() { return this.handsLeft <= 0 || !this.hand.length; }
  cardsOf(uids) { return this.hand.filter((c) => uids.includes(c.uid)); }
  short(n) { return this.guest.includes('five') && n < Math.min(5, this.hand.length); } // he wants to see five cards every time

  // Everything about a hand that does not depend on which cards go down
  frame() {
    const f = { a: 1 + this.add, k: this.base, few: 0, num: 0, h: 0, hx: 1 };
    for (const m of this.mults) f.k *= m.k;
    for (const e of this.kit) {
      if (WHEN[e.on]) { const n = WHEN[e.on](this); if (n) { if (e.x) f.k *= e.v ** n; else f.a += e.v * n; } }
      else if (SHAPE[e.on]) f.few += e.v;
      else if (COUNT[e.on]) f.num += e.v * COUNT[e.on](this);
    }
    if (atLast(this)) f.k *= this.lastX;
    for (const b of this.boosts) f.k *= b.k;
    for (const c of this.hand) { f.h += c[Q].h; f.hx *= c[Q].hx; }
    return f;
  }
  worth(cards, x = quick(cards), f = this.frame()) {
    let a = f.a + (this.typed[x.type] || 0) + f.h, k = f.k * f.hx, chips = HANDS[x.type].chips, top = null;
    if (cards.length <= 3) a += f.few;
    if (f.num) a += f.num * x.n;
    for (const c of cards) {
      const q = c[Q];
      a -= q.h; if (q.hx !== 1) k /= q.hx;
      if (x.all || c.rank === x.r1 || c.rank === x.r2) { chips += q.c; a += q.s; if (q.x !== 1) k *= q.x; if (!top || q.r > top.r) top = q; }
    }
    if (this.goat && top) { chips += this.goat * (top.c ? top.base : 0); a += this.goat * top.s0; if (top.x0 !== 1) k *= top.x0 ** this.goat; }
    k *= RULES[this.leader].k(this, cards, x);
    if (this.second) k *= RULES[this.second].k(this, cards, x);
    for (const g of this.guest) if (GUEST[g]) k *= GUEST[g](this, x);
    return chips * HANDS[x.type].mult * k * Math.max(0.2, a);
  }
  // The same, one by one, for showing: what adds to the multiplier, then what it is taken times. Idle ones are left out.
  // cards: the hand in question; without them, only what already holds whatever is played.
  adds(x, cards = null) {
    const out = [], put = (id, v) => { if (Math.abs(v) > 1e-6) out.push({ id, v }); };
    const scoring = cards ? cards.filter((c) => hits(x, c) && !c.off) : [], times = (c) => (c.seal === 'red' ? 2 : 1);
    const top = this.goat && scoring.length ? [...cards.filter((c) => hits(x, c))].sort((a, b) => b.rank - a.rank)[0] : null, again = (c) => times(c) + (c === top ? this.goat : 0);
    const stay = this.hand.filter((c) => !c.off && !(cards || []).includes(c));
    if (x.type in TRAIN) put('%train', TRAIN[x.type] * ((this.levels[x.type] || 1) - 1));
    if (cards) put('%mult', scoring.reduce((n, c) => n + (MARKS[c.enh]?.add || 0) * again(c), 0));
    put('%steel', stay.reduce((n, c) => n + (MARKS[c.enh]?.held || 0), 0));
    for (const e of this.kit) {
      if (e.x) continue;
      if (WHEN[e.on]) put(e.id, e.v * WHEN[e.on](this));
      else if (TYPED[e.on]) put(e.id, e.v * TYPED[e.on](this, x.type));
      else if (HOLD[e.on]) put(e.id, e.v * stay.reduce((n, c) => n + HOLD[e.on](c, this), 0));
      else if (!cards) continue;
      else if (EACH[e.on]) put(e.id, e.v * scoring.reduce((n, c) => n + EACH[e.on](c, this) * again(c), 0));
      else if (SHAPE[e.on]) put(e.id, e.v * SHAPE[e.on](cards.length));
      else if (COUNT[e.on]) put(e.id, e.v * COUNT[e.on](this) * x.n);
    }
    return out;
  }
  parts(cards, x = quick(cards)) {
    const out = [], add = (label, k, id) => { if (Math.abs(k - 1) > 1e-6) out.push(id ? { label, k, id } : { label, k }); };
    const scoring = cards.filter((c) => hits(x, c) && !c.off), stay = this.hand.filter((c) => !c.off && !cards.includes(c)), glass = scoring.filter((c) => c.enh === 'glass');
    const top = [...cards.filter((c) => hits(x, c))].sort((a, b) => b.rank - a.rank)[0];
    for (const m of this.mults) add('kit', m.k, m.id);
    add('玻璃牌', MARKS.glass.x ** glass.reduce((n, c) => n + (c.seal === 'red' ? 2 : 1) + (c === top ? this.goat : 0), 0));
    for (const e of this.kit) if (e.x) { const n = WHEN[e.on] ? WHEN[e.on](this) : HOLD[e.on] ? stay.reduce((s, c) => s + HOLD[e.on](c, this), 0) : 0; if (n) add('kit', e.v ** n, e.id); }
    add('rule', RULES[this.leader].k(this, cards, x), this.leader);
    if (this.second) add('rule', RULES[this.second].k(this, cards, x), this.second);
    if (atLast(this)) add('詛咒籌碼', this.lastX);
    for (const b of this.boosts) add(b.label, b.k);
    for (const g of this.guest) if (GUEST[g]) add('guest', GUEST[g](this, x), g);
    return out;
  }
  chipsOf(cards, x) {
    const top = this.goat ? [...cards.filter((c) => hits(x, c))].sort((a, b) => b.rank - a.rank)[0] : null;
    return HANDS[x.type].chips + cards.reduce((n, c) => n + (hits(x, c) ? c[Q].c + (c === top && !c.off ? this.goat * c[Q].base : 0) : 0), 0);
  }
  // What the picked cards would score, without playing them. A lucky card is left to luck.
  preview(uids) {
    const cards = this.cardsOf(uids);
    if (!cards.length || cards.length > 5 || this.short(cards.length)) return null;
    const x = quick(cards);
    return { cards, x, chips: this.chipsOf(cards, x), mult: HANDS[x.type].mult, base: this.base, add: this.add, adds: this.adds(x, cards), parts: this.parts(cards, x), total: Math.round(this.worth(cards, x)), lucky: cards.some((c) => c.enh === 'lucky' && !c.off && hits(x, c)), dark: cards.some((c) => c.dark) };
  }
  play(uids) {
    const p = this.handsLeft > 0 ? this.preview(uids) : null;
    if (!p) return null;
    const type = p.x.type, top = p.cards.filter((c) => hits(p.x, c)).sort((a, b) => b.rank - a.rank)[0];
    const on = p.cards.filter((c) => hits(p.x, c)), live = on.filter((c) => !c.off), times = (c) => (c.seal === 'red' ? 2 : 1) + (c === top ? this.goat : 0);
    p.scoring = on.map((c) => c.uid);
    p.count = Object.fromEntries(live.map((c) => [c.uid, times(c)])); // how often each one counts
    p.start = HANDS[type].chips;
    p.pay = 0; p.broken = []; p.chill = 0; p.lucked = 0;
    for (const c of live) for (let i = 0; i < times(c); i++) {
      if (c.enh === 'lucky') { if (Math.random() < LUCKY) p.lucked += LUCKY_ADD; if (Math.random() < LUCKY_PAY) p.pay += LUCKY_CHIPS; }
      if (c.seal === 'gold') p.pay += 1;
      if (c.seal === 'blue') p.chill += 1;
    }
    for (const c of live) if (c.enh === 'glass' && Math.random() < GLASS_BREAK) p.broken.push(c.uid);
    if (p.lucked) { p.adds.push({ id: '%lucky', v: p.lucked }); const f = this.frame(); f.a += p.lucked; p.total = Math.round(this.worth(p.cards, p.x, f)); }
    p.paid = Math.min(this.toll, this.purse);
    this.purse += p.pay - p.paid;
    this.total += p.total;
    this.hand = this.hand.filter((c) => !p.cards.includes(c));
    this.handsLeft--; this.n++;
    this.last = { type, count: p.cards.length };
    this.types.push(type);
    this.log.push({ type, total: p.total });
    this.count[type] = (this.count[type] || 0) + 1;
    for (const h of TYPES) if (h === type || (this.deep && ORD[h] < ORD[type])) this.seen[h] = (this.seen[h] || 0) + 1;
    this.boosts = []; this.fresh = true; this.sly = false; this.sprung = 0;
    this.tune(); if (this.handsLeft > 0) this.fill(this.more); // more: cards dealt on top of a full hand, whenever a new one is dealt
    return p;
  }
  canToss(uids) { return this.discardsLeft > 0 && this.handsLeft > 0 && uids.length >= 1 && uids.length <= 5; }
  toss(uids) {
    if (!this.canToss(uids)) return null;
    const cards = this.cardsOf(uids);
    this.discardsLeft--;
    this.shed += cards.length;
    this.fed += cards.filter(isFace).length;
    this.fresh = false; this.sprung++;
    this.hand = this.hand.filter((c) => !cards.includes(c));
    this.fill();
    return cards;
  }
}

// ===== Playing by itself: for the balance runs, the hint, and leaders left to play their own hand =====
const combos = new Map();
function picks(n) {
  if (!combos.has(n)) {
    const out = [];
    const rec = (from, cur) => { if (cur.length) out.push([...cur]); if (cur.length === 5) return; for (let i = from; i < n; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); } };
    rec(0, []); combos.set(n, out);
  }
  return combos.get(n);
}
const lit = (t) => { const l = t.fog ? t.hand.filter((c) => !c.dark) : t.hand; return l.length ? l : t.hand; }; // what lies face down is anybody's guess
export function bestHand(t) {
  let best = null, v = -1;
  const h = lit(t), f = t.frame(), five = t.guest.includes('five') ? Math.min(5, t.hand.length) : 0;
  for (const idx of picks(Math.min(10, h.length))) {
    if (idx.length < five && h.length >= five) continue;
    const cards = idx.map((i) => h[i]), w = t.worth(cards, undefined, f);
    if (w > v) { v = w; best = cards; }
  }
  if (five && best && best.length < five) best = [...best, ...t.hand.filter((c) => !best.includes(c))].slice(0, five);
  return { cards: best || [], v: Math.max(0, v) };
}
// Cards that score nothing still make room for new ones: along go the smallest idle ones, as long as that costs nothing.
function filled(t, got) {
  if (!got.cards.length) return got;
  const x = quick(got.cards), core = got.cards.filter((c) => hits(x, c)), f = t.frame();
  const tie = got.v * (1 - 1e-9);
  let out = !t.short(core.length) && t.worth(core, undefined, f) >= tie ? core : got.cards;
  if (t.handsLeft > 1) for (const c of lit(t).filter((o) => !out.includes(o)).sort((a, b) => a.rank - b.rank)) {
    if (out.length >= 5) break;
    if (marked(c) || t.hand.filter((o) => o.rank === c.rank).length > 1) continue; // half of a pair is worth keeping
    const next = [...out, c];
    if (t.worth(next, undefined, f) >= tie) out = next;
  }
  return { cards: out, v: got.v };
}
// Ways of throwing cards away worth thinking about: keep the makings of a flush, a straight, sets of a kind, big cards
function tosses(t) {
  const h = lit(t), seen = new Set(), out = [];
  const keep = (k) => {
    const go = t.hand.filter((c) => !k.includes(c)).sort((a, b) => a.rank - b.rank || +marked(a) - +marked(b)).slice(0, 5);
    const key = go.map((c) => c.uid).sort().join();
    if (go.length && !seen.has(key)) { seen.add(key); out.push(go); }
  };
  const by = (f) => { const m = {}; for (const c of h) (m[f(c)] = m[f(c)] || []).push(c); return Object.values(m); };
  for (const s of SUITS) { const g = h.filter((c) => isSuit(c, s)); if (g.length >= 3) keep(g); }
  const ranks = by((c) => c.rank).sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
  const sets = ranks.filter((g) => g.length >= 2);
  if (sets.length) { keep(sets.flat()); keep(sets[0]); }
  let run = null;
  for (let lo = 1; lo <= 10; lo++) {
    const w = ranks.map((g) => g[0]).filter((c) => (c.rank >= lo && c.rank <= lo + 4) || (lo === 1 && c.rank === 14));
    if (w.length >= 4 || (w.length === 3 && !run)) { if (!run || w.length > run.length) run = w; }
  }
  if (run) keep(run);
  keep(h.filter((c) => c.rank >= 11).slice(0, 5));
  const held = h.filter((c) => c[Q].h || c[Q].hx !== 1); // worth more in the hand than on the table
  if (held.length && sets.length) keep([...new Set([...held, ...sets[0]])]);
  return out;
}
const as = (t, o) => Object.assign(Object.create(Table.prototype), t, o);
// When the last hand counts for much more than this one, the best cards may be worth keeping for it.
const PLAIN = 205;                          // what one plain hand usually comes to, before any multiplier
function holdBack(t, now) {
  if (t.handsLeft < 2 || !now.cards.length || t.nonstop) return null;
  const x = quick(now.cards), raw = rawChips(now.cards, x) * HANDS[x.type].mult;
  const later = as(t, { handsLeft: 1, n: t.n + t.handsLeft - 1, boosts: [], sly: false, sprung: 0 }).worth(now.cards, x);
  if (raw < PLAIN * 1.15 || later < now.v * 1.2) return null;
  const small = bestHand(as(t, { hand: t.hand.filter((c) => !now.cards.includes(c)) }));
  if (!small.cards.length || t.short(small.cards.length)) return null;
  const lost = (now.v - small.v) * (1 + 0.8 * (t.handsLeft - 2)), won = later * (1 - PLAIN / raw);
  return won > lost ? { type: 'play', cards: filled(as(t, { hand: t.hand.filter((c) => !now.cards.includes(c)) }), small).cards, v: small.v, hold: true } : null;
}
// One move. n: how many draws to imagine for each way of discarding; eager: how readily discards are spent.
export function advise(t, n = 14, eager = 1) {
  const now = bestHand(t), hold = holdBack(t, now);
  if (hold) return hold;
  if (t.discardsLeft > 0 && t.draw.length) {
    let top = null, v = 0;
    for (const go of tosses(t)) {
      const rest = t.hand.filter((c) => !go.includes(c)), need = Math.min(t.size - rest.length, t.draw.length);
      const s = as(t, { discardsLeft: t.discardsLeft - 1, shed: t.shed + go.length, fed: t.fed + go.filter(isFace).length, fresh: false, sprung: t.sprung + 1 });
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const got = [], pool = t.draw, m = pool.length;
        while (got.length < need) { const c = pool[Math.floor(Math.random() * m)]; if (!got.includes(c)) got.push(c); }
        s.hand = rest.concat(got);
        if (t.uses('craps')) s.die = die();
        if (t.uses('bell')) s.bell = s.hand[Math.floor(Math.random() * s.hand.length)].uid;
        sum += bestHand(s).v;
      }
      if (sum / n > v) { v = sum / n; top = go; }
    }
    // A discard spent now is one less later: ask for a little more when there are fewer discards than hands
    const ask = 1 + Math.max(0, 0.16 * (t.handsLeft - t.discardsLeft)) / eager;
    if (top && v > now.v * ask) return { type: 'discard', cards: top, v };
  }
  return { type: 'play', ...filled(t, now) };
}
// What a whole fight on this table usually comes to, hand by hand, from a few imaginary deals. Discards show up as a few
// more cards to choose from. guess: what will have happened by the nth hand ({ tricks, blocked, foe, foeShed, … }).
export function forecast(t, { deals = 7, rnd = Math.random, guess = () => ({}) } = {}) {
  const all = [...t.draw, ...t.hand], hands = t.handsLeft, extra = Math.min(4, 0.75 * t.discardsLeft); let sum = 0;
  for (let d = 0; d < deals; d++) {
    const s = as(t, { types: [], count: { ...t.count }, seen: { ...t.seen }, total: 0, boosts: [] });
    for (let n = 1; n <= hands; n++) {
      const size = Math.min(all.length, Math.round(t.size + (n === 1 ? 0 : t.more) + extra + (rnd() - 0.5)));
      for (let i = 0; i < size; i++) { const j = i + Math.floor(rnd() * (all.length - i)); [all[i], all[j]] = [all[j], all[i]]; }
      Object.assign(s, { hand: all.slice(0, size).sort((a, b) => b.rank - a.rank), n, handsLeft: hands - n + 1, roll: 0.5, die: 1 + Math.floor(rnd() * 6) }, guess(n, hands));
      if (t.uses('bell')) s.bell = s.hand[Math.floor(rnd() * s.hand.length)].uid;
      s.tune();
      const b = bestHand(s), type = b.cards.length ? quick(b.cards).type : 'high_card';
      s.total += b.v; s.types = [...s.types, type]; s.last = { type, count: b.cards.length };
      s.count[type] = (s.count[type] || 0) + 1; s.seen[type] = (s.seen[type] || 0) + 1;
    }
    sum += s.total;
  }
  return sum / deals;
}
export { DICE };
