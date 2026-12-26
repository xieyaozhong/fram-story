// Pure poker hand evaluator supporting Wild cards, Four Fingers, wheel straights,
// and secret hands (Five of a Kind, Flush House, Flush Five).

import { SUITS, HANDS } from './data.js';

// Stone cards have no rank and no suit; they always score when played.
export function isStone(card) { return !!card && card.enh === 'stone'; }

export function cardHasSuit(card, suit) {
  if (!card || isStone(card)) return false;
  if (card.enh === 'wild') return true;
  return card.suit === suit;
}

export function isFaceCard(card) {
  return !!card && !isStone(card) && (card.rank === 11 || card.rank === 12 || card.rank === 13);
}

function findFlush(cards, needed, allSuits = false) {
  if (allSuits) return cards.length >= needed ? [...cards] : null; // Prism: every card is every suit
  let best = null;
  for (const s of SUITS) {
    const matching = cards.filter((c) => cardHasSuit(c, s));
    if (matching.length >= needed && (!best || matching.length > best.length)) {
      best = matching;
    }
  }
  return best;
}

function findStraight(cards, needed) {
  if (cards.length < needed) return null;
  // Map unique rank -> best representative card (prefer highest/first)
  const byRank = new Map();
  for (const c of cards) {
    if (!byRank.has(c.rank)) byRank.set(c.rank, []);
    byRank.get(c.rank).push(c);
  }
  const uniq = [...byRank.keys()].sort((a, b) => b - a);
  if (uniq.includes(14)) uniq.push(1); // Ace low for A-2-3-4-5

  let bestRun = null;
  let run = [uniq[0]];
  for (let i = 1; i < uniq.length; i++) {
    if (uniq[i] === uniq[i - 1] - 1) {
      run.push(uniq[i]);
      if (run.length >= needed && (!bestRun || run.length > bestRun.length)) {
        bestRun = [...run];
      }
    } else if (uniq[i] !== uniq[i - 1]) {
      run = [uniq[i]];
    }
  }
  if (!bestRun) return null;
  const runRanks = new Set(bestRun.map((r) => (r === 1 ? 14 : r)));
  // Include all played cards participating in the straight run (take 1 per rank)
  const chosen = [];
  const used = new Set();
  for (const c of cards) {
    if (runRanks.has(c.rank) && !used.has(c.rank)) {
      used.add(c.rank);
      chosen.push(c);
    }
  }
  return chosen;
}

export function evaluateHand(allCards, opts = {}) {
  const { fourFingers = false, stoneRank = false, allSuits = false } = opts;
  if (!allCards || allCards.length === 0) return null;
  const needed = fourFingers ? 4 : 5;
  // Stone cards never help form a hand, but every played Stone card scores.
  const cards = allCards.filter((c) => !isStone(c));
  if (cards.length === 0 && !stoneRank) {
    return {
      id: 'high_card', info: HANDS.high_card,
      scoringIds: new Set(allCards.map((c) => c.uid)), scoringCards: [...allCards],
      contains: { pair: false, two_pair: false, three_of_a_kind: false, four_of_a_kind: false, straight: false, flush: false },
    };
  }

  // Stonehenge (stoneRank): Stone cards match each other like one more rank, below the 2.
  // They still have no suit and no place in a straight.
  const rankOf = (c) => (isStone(c) ? 0 : c.rank);
  const groups = new Map();
  for (const c of stoneRank ? allCards : cards) {
    if (!groups.has(rankOf(c))) groups.set(rankOf(c), []);
    groups.get(rankOf(c)).push(c);
  }
  const sortedGroups = [...groups.values()].sort((a, b) => b.length - a.length || rankOf(b[0]) - rankOf(a[0]));
  const counts = sortedGroups.map((g) => g.length);

  const flushCards = findFlush(cards, needed, allSuits);
  const straightCards = findStraight(cards, needed);
  const isFlush = !!flushCards;
  const isStraight = !!straightCards;

  // Contains flags (used by Jokers like Jolly, Duo, Tribe, Crazy, Droll, Zany, Mad)
  const contains = {
    pair: counts[0] >= 2,
    two_pair: counts[0] >= 2 && (counts[1] || 0) >= 2,
    three_of_a_kind: counts[0] >= 3,
    four_of_a_kind: counts[0] >= 4,
    straight: isStraight,
    flush: isFlush,
  };

  let handId = 'high_card';
  let scoring = [];

  if (counts[0] === 5 && isFlush) {
    handId = 'flush_five';
    scoring = [...cards];
  } else if (counts[0] === 3 && counts[1] === 2 && isFlush) {
    handId = 'flush_house';
    scoring = [...cards];
  } else if (counts[0] === 5) {
    handId = 'five_of_a_kind';
    scoring = [...sortedGroups[0]];
  } else if (isFlush && isStraight) {
    handId = 'straight_flush';
    const set = new Set([...flushCards, ...straightCards]);
    scoring = cards.filter((c) => set.has(c));
  } else if (counts[0] === 4) {
    handId = 'four_of_a_kind';
    scoring = [...sortedGroups[0]];
  } else if (counts[0] === 3 && counts[1] === 2) {
    handId = 'full_house';
    scoring = [...sortedGroups[0], ...sortedGroups[1]];
  } else if (isFlush) {
    handId = 'flush';
    const set = new Set(flushCards);
    scoring = cards.filter((c) => set.has(c));
  } else if (isStraight) {
    handId = 'straight';
    const set = new Set(straightCards);
    scoring = cards.filter((c) => set.has(c));
  } else if (counts[0] === 3) {
    handId = 'three_of_a_kind';
    scoring = [...sortedGroups[0]];
  } else if (counts[0] === 2 && counts[1] === 2) {
    handId = 'two_pair';
    const set = new Set([...sortedGroups[0], ...sortedGroups[1]]);
    scoring = allCards.filter((c) => set.has(c));
  } else if (counts[0] === 2) {
    handId = 'pair';
    scoring = [...sortedGroups[0]];
  } else {
    handId = 'high_card';
    let best = cards[0];
    for (const c of cards) if (c.rank > best.rank) best = c;
    scoring = best ? [best] : [];
  }

  if (cards.length !== allCards.length) {
    const keep = new Set(scoring);
    scoring = allCards.filter((c) => keep.has(c) || isStone(c));
  }
  return {
    id: handId,
    info: HANDS[handId],
    scoringIds: new Set(scoring.map((c) => c.uid)),
    scoringCards: scoring,
    contains,
  };
}
