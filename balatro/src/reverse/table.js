// Your side of the table: a plain deck of 52, eight cards in hand, four hands and three discards. No Jokers, no
// levels: chips × mult as any first-day player would score them, times your own multiplier.
// No DOM in here. Everything on a Table is plain data, so a fight can be saved between two moves.
import { HANDS, HAND_ORDER, RANK_CHIPS, SUITS, RANKS } from '../data.js';
import { RULES, ORD, DICE } from './leaders.js';

export const HAND_SIZE = 8, HANDS_PER_FIGHT = 4, DISCARDS = 3;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const die = () => 1 + Math.floor(Math.random() * 6);

// What one to five plain cards make. The same answers as poker.js, but quick enough to try thousands of hands.
const cnt = new Int8Array(15);
export function quick(cards) {
  const k = cards.length;
  let hi = 0, lo = 99, sum = 0, flush = k === 5;
  for (const c of cards) { cnt[c.rank]++; sum += c.rank; if (c.rank > hi) hi = c.rank; if (c.rank < lo) lo = c.rank; if (c.suit !== cards[0].suit) flush = false; }
  let a = 0, b = 0, ra = 0, rb = 0;
  for (const c of cards) {
    const n = cnt[c.rank];
    if (!n) continue;
    cnt[c.rank] = 0;
    if (n > a || (n === a && c.rank > ra)) { b = a; rb = ra; a = n; ra = c.rank; } else if (n > b || (n === b && c.rank > rb)) { b = n; rb = c.rank; }
  }
  const straight = k === 5 && a === 1 && (hi - lo === 4 || (hi === 14 && lo === 2 && sum === 28));
  let type, all = false, r1 = ra, r2 = 0, n = a;
  if (flush && straight) { type = 'straight_flush'; all = true; } else if (a === 4) type = 'four_of_a_kind';
  else if (a === 3 && b === 2) { type = 'full_house'; all = true; } else if (flush) { type = 'flush'; all = true; }
  else if (straight) { type = 'straight'; all = true; } else if (a === 3) type = 'three_of_a_kind';
  else if (a === 2 && b === 2) { type = 'two_pair'; r2 = rb; n = 4; } else if (a === 2) type = 'pair'; else type = 'high_card';
  if (all) n = 5;
  return { type, ord: ORD[type], all, r1, r2, n };
}
export function rawChips(cards, x) {
  let s = HANDS[x.type].chips;
  for (const c of cards) if (x.all || c.rank === x.r1 || c.rank === x.r2) s += RANK_CHIPS[c.rank];
  return s;
}

// What your school and your cards add to a single hand, as { id, on, v }: v times one of these.
// The first group only asks how the fight stands, the second one also what is being played.
const WHEN = {
  trick: (t) => t.tricks, block: (t) => t.blocked, shed: (t) => t.shed, behind: (t) => +(t.total < t.foe),
  first: (t) => +(t.n === 1), late: (t) => +(t.n >= 3), last: (t) => +(t.handsLeft === 1), recall: (t) => (t.handsLeft === 1 ? new Set(t.types).size : 0),
  sly: (t) => +t.sly, spring: (t) => t.sprung,
};
export const DRILL_CAP = 12;
const TYPED = {
  drill: (t, type) => Math.min(DRILL_CAP, t.seen[type] || 0), again: (t, type) => +t.types.includes(type), fav: (t, type) => +(t.fav === type),
};
const TYPES = HAND_ORDER.filter((h) => h in ORD);
export function favourite(count) { // the hand type played most often tonight; the bigger one if two are level
  let best = null;
  for (const h of TYPES) if (count[h] && (!best || count[h] > count[best] || (count[h] === count[best] && ORD[h] > ORD[best]))) best = h;
  return best;
}

