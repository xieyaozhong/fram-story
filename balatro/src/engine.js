// Core Balatro-style roguelike state machine & deterministic scoring step planner.
// Zero DOM dependencies so it can be fully tested in headless Node.

import {
  SAVE_KEY, META_KEY, SUITS, RANKS, RANK_CHIPS, HANDS, getAnteBase,
  BOSS_BLINDS, SKIP_TAGS, JOKERS, JOKER_MAP, PLANETS, PLANET_MAP,
  TAROTS, TAROT_MAP, VOUCHERS, VOUCHER_MAP, PACKS, PACK_MAP,
  ENHANCEMENTS, EDITIONS, SEALS,
} from './data.js';
import { evaluateHand, cardHasSuit, isFaceCard } from './poker.js';

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

export function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { wins: 0, bestHand: 0, bestAnte: 1 };
}
export function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch {}
}

export class BalatroRun {
  constructor(deckId = 'red') {
    this.nextUid = 1;
    this.deckId = deckId;
    this.phase = 'blinds'; // blinds, play, cashout, shop, pack, victory, gameover
    this.ante = 1;
    this.round = 0;
    this.blindIdx = 0; // 0=small, 1=big, 2=boss
    this.money = deckId === 'yellow' ? 14 : 4;
    this.baseHands = deckId === 'blue' ? 5 : 4;
    this.baseDiscards = deckId === 'red' ? 4 : 3;
    this.handSize = 8;
    this.maxJokers = 5;
    this.maxCons = 2;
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
    this.grosExtinct = false;
    this.wonAnte8 = false;
    this.usedBossIds = [];

    this.handLevels = {};
    this.handPlayed = {};
    for (const id of Object.keys(HANDS)) {
      this.handLevels[id] = 1;
      this.handPlayed[id] = 0;
    }

    this.deck = [];
    this._buildStarterDeck(deckId);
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
  }

  _uid() { return `c${this.nextUid++}`; }

