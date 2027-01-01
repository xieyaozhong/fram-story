// 莊家牌: one night in the dealer's chair. Twelve guests in four acts; every third one has made a name for himself.
// House is your side: a school and its cards, a shoe to work on, three leaders, black chips, the backroom between two
// guests, a venue and an encounter for each of them, tricks, and the duel itself, hand against hand.
// No DOM in here, so whole nights can be played headless. The one who comes up is in challenger.js.
import { SUITS, SUIT_INFO, HANDS, HAND_ORDER, JOKER_MAP } from '../data.js';
import { cardHasSuit, isFaceCard, isStone } from '../poker.js';
import {
  SAVE_KEY, OLD_SAVE_KEY, META_KEY, climbOf, usualOf, PULL, LEVELS, askOf, RAW, ROUT, HAND_CAP, TRICK_CAP, START_TRICKS,
  TIRED, TIRED_CAP, LAST_STAND, PROMOTE, promoteCost, FACTIONS, FACTION_OF, PACT, HOME_BONUS, MASTER_MAP, LEADERS,
  OPEN_FROM_START, REPORT_ORDER, FORM_WINS, leadOf, leadBoss, formsOf, VENUES, VENUE_MAP, TRAPS, TRAP_MAP, SEEN_THROUGH_PAY, TRICKS, TRICK_MAP, CHALLENGERS, CHALLENGER_MAP,
} from './data.js';
import { SCHOOLS, SCHOOL_MAP, LV_CAP, SECRET_AT, SWITCH_COST, worthAt } from './schools.js';
import { KIT, KIT_MAP, KIT_EDS, RARITY, SLOTS, PACTS, DEALS, FROM_RULES, kitOf, maxStars } from './kit.js';
import { Table, advise, forecast, favourite, newShoe, marked, TYPES, TRAIN, GOLD_PAY, HAND_SIZE, HANDS_PER_FIGHT, DISCARDS } from './table.js';
import { TITLES, TITLE_MAP, TWICE, ACT, DAWN, isVip, isLast, actOf, STAKES } from './guests.js';
import {
  START_CHIPS, PAY, VIP_PAY, INTEREST, INTEREST_CAP, FALL_PAY, ROUT_PAY, REROLL, SHELF, PACKS_OUT, TICKET_COST, GIFT_SKIP, GIFT_EVERY, TICKETS, TICKET_MAP, PACKS, PACK_MAP, TAROTS, TAROT_MAP, SPECTRALS, SPECTRAL_MAP, STARS_OUT, STAR_MAP,
  ENHS, SEALS4, sellOf, pickOf, lot, shuffled, freshCard, packCard, handName,
} from './backroom.js';
import { AFFAIRS, AFFAIR_MAP } from './affairs.js';
import { Challenger, weighing, weigh, playOut, foeThinks, shop, useTarots, arrange, bestJoker, jokerWorth, cloneRun, shuffle, cardName } from './challenger.js';

// ===== Records of this page =====
export const GUIDE = 4; // the edition of the rules: a new one is explained once more to those who know the old
export function loadMeta() {
  let m = null;
  try { m = JSON.parse(localStorage.getItem(META_KEY) || 'null'); } catch {}
  if (!m || typeof m !== 'object') m = {};
  return { ...m, beaten: m.beaten || {}, games: m.games || 0, wins: m.wins || 0, sent: m.sent || {}, total: m.total || 0, best: m.best || 0, leads: m.leads || {}, helped: m.helped === GUIDE ? GUIDE : 0, known: !!(m.helped || m.known), // helped: has seen the rules as they are now; known: …or as they once were
    deeds: m.deeds || {}, kit: m.kit || {}, schools: m.schools || {}, dawns: m.dawns || {}, stake: m.stake || 1, titles: m.titles || {}, affairs: m.affairs || {} };
}
export function saveMeta(m) { try { localStorage.setItem(META_KEY, JSON.stringify(m)); } catch {} }
// Challengers beaten in the first edition of this page count double, so nobody starts over.
export const credit = (m = loadMeta()) => m.total + 2 * Object.keys(m.beaten).length;
export function leaderOpen(id, m = loadMeta()) { const i = REPORT_ORDER.indexOf(id); return i < 0 ? OPEN_FROM_START.includes(id) : credit(m) > i; }
export function leaderNeeds(id, m = loadMeta()) { return Math.max(0, REPORT_ORDER.indexOf(id) + 1 - credit(m)); }
export function formOpen(id, form, m = loadMeta()) { return form === 'a' || (m.leads[id] || 0) >= FORM_WINS; }
// Four schools are open from the start; the rest ask for something first.
export function schoolOpen(id, m = loadMeta()) { const d = SCHOOL_MAP[id].need; return !d || (m.deeds[d.key] || 0) >= d.goal; }
// 桌檔: a night survived at one table opens the next. dawns[school] = the highest table that school has survived.
export const topStake = (m = loadMeta()) => Math.min(STAKES.length, Math.max(1, m.stake));
export function rankFor(n) { return n >= DAWN + 4 ? 'SS' : n >= DAWN ? 'S' : n >= 8 ? 'A' : n >= 4 ? 'B' : 'C'; }

const nice = (x) => { const d = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 2); return Math.round(x / d) * d; };
const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const best3 = (c) => (c.seal ? 40 : 0) + ({ glass: 34, mult: 30, steel: 26, lucky: 24, wild: 14, gold: 12 }[c.enh] || 0) + c.rank; // which card of the shoe is the pride of it

// ===== Your side: one night =====
export class House {
  constructor(leaders, school = 'sleight', tier = 1) {
    this.v = 4;
    this.tier = tier;              // 桌檔
    this.leaders = leaders.slice(0, 3).map((l) => ({ id: l.id, form: l.form || 'a', lv: 0, tired: 0, wins: 0, down: false }));
    this.school = SCHOOL_MAP[school] ? school : 'sleight';
    this.kit = [];                 // your cards: { id, lv: 1…3, n: what it has kept count of, ed, off: put out of action by a guest }
    this.used = {};                // how often a one-off card has turned up tonight
    this.shoe = newShoe();         // the cards you deal yourself from
    for (const c of shuffled(this.shoe).slice(0, SCHOOL_MAP[this.school].start || 0)) c.enh = pickOf(ENHS); // 改牌流 does not begin with an honest one
    this.levels = {};              // 牌型特訓: { hand type: level }
    this.tickets = [];             // 優惠券
    this.perm = { size: 0, tosses: 0 };
    this.duty = 0;                 // who is at the table
    this.wave = 0;                 // how many have come up
    this.sent = 0;                 // …and how many went down again
    this.streak = 0; this.vips = 0; this.routed = false;
    this.chips = START_CHIPS;
    this.cards = []; this.tricks = [];
    this.seen = {}; this.count = {}; this.hands = 0; // hand types you have practised, and played, tonight
    this.nextUid = 1;
    this.plan = { venue: null, trap: null };
    this.queue = []; this.been = [];
    this.titles = {};              // { wave: [{ id, suit }] }, known from the start of the act
    this.tfx = {};                 // what the one at the table is known for, put together
    this.soon = {}; this.today = {}; // what the evening has in store for the next guest, and for this one
    this.affairs = [];             // what has already happened tonight
    this.phase = 'call';           // call → plan → (trap) → ready → duel → settled → (dawn) → (gift) → shop → (affair) → call | over
    this.stats = { spent: 0, tricks: 0, baited: 0, peeks: 0, routs: 0, best: 0, foeBest: 0, closest: null, sent: [], fell: [], raked: 0, vips: [], bought: 0, packs: 0, marks: 0, broke: 0 };
    this.report = null; this.omens = []; this.opened = [];
    this.gainTricks(START_TRICKS);
    this.draw('venue'); this.draw('trap');
    this.gain(pickOf(kitOf(this.school).filter((c) => c.start && c.r <= 2 && this._fits(c))).id); // one card of the house to begin with
    this.line();
  }
  def() { return CHALLENGER_MAP[this.challenger]; }
  lead(i = this.duty) { return this.leaders[i]; }
  standing() { return this.leaders.filter((l) => !l.down); }
  fallen() { return this.leaders.length - this.standing().length; }
  aura(id) { return this.leaders.some((l) => l.id === id && !l.down); }
  auras() { return this.standing().filter((l) => MASTER_MAP[l.id]).map((l) => l.id); }
  has(ticket) { return this.tickets.includes(ticket); }
  act() { return actOf(this.wave); }
  vip(wave = this.wave) { return isVip(wave); }
  known(wave = this.wave) { return (this.titles[wave] || []).map((t) => ({ ...TITLE_MAP[t.id], ...t, desc: t.suit ? `你的${SUIT_INFO[t.suit].name} ${SUIT_INFO[t.suit].symbol}，這一場不算分。` : TITLE_MAP[t.id].desc })); }

  // ----- Your school and your cards -----
  item(id) { return this.kit.find((c) => c.id === id); }
  // The cards as they count right now: whatever is out of action is left out, and 雙面人 is whatever stands to its right
  live() {
    return this.kit.flatMap((c, k) => {
      if (c.off) return [];
      if (c.id !== 'copy') return [c];
      let j = k + 1; while (this.kit[j]?.id === 'copy') j++;
      const t = this.kit[j];
      return t && !t.off && !KIT_MAP[t.id].nocopy ? [{ ...t, as: 'copy', ed: null }] : [];
    });
  }
  val(id) { let n = 0; for (const c of this.live()) if (c.id === id) n += KIT_MAP[id].v[c.lv - 1]; return n; }                  // what a card is worth as it stands
  grown(id) { let n = 0; for (const c of this.live()) if (c.id === id) n += KIT_MAP[id].v[c.lv - 1] * (c.n || 0); return n; } // …and one that keeps a tally
  tally(id, by = 1) { const c = this.item(id); if (c && !c.off) c.n = Math.min(KIT_MAP[id].cap || 1e9, (c.n || 0) + by); }
  slots() { return SLOTS + (this.blankDone ? 1 : 0); }
  taken() { return this.kit.filter((c) => c.ed !== 'neg').length; }
  room() { return Math.max(0, this.slots() - this.taken()); }
  counts(id, school = this.school) { return KIT_MAP[id].of.includes(school) || (school === this.school && !!this.item('chief') && !this.item('chief').off); } // does this card count for the school?
  level(school = this.school, kit = this.kit) {
    if (school === this.school && this.tfx.plain) return 1;
    return Math.min(this.item('chief') ? LV_CAP + 2 : LV_CAP, (school === this.school ? 1 : 0) + kit.filter((c) => !c.off && this.counts(c.id, school)).length);
  }
  way(school) { return this.school === school ? worthAt(school, this.level()) : 0; }
  secret(school) { return this.school === school && this.level() >= SECRET_AT; }
  trickCap() { return TRICK_CAP + (this.item('bag') ? 2 : 0) + (this.has('crystal_ball') ? 2 : 0); }

