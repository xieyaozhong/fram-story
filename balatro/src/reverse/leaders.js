// Your three leaders. Each one brings two things to the table: a way of raising your own multiplier (here),
// and the ability the main game knows them for, turned on the challenger (data.js, engine.js).
//
// A rule's k(t, cards, x) is what the hand's multiplier is taken times:
//   t      the table (table.js): discardsLeft, handsLeft, n (which hand this is, from 1), last, types, shed, fed…
//   cards  the cards being played, out of t.hand
//   x      what they make: { type, ord, all, r1, r2, n } (table.js, quick)
export const ORD = { high_card: 0, pair: 1, two_pair: 2, three_of_a_kind: 3, straight: 4, flush: 5, full_house: 6, four_of_a_kind: 7, straight_flush: 8 };

// A 萬能牌 is every suit at once; with 無面人 at the table so are J, Q and K, and everything has a face. off: a card this guest makes worthless.
export const isSuit = (c, s) => c.suit === s || c.enh === 'wild' || !!c.any;
export const isFace = (c) => (c.rank >= 11 && c.rank <= 13) || !!c.face;
export const atLast = (t) => t.handsLeft === 1 || !!t.nonstop; // your last hand; with 不夜城 every one of them is

const hits = (x, c) => !c.off && (x.all || c.rank === x.r1 || c.rank === x.r2);
function scored(cards, x, f) { let n = 0; for (const c of cards) if (hits(x, c) && f(c)) n++; return n; }
function kept(t, cards, f) { let n = 0; for (const c of t.hand) if (f(c)) n++; for (const c of cards) if (f(c)) n--; return n; }
const suit = (s) => (t, cards, x) => 1 + 0.12 * scored(cards, x, (c) => isSuit(c, s));
// the two biggest cards in hand both go down
function biggest(t, cards) {
  let a = 0, b = 0;
  for (const c of t.hand) { if (c.rank > a) { b = a; a = c.rank; } else if (c.rank > b) b = c.rank; }
  let na = 0, nb = 0;
  for (const c of cards) { if (c.rank === a) na++; else if (c.rank === b) nb++; }
  return a === b ? na >= 2 : na >= 1 && nb >= 1;
}
function smallest(t, cards) { let lo = 99; for (const c of t.hand) if (c.rank < lo) lo = c.rank; return cards.some((c) => c.rank === lo); }
function allSuits(cards) { const own = new Set(), free = cards.filter((c) => { if (c.enh === 'wild' || c.any) return true; own.add(c.suit); return false; }).length; return own.size + free >= 4; }
export const DICE = [0, 0.6, 0.6, 1, 1, 1.5, 2.5];