export class Table {
  // Your own multiplier for a hand is base × (1 + add + what the hand itself adds) × the leaders' rules × boosts.
  // base: the stake times what the leader was born with; add: everything that is settled before the first card.
  constructor({ leader, second = null, base = 1, add = 0, kit = [], lastX = 1, size = HAND_SIZE, opening = 0, more = 0, hands = HANDS_PER_FIGHT, discards = DISCARDS, purse = 0, seen = {}, count = {}, deep = false }) {
    Object.assign(this, { leader, second, base, add, kit, lastX, size, more, handsLeft: hands, discardsLeft: discards, purse, seen: { ...seen }, count: { ...count }, deep });
    this.total = 0; this.foe = 0; this.foeType = null; this.down = 0; this.blocked = 0; // what the rules may ask about the other side
    this.n = 1; this.last = null; this.types = []; this.log = [];
    this.shed = 0; this.fed = 0; this.tricks = 0; this.fresh = true; this.sly = false; this.sprung = 0;
    this.boosts = [];                       // waiting for the next hand: [{ label, k }]
    this.sort = 'rank';
    this.draw = shuffle(SUITS.flatMap((s) => RANKS.map((r) => ({ uid: `h${s}${r}`, suit: s, rank: r, enh: null, ed: null, seal: null }))));
    this.hand = [];
    this.tune(); this.fill(opening);
  }
  static revive(d) { return Object.assign(Object.create(Table.prototype), d); }
  get power() { return this.base * Math.max(0.2, 1 + this.add); }
  rules() { return this.second ? [RULES[this.leader], RULES[this.second]] : [RULES[this.leader]]; }
  uses(id) { return this.leader === id || this.second === id; }
  get tax() { return this.rules().reduce((n, r) => n + (r.tax || 0), 0); }
  get toll() { return this.rules().reduce((n, r) => n + (r.toll || 0), 0); }
  // The part that depends on the hand type changes only when a hand has been played
  tune() {
    this.fav = favourite(this.count);
    this.typed = {};
    for (const h of TYPES) { let n = 0; for (const e of this.kit) if (TYPED[e.on]) n += e.v * TYPED[e.on](this, h); if (n) this.typed[h] = n; }
  }
  fill(extra = 0) {
    while (this.hand.length < this.size + extra && this.draw.length) this.hand.push(this.draw.pop());
    this.arrange();
    if (this.uses('bell')) this.bell = this.hand.length ? this.hand[Math.floor(Math.random() * this.hand.length)].uid : null;
    if (this.uses('craps')) this.die = die();
  }
  arrange(by = this.sort) {
    this.sort = by;
    const s = (c) => SUITS.indexOf(c.suit);
    this.hand.sort(by === 'suit' ? (a, b) => s(a) - s(b) || b.rank - a.rank : (a, b) => b.rank - a.rank || s(a) - s(b));
  }
  done() { return this.handsLeft <= 0 || !this.hand.length; }
  cardsOf(uids) { return this.hand.filter((c) => uids.includes(c.uid)); }

