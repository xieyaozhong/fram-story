// The challenger's head: how they play a hand, what they throw away, what they buy.
// Plays are chosen by really scoring the likely candidates on a copy of the run, so every
// Boss ability, venue and trick you put in the way changes what they do.
import { BalatroRun } from '../engine.js';
import { evaluateHand } from '../poker.js';
import { HANDS, RANK_CHIPS, JOKER_MAP, TAROT_MAP, SPECTRAL_MAP, PACK_MAP, JOKER_BUILDS, PLANET_MAP } from '../data.js';
import { JOKER_POWER } from './power.js';

// How much a Joker is worth to them (1 = nothing), a little more if it fits their style.
export const power = (id) => JOKER_POWER[id] ?? ({ common: 1.15, uncommon: 1.35, rare: 1.6, legendary: 3 }[JOKER_MAP[id]?.rarity] || 1.2);
export function jokerWorth(run, j) {
  const st = j.state || {};
  let v = power(j.id);
  if (typeof st.xmult === 'number' && st.xmult > 1) v = Math.max(v, st.xmult * 1.15);
  if (typeof st.mult === 'number' && st.mult > 0) v = Math.max(v, 1 + st.mult / 25);
  if (typeof st.chips === 'number' && st.chips > 0) v = Math.max(v, 1 + st.chips / 160);
  if (j.ed) v *= { foil: 1.1, holo: 1.2, poly: 1.35, neg: 1.5 }[j.ed] || 1;
  if ((JOKER_BUILDS[j.id] || []).some((b) => (run.env?.style || []).includes(b))) v *= 1.12;
  return v;
}
export function bestJoker(run) {
  const live = run.jokers.filter((j) => !run.isJokerDisabled(j));
  return live.sort((a, b) => jokerWorth(run, b) - jokerWorth(run, a))[0] || null;
}

// A deep copy that can be played out without touching the real run.
export function cloneRun(run) {
  const c = Object.assign(Object.create(Object.getPrototypeOf(run)), JSON.parse(JSON.stringify(run)));
  relink(c);
  return c;
}
export function relink(c) {
  const by = new Map(c.deck.map((x) => [x.uid, x]));
  for (const k of ['drawPile', 'hand', 'discardPile', 'played']) c[k] = (c[k] || []).map((x) => by.get(x.uid) || x);
  return c;
}

const comboCache = new Map();
function combos(n, k) {
  const key = n * 10 + k;
  if (!comboCache.has(key)) {
    const out = [];
    const rec = (s, cur) => {
      if (cur.length === k) { out.push([...cur]); return; }
      for (let i = s; i < n; i++) { cur.push(i); rec(i + 1, cur); cur.pop(); }
    };
    rec(0, []);
    comboCache.set(key, out);
  }
  return comboCache.get(key);
}
const cardChips = (c) => (c.enh === 'stone' ? 50 : (RANK_CHIPS[c.rank] || 0)) + (c.extraChips || 0);
function roughScore(run, cards) {
  const ev = evaluateHand(cards, run._evalOpts());
  if (!ev) return { v: 0, ev: null };
  const st = run.getHandStats(ev.id);
  return { v: (st.chips + ev.scoringCards.reduce((n, c) => n + cardChips(c), 0)) * st.mult, ev };
}
// What they can see and touch: face-down and web-stuck cards are out.
const usable = (run) => run.hand.filter((c) => !run.isStuck(c.uid));
const visible = (run) => usable(run).filter((c) => !run.isFaceDown(c));