export const RULES = {
  // 監牢
  hook:      { text: '把手上最大的 2 張牌一起打出去，那一手倍率 +35%', k: (t, c) => (biggest(t, c) ? 1.35 : 1) },
  water:     { text: '每留著 1 次棄牌沒用，倍率 +20%', k: (t) => 1 + 0.2 * t.discardsLeft },
  manacle:   { text: '每少打 1 張牌（不到 5 張），那一手倍率 +12%', k: (t, c) => 1 + 0.12 * (5 - c.length) },
  head:      { text: '每張計分的紅心 ♥，那一手倍率 +12%', k: suit('H') },
  spider:    { text: '出牌時，每有 1 張 Q、K、A 留在手上，倍率 +15%', k: (t, c) => 1 + 0.15 * kept(t, c, (o) => o.rank >= 12) },
  wall:      { text: '沒有花招，天生就高', k: () => 1 },
  // 劇場
  curtain:   { text: '每一場的第一手，倍率 +80%', k: (t) => (t.n === 1 ? 1.8 : 1) },
  mask:      { text: '每張計分的 J、Q、K，那一手倍率 +12%', k: (t, c, x) => 1 + 0.12 * scored(c, x, isFace) },
  puppet:    { text: '把手上最小的牌也一起打出去，那一手倍率 +30%', k: (t, c) => (smallest(t, c) ? 1.3 : 1) },
  metronome: { text: '打出的張數和上一手不同，那一手倍率 +40%', k: (t, c) => (t.last && t.last.count !== c.length ? 1.4 : 1) },
  psychic:   { text: '打出的 5 張牌全部計分，那一手倍率 +25%', k: (t, c, x) => (x.n === 5 ? 1.25 : 1) },
  eye:       { text: '打出這一場還沒打過的牌型，那一手倍率 +30%', k: (t, c, x) => (t.types.includes(x.type) ? 1 : 1.3) },
  // 賭檯
  craps:     { text: '看骰子：1～2 點 ×0.6、3～4 點 ×1、5 點 ×1.5、6 點 ×2.5；棄牌會重擲', k: (t) => DICE[t.die] || 1, wild: true },
  taxman:    { text: '他每一手的得分，抽兩成加進你的分數', k: () => 1, tax: 0.2 },
  tooth:     { text: '每出一手，自動付 1 枚黑籌碼，倍率 +40%（沒有籌碼就沒有加成）', k: (t) => (t.purse > 0 ? 1.4 : 1), toll: 1 },
  ox:        { text: '你身上每有 2 枚黑籌碼，倍率 +5%（最多 +50%）', k: (t) => 1 + Math.min(0.5, 0.05 * Math.floor(t.purse / 2)) },
  mouth:     { text: '打出和第一手一樣的牌型：每重複一次，倍率再 +35%', k: (t, c, x) => (t.types.length && x.type === t.types[0] ? 1 + 0.35 * t.types.filter((y) => y === t.types[0]).length : 1) },
  domino:    { text: '打出順子或同花順，那一手倍率 +100%', k: (t, c, x) => (x.type === 'straight' || x.type === 'straight_flush' ? 2 : 1) },
  // 獸園
  plant:     { text: '每棄掉 1 張 J、Q、K 餵牠，這一場倍率 +10%', k: (t) => 1 + 0.1 * t.fed },
  serpent:   { text: '蛻皮：每棄掉 1 張牌，這一場倍率 +4%', k: (t) => 1 + 0.04 * t.shed },
  club:      { text: '每張計分的梅花 ♣，那一手倍率 +12%', k: suit('C') },
  goad:      { text: '每張計分的黑桃 ♠，那一手倍率 +12%', k: suit('S') },
  tide:      { text: '第 1、3 手漲潮，倍率 +60%；第 2、4 手退潮，倍率 −25%', k: (t) => (t.n % 2 ? 1.6 : 0.75) },
  frost:     { text: '出牌時分數落後給他，倍率 +60%', k: (t) => (t.total < t.foe ? 1.6 : 1) },
  // 工坊
  flint:     { text: '打出三條、葫蘆或四條，那一手倍率 +60%', k: (t, c, x) => (x.type === 'three_of_a_kind' || x.type === 'full_house' || x.type === 'four_of_a_kind' ? 1.6 : 1) },
  arm:       { text: '牌型比上一手更大，那一手倍率 +50%', k: (t, c, x) => (t.last && x.ord > ORD[t.last.type] ? 1.5 : 1) },
  needle:    { text: '你的最後一手，倍率 +120%', k: (t) => (atLast(t) ? 2.2 : 1) },
  hourglass: { text: '從上一手到這一手都沒有棄牌，那一手倍率 +35%', k: (t) => (t.fresh ? 1.35 : 1) },
  magnet:    { text: '打出對子或兩對，那一手倍率 +70%', k: (t, c, x) => (x.type === 'pair' || x.type === 'two_pair' ? 1.7 : 1) },
  pillar:    { text: '打出和上一手一樣的牌型，那一手倍率 +50%', k: (t, c, x) => (t.last && t.last.type === x.type ? 1.5 : 1) },
  window:    { text: '每張計分的方塊 ♦，那一手倍率 +12%', k: suit('D') },
  // 塔頂的八位
  house:         { text: '這一場每使過 1 張暗手，倍率 +20%', k: (t) => 1 + 0.2 * t.tricks },
  crown:         { text: '打出同花以上的牌型，那一手倍率 +30%', k: (t, c, x) => (x.ord >= 5 ? 1.3 : 1) },
  heart:         { text: '他每有 1 張小丑牌不能發動，倍率 +12%', k: (t) => 1 + 0.12 * t.down },
  bell:          { text: '每一手敲響你的 1 張手牌（🔔），把它打出去，倍率 +40%', k: (t, c) => (c.some((o) => o.uid === t.bell) ? 1.4 : 1), wild: true },
  acorn:         { text: '每張計分的 2～6，那一手倍率 +15%', k: (t, c, x) => 1 + 0.15 * scored(c, x, (o) => o.rank <= 6) },
  leaf:          { text: '打出的牌裡四種花色都有，那一手倍率 +50%', k: (t, c) => (c.length >= 4 && allSuits(c) ? 1.5 : 1) },
  looking_glass: { text: '打出和他上一手一樣的牌型，那一手倍率 +90%', k: (t, c, x) => (t.foeType === x.type ? 1.9 : 1) },
  vessel:        { text: '愈倒愈滿：每多打一手，倍率 +20%', k: (t) => 1 + 0.2 * (t.n - 1) },
};