  // ----- Save -----
  toJSON() { const { run, table, _memo, ...rest } = this; return { ...rest, run: run ? { ...run } : null, table: table ? { ...table } : null }; }
  save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(this)); } catch {} }
  static clear() { try { localStorage.removeItem(SAVE_KEY); } catch {} }
  static load() {
    try {
      localStorage.removeItem(OLD_SAVE_KEY);
      const d = fromV3(fromV2(JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')));
      if (!d || d.v !== 4 || !Array.isArray(d.leaders) || d.leaders.length !== 3 || !d.leaders.every((l) => LEADERS.includes(l.id)) || (d.challenger && !CHALLENGER_MAP[d.challenger])) return null;
      if (!SCHOOL_MAP[d.school] || !d.kit.every((c) => KIT_MAP[c.id])) return null;
      const g = Object.assign(Object.create(House.prototype), d);
      g.run = d.run ? Challenger.revive(d.run) : null;
      g.table = d.table ? Table.revive(d.table) : null;
      return g;
    } catch { return null; }
  }

  // ----- The stairs: they come by themselves, in no particular order -----
  line() { // keep the next three known; everyone comes once before anyone comes again
    while (this.queue.length < 3) {
      let pool = CHALLENGERS.map((c) => c.id).filter((id) => !this.been.includes(id));
      if (!pool.length) { this.been = []; pool = CHALLENGERS.map((c) => c.id).filter((id) => !this.queue.includes(id)); }
      const nth = this.wave + this.queue.length + 1, soon = pool.filter((x) => (CHALLENGER_MAP[x].from || 1) <= nth);
      const id = pickOf(soon.length ? soon : pool);
      this.queue.push(id); this.been.push(id);
    }
  }
  // A new act: who is the special guest of this one, and what do the tickets on the wall bring?
  _newAct() {
    if (!this.titles[this.wave + ACT - 1]) this.titles[this.wave + ACT - 1] = this._titles(this.wave + ACT - 1);
    this.affairAt = this.wave + Math.floor(Math.random() * (ACT - 1));  // after which guest something else happens
    this.ticketOut = null; this.freePack = true; this.overtimeLeft = 1; this.recastLeft = 1;
    if (this.has('observatory')) this.news.push(...this._apply([['fav', 2]]));
    if (this.has('workshop')) this.news.push(...this._apply([['enh', 4]]));
  }
  _titles(wave) {
    const last = isLast(wave), had = Object.values(this.titles).flat().map((t) => t.id), n = this.tier >= 4 ? 2 : 1, out = [];
    const ok = (t) => !out.some((o) => o.id === t.id) && (t.needs !== 'kit' || this.kit.length > 1);
    for (let i = 0; i < n; i++) {
      const pool = TITLES.filter((t) => !!t.final === (last && i === 0) && ok(t)), fresh = pool.filter((t) => !had.includes(t.id)), t = pickOf(fresh.length ? fresh : pool);
      out.push(t.fx.off === 'suit' ? { id: t.id, suit: pickOf(SUITS) } : { id: t.id });
    }
    return out;
  }
  canRecast() { return this.phase === 'plan' && this.has('recast') && this.recastLeft > 0; }
  recast() {
    if (!this.canRecast()) return false;
    const w = this.act() * ACT; this.recastLeft = 0;
    this.titles[w] = this._titles(w);
    if (w === this.wave) { this._known(); this._bet(); }
    this.peek = null; this.save();
    return true;
  }
  // What the one at the door is known for
  _known() {
    const f = (this.tfx = {});
    for (const c of this.kit) delete c.off;
    for (const t of this.known()) for (const [k, v] of Object.entries(t.fx)) {
      if (k === 'guest') (f.guest = f.guest || []).push(v);
      else if (k === 'off') f.off = [...(f.off || []), v === 'suit' ? t.suit : v];
      else if (k === 'mul' || k === 'sack') f[k] = (f[k] || 1) * v;
      else if (k === 'tricks') f[k] = Math.min(f[k] ?? 9, v);
      else f[k] = typeof v === 'number' ? (f[k] || 0) + v : v;
    }
    if (f.blank && this.kit[0]) this.kit[0].off = true;
  }

  // The next one comes up. Heavy: he plays his whole climb first, so the page takes it in small steps.
  call() { for (const _ of this.calling()); return this.phase === 'plan'; }
  async callSoftly(wait) { for (const _ of this.calling()) await wait(); return this.phase === 'plan'; }
  * calling() {
    if (this.phase !== 'call') return;
    this.wave++;
    this.news = [];
    if ((this.wave - 1) % ACT === 0) this._newAct();
    this.challenger = this.queue.shift();
    this.line();
    this.today = this.soon || {}; this.soon = {};
    this.again = this.stats.sent.filter((id) => id === this.challenger).length;
    this.climbed = climbOf(this.wave);
    this.run = yield* this._guest();
    if (this.aura('leaf') && this.run.deck.length > 26) {
      const gone = this.run.deck.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank).slice(0, 4);
      this.run._destroyCards(gone);
      this.news.push(`落葉吹走了 ${gone.map(cardName).join('、')}`);
    }
    if (this.today.smash) {
      const j = bestJoker(this.run);
      if (j) { this.run.jokers.splice(this.run.jokers.indexOf(j), 1); this.news.push(`高塔：【${JOKER_MAP[j.id].name}】在樓梯上摔壞了`); }
    }
    this.chips += (this.aura('crown') ? 2 : 0) + (this.secret('purse') ? 2 : 0);
    this.gainTricks((this.wave > 1 ? 1 : 0) + (this.aura('house') ? 1 : 0) + this.val('glove') + (this.has('crystal_ball') ? 1 : 0));
    if (this.wave > 1) { this.draw('venue'); this.draw('trap'); }
    // the first guest has hardly anything on him yet: nothing in your first hand should be wasted on him
    else for (let i = 0; i < this.cards.length; i++) for (let k = 0; k < 30 && this.dud(this.cards[i]); k++) this.cards[i] = this.makeCard(this.cards[i].type);
    for (let i = 0; i < this.val('hire'); i++) this.draw(Math.random() < 0.5 ? 'venue' : 'trap');
    if (this.val('polish')) this.news.push(...this._apply([['enh', this.val('polish')]]));
    this.star = pickOf(this.shoe).rank;              // 主打牌
    this.crystal = 2 + (this.item('watch') ? 1 : 0) + (this.has('crystal_ball') ? 2 : 0);
    this.free = this.kept || null; this.kept = null; // a venue left standing from the last fight
    yield* this.sitting();
  }
  // Some climbs go absurdly well or badly: up to five tries, and the one closest to what is usual knocks
  * _guest() {
    let off = Infinity, best = null;
    for (let i = 0; i < 5 && off > 0; i++) {
      const run = Challenger.create(this.def());
      yield* run.climbing(this.climbed);
      const r = (yield* weighing(run, 7)) / usualOf(this.climbed), far = Math.max(0, r / LEVELS[1] - 1, LEVELS[0] / r - 1);
      if (far < off) { off = far; best = run; }
    }
    return best;
  }
  _ask(wave) { return askOf(wave, this.tier); }
  * _weigh() { return yield* weighing(this.run); }
  _bet() { const l = this.known(); this.stake = this.bar * this._ask(this.wave) * l.reduce((k, t) => k * t.k, l.length > 1 ? TWICE : 1) / RAW; }
  // Weigh the guest and open the planning for the next fight
  sit() { for (const _ of this.sitting()); }
  * sitting() {
    this.weight = yield* this._weigh();
    this.might = +(this.weight / usualOf(this.climbed)).toFixed(3); // against what is usual this late in the night
    this.bar = usualOf(this.climbed) ** (1 - PULL) * this.weight ** PULL;
    this._known(); this._bet();
    this.plan = { venue: null, trap: null };
    this.mods = { mine: 0, last: 1 };
    this.trapResult = null; this.peek = null; this.table = null; this.report = null; this.omens = [];
    if (this.lead().down) this.duty = this.leaders.findIndex((l) => !l.down);
    if (this.free) { this.plan.venue = { uid: `r${this.nextUid++}`, type: 'venue', id: this.free.id, cost: 0, stay: this.free.left }; this.free = null; }
    this.phase = 'plan';
    this.save();
  }
  gainTricks(n) {
    const got = [];
    for (let i = 0; i < n && this.tricks.length < this.trickCap(); i++) {
      const t = pickOf(TRICKS.filter((x) => this.tricks.filter((y) => y === x.id).length < 2));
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
    const d = pickOf((type === 'venue' ? VENUES : TRAPS).filter((x) => !held.includes(x.id)));
    return { uid: `r${this.nextUid++}`, type, id: d.id, cost: d.cost };
  }
  costOf(card) { return card.stay ? 0 : Math.max(0, card.cost - this.val('regular')); }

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
  resting() { return this.phase === 'plan' || (this.phase === 'shop' && !this.pack); } // between two duels
  canSwitch(school) { return this.resting() && school !== this.school && this.chips >= SWITCH_COST; }
  switchSchool(school) {
    if (!SCHOOL_MAP[school] || !this.canSwitch(school)) return false;
    this.chips -= SWITCH_COST; this.stats.spent += SWITCH_COST;
    this.school = school; this.peek = null;
    this.save();
    return true;
  }
  moveCard(id, by) { // the order matters to 雙面人, to 查帳員 and at the gold table
    const i = this.kit.findIndex((c) => c.id === id), j = i + by;
    if (i < 0 || !this.kit[j] || !this.resting()) return false;
    [this.kit[i], this.kit[j]] = [this.kit[j], this.kit[i]];
    if (this.phase === 'plan') this._known();
    this.peek = null; this.save();
    return true;
  }
  sellCard(id) { // between two duels
    const c = this.item(id);
    if (!c || !this.resting()) return false;
    const n = sellOf(c);
    this.kit.splice(this.kit.indexOf(c), 1); this.chips += n;
    if (this.phase === 'plan') this._known();
    this.peek = null; this.save();
    return n;
  }

  // ----- Your own multiplier: the stake on the table × what the leader brings × (1 + everything that adds to it) × … -----
  // What is settled before the first card. An id points at the card (or '@school', '&ticket') it comes from.
  bonuses(i = this.duty, plan = this.plan) {
    const l = this.leaders[i], f = FACTION_OF[l.id], out = [], mults = [], chips = this.phase === 'duel' ? this.wallet ?? this.chips : this.chips;
    const add = (label, v, id = null) => { if (v) out.push(id ? { label, v, id } : { label, v }); };
    const school = (id, v) => add(SCHOOL_MAP[id].name, this.way(id) * v, `@${id}`);
    if (f) {
      const n = this.standing().filter((x) => FACTION_OF[x.id] === f).length, pact = Math.min(PACTS.length, this.val('pact'));
      if (!l.down && n >= 2) add(`${FACTIONS[f].name}默契 ×${n}`, (pact ? PACTS[pact - 1] : PACT)[n], pact ? 'pact' : null);
      if (plan.venue && VENUE_MAP[plan.venue.id].home === f) add(`${FACTIONS[f].name}主場`, this.val('home') || HOME_BONUS, this.val('home') ? 'home' : null);
    }
    if (plan.venue && VENUE_MAP[plan.venue.id].mine) add(VENUE_MAP[plan.venue.id].name, VENUE_MAP[plan.venue.id].mine);
    if (this.mods?.mine) add(TRAP_MAP.contract.name, this.mods.mine);
    if (this.today.mine) add('士氣', this.today.mine);
    if (l.lv) add(`提拔 ×${l.lv}`, PROMOTE * l.lv);
    school('purse', this.secret('purse') ? Math.floor(chips / 2) : Math.min(10, Math.floor(chips / 2)));
    school('kin', this.leaders.reduce((n, o, k) => n + (k === i || o.down ? 0 : f && FACTION_OF[o.id] === f ? 2 : 1), 0));
    school('setup', (plan.venue ? 1 : 0) + (plan.trap ? 1 : 0) + (this.trapResult?.bit ? 1 : 0));
    school('streak', Math.min(10, this.streak));
    school('stand', this.fallen());
    for (const c of this.live()) {
      const d = KIT_MAP[c.id], v = d.v[c.lv - 1], id = c.as || c.id, name = c.as ? `${KIT_MAP.copy.name}・${d.name}` : d.name;
      if (d.sum) add(name, +d.sum(this, v, c, i).toFixed(4), id);
      if (d.times) { const k = d.times(this, v, c); if (Math.abs(k - 1) > 1e-6) mults.push({ id, k: +k.toFixed(4) }); }
      if (KIT_EDS[c.ed]?.add) add(`${KIT_EDS[c.ed].name}${d.name}`, KIT_EDS[c.ed].add, id);
      if (KIT_EDS[c.ed]?.x) mults.push({ id, k: KIT_EDS[c.ed].x });
    }
    if (this.standing().length === 1) add('背水一戰', LAST_STAND);
    else if (l.tired) add('連續上場', -TIRED * Math.min(TIRED_CAP, l.tired));
    const sum = out.reduce((t, x) => t + x.v, 0), x = mults.reduce((t, m) => t * m.k, 1);
    return { list: out, sum, mults, k: Math.max(0.2, 1 + sum) * x };
  }
  marked() { return this.stats.fell.some((x) => x.by === this.challenger); } // he has beaten one of yours tonight
  fooled() { return !!this.trapResult?.bit && !TRAP_MAP[this.trapResult.id].forced; } // he has just taken the bait
  // What only counts for some hands: the table works these out (table.js)
  _hands() {
    const out = [], add = (id, on, v, x) => { if (v) out.push(x ? { id, on, v, x: true } : { id, on, v }); };
    for (const [id, on] of [['sleight', 'trick'], ['lock', 'block'], ['finale', 'last'], ['drill', 'drill'], ['toss', 'shed'], ['stand', 'behind'], ['cut', 'mark']]) add(`@${id}`, on, this.way(id));
    for (const c of this.live()) { const d = KIT_MAP[c.id]; if (d.on) add(c.as || c.id, d.on, d.grows ? +(d.v[c.lv - 1] * (c.n || 0)).toFixed(4) : d.v[c.lv - 1], d.x); }
    if (this.has('opening_night')) add('&opening_night', 'first', 1.5, true);
    return out;
  }
  // The share of his next hand that goes to you
  rakeRate(first = false, ahead = false) { return this.way('rake') + this.val('straw') + this.grown('roll') + (first ? this.val('fee') : 0) + (ahead ? this.val('scale') : 0); }
  power(i = this.duty, plan = this.plan) { return this.stake * leadOf(this.leaders[i]).m * this.bonuses(i, plan).k; }
  _spec(i = this.duty, plan = this.plan) {
    const l = this.leaders[i], f = this.tfx, deal = DEALS[Math.min(DEALS.length, this.val('dealer')) - 1] || [0, 0], bench = this.secret('kin') ? this.leaders.find((o, k) => k !== i && !o.down) : null, b = this.bonuses(i, plan);
    return { leader: l.id, second: bench?.id || null, base: this.stake * leadOf(l).m, add: b.sum, mults: b.mults, kit: this._hands(), lastX: this.mods.last, purse: this.chips,
      size: Math.max(4, HAND_SIZE + this._size() - (f.size || 0)), opening: deal[0] + (this.has('welcome') ? 3 : 0), more: deal[1], hands: Math.max(1, HANDS_PER_FIGHT + (this.has('grabber') ? 1 : 0) - (f.hands || 0)), discards: Math.max(0, DISCARDS + this._tosses() - (f.discards || 0)),
      seen: this.seen, count: this.count, levels: this.levels, deep: this.secret('drill'), shoe: this.shoe, star: this.star, past: this.hands, goat: this.val('goat'), nonstop: !!this.val('nonstop'), faceless: !!this.val('faceless'),
      guest: f.guest || [], off: f.off || null, fog: f.fog || 0, stash: this.tricks.length };
  }
  // What a fight usually comes to for this leader, played well: a few imaginary deals from your own shoe
  expect(i = this.duty, plan = this.plan) {
    const key = JSON.stringify([i, plan.venue?.id, plan.trap?.id, this.wave, this.chips, this.stake, this.kit, this.levels, this.tricks.length, this.leaders, this.shoe.length, this.stats.marks, this.trapResult?.bit, this.school, this.tickets.length, this.phase === 'plan']);
    this._memo = this._memo || new Map();
    if (this._memo.has(key)) return this._memo.get(key);
    if (this._memo.size > 60) this._memo.clear();
    const t = new Table(this._spec(i, plan)), run = this.run, jokers = run?.jokers.length || 0, per = this._tricksNow(), have = Math.min(this.tfx.tricks ?? 9, this.tricks.length);
    const iced = Math.max(0, (run?.getMaxJokers() || 5) - jokers) + (this.tfx.proof ? 0 : Math.min(jokers, 0.8 + (this.secret('lock') ? 1 : 0) + 0.3 * this.val('icebox') + 0.25 * this.val('seal') + (plan.venue?.id === 'locker' ? 1 : 0)));
    const lost = t.discardsLeft, guess = (n, hands) => {
      const used = Math.min(have, 0.8 * per * (n - 1)), s = Math.min(1, n / Math.max(1, hands - 1));
      return { tricks: used, sly: n > 1 && used >= n - 1.2, stash: Math.max(0, this.tricks.length - used), blocked: iced, down: this.tfx.proof ? 0 : iced / 2, shed: 3.4 * lost * s, fed: 0.7 * lost * s, sprung: n < hands ? lost / Math.max(1, hands - 1) : 0, discardsLeft: Math.max(0, Math.round(lost * (1 - s))),
        fresh: n === hands, foe: n % 2 ? 0 : 1e15, foeShed: 2 * (n - 1), foeType: n > 1 ? 'pair' : null, purse: this.chips };
    };
    const mine = 0.93 * forecast(t, { deals: 7, rnd: seeded(this.wave * 977 + i * 31 + 5), guess });
    const v = nice(mine + (this.weight || 0) * 0.75 * this.rakeRate() + (this.weight || 0) * (0.2 * this.val('fee') + 0.15 * this.val('scale')));
    this._memo.set(key, v);
    return v;
  }
  _size() { return (this.aura('vessel') ? 1 : 0) + (this.has('paint_brush') ? 1 : 0) + this.perm.size; } // more cards in hand than usual
  _tosses() { return this.val('luck') + (this.secret('toss') ? 1 : 0) + (this.aura('acorn') ? 1 : 0) + (this.has('wasteful') ? 1 : 0) + this.perm.tosses - (this.tier >= 5 ? 1 : 0); }

  // How likely the challenger is to take the bait
  baitOdds(trapId) {
    const t = TRAP_MAP[trapId];
    if (t.forced) return 1;
    if (this.tfx.wise) return 0;
    if (this.secret('setup')) return 1;
    const tr = this.def().traits[t.lure] || 0;
    let p = 0.35 + 0.17 * tr;
    if (t.lure === 'greed') p += this.run.money < 6 ? 0.15 : this.run.money > 25 ? -0.1 : 0;
    if (t.lure === 'pride') p += this.run.jokers.length >= 4 ? 0.06 : 0;
    if (t.lure === 'vice') p += this.wave >= 6 ? 0.08 : 0;
    return Math.max(0.1, Math.min(0.95, p + this.val('busker') + (this.has('informant') ? 0.15 : 0)));
  }

  // ----- Opening the doors -----
  _seat(run) { // your arrangements on the challenger's side of the table
    const e = run.env, v = this.plan.venue, boss = leadBoss(this.lead()), cold = Math.min(3, this.val('draft')), f = this.tfx;
    e.auras = this.auras();
    e.fx = v ? { ...VENUE_MAP[v.id].fx } : {};
    if (cold) { e.fx.handSize = (e.fx.handSize || 0) - 1; e.fx.discards = (e.fx.discards || 0) - (cold - 1); }
    e.kit = { iron: this.secret('lock') ? 1 : 0, icebox: this.val('icebox'), hypno: Math.min(0.8, this.val('hypno')), bump: Math.min(0.5, this.val('bump')), clock: this.val('clock') };
    e.guest = { proof: !!f.proof, more: f.more || 0, moreD: f.moreD || 0, mul: f.mul || 1, loose: !!f.loose };
    e.mood = this.today.weak || 1; e.benched = this.today.jokers || 0;
    e.hands = -(this.today.late || 0); e.decay = 0; e.haunted = null; e.stared = false; e.fight = null;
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
    const trap = this.plan.trap, paid = trap ? this.costOf(trap) : 0;
    for (const c of [this.plan.venue, trap]) if (c) this.stats.spent += this.costOf(c);
    this.hot = !!this.counter({ type: 'lead', ...this.lead() });
    this._seat(this.run);
    if (trap) {
      this.trapResult = this._bait(this.run, this.mods, trap.id);
      if (this.trapResult.bit) {
        this.stats.baited++; this.tally('chain');
        if (!TRAP_MAP[trap.id].forced) this._deed('bait');
      } else if (this.has('informant')) { this.chips += paid; if (this.cards.length < HAND_CAP) this.cards.push(trap); this.trapResult.lines.push('內線電話：籌碼退回來了，誘餌也收了回來'); }
      if (this.mods.chips) this.chips += this.mods.chips;
      this.phase = 'trap';
    } else this.phase = 'ready';
    this.save();
    return this.trapResult;
  }
  trapDone() { if (this.phase === 'trap') { this.phase = 'ready'; this.save(); } }

  // ----- The duel: you play a hand, they play a hand. What you have scored is what they have to reach. -----
  startDuel() {
    if (this.phase !== 'ready') return null;
    const run = this.run;
    if (this.val('ante') && this.chips >= 2) { this.chips -= 2; this.mods.ante = true; }
    this.wallet = this.chips;       // what 籌碼流 goes by for the whole fight
    arrange(run);
    const notes = run.selectBlind();
    const used = useTarots(run);
    if (this.tfx.jam) this._jam();
    this.hoped = this.expect();     // what the abilities that ask for a target go by until your last hand is down
    this.phase = 'duel'; this.turn = 'me';
    this.fixed = this.bonuses();    // what the multiplier starts from, for showing
    this.table = new Table(this._spec());
    this.trickReady = this._tricksNow(); this.lastTrick = null; this.mirrorUsed = false; this.watched = 0; this.foeLast = 0; this.sand = 1; this.ticketPaid = 0;
    this.iced = {}; this.raked = 0; this.omens = [];
    this._sync(this.table, run, this.hoped);
    this.save();
    return { notes, used };
  }
  _tricksNow() { return 1 + (this.secret('sleight') ? 1 : 0) + this.val('both'); }
  // What your school and your cards make of things may change from hand to hand: tell the table
  _refresh() {
    const t = this.table; if (!t) return;
    this.fixed = this.bonuses();
    Object.assign(t, { add: this.fixed.sum, mults: this.fixed.mults, kit: this._hands(), stash: this.tricks.length, goat: this.val('goat'), nonstop: !!this.val('nonstop') });
    for (const c of [...t.draw, ...t.hand]) t.weigh(c);
    t.tune();
  }
  _jam(off = null) { // one of your cards at random is out for the next hand
    for (const c of this.kit) if (c.jam) { delete c.off; delete c.jam; }
    const c = off || pickOf(this.kit.filter((x) => !x.off));
    if (c) { c.off = true; c.jam = true; }
    return c;
  }
  // Both sides see where the other one stands
  _sync(t, run, hoped) {
    const left = t.handsLeft, all = left + t.log.length;
    run.env.duel.done = t.done();
    run.targetScore = Math.max(1, Math.round(t.done() ? t.total : t.total + hoped * left / Math.max(1, all)));
    t.foe = run.roundScore;
    t.down = 0;
    for (const j of run.jokers) if (run.isJokerDisabled(j)) { t.down++; this.iced[j.uid] = 1; }
    t.blocked = t.down + Math.max(0, run.getMaxJokers() - run.jokers.length);
    t.stash = this.tricks.length; t.purse = this.chips;
  }
  sync() { this._sync(this.table, this.run, this.hoped); }
  myTurn() { return this.phase === 'duel' && this.turn === 'me'; }
  play(uids) {
    if (!this.myTurn()) return null;
    const t = this.table, run = this.run, f = this.tfx;
    t.purse = this.chips;
    const p = t.play(uids);
    if (!p) return null;
    const omen = (s) => this.omens.push(s), name = (u) => cardName(p.cards.find((c) => c.uid === u));
    this.chips = t.purse; this.seen = { ...t.seen }; this.count = { ...t.count }; this.hands++;
    this.stats.best = Math.max(this.stats.best, p.total);
    this.tally('snow');
    if (this.val('cat') && Math.random() < 1 / 3) { this.chips += this.val('cat'); p.pay += this.val('cat'); }
    if (this.item('printer') && !this.item('printer').off && t.log.length === 1 && p.cards.length === 1) { const { off, any, face, dark, ...c } = p.cards[0]; this.shoe.push(freshCard({ ...c, uid: freshCard().uid })); omen(`影分身：牌靴裡多了 1 張 ${cardName(c)}`); }
    if (p.broken.length) {
      this.shoe = this.shoe.filter((c) => !p.broken.includes(c.uid)); this.tally('shards', p.broken.length); this.stats.broke += p.broken.length;
      omen(`${p.broken.map(name).join('、')} 碎掉了`);
    }
    if (p.chill && !f.proof) {
      const got = shuffle(run.jokers.filter((j) => !run.isJokerDisabled(j))).slice(0, p.chill);
      for (const j of got) run.env.fight.chill.push(j.uid);
      if (got.length) omen(`藍蠟封：${got.map((j) => `【${JOKER_MAP[j.id].name}】`).join('')}凍住了`);
    }
    if (f.toll) { const n = Math.min(f.toll, this.chips); this.chips -= n; if (n) omen(`神偷：少了 ${n} 枚黑籌碼`); }
    if (f.share) { const n = Math.round(p.total * f.share); run.roundScore += n; omen(`模仿犯：他也拿到 ${n.toLocaleString()} 分`); }
    if (f.sack && t.log.length === 2) { const n = Math.round(t.total * (1 - f.sack)); t.total -= n; omen(`拆塔的：你累積的分數少了 ${n.toLocaleString()}`); }
    if (f.repo) { const c = this.kit.find((x) => !x.off); if (c) { c.off = true; omen(`收傢伙的：【${KIT_MAP[c.id].name}】被收走了`); } }
    if (f.jam && !t.done()) { const c = this._jam(); if (c) omen(`鬧場的：【${KIT_MAP[c.id].name}】這一手不能發動`); }
    if (t.done() && this.has('overtime') && this.overtimeLeft > 0 && run.roundScore >= t.total) { this.overtimeLeft = 0; t.handsLeft = 1; t.fill(); omen('延長賽：再給你 1 手'); }
    if (t.done() && this.secret('finale')) { run.env.fight.awe = 0.7; omen('好戲在後：他看呆了，接下來得分只剩七成'); }
    this._refresh();
    this._next();
    return p;
  }
  toss(uids) {
    const t = this.table, first = t?.shed === 0, r = this.myTurn() ? t.toss(uids) : null;
    if (!r) return r;
    this.tally('shred', r.length);
    const snow = this.item('snow'); if (snow?.n) { snow.n = 0; this.omens.push('雪球：棄牌了，從頭滾起'); }
    const seals = r.filter((c) => c.seal === 'purple' && !c.off).length, got = seals ? this.gainTricks(seals) : [];
    if (got.length) this.omens.push(`紫蠟封：拿到${got.map((id) => TRICK_MAP[id].name).join('、')}`);
    if (this.val('burner') && first && r.length === 1 && this.shoe.length > 20) {
      this.shoe = this.shoe.filter((c) => c.uid !== r[0].uid); this.chips += this.val('burner');
      this.omens.push(`焚化爐：${cardName(r[0])} 永遠離開了牌靴，拿 ${this.val('burner')} 枚黑籌碼`);
    }
    const run = this.run, wet = run.hand.filter((c) => !isStone(c) && !run.isCardDebuffed(c)).sort((a, b) => b.rank - a.rank).slice(0, this.val('drown'));
    if (wet.length) { run.env.fight.wet.push(...wet.map((c) => c.uid)); this.omens.push(`拖下水：他的 ${wet.map(cardName).join('、')} 弄濕了，這一場不算分`); }
    this._refresh(); this.sync();
    this.save();
    return r;
  }
  _takeFromHim(cards) {
    const run = this.run;
    run.hand = run.hand.filter((c) => !cards.includes(c));
    run.discardPile.push(...cards);
    run.sortHand(); run._refreshBossMarks(); run._ensureForced();
  }
  hint() { return advise(this.table, 20); }
  // Whose move is it? They hold back while they have no more hands than you: the last word is always theirs.
  _next() {
    this.sync();
    const t = this.table, run = this.run, out = !run.hand.length || run.handsLeft <= 0; // not a card left to play: all he can do is watch
    if (run.phase !== 'play') this.turn = 'over';
    else if (t.done()) this.turn = out || run.roundScore >= t.total ? 'over' : 'foe';
    else this.turn = !out && this.turn === 'me' && run.handsLeft > t.handsLeft ? 'foe' : 'me';
    const f = run.env.fight;
    if (this.turn === 'foe' && run.handsLeft === 1 && f && !f.sealed && this.val('seal') && !this.tfx.proof) { // his last hand: the strongest ones stay shut
      f.sealed = true;
      const got = run.jokers.filter((j) => !run.isJokerDisabled(j)).sort((a, b) => jokerWorth(run, b) - jokerWorth(run, a)).slice(0, this.val('seal'));
      for (const j of got) f.frozen.push(j.uid);
      if (got.length) { this.omens.push(`封條：${got.map((j) => `【${JOKER_MAP[j.id].name}】`).join('')}不能發動`); this.sync(); }
    }
    this.save();
  }
  think() { return foeThinks(this.run, this.table); }
  foeAct(a) {
    const run = this.run;
    if (a.type === 'sell') { const name = JOKER_MAP[a.joker.id].name; run.sellJoker(a.joker.uid); return { ...a, name }; }
    run.selectedUids = a.cards.map((c) => c.uid);
    if (a.type === 'discard') {
      const r = run.discardSelected(), sand = this._grow('discard');
      this.table.foeShed += a.cards.length;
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
    const take = (label, n) => { n = Math.round(n); if (n > 0) { t.total += n; this.raked += n; got.push({ label, n }); } return Math.max(0, n); };
    if (plan) {
      const rate = this.rakeRate(run.roundHands === 1, run.roundScore > t.total);
      take('稅務窗口', plan.tax || 0);
      if (t.tax) take('稅吏', plan.handTotal * t.tax);
      if (f?.siphon) { f.siphon = false; take('分流', plan.handTotal * 0.4); }
      if (rate) { const n = take('抽水', plan.handTotal * rate); if (this.secret('rake')) run.roundScore = Math.max(0, run.roundScore - Math.round(n / 2)); }
      if (got.length) { this._deed('raked'); this.tally('meter'); }
      if (this.ticketPaid < this.val('ticket')) { this.ticketPaid++; this.chips++; }
      t.foeType = plan.evalResult.id; this.foeLast = plan.handTotal;
    }
    this._refresh();
    d.done = t.done();
    if (d.done) run.targetScore = Math.max(1, t.total);
    const r = run.finishPlayStep(), sand = run.phase === 'play' ? this._grow('play') : null;
    this.trickReady = this._tricksNow();
    this._next();
    return { ...r, notes: sand ? [...(r.notes || []), sand] : r.notes, got };
  }
  canTrick(id) {
    if (this.phase !== 'duel' || this.turn === 'over' || this.run.phase !== 'play' || !this.trickReady || !this.tricks.includes(id)) return false;
    const t = this.table;
    if (this.tfx.tricks !== undefined && t.tricks >= this.tfx.tricks) return false;
    if (id === 'raise') return !t.done();
    if (id === 'snatch') return this.run.hand.filter((c) => !this.run.isStuck(c.uid)).length > 1;
    if (id === 'swap') return !t.done() && this.run.hand.some((c) => !isStone(c) && !this.run.isStuck(c.uid));
    if (id === 'erase') return this.foeLast > 0;
    if (id === 'freeze') return !this.tfx.proof;
    return true;
  }
  useTrick(id) {
    if (!this.canTrick(id)) return null;
    const run = this.run, t = this.table, f = run.env.fight, d = TRICK_MAP[id];
    let msg = d.now;
    const free = run.hand.filter((c) => !run.isStuck(c.uid));
    if (id === 'raise') t.boosts.push({ label: '加碼', k: 1.6 });
    else if (id === 'snatch') {
      const take = free.sort((a, b) => (isStone(b) ? 0 : b.rank) - (isStone(a) ? 0 : a.rank)).slice(0, Math.max(1, Math.min(3, run.hand.length - 1)));
      this._takeFromHim(take);
      msg = `抽走 ${take.map(cardName).join('、')}`;
    } else if (id === 'freeze') { const j = bestJoker(run); if (j) { f.chill.push(j.uid); msg = `【${JOKER_MAP[j.id].name}】凍住了`; } else msg = '他沒有小丑牌可以凍。'; }
    else if (id === 'spill') { const wet = shuffle(run.hand.filter((c) => !isStone(c) && !run.isCardDebuffed(c))).slice(0, 5); f.wet.push(...wet.map((c) => c.uid)); msg = wet.length ? `弄濕了 ${wet.map(cardName).join('、')}` : '湯灑了一桌，沒有牌遭殃。'; }
    else if (id === 'dull') f.dull = true;
    else if (id === 'ink') {
      const n = {}; for (const c of run.hand) if (!isStone(c)) n[c.suit] = (n[c.suit] || 0) + 1;
      const s = Object.keys(n).filter((x) => !f.suits.includes(x)).sort((a, b) => n[b] - n[a])[0];
      if (s) { f.suits.push(s); msg = `${SUIT_INFO[s].name} ${SUIT_INFO[s].symbol} 這一場不算分`; }
    } else if (id === 'rush') run.handsLeft = Math.max(1, run.handsLeft - 1);
    else if (id === 'pinch') { const n = Math.min(10, run.money); run.money -= n; this.chips += 3; msg = `${n ? `摸走 $${n}` : '他身上沒錢，只摸到收據'}，換到 3 枚黑籌碼`; }
    else if (id === 'copies') {
      const top = free.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank).slice(0, 4), was = top.map(cardName);
      for (const c of top) c.rank = 2 + Math.floor(Math.random() * 3);
      run.sortHand(); run._refreshBossMarks();
      msg = was.length ? `${was.join('、')} 變成 ${top.map(cardName).join('、')}` : '他手上沒有牌可以影印。';
    } else if (id === 'mark') run.discardsLeft = 0;
    else if (id === 'swap') {
      const his = free.filter((c) => !isStone(c)).sort((a, b) => b.rank - a.rank)[0], mine = [...t.hand].sort((a, b) => +marked(a) - +marked(b) || a.rank - b.rank)[0];
      run._destroyCards([his]);
      run.hand = run.hand.filter((c) => c !== his);
      const put = run._addCardToDeck(mine.rank, mine.suit);
      run.drawPile = run.drawPile.filter((x) => x !== put);
      run.hand.push(put); run.sortHand(); run._refreshBossMarks(); run._ensureForced();
      const c = { uid: `sw${this.nextUid++}`, suit: his.suit, rank: his.rank, enh: null, ed: null, seal: null };
      t.hand = t.hand.filter((x) => x !== mine); t.dress(c); t.hand.push(c);
      if (t.bell === mine.uid) t.bell = c.uid;
      t.arrange();
      msg = `用 ${cardName(mine)} 換到他的 ${cardName(his)}`;
    } else if (id === 'dark') { for (const c of run.hand) if (!run.faceDownUids.includes(c.uid)) run.faceDownUids.push(c.uid); }
    else if (id === 'erase') { const n = Math.min(run.roundScore, Math.round(this.foeLast / 2)); run.roundScore -= n; this.foeLast -= n; msg = `他的上一手少了 ${n.toLocaleString()} 分`; }
    else if (id === 'siphon') f.siphon = true;
    this.trickReady--;
    this.stats.tricks++; t.tricks++; t.sly = true;
    this.tally('notes');
    this.lastTrick = id;
    f.tricks.push(id);
    let back = null; // one of three ways it may end up in your hand again
    if (this.aura('looking_glass') && !this.mirrorUsed) { this.mirrorUsed = true; back = '倒影'; }
    else if (this.watched < this.val('watch')) { this.watched++; back = '把風的'; }
    else if (this.has('refill') && Math.random() < 1 / 3) back = '再來一張';
    if (!back) this.tricks.splice(this.tricks.indexOf(id), 1);
    this._refresh(); this.sync();
    this.save();
    return { id, msg, back };
  }

  // The cards are down: somebody leaves the table.
  settle() {
    if (this.phase !== 'duel' || this.turn !== 'over') return null;
    const run = this.run, t = this.table, me = this.lead(), alone = this.standing().length === 1, vip = this.vip();
    const lost = run.phase === 'cashout' || (run.phase === 'play' && run.roundScore >= t.total);
    if (lost && run.phase === 'play') run._winBlind();
    if (alone && !lost) this.stats.solo = (this.stats.solo || 0) + 1;
    const iced = Object.keys(this.iced).length, types = t.log.map((x) => x.type), level = this.level();
    const out = { won: !lost, leader: { ...me }, name: leadBoss(me).name, me: t.total, foe: run.roundScore, types, tossed: t.shed, behind: !!this.behind, foeHands: run.roundHands, chips: 0, rows: [], broke: !!run.bossBroken,
      hot: this.hot, venue: this.plan.venue?.id || null, trap: this.trapResult, who: this.challenger, iced, raked: this.raked, school: this.school, level, tricks: t.tricks, vip, known: this.known().map((x) => x.id), left: t.discardsLeft, tier: this.tier };
    const pay = (label, n) => { if (n) { out.rows.push({ label, n }); out.chips += n; } };
    this.stats.raked += this.raked;
    this.tally('ledger', iced);
    this._deed('frozen', iced);
    for (const l of this.leaders) l.tired = l === me ? l.tired + 1 : 0;
    this.prev = me.id;
    const kept = this.plan.venue;
    pay('黃金牌', GOLD_PAY * t.hand.filter((c) => c.enh === 'gold' && !c.off).length);
    run.env.fight = null; run.env.duel = null;
    if (!lost) {
      const purse = this.chips, val = (id) => this.val(id);
      this.sent++; this.streak++; me.wins++;
      this.stats.sent.push(this.challenger);
      this.tally('roll'); this.tally('encore'); this.tally('piggy');
      out.rout = t.total >= ROUT * Math.max(1, run.roundScore);
      pay(vip ? '貴客的帳' : '他付的帳', Math.max(1, (vip ? VIP_PAY : PAY - (this.tier >= 2 ? 2 : 0)) + (this.today.pay || 0)));
      pay('大戶', this.tfx.pay || 0);
      pay('省下的棄牌', Math.min(3, t.discardsLeft));
      pay('利息', Math.min(this.has('seed_money') ? 2 * INTEREST_CAP : INTEREST_CAP, Math.floor(purse / INTEREST)));
      if (out.rout) { pay('大勝', ROUT_PAY); pay('圍觀', val('crowd')); this.stats.routs++; this.tally('gong'); }
      this.routed = out.rout;
      pay('加租', val('rent')); pay('利息牌', Math.min(val('interest'), Math.floor(purse / 4)));
      if (this.mods.ante) pay('押注', 4);
      if (this.raked > 0) pay('小費箱', val('tips'));
      const v = kept && VENUE_MAP[kept.id];
      if (v?.bounty) pay(v.name, v.bounty);
      const wax = this.item('candle');
      if (wax) { wax.n = (wax.n || 0) + 1; if (KIT_MAP.candle.v[wax.lv - 1] - 0.1 * wax.n < 0.05) { this.kit.splice(this.kit.indexOf(wax), 1); out.burnt = 'candle'; } }
      if (vip) {
        this.vips++; this.tally('wall'); this.stats.vips.push(...out.known);
        this.titles[this.wave + ACT] = this._titles(this.wave + ACT); // word gets round: the next one is known before you go shopping
        if (this.has('blank') && !this.blankDone) { this.blankN = (this.blankN || 0) + 1; if (this.blankN >= 2) { this.blankDone = true; out.blank = true; } }
      }
      if (kept && (kept.stay ? kept.stay > 1 : this.val('extend'))) this.kept = { id: kept.id, left: kept.stay ? kept.stay - 1 : Math.min(3, this.val('extend')) };
      this._record(out, me);
      if (types.some((x) => types.filter((y) => y === x).length >= 3)) this._deed('mono');
      if (t.shed >= 15) this._deed('shed');
      if (alone) this._deed('alone');
      this._deed('run', this.streak, true);
      this.phase = 'settled'; this.next = this.sent === DAWN ? 'dawn' : vip ? 'gift' : 'shop';
    } else {
      // someone may stay on their feet after all: the tumbler toy, or the last one of a school that is never finished
      const toy = this.item('tumbler'), rise = !toy && alone && this.secret('stand') && !this.risen;
      if (toy) { this.kit = this.kit.filter((c) => c !== toy); out.saved = '不倒翁'; } else if (rise) { this.risen = true; out.saved = SCHOOL_MAP.stand.saying; } else me.down = true;
      this.streak = this.secret('streak') ? Math.floor(this.streak / 2) : 0; this.routed = false;
      this.stats.fell.push({ id: me.id, by: this.challenger, wave: this.wave });
      out.gap = run.roundScore / Math.max(1, t.total);
      if (!this.standing().length) { this._clean(); this.finish(); out.end = true; out.opened = this.opened.splice(0); this.report = out; return out; }
      if (this.tier >= 8 && !out.saved && this.kit.length) { const c = this.kit.pop(); out.took = c.id; }
      pay(out.saved ? '大家湊的' : '其他首領湊的', FALL_PAY);
      const c = this.draw(this.cards.filter((x) => x.type === 'venue').length <= this.cards.filter((x) => x.type === 'trap').length ? 'venue' : 'trap');
      if (c) out.card = (c.type === 'venue' ? VENUE_MAP : TRAP_MAP)[c.id].name;
      run.claimCashout();
      out.shop = shop(run);
      run.leaveShop();
      run._rollAnteBlinds();
      this.climbed++;                // one fight and one shop further than when he arrived
      this.phase = 'settled'; this.next = this.has('staff_door') ? 'staff' : 'stay';
    }
    this._clean();
    this.chips += out.chips;
    out.opened = this.opened.splice(0);
    this.report = out;
    this.save();
    return out;
  }
  _clean() { for (const c of this.kit) { delete c.off; delete c.jam; } } // whatever a guest did to your cards ends with the fight
  // Things that open a school: by = how much more, or the best so far. Whatever opens is told after the duel.
  _deed(key, by = 1, best = false) {
    const d = SCHOOLS.find((s) => s.need?.key === key); if (!d || !by) return;
    const m = loadMeta(), was = m.deeds[key] || 0;
    if (was >= d.need.goal || (best && by <= was)) return;
    m.deeds[key] = Math.min(d.need.goal, best ? by : was + by);
    saveMeta(m);
    if (m.deeds[key] >= d.need.goal) this.opened.push(d.id);
  }
  _record(out, me) {
    const m = loadMeta(), was = LEADERS.filter((id) => leaderOpen(id, m)), learnt = formOpen(me.id, 'b', m);
    m.total++; m.sent[this.challenger] = (m.sent[this.challenger] || 0) + 1;
    m.leads[me.id] = (m.leads[me.id] || 0) + 1;
    m.schools[this.school] = Math.max(m.schools[this.school] || 0, this.sent);
    m.best = Math.max(m.best, this.sent);
    for (const id of out.known) m.titles[id] = (m.titles[id] || 0) + 1;
    if (this.sent === DAWN) {
      m.wins++; out.dawn = true;
      m.dawns[this.school] = Math.max(m.dawns[this.school] || 0, this.tier);
      if (this.tier >= m.stake && this.tier < STAKES.length) { m.stake = this.tier + 1; out.newStake = m.stake; }
    }
    saveMeta(m);
    out.report = LEADERS.filter((id) => leaderOpen(id, m) && !was.includes(id));
    out.learnt = !learnt && formOpen(me.id, 'b', m) && formsOf(me.id).length > 1;
  }
  advance() {
    if (this.phase !== 'settled') return;
    const next = this.next; this.next = null;
    if (next === 'stay') { this.sit(); return; }
    if (next === 'staff') { this.back = true; this.openShop(); return; }
    if (next === 'dawn') { this.phase = 'dawn'; this.save(); return; }
    if (next === 'gift') { this.openGift(); return; }
    this.openShop();
  }
  // The sun is up. Close for good, or stay open and see how far it goes.
  keepOpen() { if (this.phase !== 'dawn') return false; this.endless = true; this.openGift(); return true; }
  closeUp() { if (this.phase !== 'dawn') return false; this.finish(true); return true; }

  // ----- 莊家牌: where they come from -----
  _fits(c) { // could it do anything for you?
    const up = this.standing(), f = up.map((l) => FACTION_OF[l.id]).filter(Boolean);
    if (c.once && (this.used[c.id] || 0) >= c.once) return false;
    if (c.if === 'pact') return new Set(f).size < f.length;
    if (c.if === 'staff') return f.length > 0;
    if (c.if === 'bench') return up.length > 1;
    if (c.if === 'rake') return this.school === 'rake' || ['fee', 'straw', 'roll', 'scale'].some((x) => this.item(x)) || this.aura('taxman');
    if (c.if === 'fallen') return up.length < 3 || (this.school === 'stand' && !c.now);
    if (c.if === 'glass') return this.shoe.some((x) => x.enh === 'glass');
    if (c.id === 'copy') return this.kit.length > 0;
    return true;
  }
  _open(c) { return this._fits(c) && (c.now || (this.item(c.id)?.lv || 0) < maxStars(c.id)); }
  // One card for the shelf. min: at least this rare; own: from your own school; not: already lying there
  rollKit({ min = 1, own = false, not = [] } = {}) {
    const vip = this.has('vip_card') ? 2 : 1, luck = this.has('neon_sign') ? 3 : 1;
    const pool = KIT.filter((c) => c.r >= min && !not.includes(c.id) && this._open(c) && (!own || c.of.includes(this.school)));
    if (!pool.length) return min > 1 ? this.rollKit({ min: min - 1, not }) : null;
    const rs = Object.entries(RARITY).map(([r, x]) => ({ r: +r, w: x.w * (+r >= 3 ? vip : 1) })).filter((x) => pool.some((c) => c.r === x.r));
    const r = lot(rs).r, c = lot(pool.filter((x) => x.r === r), (x) => (this.item(x.id) ? 2.4 : 1) * (x.of.includes(this.school) ? 1.6 : 1));
    let ed = null;
    if (!c.now) { let u = Math.random() * 100; for (const [k, e] of Object.entries(KIT_EDS)) { u -= e.w * luck; if (u < 0) { ed = k; break; } } }
    return { id: c.id, ed };
  }
  _shelf(n, o = {}) {
    const out = [];
    for (let i = 0; i < n; i++) { const c = this.rollKit({ ...o, own: i === 0 && Math.random() < 0.62, not: out.map((x) => x.id) }) || this.rollKit({ ...o, not: out.map((x) => x.id) }); if (c) out.push(c); }
    return shuffled(out);
  }
  needsRoom(c) { return !KIT_MAP[c.id].now && !this.item(c.id) && c.ed !== 'neg' && !this.room(); }
  // A card joins you: a new one, one star more, or (the infirmary) somebody gets up. at: who.
  gain(id, ed = null, at = null) {
    const d = KIT_MAP[id], have = this.item(id);
    if (d.once) this.used[id] = (this.used[id] || 0) + 1;
    if (id === 'medic') { const l = this.leaders[at]?.down ? this.leaders[at] : this.leaders.find((x) => x.down); if (l) { l.down = false; l.tired = 0; } return null; }
    const worth = { foil: 1, holo: 2, poly: 3, neg: 4 };
    if (have) { have.lv = Math.min(maxStars(id), have.lv + 1); if (ed && (worth[ed] > (worth[have.ed] || 0))) have.ed = ed; }
    else this.kit.push({ id, lv: 1, n: 0, ed });
    this.peek = null;
    const m = loadMeta(); m.kit[id] = Math.max(m.kit[id] || 0, this.item(id).lv); saveMeta(m);
    return this.item(id);
  }
  // What a special guest leaves behind: one of three, for nothing
  openGift() {
    this.offer = [];
    for (let i = 0; i < 3; i++) { const c = this.rollKit({ min: Math.random() < 0.16 ? 3 : 2, own: i === 0, not: this.offer.map((x) => x.id) }); if (c) this.offer.push(c); }
    this.phase = 'gift';
    this.save();
  }
  takeGift(i, { at = null, out = null } = {}) { // out: the card that makes room
    const c = this.phase === 'gift' ? this.offer[i] : null;
    if (!c) return false;
    if (this.needsRoom(c)) { const o = this.item(out); if (!o || o.ed === 'neg') return false; this.chips += sellOf(o); this.kit.splice(this.kit.indexOf(o), 1); } // a negative one takes no place, so it frees none
    this.gain(c.id, c.ed, at);
    this.offer = null; this.openShop();
    return true;
  }
  skipGift() { if (this.phase !== 'gift') return false; this.chips += GIFT_SKIP; this.offer = null; this.openShop(); return true; }

  // ----- 後場 -----
  priceOf(base) { return Math.max(1, Math.floor(base * (this.has('clearance') ? 0.75 : 1)) + (this.tier >= 7 ? 1 : 0)); }
  kitPrice(c) { return this.priceOf(RARITY[KIT_MAP[c.id].r].cost + (KIT_EDS[c.ed]?.cost || 0)); }
  openShop() {
    this.shop = { cards: this._shelf(SHELF + (this.has('overstock') ? 1 : 0)), packs: [], rolls: 0, spent: 0 };
    for (let i = 0; i < PACKS_OUT; i++) this.shop.packs.push({ id: lot(PACKS.filter((p) => !this.shop.packs.some((x) => x.id === p.id))).id, free: this.has('free_pack') && !!this.freePack });
    this.freePack = false;
    if (this.ticketOut === null || this.ticketOut === undefined) { const l = TICKETS.filter((t) => !this.has(t.id)); this.ticketOut = l.length ? pickOf(l).id : ''; }
    if (this.secret('cut')) this.shop.news = this._apply([['enh', 1]]);
    this.pack = null; this.phase = 'shop';
    this.save();
  }
  _spend(n) {
    this.chips -= n; this.stats.spent += n; this.shop.spent += n;
    if (!this.has('gift_threshold')) return;
    this.gifted = (this.gifted || 0) + n;
    while (this.gifted >= GIFT_EVERY) { this.gifted -= GIFT_EVERY; this.shop.news = this._apply([['fav', 1]]); }
  }
  buyCard(i, { at = null } = {}) {
    const c = this.phase === 'shop' && !this.pack ? this.shop.cards[i] : null;
    if (!c || c.sold || this.needsRoom(c) || this.chips < this.kitPrice(c)) return false;
    this._spend(this.kitPrice(c)); c.sold = true; this.stats.bought++;
    this.gain(c.id, c.ed, at);
    this.save();
    return true;
  }
  rerollCost() { return Math.max(0, REROLL + this.shop.rolls - (this.has('reroll_surplus') ? 2 : 0)); }
  reroll() {
    if (this.phase !== 'shop' || this.pack || this.chips < this.rerollCost()) return false;
    this._spend(this.rerollCost()); this.shop.rolls++;
    this.shop.cards = this._shelf(SHELF + (this.has('overstock') ? 1 : 0));
    this.save();
    return true;
  }
  ticketPrice() { return this.priceOf(TICKET_COST); }
  buyTicket() {
    if (this.phase !== 'shop' || this.pack || !this.ticketOut || this.chips < this.ticketPrice()) return false;
    const id = this.ticketOut;
    this.tickets.push(id); this.ticketOut = '';
    this._spend(this.ticketPrice());
    if (id === 'overstock') { const c = this.rollKit({ not: this.shop.cards.map((x) => x.id) }); if (c) this.shop.cards.push(c); }
    this.save();
    return id;
  }
  packPrice(p) { return p.free ? 0 : this.priceOf(PACK_MAP[p.id].cost); }
  buyPack(i) {
    const p = this.phase === 'shop' && !this.pack ? this.shop.packs[i] : null;
    if (!p || p.sold || this.chips < this.packPrice(p)) return false;
    this._spend(this.packPrice(p)); p.sold = true; this.stats.packs++;
    this.openPack(p.id);
    return true;
  }
  _can(need) { return !need || (need === 'room' ? this.room() > 0 : need === 'plainKit' ? this.kit.some((c) => !c.ed) : need === 'planet' ? !!this.lastStar : need === 'kit' ? this.kit.length > 0 : need === 'plain' ? this.kit.some((c) => !c.ed) : need === 'star' ? this.kit.some((c) => c.lv < maxStars(c.id)) : true); }
  openPack(id) {
    const d = PACK_MAP[id], n = d.show + (this.has('big_pack') ? 1 : 0), opts = [];
    const from = (list) => { while (opts.length < n) { const l = list.filter((x) => this._can(x.need) && !opts.some((o) => o.id === x.id)); if (!l.length) break; opts.push({ id: lot(l).id }); } };
    if (d.kind === 'tarot') from(TAROTS); else if (d.kind === 'spectral') from(SPECTRALS);
    else if (d.kind === 'planet') { from(STARS_OUT.map((p) => ({ ...p, w: 1 + Math.min(4, (this.count[p.hand] || 0) * 0.25) }))); }
    else if (d.kind === 'kit') for (let i = 0; i < n; i++) { const c = this.rollKit({ not: opts.map((x) => x.id) }); if (c) opts.push(c); }
    else for (let i = 0; i < n; i++) opts.push(packCard());
    this.pack = { id, opts, left: d.take, table: ['tarot', 'spectral'].includes(d.kind) ? shuffled(this.shoe).slice(0, 8).map((c) => c.uid) : [] };
    this.save();
  }
  onTable() { return (this.pack?.table || []).map((u) => this.shoe.find((c) => c.uid === u)).filter(Boolean); }
  packDef(o) { const k = PACK_MAP[this.pack.id].kind; return k === 'tarot' ? TAROT_MAP[o.id] : k === 'spectral' ? SPECTRAL_MAP[o.id] : k === 'planet' ? STAR_MAP[o.id] : null; }
  // Take one of what is in the pack. uids: the cards of the shoe it is meant for. Returns what happened, in words, or null.
  choose(i, uids = [], at = null) {
    const o = this.pack?.opts[i], kind = this.pack && PACK_MAP[this.pack.id].kind;
    if (!o || o.taken || this.pack.left <= 0) return null;
    const d = this.packDef(o); let lines = [];
    if (d && !this._can(d.need)) return null;
    if (kind === 'kit') { if (this.needsRoom(o)) return null; this.gain(o.id, o.ed, at); lines = [`拿到【${KIT_MAP[o.id].name}】`]; }
    else if (kind === 'card') { const { taken, ...c } = o; this.shoe.push(c); lines = [`${cardName(c)} 放進牌靴`]; if (marked(c)) this._deed('mark'); }
    else if (kind === 'planet') { this.lastStar = d.hand; lines = this._train([d.hand]); }
    else {
      const cards = uids.map((u) => this.shoe.find((c) => c.uid === u)).filter(Boolean);
      if (d.pick && (cards.length < d.pick[0] || cards.length > d.pick[1])) return null;
      lines = this._cast(d, cards);
    }
    o.taken = true; this.pack.left--; this.peek = null;
    if (this.pack.left > 0 && !this.pack.opts.some((x) => !x.taken)) this.pack.left = 0;
    this.save();
    return lines;
  }
  closePack() { this.pack = null; this.save(); }
  leave() {
    if (this.phase !== 'shop' || this.pack) return false;
    if (this.has('window_shopping') && !this.shop.spent) { this.chips += 5; }
    this.shop = null;
    if (this.back) { this.back = false; this.sit(); return true; }
    if (this.wave === this.affairAt) {
      const l = AFFAIRS.filter((a) => !this.affairs.includes(a.id) && a.choices.some((c) => !c.cost && this._can(c.need)));
      this.affair = { id: pickOf(l.length ? l : AFFAIRS).id }; this.affairs.push(this.affair.id); this.affairAt = 0;
      const m = loadMeta(); m.affairs[this.affair.id] = (m.affairs[this.affair.id] || 0) + 1; saveMeta(m);
      this.phase = 'affair';
    } else this.phase = 'call';
    this.save();
    return true;
  }
  // ----- 夜裡的事 -----
  canDecide(k) { const c = this.phase === 'affair' && !this.affair.done ? AFFAIR_MAP[this.affair.id].choices[k] : null; return !!c && this.chips >= (c.cost || 0) && this._can(c.need); }
  decide(k) {
    if (!this.canDecide(k)) return null;
    const c = AFFAIR_MAP[this.affair.id].choices[k];
    this.chips -= c.cost || 0; this.stats.spent += c.cost || 0;
    const out = this._apply(c.ops);
    this.affair.done = out.length ? out : ['什麼都沒發生。'];
    this.save();
    return this.affair.done;
  }
  affairDone() { if (this.phase !== 'affair') return false; this.affair = null; this.phase = 'call'; this.save(); return true; }

  // ----- Working on the shoe -----
  _train(list) { return list.map((h) => { this.levels[h] = (this.levels[h] || 1) + 1; return `${handName(h)}升到 Lv.${this.levels[h]}（倍率 +${Math.round(TRAIN[h] * (this.levels[h] - 1) * 100)}%）`; }); }
  _mark(c, o) { Object.assign(c, o); this.stats.marks++; this._deed('mark'); return cardName(c); }
  _cast(d, cards) { // a tarot or a spectral card
    const names = () => cards.map(cardName).join('、'), drop = (l) => { this.shoe = this.shoe.filter((c) => !l.includes(c)); };
    const spare = () => shuffled(this.onTable()).slice(0, 1), edition = () => this._apply([['edition']]);
    if (d.enh) { for (const c of cards) this._mark(c, { enh: d.enh }); return [`${names()} 變成${MARK_NAME[d.enh]}`]; }
    if (d.suit) { const was = names(); for (const c of cards) c.suit = d.suit; return [`${was} 變成${SUIT_INFO[d.suit].name}`]; }
    if (d.seal) { for (const c of cards) this._mark(c, { seal: d.seal }); return [`${names()} 蓋上${SEAL_NAME[d.seal]}`]; }
    switch (d.id) {
      case 'hierophant': { const s = pickOf(SEALS4); for (const c of cards) this._mark(c, { seal: s }); return [`${names()} 蓋上${SEAL_NAME[s]}`]; }
      case 'strength': { const was = names(); for (const c of cards) c.rank = c.rank === 14 ? 2 : c.rank + 1; return [`${was} 變成 ${names()}`]; }
      case 'hanged': { const was = names(); drop(cards); return [`${was} 離開了牌靴`]; }
      case 'death': { const [a, b] = cards, was = cardName(a); Object.assign(a, { suit: b.suit, rank: b.rank, enh: b.enh, seal: b.seal }); return [`${was} 變成 ${cardName(b)} 的複製品`]; }
      case 'emperor': return this._apply([['tricks', 2]]);
      case 'priestess': return this._apply([['level', 2]]);
      case 'hermit': return this._apply([['chips', Math.min(10, this.chips)]]);
      case 'temperance': return this._apply([['chips', Math.min(15, this.kit.reduce((n, c) => n + sellOf(c), 0))]]);
      case 'wheel': return Math.random() < 0.5 ? edition() : ['輪子停在「沒有」。'];
      case 'judgement': return this._apply([['kit']]);
      case 'tower': this.soon.smash = true; return ['下一位挑戰者的樓梯，鬆了一階。'];
      case 'fool': return this._train([this.lastStar]);
      case 'cryptid': for (let i = 0; i < 2; i++) this.shoe.push(freshCard({ ...cards[0], uid: freshCard().uid })); return [`牌靴裡多了 2 張 ${names()}`];
      case 'aura': return edition();
      case 'familiar': case 'grim': {
        const [x] = spare(), got = Array.from({ length: d.id === 'grim' ? 2 : 3 }, () => freshCard({ rank: d.id === 'grim' ? 14 : 11 + Math.floor(Math.random() * 3), enh: pickOf(ENHS) }));
        if (x) drop([x]); this.shoe.push(...got); this._deed('mark', got.length); this.stats.marks += got.length;
        return [`${x ? cardName(x) : ''} 離開了牌靴`, `換來 ${got.map((c) => `${cardName(c)}（${MARK_NAME[c.enh]}）`).join('、')}`];
      }
      case 'sigil': { const s = pickOf(SUITS), l = this.onTable(); for (const c of l) c.suit = s; return [`${l.length} 張牌全部變成${SUIT_INFO[s].name}`]; }
      case 'immolate': { const l = shuffled(this.onTable()).slice(0, 5); drop(l); this.chips += 12; return [`${l.map(cardName).join('、')} 離開了牌靴`, '拿到 12 枚黑籌碼']; }
      case 'wraith': { const r = this._apply([['kit', 3]]); this.chips = 0; return [...r, '黑籌碼歸零']; }
      case 'ectoplasm': { const c = pickOf(this.kit.filter((x) => !x.ed)); c.ed = 'neg'; this.perm.size--; return [`【${KIT_MAP[c.id].name}】變成負片，不佔位子了`, '你的手牌上限 −1']; }
      case 'hex': { const c = pickOf(this.kit.filter((x) => !x.ed)); c.ed = 'poly'; this.kit = [c]; return [`【${KIT_MAP[c.id].name}】變成多彩`, '其他的莊家牌都不見了']; }
      case 'black_hole': return this._train(TYPES).slice(0, 0).concat('所有牌型各升 1 級');
      case 'soul': return this._apply([['kit', 4]]);
      default: return [];
    }
  }
  // Everything else that can happen to you in a night, in words
  _apply(ops) {
    const out = [], n1 = (n) => (n > 0 ? `拿到 ${n} 枚黑籌碼` : `少了 ${-n} 枚黑籌碼`);
    for (const [k, a, b, c4] of ops) {
      if (k === 'chips') { const n = Math.max(-this.chips, a); this.chips += n; if (n) out.push(n1(n)); }
      else if (k === 'tricks') { const got = this.gainTricks(a); out.push(got.length ? `拿到暗手：${got.map((id) => TRICK_MAP[id].name).join('、')}` : '暗手已經滿了'); }
      else if (k === 'cards') { const got = []; for (let i = 0; i < a; i++) { const c = this.draw(Math.random() < 0.5 ? 'venue' : 'trap'); if (c) got.push((c.type === 'venue' ? VENUE_MAP : TRAP_MAP)[c.id].name); } out.push(got.length ? `抽到${got.join('、')}` : '手上的場地和奇遇已經滿了'); }
      else if (k === 'level') out.push(...this._train(shuffled(TYPES).slice(0, a)));
      else if (k === 'fav') { const h = favourite(this.count) || 'pair'; for (let i = 1; i < a; i++) this._train([h]); out.push(...this._train([h])); }
      else if (k === 'enh') {
        const l = shuffled(this.shoe.filter((c) => !c.enh)).slice(0, a), got = l.map((c) => { const e = b || pickOf(ENHS); return `${this._mark(c, { enh: e })}（${MARK_NAME[e]}）`; });
        if (got.length) out.push(`動了手腳：${got.join('、')}`);
      } else if (k === 'stamp') { const l = shuffled(this.shoe.filter((c) => !c.seal)).slice(0, a), got = l.map((c) => { const s = pickOf(SEALS4); return `${this._mark(c, { seal: s })}（${SEAL_NAME[s]}）`; }); if (got.length) out.push(`蓋上蠟封：${got.join('、')}`); }
      else if (k === 'remove') {
        const l = (b === 'low' ? shuffled(this.shoe).sort((x, y) => +marked(x) - +marked(y) || x.rank - y.rank) : shuffled(this.shoe)).slice(0, Math.min(a, Math.max(0, this.shoe.length - 20)));
        this.shoe = this.shoe.filter((c) => !l.includes(c)); out.push(`${l.map(cardName).join('、')} 離開了牌靴`);
      } else if (k === 'add') {
        const src = b === 'best' ? [...this.shoe].sort((x, y) => best3(y) - best3(x))[0] : null, got = [];
        for (let i = 0; i < a; i++) got.push(src ? freshCard({ suit: src.suit, rank: src.rank, enh: src.enh, seal: src.seal }) : freshCard({ ...(b.rank ? { rank: b.rank } : {}), enh: b.enh ? pickOf(ENHS) : null, seal: b.seal ? pickOf(SEALS4) : null }));
        this.shoe.push(...got); if (b.enh || b.seal) { this._deed('mark', a); this.stats.marks += a; }
        out.push(`放進牌靴：${got.map((c) => `${cardName(c)}${marked(c) ? `（${[MARK_NAME[c.enh], SEAL_NAME[c.seal]].filter(Boolean).join('・')}）` : ''}`).join('、')}`);
      } else if (k === 'kit') {
        const pool = a === 4 ? KIT.filter((c) => c.r === 4 && this._open(c)) : null, c = pool ? (pool.length ? { id: pickOf(pool).id, ed: null } : null) : this.rollKit({ min: a || 1 });
        if (!c || this.needsRoom(c)) out.push('沒有位子可以放了'); else { this.gain(c.id, c.ed); out.push(`拿到【${KIT_MAP[c.id].name}】${c.ed ? `（${KIT_EDS[c.ed].name}）` : ''}`); }
      } else if (k === 'star') { const c = pickOf(this.kit.filter((x) => x.lv < maxStars(x.id))); if (c) { this.gain(c.id); out.push(`【${KIT_MAP[c.id].name}】升到 ${c.lv} 星`); } }
      else if (k === 'edition') { const c = pickOf(this.kit.filter((x) => !x.ed)); if (c) { c.ed = lot([{ id: 'foil', w: 5 }, { id: 'holo', w: 3.5 }, { id: 'poly', w: 1.5 }]).id; out.push(`【${KIT_MAP[c.id].name}】變成${KIT_EDS[c.ed].name}（${KIT_EDS[c.ed].desc}）`); } }
      else if (k === 'lose') { const c = pickOf(this.kit); if (c) { this.kit.splice(this.kit.indexOf(c), 1); out.push(`【${KIT_MAP[c.id].name}】不見了`); } }
      else if (k === 'auction') { const c = [...this.kit].sort((x, y) => sellOf(y) - sellOf(x))[0]; if (c) { const n = sellOf(c) * a; this.kit.splice(this.kit.indexOf(c), 1); this.chips += n; out.push(`【${KIT_MAP[c.id].name}】賣了 ${n} 枚黑籌碼`); } }
      else if (k === 'trade') {
        const c = pickOf(this.kit), at = this.kit.indexOf(c), up = Math.min(3, KIT_MAP[c.id].r + 1), pool = KIT.filter((x) => x.r === up && !x.now && !this.item(x.id) && this._fits(x)), got = pickOf(pool);
        if (got) { this.kit.splice(at, 1); this.gain(got.id, c.ed); out.push(`【${KIT_MAP[c.id].name}】換成【${got.name}】`); }
      } else if (k === 'rest') { for (const l of this.leaders) l.tired = 0; out.push('首領們都休息夠了'); }
      else if (k === 'promote') { const l = a === 'all' ? this.standing() : [this.lead().down ? this.standing()[0] : this.lead()]; for (const x of l) x.lv++; out.push(`${l.map((x) => leadBoss(x).name).join('、')} 提拔 1 次`); }
      else if (k === 'size') { this.perm.size += a; out.push(`整晚的手牌上限 ${a > 0 ? '+' : '−'}${Math.abs(a)}`); }
      else if (k === 'tosses') { this.perm.tosses += a; out.push(`整晚每一場${a > 0 ? '多' : '少'} ${Math.abs(a)} 次棄牌`); }
      else if (k === 'next') {
        this.soon[a] = a === 'weak' ? (this.soon.weak || 1) * b : (this.soon[a] || 0) + b;
        out.push({ weak: `下一位挑戰者得分 ${b > 1 ? '+' : '−'}${Math.round(Math.abs(b - 1) * 100)}%`, jokers: `下一位挑戰者有 ${b} 張小丑牌上不了場`, late: `下一位挑戰者少 ${b} 次出牌`, pay: `下一位挑戰者${b > 0 ? '多' : '少'}付 ${Math.abs(b)} 枚`, mine: `下一場你的倍率 +${Math.round(b * 100)}%` }[a]);
      } else if (k === 'flip') out.push(...(Math.random() < a ? this._apply(b) : this._apply(c4)));
    }
    return out;
  }
  finish(won = false) {
    this.phase = 'over'; this.won = won || !!this.endless;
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
      if (this.tfx.loose) return '首領的干擾對他沒有用';
      const suit = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suit && card.form !== 'c' && i.suits[suit] === 0) return `他的牌組裡沒有${SUIT_INFO[suit].name}`;
      if (card.id === 'plant' && card.form !== 'c' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'mask' && card.form !== 'b' && i.faces === 0) return '他的牌組裡沒有人頭牌';
      if (card.id === 'magnet' && (card.form === 'b' ? !run.deck.some((c) => c.ed || c.seal) : i.enh === 0)) return '他的牌組裡沒有這種牌';
      if (['frost', 'heart', 'acorn', 'leaf'].includes(card.id) && !run.jokers.length) return none;
      return null;
    }
    if (card.type === 'venue') return card.id === 'locker' && (!run.jokers.length || this.tfx.proof) ? (run.jokers.length ? '他的小丑牌不會被停用' : none) : null;
    if (this.tfx.wise && !TRAP_MAP[card.id].forced) return '他一定會看穿';
    if (['saw_box', 'auction', 'ghost'].includes(card.id) && !run.jokers.length) return none;
    if (card.id === 'ghost' && this.tfx.proof) return '他的小丑牌不會被停用';
    if (card.id === 'barber' && !run.jokers.some((j) => (j.state?.mult || 0) > 1 || (j.state?.xmult || 1) > 1 || (j.state?.chips || 0) > 1)) return '他還沒有養大的小丑牌';
    if (card.id === 'fortune' && run.handLevels[run.mostPlayedHandId()] <= 1) return '他最常打的牌型還是 Lv.1';
    if (card.id === 'collector' && i.money < 5) return `他身上只有 $${i.money}`;
    return null;
  }
  // Why it bites this challenger right now (null = nothing special)
  counter(card) {
    const i = this.intel(), run = this.run;
    if (card.type === 'lead') {
      if (this.tfx.loose) return null;
      const suitOf = { club: 'C', goad: 'S', head: 'H', window: 'D' }[card.id];
      if (suitOf && i.suits[suitOf] / i.size >= 0.32) return `他有 ${i.suits[suitOf]} 張${SUIT_INFO[suitOf].name}`;
      if (suitOf) return null;
      const top = i.hands[0];
      if (i.total >= 5 && i.topShare >= 0.45 && ['eye', 'arm'].includes(card.id)) return `他 ${Math.round(i.topShare * 100)}% 都打${top.name}`;
      if (i.total >= 5 && i.topShare < 0.4 && card.id === 'mouth') return '他的牌型很雜';
      if (card.id === 'magnet' && i.enh >= 6) return `他有 ${i.enh} 張增強牌`;
      if (['frost', 'heart'].includes(card.id) && run.jokers.length && run.jokers.length <= 3 && !this.tfx.proof) return `他只靠 ${run.jokers.length} 張小丑`;
      if (card.id === 'tooth' && i.money <= 4) return '他付不出錢';
      if (card.id === 'plant' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (['water', 'manacle'].includes(card.id) && ['straight', 'flush'].includes(top?.id)) return `他靠${top.name}，最怕手牌少`;
      if (card.id === 'flint' && top && top.lv >= 4) return `${top.name}已經 Lv.${top.lv}`;
      return null;
    }
    if (card.type === 'trap') {
      const p = this.baitOdds(card.id), d = TRAP_MAP[card.id];
      if (!p) return null;
      if (card.id === 'dye_vat' && this.challenger === 'checkered') return '他全靠兩種花色';
      if (card.id === 'medusa' && i.faces === 0) return null;
      if (card.id === 'medusa' && i.faces / i.size >= 0.26) return `他有 ${i.faces} 張人頭牌`;
      if (card.id === 'collector' && i.money >= 20) return `他身上有 $${i.money}`;
      if (card.id === 'barber' && run.jokers.some((j) => (j.state?.mult || 0) >= 8 || (j.state?.xmult || 1) >= 1.8 || (j.state?.chips || 0) >= 60)) return '他有養大的小丑牌';
      return !d.forced && p >= 0.7 && !this.dud(card) ? '他很容易上鉤' : null;
    }
    const v = VENUE_MAP[card.id];
    if (v.fx.repeatMul && i.total >= 5 && i.topShare >= 0.5) return `他 ${Math.round(i.topShare * 100)}% 都打${i.hands[0].name}`;
    if (v.fx.lockLeft && run.jokers.length && run.jokers.length <= 3 && !this.tfx.proof) return `他只靠 ${run.jokers.length} 張小丑`;
    if (v.fx.storm && Object.values(i.suits).filter((n) => n > 0).length === 2) return '他只有兩種花色';
    if (v.fx.toll && i.money <= 4) return '他付不出錢';
    return null;
  }

  // ----- The crystal ball: play the coming fight out many times on copies, no tricks -----
  copy() { // everything a duel can change, twice; nothing of it is saved
    return Object.assign(Object.create(House.prototype), this, {
      run: cloneRun(this.run), table: null, tricks: [], leaders: this.leaders.map((l) => ({ ...l })), kit: this.kit.map((c) => ({ ...c })), mods: { mine: 0, last: 1 }, stats: { ...this.stats },
      shoe: this.shoe.map((c) => ({ ...c })), cards: [...this.cards], seen: { ...this.seen }, count: { ...this.count }, omens: [], opened: [], _memo: new Map(), save() {}, _deed() {},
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
        const r = this.foeAct(this.think());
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
export const MARK_NAME = { mult: '倍率牌', glass: '玻璃牌', steel: '鋼鐵牌', lucky: '幸運牌', wild: '萬能牌', gold: '黃金牌' }, SEAL_NAME = { red: '紅蠟封', blue: '藍蠟封', purple: '紫蠟封', gold: '金蠟封' };

// A night begun when there were house rules instead of schools: each rule turns into the card it became.
function fromV2(d) {
  if (!d || d.v !== 2) return d;
  const kit = [], team = d.leaders.map((l) => FACTION_OF[l.id]).filter(Boolean);
  for (const r of d.rules || []) {
    const id = r in FROM_RULES ? FROM_RULES[r] : r, have = kit.find((c) => c.id === id);
    if (!id || !KIT_MAP[id]) continue;
    if (have) have.lv = Math.min(maxStars(id), have.lv + 1); else if (kit.length < SLOTS) kit.push({ id, lv: 1, n: 0 });
  }
  const best = SCHOOLS.map((s) => [s.id, kit.filter((c) => KIT_MAP[c.id].of.includes(s.id)).length]).sort((a, b) => b[1] - a[1])[0];
  Object.assign(d, { v: 3, kit, used: {}, count: {}, been: d.seen || [], seen: {}, omens: [], opened: [], news: [...(d.news || []), ...(kit.length ? ['原本的家規換成了莊家牌'] : [])], might: d.level, prev: null, iced: {}, raked: 0, watched: 0, fixed: [],
    school: best && best[1] ? best[0] : new Set(team).size < team.length ? 'kin' : 'finale' });
  delete d.rules; delete d.level;
  d.stats.raked = d.stats.raked || 0; d.trickReady = d.trickReady ? 1 : 0;
  const f = d.run?.env?.fight; if (f) { f.beats = f.beat ? [f.beat] : []; delete f.beat; }
  if (d.run?.env) d.run.env.kit = {};
  if (d.table) {
    const { power, turns = {}, ...t } = d.table, add = (id, on, v) => (v > 1.0001 ? [{ id, on, v: +(v - 1).toFixed(4) }] : []);
    d.table = { ...t, second: null, base: power, add: 0, lastX: 1, seen: {}, count: {}, deep: false, more: 0, blocked: 0, sly: false, sprung: 0, fav: null, typed: {}, kit: [...add('door', 'first', turns.first), ...add('night', 'late', turns.late), ...add('throne', 'last', turns.last)] };
  }
  if (d.phase === 'rule') { d.phase = 'settled'; d.next = 'pick'; d.offer = null; }
  if (d.phase === 'settled' && ['rule', 'call'].includes(d.next)) d.next = 'pick';
  return d;
}
// …and one begun before there was a backroom: it goes on from the same guest, with a plain shoe and a night of twelve.
function fromV3(d) {
  if (!d || d.v !== 3) return d;
  const w = Math.max(1, d.wave || 1), end = actOf(w) * ACT;
  Object.assign(d, { v: 4, tier: 1, shoe: newShoe(), levels: {}, tickets: [], perm: { size: 0, tosses: 0 }, vips: Math.floor((d.sent || 0) / ACT), routed: false, hands: Object.values(d.count || {}).reduce((a, b) => a + b, 0),
    titles: {}, tfx: {}, soon: {}, today: {}, affairs: [], affairAt: 0, ticketOut: null, freePack: false, overtimeLeft: 1, recastLeft: 1, star: 14, shop: null, pack: null, wallet: d.chips, kept: null, free: null, ticketPaid: 0,
    endless: (d.sent || 0) >= DAWN });
  Object.assign(d.stats, { vips: [], bought: 0, packs: 0, marks: 0, broke: 0, ...d.stats });
  if (d.wave && !(isVip(w) && ['duel', 'trap', 'ready', 'settled', 'plan'].includes(d.phase))) d.titles[end] = [{ id: pickOf(TITLES.filter((t) => !!t.final === isLast(end) && t.fx.off !== 'suit')).id }];
  for (const c of d.kit) c.ed = null;
  if (d.fixed && Array.isArray(d.fixed)) d.fixed = { list: d.fixed, sum: d.table?.add || 0, mults: [], k: 1 + (d.table?.add || 0) };
  if (d.run?.env) d.run.env.guest = {};
  if (d.table) d.table = { mults: [], levels: {}, star: 14, past: d.hands, goat: 0, nonstop: false, faceless: false, guest: [], off: null, fog: 0, stash: d.tricks.length, foeShed: 0, roll: 0.5, ...d.table };
  if (d.phase === 'pick' || (d.phase === 'settled' && d.next === 'pick')) { d.phase = 'settled'; d.next = 'shop'; }
  delete d.offer; delete d.asked;
  return d;
}
export { weigh, weighing, playOut, jokerWorth, bestJoker, cloneRun, cardName, nice, Challenger };