function ranked(run, h, top) {
  const k = Math.min(5, h.length);
  if (!k) return [];
  const pool = h.length > 10 ? [...h].sort((a, b) => b.rank - a.rank).slice(0, 10) : h;
  return combos(pool.length, Math.min(k, pool.length)).map((idx) => {
    const cards = idx.map((i) => pool[i]);
    return { cards, ...roughScore(run, cards) };
  }).sort((a, b) => b.v - a.v).slice(0, top);
}
function candidates(run) {
  const h = visible(run), dark = usable(run).filter((c) => run.isFaceDown(c));
  const out = [], seen = new Set();
  const add = (cards) => {
    if (!cards.length) return;
    const key = cards.map((c) => c.uid).sort().join();
    if (!seen.has(key)) { seen.add(key); out.push(cards); }
  };
  const best = ranked(run, h, 4);
  for (const s of best) add(s.cards);
  const top = best[0];
  if (top && top.ev) {
    const core = top.ev.scoringCards.filter((c) => top.cards.includes(c));
    add(core);
    const rest = h.filter((c) => !core.includes(c)).sort((a, b) => a.rank - b.rank).concat(dark);
    if (core.length < 3) add([...core, ...rest.slice(0, 3 - core.length)]);
    if (core.length < 4) add([...core, ...rest.slice(0, 4 - core.length)]);
    if (core.length < 5) add([...core, ...rest.slice(0, 5 - core.length)]);
  }
  const hi = [...h].sort((a, b) => b.rank - a.rank)[0];
  if (hi) add([hi]);
  if (!out.length) add(dark.slice(0, Math.min(5, dark.length))); // nothing to see: a blind hand
  return out;
}
export function bestPlay(run) {
  const forced = run.forcedUid;
  let best = null, bestV = -1, bestTotal = 0;
  for (let cards of candidates(run)) {
    if (forced && !cards.some((c) => c.uid === forced)) {
      const f = run.hand.find((c) => c.uid === forced);
      cards = [f, ...cards.slice(0, 4)];
    }
    const c = cloneRun(run);
    c.selectedUids = cards.map((x) => x.uid);
    const p = c.playSelected();
    if (!p) continue;
    const v = p.handTotal + Math.max(0, c.money - run.money) * run.targetScore * 0.01;
    if (v > bestV) { bestV = v; best = cards; bestTotal = p.handTotal; }
  }
  if (!best) {
    const f = run.hand.find((c) => c.uid === forced) || usable(run)[0] || run.hand[0];
    best = f ? [f] : [];
  }
  return { cards: best, total: bestTotal };
}
function junk(run) {
  const h = visible(run), dark = usable(run).filter((c) => run.isFaceDown(c));
  if (h.length + dark.length < 5) return null;
  const top = ranked(run, h, 1)[0];
  let keep = new Set();
  if (top && top.ev) {
    if (!['high_card', 'pair'].includes(top.ev.id)) return null;
    const bySuit = {};
    for (const c of h) (bySuit[c.suit] = bySuit[c.suit] || []).push(c);
    const draw = Object.values(bySuit).find((a) => a.length >= 4);
    keep = new Set(draw || (top.ev.id === 'pair' ? top.ev.scoringCards : []));
  }
  const out = dark.concat(h.filter((c) => !keep.has(c) && c.enh !== 'steel' && c.enh !== 'gold').sort((a, b) => a.rank - b.rank)).slice(0, 5);
  return out.length ? out : null;
}

// One decision at the table: { type: 'discard' | 'play' | 'sell', cards | joker }
export function decide(run) {
  if (run.leafActive && run.jokers.length) {
    return { type: 'sell', joker: [...run.jokers].sort((a, b) => jokerWorth(run, a) - jokerWorth(run, b))[0] };
  }
  const play = bestPlay(run);
  const need = run.targetScore - run.roundScore;
  const comfy = play.total >= need || (run.handsLeft > 1 && play.total * run.handsLeft * 0.85 >= need && play.total >= need * 0.45);
  if (!comfy && run.discardsLeft > 0) {
    const j = junk(run);
    if (j) {
      run.selectedUids = [...new Set([...(run.forcedUid ? [run.forcedUid] : []), ...j.map((c) => c.uid)])].slice(0, 5);
      const ok = run.canDiscard();
      const cards = run.getSelectedCards();
      run.selectedUids = [];
      if (ok) return { type: 'discard', cards };
    }
  }
  return { type: 'play', cards: play.cards };
}

// ----- Between hands and between fights -----
const GOOD_TAROT = { magician: 2, empress: 2, hierophant: 2, chariot: 1, justice: 1, devil: 1, strength: 2 };
// Cards that need a target are used on the opening hand, on what they are about to play.
export function useTarots(run) {
  const log = [];
  for (const it of [...run.consumables]) {
    if (it.kind !== 'tarot') continue;
    const def = TAROT_MAP[it.id];
    if (!def.minSel) continue;
    const h = visible(run);
    let sel = null;
    if (GOOD_TAROT[it.id]) {
      const top = ranked(run, h, 1)[0];
      if (top?.ev) sel = top.ev.scoringCards.filter((c) => !c.enh || it.id === 'strength').slice(0, def.maxSel);
    } else if (it.id === 'hanged') sel = [...h].sort((a, b) => a.rank - b.rank).slice(0, 2);
    else if (def.suit) {
      const n = h.filter((c) => c.suit === def.suit).length;
      if (n >= 2) sel = h.filter((c) => c.suit !== def.suit && !c.enh).slice(0, 3);
    }
    if (!sel || sel.length < def.minSel) continue;
    run.selectedUids = sel.map((c) => c.uid);
    const r = run.useConsumable(it.uid);
    run.selectedUids = [];
    if (r?.ok) log.push({ t: 'use', kind: 'tarot', id: it.id, msg: r.msg });
  }
  return log;
}
function useNow(run, log) {
  for (const it of [...run.consumables]) {
    const ready = it.kind === 'planet' || (it.kind === 'tarot' && TAROT_MAP[it.id].minSel === 0)
      || (it.kind === 'spectral' && ['black_hole', 'soul', 'ectoplasm'].includes(it.id));
    if (!ready) continue;
    run.selectedUids = [];
    const r = run.useConsumable(it.uid);
    if (r?.ok) log.push({ t: 'use', kind: it.kind, id: it.id, msg: r.msg });
  }
  if (run.consumables.length >= run.maxCons) {
    const it = run.consumables.find((c) => c.kind !== 'planet' && !(c.kind === 'tarot' && GOOD_TAROT[c.id])) || (run.consumables.length > run.maxCons ? run.consumables[0] : null);
    if (it) run.sellConsumable(it.uid);
  }
}
// Additive Jokers to the left, multipliers to the right.
const isTimes = (j) => /kw-x/.test(String(JOKER_MAP[j.id].desc(j, null) || ''));
export function arrange(run) {
  if (run.jokerOrderLocked) return;
  const key = (j) => { try { return isTimes(j) ? 1 : 0; } catch { return 0; } };
  run.jokers = run.jokers.map((j, i) => ({ j, i, k: key(j) })).sort((a, b) => a.k - b.k || a.i - b.i).map((x) => x.j);
}

