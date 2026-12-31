// Your side of the table: a plain deck of 52, eight cards in hand, four hands and three discards. No Jokers, no
// levels: chips × mult as any first-day player would score them, times your own multiplier.
// No DOM in here. Everything on a Table is plain data, so a fight can be saved between two moves.
import { HANDS, RANK_CHIPS, SUITS, RANKS } from '../data.js';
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

export class Table {
  // power: your own multiplier for this fight, everything that is fixed before the first card included
  constructor({ leader, power = 1, size = HAND_SIZE, hands = HANDS_PER_FIGHT, discards = DISCARDS, purse = 0, turns = {} }) {
    Object.assign(this, { leader, power, size, handsLeft: hands, discardsLeft: discards, purse, turns });
    this.total = 0; this.foe = 0; this.foeType = null; this.down = 0; // what the rules may ask about the other side
    this.n = 1; this.last = null; this.types = []; this.log = [];
    this.shed = 0; this.fed = 0; this.tricks = 0; this.fresh = true;
    this.boosts = [];                       // waiting for the next hand: [{ label, k }]
    this.sort = 'rank';
    this.draw = shuffle(SUITS.flatMap((s) => RANKS.map((r) => ({ uid: `h${s}${r}`, suit: s, rank: r, enh: null, ed: null, seal: null }))));
    this.hand = [];
    this.fill();
  }
  static revive(d) { return Object.assign(Object.create(Table.prototype), d); }
  rule() { return RULES[this.leader]; }
  fill() {
    while (this.hand.length < this.size && this.draw.length) this.hand.push(this.draw.pop());
    this.arrange();
    if (this.leader === 'bell') this.bell = this.hand.length ? this.hand[Math.floor(Math.random() * this.hand.length)].uid : null;
    if (this.leader === 'craps') this.die = die();
  }
  arrange(by = this.sort) {
    this.sort = by;
    const s = (c) => SUITS.indexOf(c.suit);
    this.hand.sort(by === 'suit' ? (a, b) => s(a) - s(b) || b.rank - a.rank : (a, b) => b.rank - a.rank || s(a) - s(b));
  }
  done() { return this.handsLeft <= 0 || !this.hand.length; }
  cardsOf(uids) { return this.hand.filter((c) => uids.includes(c.uid)); }

  // Everything your multiplier is taken times for this hand: [{ label, k }]. Things that do nothing are left out.
  parts(cards, x = quick(cards)) {
    const out = [], add = (label, k) => { if (Math.abs(k - 1) > 1e-6) out.push({ label, k }); };
    add('rule', this.rule().k(this, cards, x));
    if (this.turns.first && this.n === 1) add('開門紅', this.turns.first);
    if (this.turns.late && this.n >= 3) add('夜班', this.turns.late);
    if (this.turns.last && this.handsLeft === 1) add('壓軸', this.turns.last);
    for (const b of this.boosts) add(b.label, b.k);
    return out;
  }
  worth(cards, x = quick(cards)) {
    let k = this.power * this.rule().k(this, cards, x);
    if (this.turns.first && this.n === 1) k *= this.turns.first;
    if (this.turns.late && this.n >= 3) k *= this.turns.late;
    if (this.turns.last && this.handsLeft === 1) k *= this.turns.last;
    for (const b of this.boosts) k *= b.k;
    return rawChips(cards, x) * HANDS[x.type].mult * k;
  }
  // What the picked cards would score, without playing them
  preview(uids) {
    const cards = this.cardsOf(uids);
    if (!cards.length || cards.length > 5) return null;
    const x = quick(cards);
    return { cards, x, chips: rawChips(cards, x), mult: HANDS[x.type].mult, parts: this.parts(cards, x), total: Math.round(this.worth(cards, x)) };
  }
  play(uids) {
    const p = this.handsLeft > 0 ? this.preview(uids) : null;
    if (!p) return null;
    p.scoring = p.cards.filter((c) => p.x.all || c.rank === p.x.r1 || c.rank === p.x.r2).map((c) => c.uid);
    p.base = HANDS[p.x.type].chips;
    p.paid = this.rule().toll && this.purse > 0 ? this.rule().toll : 0;
    this.purse -= p.paid;
    this.total += p.total;
    this.hand = this.hand.filter((c) => !p.cards.includes(c));
    this.handsLeft--; this.n++;
    this.last = { type: p.x.type, count: p.cards.length };
    this.types.push(p.x.type);
    this.log.push({ type: p.x.type, total: p.total });
    this.boosts = []; this.fresh = true;
    this.fill();
    return p;
  }
  canToss(uids) { return this.discardsLeft > 0 && this.handsLeft > 0 && uids.length >= 1 && uids.length <= 5; }
  toss(uids) {
    if (!this.canToss(uids)) return null;
    const cards = this.cardsOf(uids);
    this.discardsLeft--;
    this.shed += cards.length;
    this.fed += cards.filter((c) => c.rank >= 11 && c.rank <= 13).length;
    this.fresh = false;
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
  const h = t.hand;
  for (const idx of picks(Math.min(10, h.length))) {
    const cards = idx.map((i) => h[i]), w = t.worth(cards);
    if (w > v) { v = w; best = cards; }
  }
  return { cards: best || [], v: Math.max(0, v) };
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
// One move. n: how many draws to imagine for each way of discarding; eager: how readily discards are spent.
export function advise(t, n = 14, eager = 1) {
  const now = bestHand(t);
  if (t.discardsLeft > 0 && t.draw.length) {
    let top = null, v = 0;
    for (const go of tosses(t)) {
      const rest = t.hand.filter((c) => !go.includes(c)), need = Math.min(t.size - rest.length, t.draw.length);
      const s = Object.assign(Object.create(Table.prototype), t, { discardsLeft: t.discardsLeft - 1, shed: t.shed + go.length, fed: t.fed + go.filter((c) => c.rank >= 11 && c.rank <= 13).length, fresh: false });
      let sum = 0;
      for (let i = 0; i < n; i++) {
        const got = [], pool = t.draw, m = pool.length;
        while (got.length < need) { const c = pool[Math.floor(Math.random() * m)]; if (!got.includes(c)) got.push(c); }
        s.hand = rest.concat(got);
        if (t.leader === 'craps') s.die = die();
        if (t.leader === 'bell') s.bell = s.hand[Math.floor(Math.random() * s.hand.length)].uid;
        sum += bestHand(s).v;
      }
      if (sum / n > v) { v = sum / n; top = go; }
    }
    // A discard spent now is one less later: ask for a little more when there are fewer discards than hands
    const ask = 1 + Math.max(0, 0.16 * (t.handsLeft - t.discardsLeft)) / eager;
    if (top && v > now.v * ask) return { type: 'discard', cards: top, v };
  }
  return { type: 'play', cards: now.cards, v: now.v };
}
export { DICE };