  fixed() { let n = 0; for (const e of this.kit) if (WHEN[e.on]) n += e.v * WHEN[e.on](this); return n; }
  // The same, one by one, for showing: what adds to the multiplier, then what it is taken times. Idle ones are left out.
  adds(x) {
    const out = [];
    for (const e of this.kit) { const v = e.v * (WHEN[e.on] ? WHEN[e.on](this) : TYPED[e.on](this, x.type)); if (Math.abs(v) > 1e-6) out.push({ id: e.id, v }); }
    return out;
  }
  parts(cards, x = quick(cards)) {
    const out = [], add = (label, k, id) => { if (Math.abs(k - 1) > 1e-6) out.push(id ? { label, k, id } : { label, k }); };
    add('rule', RULES[this.leader].k(this, cards, x), this.leader);
    if (this.second) add('rule', RULES[this.second].k(this, cards, x), this.second);
    if (this.handsLeft === 1) add('詛咒籌碼', this.lastX);
    for (const b of this.boosts) add(b.label, b.k);
    return out;
  }
  worth(cards, x = quick(cards), fixed = this.fixed()) {
    let k = this.base * Math.max(0.2, 1 + this.add + fixed + (this.typed[x.type] || 0)) * RULES[this.leader].k(this, cards, x);
    if (this.second) k *= RULES[this.second].k(this, cards, x);
    if (this.handsLeft === 1) k *= this.lastX;
    for (const b of this.boosts) k *= b.k;
    return rawChips(cards, x) * HANDS[x.type].mult * k;
  }
  // What the picked cards would score, without playing them
  preview(uids) {
    const cards = this.cardsOf(uids);
    if (!cards.length || cards.length > 5) return null;
    const x = quick(cards);
    return { cards, x, chips: rawChips(cards, x), mult: HANDS[x.type].mult, base: this.base, add: this.add, adds: this.adds(x), parts: this.parts(cards, x), total: Math.round(this.worth(cards, x)) };
  }
  play(uids) {
    const p = this.handsLeft > 0 ? this.preview(uids) : null;
    if (!p) return null;
    const type = p.x.type;
    p.scoring = p.cards.filter((c) => p.x.all || c.rank === p.x.r1 || c.rank === p.x.r2).map((c) => c.uid);
    p.start = HANDS[type].chips;
    p.paid = Math.min(this.toll, this.purse);
    this.purse -= p.paid;
    this.total += p.total;
    this.hand = this.hand.filter((c) => !p.cards.includes(c));
    this.handsLeft--; this.n++;
    this.last = { type, count: p.cards.length };
    this.types.push(type);
    this.log.push({ type, total: p.total });
    this.count[type] = (this.count[type] || 0) + 1;
    for (const h of TYPES) if (h === type || (this.deep && ORD[h] < ORD[type])) this.seen[h] = (this.seen[h] || 0) + 1;
    this.boosts = []; this.fresh = true; this.sly = false; this.sprung = 0;
    this.tune(); this.fill(this.more); // more: cards dealt on top of a full hand, whenever a new one is dealt
    return p;
  }
  canToss(uids) { return this.discardsLeft > 0 && this.handsLeft > 0 && uids.length >= 1 && uids.length <= 5; }
  toss(uids) {
    if (!this.canToss(uids)) return null;
    const cards = this.cardsOf(uids);
    this.discardsLeft--;
    this.shed += cards.length;
    this.fed += cards.filter((c) => c.rank >= 11 && c.rank <= 13).length;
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
export function bestHand(t) {
  let best = null, v = -1;
  const h = t.hand, fixed = t.fixed();
  for (const idx of picks(Math.min(10, h.length))) {
    const cards = idx.map((i) => h[i]), w = t.worth(cards, undefined, fixed);
    if (w > v) { v = w; best = cards; }
  }
  return { cards: best || [], v: Math.max(0, v) };
}
// Cards that score nothing still make room for new ones: along go the smallest idle ones, as long as that costs nothing.
function filled(t, got) {
  if (!got.cards.length) return got;
  const x = quick(got.cards), core = got.cards.filter((c) => x.all || c.rank === x.r1 || c.rank === x.r2), fixed = t.fixed();
  const tie = got.v * (1 - 1e-9);
  let out = t.worth(core, undefined, fixed) >= tie ? core : got.cards;
  if (t.handsLeft > 1) for (const c of t.hand.filter((o) => !out.includes(o)).sort((a, b) => a.rank - b.rank)) {
    if (out.length >= 5) break;
    if (t.hand.filter((o) => o.rank === c.rank).length > 1) continue; // half of a pair is worth keeping
    const next = [...out, c];
    if (t.worth(next, undefined, fixed) >= tie) out = next;
  }
  return { cards: out, v: got.v };
}
// Ways of throwing cards away worth thinking about: keep the makings of a flush, a straight, sets of a kind, big cards
function tosses(t) {
  const h = t.hand, seen = new Set(), out = [];
  const keep = (k) => {
    const go = h.filter((c) => !k.includes(c)).sort((a, b) => a.rank - b.rank).slice(0, 5);
    const key = go.map((c) => c.uid).sort().join();
    if (go.length && !seen.has(key)) { seen.add(key); out.push(go); }
  };
  const by = (f) => { const m = {}; for (const c of h) (m[f(c)] = m[f(c)] || []).push(c); return Object.values(m); };
  for (const g of by((c) => c.suit)) if (g.length >= 3) keep(g);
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
  return out;
}
const as = (t, o) => Object.assign(Object.create(Table.prototype), t, o);
// When the last hand counts for much more than this one, the best cards may be worth keeping for it.
const PLAIN = 205;                          // what one plain hand usually comes to, before any multiplier
function holdBack(t, now) {
  if (t.handsLeft < 2 || !now.cards.length) return null;
  const x = quick(now.cards), raw = rawChips(now.cards, x) * HANDS[x.type].mult;
  const later = as(t, { handsLeft: 1, n: t.n + t.handsLeft - 1, boosts: [], sly: false, sprung: 0 }).worth(now.cards, x);
  if (raw < PLAIN * 1.15 || later < now.v * 1.2) return null;
  const small = bestHand(as(t, { hand: t.hand.filter((c) => !now.cards.includes(c)) }));
  if (!small.cards.length) return null;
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
      const s = as(t, { discardsLeft: t.discardsLeft - 1, shed: t.shed + go.length, fed: t.fed + go.filter((c) => c.rank >= 11 && c.rank <= 13).length, fresh: false, sprung: t.sprung + 1 });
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
export { DICE };