  _buildStarterDeck(deckId) {
    this.deck = [];
    const suits = deckId === 'checkered' ? ['S', 'S', 'H', 'H'] : SUITS;
    for (const s of suits) {
      for (const r of RANKS) {
        this.deck.push({ uid: this._uid(), suit: s, rank: r, enh: null, ed: null, seal: null, extraChips: 0 });
      }
    }
  }

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this)); } catch {}
  }
  static load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      const run = Object.assign(new BalatroRun(d.deckId || 'red'), d);
      // Re-link pile/hand card references to canonical deck objects so Tarot edits persist!
      const byUid = new Map(run.deck.map((c) => [c.uid, c]));
      const relink = (arr) => Array.isArray(arr) ? arr.map((c) => byUid.get(c.uid) || c) : [];
      run.drawPile = relink(run.drawPile);
      run.hand = relink(run.hand);
      run.discardPile = relink(run.discardPile);
      run.played = relink(run.played);
      if (run.activePack && Array.isArray(run.activePack.hand)) run.activePack.hand = relink(run.activePack.hand);
      return run;
    } catch { return null; }
  }
  static clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch {}
  }

  hasJoker(id) { return this.jokers.some((j) => j.id === id && j.uid !== this.disabledJokerUid); }

  getHandStats(handId) {
    const h = HANDS[handId] || HANDS.high_card;
    const lv = this.handLevels[handId] || 1;
    return {
      id: handId, name: h.name, level: lv,
      chips: h.chips + (lv - 1) * h.dChips,
      mult: h.mult + (lv - 1) * h.dMult,
    };
  }

  priceOf(base, isInitialShop = false) {
    if (isInitialShop && this.shopHalfOff) return Math.max(1, Math.floor(base * 0.5));
    return Math.max(1, Math.floor(base * this.discount));
  }

  sellValue(item) {
    return Math.max(1, Math.floor((item.cost || 2) / 2));
  }

  isCardDebuffed(card) {
    if (!this.currentBlind || this.currentBlind.kind !== 'boss') return false;
    const bid = this.currentBlind.boss.id;
    if (bid === 'club' && cardHasSuit(card, 'C')) return true;
    if (bid === 'goad' && cardHasSuit(card, 'S')) return true;
    if (bid === 'head' && cardHasSuit(card, 'H')) return true;
    if (bid === 'window' && cardHasSuit(card, 'D')) return true;
    if (bid === 'plant' && isFaceCard(card)) return true;
    return false;
  }

  _rollAnteBlinds() {
    const base = getAnteBase(this.ante);
    let bossPool = BOSS_BLINDS.filter((b) => (this.ante === 8 ? b.finisher : !b.finisher && !this.usedBossIds.includes(b.id)));
    if (bossPool.length === 0) bossPool = BOSS_BLINDS.filter((b) => !b.finisher);
    const boss = pick(bossPool);
    this.usedBossIds.push(boss.id);
    const t1 = pick(SKIP_TAGS);
    const t2 = pick(SKIP_TAGS.filter((t) => t.id !== t1.id));
    this.anteBlinds = [
      { idx: 0, kind: 'small', name: '小盲注', short: 'SB', target: base, reward: 3, tag: t1, status: 'current' },
      { idx: 1, kind: 'big',   name: '大盲注', short: 'BB', target: Math.round(base * 1.5), reward: 4, tag: t2, status: 'upcoming' },
      { idx: 2, kind: 'boss',  name: boss.name, short: 'BOSS', target: Math.round(base * boss.mult), reward: 5, boss, status: 'upcoming' },
    ];
    this.blindIdx = 0;
  }

  _rollAnteVoucher() {
    const avail = VOUCHERS.filter((v) => !this.vouchers.includes(v.id));
    this.shopVoucher = avail.length ? { kind: 'voucher', id: pick(avail).id, bought: false } : null;
  }

  selectBlind() {
    if (this.phase !== 'blinds') return;
    const b = this.anteBlinds[this.blindIdx];
    this.currentBlind = b;
    this.targetScore = b.target;
    this.roundScore = 0;
    this.round++;
    this.handsLeft = b.kind === 'boss' && b.boss.id === 'needle' ? 1 : this.baseHands;
    this.discardsLeft = b.kind === 'boss' && b.boss.id === 'water' ? 0 : this.baseDiscards;
    this.usedHandsThisRound = [];
    this.disabledJokerUid = null;
    this.selectedUids = [];
    this.played = [];
    this.discardPile = [];
    this.drawPile = shuffle([...this.deck]);
    this.hand = [];
    this._drawToFull();
    this._pickDisabledJokerIfHeart();
    this.phase = 'play';
    this.save();
  }

  skipBlind() {
    if (this.phase !== 'blinds') return null;
    const b = this.anteBlinds[this.blindIdx];
    if (!b || b.kind === 'boss') return null;
    b.status = 'done';
    this.skips++;
    const tag = b.tag;
    let msg = `跳過！獲得【${tag.name}】`;
    if (tag.id === 'economy') {
      const gain = Math.min(40, this.money);
      this.money += gain;
      msg = `雙倍標籤！獲得 +$${gain}`;
    } else if (tag.id === 'speed_tag') {
      const gain = this.skips * 5;
      this.money += gain;
      msg = `極速標籤！獲得 +$${gain}`;
    } else if (tag.id === 'planet_tag') {
      const pool = PLANETS.filter((p) => !p.secret || this.handPlayed[p.hand] > 0);
      const pl = pick(pool);
      this.handLevels[pl.hand] += 2;
      msg = `天體標籤！${HANDS[pl.hand].name} 連升 2 級！`;
    } else if (tag.id === 'tarot_tag') {
      let added = 0;
      for (let i = 0; i < 2; i++) {
        if (this.consumables.length < this.maxCons) {
          this.consumables.push(this._makeConsumable('tarot', pick(TAROTS).id));
          added++;
        }
      }
      msg = `魔術標籤！獲得 ${added} 張隨機塔羅牌`;
    } else {
      this.tags.push(tag.id);
    }
    this.blindIdx++;
    if (this.anteBlinds[this.blindIdx]) this.anteBlinds[this.blindIdx].status = 'current';
    this.save();
    return msg;
  }

  _pickDisabledJokerIfHeart() {
    if (this.currentBlind?.kind === 'boss' && this.currentBlind.boss.id === 'heart' && this.jokers.length > 0) {
      this.disabledJokerUid = pick(this.jokers).uid;
    } else {
      this.disabledJokerUid = null;
    }
  }

  _drawToFull() {
    while (this.hand.length < this.handSize && this.drawPile.length > 0) {
      this.hand.push(this.drawPile.pop());
    }
    this.sortHand();
  }

  sortHand(mode = this.sortMode) {
    this.sortMode = mode;
    const suitOrd = { S: 0, H: 1, C: 2, D: 3 };
    if (mode === 'rank') {
      this.hand.sort((a, b) => b.rank - a.rank || suitOrd[a.suit] - suitOrd[b.suit]);
    } else {
      this.hand.sort((a, b) => suitOrd[a.suit] - suitOrd[b.suit] || b.rank - a.rank);
    }
  }

  toggleSelect(uid) {
    const idx = this.selectedUids.indexOf(uid);
    if (idx >= 0) {
      this.selectedUids.splice(idx, 1);
      return false;
    }
    if (this.selectedUids.length >= 5) return null;
    this.selectedUids.push(uid);
    return true;
  }

  getSelectedCards(source = this.hand) {
    // Preserve left-to-right visual order from hand
    const set = new Set(this.selectedUids);
    return source.filter((c) => set.has(c.uid));
  }

  previewSelected() {
    const sel = this.getSelectedCards();
    if (sel.length === 0) return null;
    const ev = evaluateHand(sel, { fourFingers: this.hasJoker('four_fingers') });
    if (!ev) return null;
    const st = this.getHandStats(ev.id);
    return { ...ev, ...st };
  }

  canPlay() {
    return this.phase === 'play' && this.handsLeft > 0 && this.selectedUids.length >= 1 && this.selectedUids.length <= 5;
  }
  canDiscard() {
    return this.phase === 'play' && this.discardsLeft > 0 && this.selectedUids.length >= 1 && this.selectedUids.length <= 5;
  }

  discardSelected() {
    if (!this.canDiscard()) return { events: [] };
    const sel = this.getSelectedCards();
    const events = [];
    const set = new Set(this.selectedUids);
    this.hand = this.hand.filter((c) => !set.has(c.uid));
    this.selectedUids = [];
    this.discardsLeft--;
    this.stats.cardsDiscarded += sel.length;

    for (const c of sel) {
      if (c.seal === 'purple' && !this.isCardDebuffed(c) && this.consumables.length < this.maxCons) {
        const t = this._makeConsumable('tarot', pick(TAROTS).id);
        this.consumables.push(t);
        events.push({ kind: 'info', uid: c.uid, text: `紫蠟封→${TAROT_MAP[t.id].name}` });
      }
      this.discardPile.push(c);
    }
    // Green joker -1 mult on discard
    for (const j of this.jokers) {
      if (j.id === 'green' && j.uid !== this.disabledJokerUid && (j.state.mult || 0) > 0) {
        j.state.mult--;
        events.push({ kind: 'joker_info', uid: j.uid, text: '-1 倍率' });
      }
    }
    this._drawToFull();
    this.save();
    return { events };
  }

  // Evaluates played cards, mutates run state safely, and returns an ordered event list for animated playback.
  playSelected() {
    if (!this.canPlay()) return null;
    const played = this.getSelectedCards();
    const set = new Set(this.selectedUids);
    this.hand = this.hand.filter((c) => !set.has(c.uid));
    this.selectedUids = [];
    this.played = played;
    this.handsLeft--;
    this.stats.handsPlayed++;

    const ev = evaluateHand(played, { fourFingers: this.hasJoker('four_fingers') });
    this.lastHandId = ev.id;
    const st = this.getHandStats(ev.id);

    // Boss: The Eye (no repeat hand types)
    const eyeBlocked = this.currentBlind?.kind === 'boss' && this.currentBlind.boss.id === 'eye'
      && this.usedHandsThisRound.includes(ev.id);
    if (!eyeBlocked) {
      this.usedHandsThisRound.push(ev.id);
      this.handPlayed[ev.id] = (this.handPlayed[ev.id] || 0) + 1;
    }

    let chips = eyeBlocked ? 0 : st.chips;
    let mult = eyeBlocked ? 0 : st.mult;
    const events = [];

    if (eyeBlocked) {
      events.push({ kind: 'banner', text: '靈視眼：不可重複打出相同牌型！得分 0', chips: 0, mult: 0 });
    } else {
      // Pre-play scaling (Green joker +1 mult)
      for (const j of this.jokers) {
        if (j.id === 'green' && j.uid !== this.disabledJokerUid) {
          j.state.mult = (j.state.mult || 0) + 1;
          events.push({ kind: 'joker_info', uid: j.uid, text: '+1 倍率' });
        }
      }

      const activeJokers = this.jokers.filter((j) => j.uid !== this.disabledJokerUid);
      const effectiveDefs = (idx) => {
        // Resolve Blueprint copying the Joker to its right (prevent cycle)
        let cur = this.jokers[idx];
        let guard = 6;
        while (cur && cur.id === 'blueprint' && cur.uid !== this.disabledJokerUid && guard-- > 0) {
          cur = this.jokers[idx + 1];
          idx++;
        }
        return cur && cur.uid !== this.disabledJokerUid ? cur : null;
      };

      const chadCount = this.jokers.reduce((acc, j, i) => {
        if (j.uid === this.disabledJokerUid) return acc;
        const eff = effectiveDefs(i);
        return acc + (eff && eff.id === 'chad' ? 2 : 0);
      }, 0);

      let firstFaceTriggered = false;
      const glassBrokenUids = new Set();

      // 1. Score each scoring played card (left to right)
      ev.scoringCards.forEach((c, sIdx) => {
        if (this.isCardDebuffed(c)) {
          events.push({ kind: 'debuff', target: 'card', uid: c.uid, text: '失效！', chips, mult });
          return;
        }
        const reps = 1 + (c.seal === 'red' ? 1 : 0) + (sIdx === 0 ? chadCount : 0);
        for (let rep = 0; rep < reps; rep++) {
          if (rep > 0) events.push({ kind: 'retrigger', target: 'card', uid: c.uid, text: '再次觸發！', chips, mult });
          const baseC = (RANK_CHIPS[c.rank] || 0) + (c.extraChips || 0);
          chips += baseC;
          events.push({ kind: 'chip', target: 'card', uid: c.uid, val: baseC, text: `+${baseC}`, chips, mult });

          if (c.enh === 'bonus') {
            chips += 30;
            events.push({ kind: 'chip', target: 'card', uid: c.uid, val: 30, text: '+30', chips, mult });
          } else if (c.enh === 'mult') {
            mult += 4;
            events.push({ kind: 'mult', target: 'card', uid: c.uid, val: 4, text: '+4', chips, mult });
          } else if (c.enh === 'glass') {
            mult = +(mult * 2).toFixed(2);
            events.push({ kind: 'xmult', target: 'card', uid: c.uid, val: 2, text: '×2', chips, mult });
          } else if (c.enh === 'lucky') {
            if (Math.random() < 0.2) {
              mult += 20;
              events.push({ kind: 'mult', target: 'card', uid: c.uid, val: 20, text: '+20', chips, mult });
            }
            if (Math.random() < 1 / 15) {
              this.money += 20;
              events.push({ kind: 'gold', target: 'card', uid: c.uid, val: 20, text: '+$20', chips, mult });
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

          // On-scored card Joker triggers
          const isFirstFace = isFaceCard(c) && !firstFaceTriggered;
          this.jokers.forEach((j, ji) => {
            if (j.uid === this.disabledJokerUid) return;
            const eff = effectiveDefs(ji);
            if (!eff) return;
            if (eff.id === 'greedy' && cardHasSuit(c, 'D')) { mult += 3; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+3', chips, mult }); }
            if (eff.id === 'lusty' && cardHasSuit(c, 'H')) { mult += 3; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+3', chips, mult }); }
            if (eff.id === 'wrathful' && cardHasSuit(c, 'S')) { mult += 3; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+3', chips, mult }); }
            if (eff.id === 'gluttonous' && cardHasSuit(c, 'C')) { mult += 3; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+3', chips, mult }); }
            if (eff.id === 'even_steven' && c.rank <= 10 && c.rank % 2 === 0) { mult += 4; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+4', chips, mult }); }
            if (eff.id === 'odd_todd' && ((c.rank <= 9 && c.rank % 2 === 1) || c.rank === 14)) { chips += 31; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: '+31', chips, mult }); }
            if (eff.id === 'scholar' && c.rank === 14) {
              chips += 20; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: '+20', chips, mult });
              mult += 4; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+4', chips, mult });
            }
            if (eff.id === 'smiley' && isFaceCard(c)) { mult += 5; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+5', chips, mult }); }
            if (eff.id === 'photograph' && isFirstFace) {
              mult = +(mult * 2).toFixed(2);
              events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×2', chips, mult });
            }
          });
        }
        if (isFaceCard(c)) firstFaceTriggered = true;
        if (c.enh === 'glass' && Math.random() < 0.25) glassBrokenUids.add(c.uid);
      });

      // 2. Held-in-hand triggers (Steel ×1.5, Baron King ×1.5, Red seal retrigger)
      for (const hc of this.hand) {
        if (this.isCardDebuffed(hc)) continue;
        const reps = 1 + (hc.seal === 'red' ? 1 : 0);
        for (let rep = 0; rep < reps; rep++) {
          if (hc.enh === 'steel') {
            mult = +(mult * 1.5).toFixed(2);
            events.push({ kind: 'xmult', target: 'hand', uid: hc.uid, text: '×1.5', chips, mult });
          }
          if (hc.rank === 13) {
            this.jokers.forEach((j, ji) => {
              if (j.uid === this.disabledJokerUid) return;
              const eff = effectiveDefs(ji);
              if (eff && eff.id === 'baron') {
                mult = +(mult * 1.5).toFixed(2);
                events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult });
              }
            });
          }
        }
      }

      // 3. Independent Joker triggers (left to right)
      this.jokers.forEach((j, ji) => {
        if (j.uid === this.disabledJokerUid) return;
        const eff = effectiveDefs(ji);
        if (eff) {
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
            case 'half': if (played.length <= 3) addM(20); break;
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
          }
        }
        // Joker's own edition
        if (j.ed === 'foil') { chips += 50; events.push({ kind: 'chip', target: 'joker', uid: j.uid, text: '+50', chips, mult }); }
        if (j.ed === 'holo') { mult += 10; events.push({ kind: 'mult', target: 'joker', uid: j.uid, text: '+10', chips, mult }); }
        if (j.ed === 'poly') { mult = +(mult * 1.5).toFixed(2); events.push({ kind: 'xmult', target: 'joker', uid: j.uid, text: '×1.5', chips, mult }); }
      });

      // Glass shatter events
      for (const uid of glassBrokenUids) {
        events.push({ kind: 'shatter', target: 'card', uid, text: '碎裂！', chips, mult });
        this.deck = this.deck.filter((c) => c.uid !== uid);
      }

      // Ice cream melts after hand
      for (let i = this.jokers.length - 1; i >= 0; i--) {
        const j = this.jokers[i];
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

    const handTotal = Math.round(chips * mult);
    this.roundScore += handTotal;
    if (handTotal > this.stats.bestHand) this.stats.bestHand = handTotal;

    const meta = loadMeta();
    if (handTotal > meta.bestHand) { meta.bestHand = handTotal; saveMeta(meta); }

    return {
      evalResult: ev,
      startChips: eyeBlocked ? 0 : st.chips,
      startMult: eyeBlocked ? 0 : st.mult,
      finalChips: chips,
      finalMult: mult,
      handTotal,
      events,
    };
  }

  // Called by UI right after scoring animation completes.
  finishPlayStep() {
    const broken = this._pendingBrokenUids || new Set();
    for (const c of this.played) {
      if (!broken.has(c.uid)) this.discardPile.push(c);
    }
    this.played = [];
    this._pendingBrokenUids = null;

    if (this.roundScore >= this.targetScore) {
      return this._winBlind();
    }
    if (this.handsLeft <= 0) {
      this.phase = 'gameover';
      BalatroRun.clearSave();
      return { outcome: 'gameover' };
    }

    // Boss: The Hook discards 2 random hand cards
    if (this.currentBlind?.kind === 'boss' && this.currentBlind.boss.id === 'hook') {
      for (let i = 0; i < 2 && this.hand.length > 0; i++) {
        const idx = Math.floor(Math.random() * this.hand.length);
        this.discardPile.push(this.hand.splice(idx, 1)[0]);
      }
    }
    this._drawToFull();
    this._pickDisabledJokerIfHeart();
    this.save();
    return { outcome: 'continue' };
  }

  _winBlind() {
    const b = this.currentBlind;
    b.status = 'done';
    const notes = [];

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

    // End-of-round Joker effects (Popcorn, Gros Michel, Cavendish, Golden)
    let goldenBonus = 0;
    for (let i = this.jokers.length - 1; i >= 0; i--) {
      const j = this.jokers[i];
      if (j.id === 'golden') goldenBonus += 4;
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

    const rows = [
      { label: `${b.name} 獎勵`, amount: b.reward },
    ];
    if (this.handsLeft > 0) rows.push({ label: `剩餘出牌 (${this.handsLeft} × $1)`, amount: this.handsLeft });
    const interest = Math.min(this.interestCap, Math.floor(this.money / 5));
    if (interest > 0) rows.push({ label: `利息（每 $5 獲 $1，上限 $${this.interestCap}）`, amount: interest });
    if (goldenBonus > 0) rows.push({ label: '黃金小丑獎勵', amount: goldenBonus });
    if (goldCards > 0) rows.push({ label: '手中黃金牌獎勵', amount: goldCards });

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

    if (b.kind === 'boss' && this.ante === 8 && !this.wonAnte8) {
      this.wonAnte8 = true;
      const meta = loadMeta();
      meta.wins = (meta.wins || 0) + 1;
      meta.bestAnte = Math.max(meta.bestAnte || 1, 8);
      saveMeta(meta);
    }
    this.save();
    return { outcome: 'win', notes };
  }

  claimCashout() {
    if (this.phase !== 'cashout' || !this.cashout) return;
    this.money += this.cashout.total;
    this.cashout = null;
    if (this.wonAnte8 && this.ante === 8 && this.blindIdx === 2) {
      this.phase = 'victory';
      this.save();
      return;
    }
    this._enterShop();
  }

  continueEndless() {
    this._enterShop();
  }

  // ===== SHOP =====
  _rollEdition(force = null) {
    if (force) return force;
    const r = Math.random();
    if (r < 0.015) return 'poly';
    if (r < 0.04) return 'holo';
    if (r < 0.08) return 'foil';
    return null;
  }

  _makeJoker(id, forceEd = null) {
    const def = JOKER_MAP[id];
    const ed = this._rollEdition(forceEd);
    const edExtra = ed === 'poly' ? 4 : ed === 'holo' ? 3 : ed === 'foil' ? 2 : 0;
    return {
      uid: this._uid(), kind: 'joker', id,
      cost: def.cost + edExtra,
      ed,
      state: def.init ? { ...def.init } : {},
    };
  }

  _makeConsumable(kind, id) {
    return { uid: this._uid(), kind, id, cost: 3 };
  }

  _pickRandomJoker(rarityOverride = null) {
    const owned = new Set(this.jokers.map((j) => j.id));
    let rarity = rarityOverride;
    if (!rarity) {
      const r = Math.random();
      rarity = r < 0.68 ? 'common' : r < 0.93 ? 'uncommon' : 'rare';
    }
    let pool = JOKERS.filter((j) => j.rarity === rarity && !owned.has(j.id) && (!j.hiddenUntil || this[j.hiddenUntil]));
    if (pool.length === 0) pool = JOKERS.filter((j) => !owned.has(j.id) && (!j.hiddenUntil || this[j.hiddenUntil]));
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
    this.shopHalfOff = this.tags.includes('coupon');
    this.tags = this.tags.filter((t) => t !== 'coupon');
    this._stockShopMain(true);
    const p1 = pick(PACKS);
    const p2 = pick(PACKS.filter((p) => p.id !== p1.id));
    this.shopPacks = [
      { uid: this._uid(), id: p1.id, price: this.priceOf(p1.cost, true), bought: false },
      { uid: this._uid(), id: p2.id, price: this.priceOf(p2.cost, true), bought: false },
    ];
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
        const def = this._pickRandomJoker(wantRare && !usedRare ? 'rare' : null);
        if (wantRare && !usedRare) usedRare = true;
        const jk = this._makeJoker(def.id, wantHolo && !usedHolo ? 'holo' : null);
        if (wantHolo && !usedHolo) usedHolo = true;
        this.shopMain.push({ item: jk, price: this.priceOf(jk.cost, isInitial), bought: false });
      } else if (r < 0.56) {
        const def = this._pickRandomJoker();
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

  rerollShop() {
    if (this.phase !== 'shop' || this.money < this.rerollCost) return false;
    this.money -= this.rerollCost;
    this.rerollCost++;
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
      if (this.jokers.length >= this.maxJokers) return { ok: false, reason: '小丑欄位已滿！' };
      this.money -= slot.price;
      slot.bought = true;
      this.jokers.push(it);
      this.save();
      return { ok: true, kind: 'joker' };
    }
    if (useImmediately && (it.kind === 'planet' || (it.kind === 'tarot' && TAROT_MAP[it.id].minSel === 0))) {
      this.money -= slot.price;
      slot.bought = true;
      const res = this._applyConsumable(it, []);
      this.save();
      return { ok: true, kind: it.kind, msg: res.msg };
    }
    if (this.consumables.length >= this.maxCons) return { ok: false, reason: '消耗牌欄位已滿！' };
    this.money -= slot.price;
    slot.bought = true;
    this.consumables.push(it);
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
    this.vouchers.push(def.id);
    if (def.id === 'overstock') this.shopSlots++;
    if (def.id === 'clearance') this.discount = 0.75;
    if (def.id === 'seed_money') this.interestCap = 10;
    if (def.id === 'grabber') this.baseHands++;
    if (def.id === 'wasteful') this.baseDiscards++;
    if (def.id === 'paint_brush') this.handSize++;
    if (def.id === 'crystal_ball') this.maxCons++;
    if (def.id === 'reroll_surplus') { this.rerollBase = Math.max(2, this.rerollBase - 2); this.rerollCost = Math.max(2, this.rerollCost - 2); }
    this.save();
    return { ok: true, msg: `啟用優惠券【${def.name}】！` };
  }

  buyPack(idx) {
    const sp = this.shopPacks[idx];
    if (!sp || sp.bought || this.money < sp.price) return false;
    const def = PACK_MAP[sp.id];
    this.money -= sp.price;
    sp.bought = true;
    const items = [];
    for (let i = 0; i < def.count; i++) {
      if (def.kind === 'tarot') items.push(this._makeConsumable('tarot', pick(TAROTS).id));
      else if (def.kind === 'planet') items.push(this._makeConsumable('planet', this._pickRandomPlanet().id));
      else if (def.kind === 'joker') items.push(this._makeJoker(this._pickRandomJoker().id));
      else if (def.kind === 'card') {
        const enh = Math.random() < 0.75 ? pick(Object.keys(ENHANCEMENTS)) : null;
        const seal = Math.random() < 0.35 ? pick(Object.keys(SEALS)) : null;
        const ed = Math.random() < 0.2 ? pick(Object.keys(EDITIONS)) : null;
        items.push({ uid: this._uid(), kind: 'card', suit: pick(SUITS), rank: pick(RANKS), enh, seal, ed, extraChips: 0 });
      }
    }
    const sampleHand = def.kind === 'tarot' ? shuffle([...this.deck]).slice(0, this.handSize) : [];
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
      if (this.jokers.length >= this.maxJokers) return { ok: false, reason: '小丑欄位已滿！' };
      this.jokers.push(it);
      msg = `獲得【${JOKER_MAP[it.id].name}】！`;
    } else if (it.kind === 'card') {
      this.deck.push(it);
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
    if (it.kind === 'tarot' && TAROT_MAP[it.id].maxSel > 0) this.selectedUids = [];
    this.save();
    return res;
  }

  _applyConsumable(it, sel, handRef = null) {
    if (it.kind === 'planet') {
      const pl = PLANET_MAP[it.id];
      this.handLevels[pl.hand] = (this.handLevels[pl.hand] || 1) + 1;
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
        if (Math.random() < 1 / 3) {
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
        this.deck = this.deck.filter((c) => !ids.has(c.uid));
        this.hand = this.hand.filter((c) => !ids.has(c.uid));
        if (handRef) {
          for (let i = handRef.length - 1; i >= 0; i--) if (ids.has(handRef[i].uid)) handRef.splice(i, 1);
        }
        return { ok: true, kind: 'tarot', msg: `倒吊人：永久摧毀 ${sel.length} 張牌！` };
      }
      if (t.id === 'death') {
        const [left, right] = sel;
        left.suit = right.suit; left.rank = right.rank; left.enh = right.enh;
        left.ed = right.ed; left.seal = right.seal; left.extraChips = right.extraChips;
        return { ok: true, kind: 'tarot', msg: '死神：左側牌已複製右側牌！' };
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
    const val = this.sellValue(this.jokers[idx]);
    this.money += val;
    this.jokers.splice(idx, 1);
    this.save();
    return val;
  }

  sellConsumable(uid) {
    const idx = this.consumables.findIndex((c) => c.uid === uid);
    if (idx < 0) return 0;
    const val = this.sellValue(this.consumables[idx]);
    this.money += val;
    this.consumables.splice(idx, 1);
    this.save();
    return val;
  }

  moveJoker(fromIdx, toIdx) {
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= this.jokers.length || toIdx >= this.jokers.length || fromIdx === toIdx) return;
    const [jk] = this.jokers.splice(fromIdx, 1);
    this.jokers.splice(toIdx, 0, jk);
    this.save();
  }

  leaveShop() {
    if (this.phase !== 'shop') return;
    this.blindIdx++;
    if (this.blindIdx >= 3) {
      this.ante++;
      const meta = loadMeta();
      if (this.ante > (meta.bestAnte || 1)) { meta.bestAnte = this.ante; saveMeta(meta); }
      this._rollAnteBlinds();
      this._rollAnteVoucher();
    } else if (this.anteBlinds[this.blindIdx]) {
      this.anteBlinds[this.blindIdx].status = 'current';
    }
    this.phase = 'blinds';
    this.save();
  }
}