// A whole visit to the shop. Returns what they did, for the page to tell.
export function shop(run) {
  const log = [];
  const P = (j) => jokerWorth(run, j);
  let guard = 14;
  while (guard-- > 0 && run.phase === 'shop') {
    useNow(run, log);
    const reserve = run.ante <= 2 || run.jokers.length < 3 ? 0 : Math.min(25, 5 * run.ante);
    let acted = false;
    for (let i = 0; i < run.shopMain.length; i++) {
      const s = run.shopMain[i];
      if (!s || s.bought) continue;
      const it = s.item;
      if (it.kind === 'joker') {
        if (run.jokers.length >= run.getMaxJokers()) {
          const weak = [...run.jokers].sort((a, b) => P(a) - P(b))[0];
          if (weak && P(it) > P(weak) * 1.25 && run.money + run.sellValue(weak) >= s.price) {
            run.sellJoker(weak.uid);
            if (run.buyShopMain(i, false).ok) { log.push({ t: 'swap', id: it.id, out: weak.id }); acted = true; }
          }
        } else if (run.money - s.price >= Math.min(reserve, 10) && P(it) >= 1.1) {
          if (run.buyShopMain(i, false).ok) { log.push({ t: 'joker', id: it.id }); acted = true; }
        }
      } else if (it.kind === 'planet' && run.money - s.price >= reserve) {
        if (run.buyShopMain(i, true).ok) { log.push({ t: 'planet', id: it.id }); acted = true; }
      } else if (it.kind === 'tarot' && GOOD_TAROT[it.id] && run.consumables.length < run.maxCons && run.money - s.price >= reserve + 4) {
        if (run.buyShopMain(i, false).ok) { log.push({ t: 'tarot', id: it.id }); acted = true; }
      }
    }
    for (let i = 0; i < (run.shopPacks || []).length; i++) {
      const sp = run.shopPacks[i];
      if (!sp || sp.bought) continue;
      const kind = PACK_MAP[sp.id].kind;
      if ((kind === 'planet' || (kind === 'joker' && run.jokers.length < run.getMaxJokers())) && run.money - sp.price >= reserve) {
        if (run.buyPack(i)) { log.push({ t: 'pack', id: sp.id }); openPack(run, log); acted = true; }
      }
    }
    if (run.shopVoucher && !run.shopVoucher.bought && run.money - 10 >= reserve + 10) {
      const id = run.shopVoucher.id;
      if (run.buyVoucher().ok) { log.push({ t: 'voucher', id }); acted = true; }
    }
    if (!acted && run.money - run.rerollPrice() >= reserve + 12 && guard > 7) { if (run.rerollShop()) acted = true; }
    if (!acted) break;
  }
  useNow(run, log);
  arrange(run);
  return log;
}
function openPack(run, log) {
  let guard = 6;
  while (run.phase === 'pack' && guard-- > 0) {
    let pick = -1, best = 0;
    run.activePack.items.forEach((it, i) => {
      if (it.picked) return;
      const v = it.kind === 'joker' ? (run.jokers.length < run.getMaxJokers() ? jokerWorth(run, it) : 0)
        : it.kind === 'planet' ? 1.2 + (PLANET_MAP[it.id].hand === run.mostPlayedHandId() ? 1 : 0) : 0;
      if (v > best) { best = v; pick = i; }
    });
    if (pick < 0) break;
    const it = run.activePack.items[pick];
    const r = run.pickFromPack(pick);
    if (!r || !r.ok) break;
    log.push({ t: it.kind, id: it.id, pack: true });
    if (run.phase === 'pack') useNow(run, log);
  }
  if (run.phase === 'pack') run.skipPack();
}
