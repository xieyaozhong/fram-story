// Core data definitions for 小丑牌：霓虹賭局 (Jester Deck)

export const SAVE_KEY = 'jester_deck_save_v1';
export const META_KEY = 'jester_deck_meta_v1';

export const SUITS = ['S', 'H', 'C', 'D']; // Spades, Hearts, Clubs, Diamonds
export const SUIT_INFO = {
  S: { symbol: '♠', name: '黑桃', color: 'var(--suit-S)' },
  H: { symbol: '♥', name: '紅心', color: 'var(--suit-H)' },
  C: { symbol: '♣', name: '梅花', color: 'var(--suit-C)' },
  D: { symbol: '♦', name: '方塊', color: 'var(--suit-D)' },
};

export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]; // 11=J, 12=Q, 13=K, 14=A
export const RANK_LABEL = {
  2:'2', 3:'3', 4:'4', 5:'5', 6:'6', 7:'7', 8:'8', 9:'9', 10:'10',
  11:'J', 12:'Q', 13:'K', 14:'A',
};
export const RANK_CHIPS = {
  2:2, 3:3, 4:4, 5:5, 6:6, 7:7, 8:8, 9:9, 10:10,
  11:10, 12:10, 13:10, 14:11,
};

// Every deck belongs to a partner character (see story.js). All but the red deck are unlocked by
// defeating that partner's Boss; while a partner is still locked, their Boss is guaranteed to be
// the Boss of the listed ante, so the unlock path follows the stages in order.
// A partner joins either when a specific Boss falls (unlock.boss, forced onto floor unlock.ante until
// then) or when a floor is cleared for the first time (unlock.stage). Listed in the order they join.
export const DECKS = [
  { id: 'red', name: '紅色牌組', color: '#fe5f55', icon: '♠', desc: '每回合額外獲得 <span class="kw-m">+1 次棄牌</span>，更輕鬆湊出大牌型。' },
  { id: 'blue', name: '藍色牌組', color: '#009dff', icon: '♥', unlock: { boss: 'hook', ante: 1 }, desc: '每回合 <span class="kw-c">+1 次出牌</span>；每打出一手，阿青多發你 <span class="kw-c">1 張牌</span>（本回合手牌上限 +1，最多 +4）。沒打完的手數 <span class="kw-m">不折現</span>。' },
  { id: 'yellow', name: '黃色牌組', color: '#f5c23b', icon: '♦', unlock: { boss: 'taxman', ante: 2 }, desc: '算利息時，金滿的 <span class="kw-g">$10 本金</span> 永遠算在裡面（身無分文也領 $2，存 $15 就領滿）；在商店買的小丑牌，賣出時 <span class="kw-g">拿回全額</span>。' },
  { id: 'checkered', name: '方格牌組', color: '#9b5de5', icon: '♣', unlock: { boss: 'window', ante: 3 }, desc: '開局 52 張僅由 <span class="kw-o">黑桃 ♠ 與紅心 ♥</span> 各 26 張組成，同花流最爽！' },
  { id: 'abandoned', name: '無面牌組', color: '#0d9488', icon: 'A', unlock: { boss: 'mask', ante: 4 }, desc: '開局牌組 <span class="kw-o">沒有人頭牌</span>（共 40 張），順子與同花更容易湊齊。' },
  { id: 'nebula', name: '星雲牌組', color: '#1d4ed8', icon: '★', unlock: { boss: 'psychic', ante: 5 }, desc: '開局 <span class="kw-p">消耗牌欄位 +1</span>，並持有 1 張隨機 <span class="kw-c">星球牌</span>。' },
  { id: 'painted', name: '彩繪牌組', color: '#f97316', icon: '✎', unlock: { stage: 6 }, desc: '手牌上限 <span class="kw-c">+1 張</span>、小丑牌欄位 <span class="kw-m">−1</span>；每回合第一手打出的牌裡，朵朵會替 1 張沒有增強的牌 <span class="kw-o">上色</span>（永久獲得隨機增強效果）。' },
  { id: 'green', name: '翠綠牌組', color: '#16a34a', icon: '$', unlock: { stage: 7 }, desc: '過關 <span class="kw-m">不發利息</span>，但每剩 1 次出牌 <span class="kw-g">+$2</span>；在商店每花滿 $5，錢伯就 <span class="kw-g">找零 $1</span>。別人靠存錢生錢，你靠花錢。' },
  { id: 'ghost', name: '幽靈牌組', color: '#64748b', icon: '✦', unlock: { boss: 'heart', ante: 8 }, desc: '開局持有 1 張 <span class="kw-p">幻靈牌</span>，且商店貨架有機會直接出現幻靈牌。' },
  { id: 'magic', name: '魔術牌組', color: '#c026d3', icon: '✧', unlock: { stage: 9 }, desc: '開局 <span class="kw-p">消耗牌欄位 +1</span>，並持有 2 張隨機 <span class="kw-p">塔羅牌</span>，第一關就能動手改牌。' },
  { id: 'black', name: '漆黑牌組', color: '#475569', icon: '☾', unlock: { stage: 10 }, desc: '小丑牌欄位 <span class="kw-o">+1</span>，開局就帶著 1 張隨機的 <span class="kw-o">普通小丑牌</span>，但每回合 <span class="kw-m">−1 次出牌</span>。' },
  // One for each of the younger schools. `skill`: something the partner does when asked, once a round or as often as it lasts
  { id: 'twin', name: '成雙牌組', color: '#ec4899', icon: '⚭', unlock: { boss: 'puppet', ante: 2 }, skill: 'mirror', desc: '每回合一次「<span class="kw-p">對鏡</span>」：選 1 張手牌，雙雙照出一張 <span class="kw-o">一模一樣的分身</span>，這回合當真的牌用，過關後消失。' },
  { id: 'powder', name: '火藥牌組', color: '#dc2626', icon: '✹', unlock: { boss: 'flint', ante: 3 }, skill: 'fuse', desc: '每關給你 <span class="kw-o">2 根火柴</span>，每回合最多「<span class="kw-p">點火</span>」一次：點著 1 張手牌，阿轟就開始數。馬上打 <span class="kw-x">×3</span>，等一手 <span class="kw-x">×4</span>，等兩手 <span class="kw-x">×5</span>，再不打就 <span class="kw-m">在手上炸掉</span>。打出去也會炸掉，離開牌組。' },
  { id: 'moon', name: '月相牌組', color: '#a5b4fc', icon: '☽', unlock: { boss: 'tide', ante: 4 }, skill: 'drive', desc: '每個回合換一種月亮，照順序輪：新月 <span class="kw-m">棄牌 +2</span>、上弦月 <span class="kw-c">手牌上限 +2</span>、滿月 <span class="kw-x">下一手 ×2.5</span>、下弦月 <span class="kw-g">目標 −10%</span>。「<span class="kw-p">趕車</span>」：付 <span class="kw-g">$3</span>，月亮立刻走到下一面，馬上拿到那一面的好處；同一關每多趕一次貴 $3。' },
  { id: 'volt', name: '電池牌組', color: '#06b6d4', icon: 'ϟ', unlock: { boss: 'magnet', ante: 5 }, skill: 'surge', desc: '過關時，沒用完的出牌和棄牌各存 <span class="kw-c">1 格電</span>（最多 8 格）。「<span class="kw-p">放電</span>」把存的電全部放進下一手，每格 <span class="kw-x">+×0.2 倍率</span>，存滿就是 ×2.6。' },
  { id: 'rock', name: '岩石牌組', color: '#b8a98f', icon: '◆', unlock: { boss: 'pillar', ante: 6 }, skill: 'hurl', desc: '開局牌組多 <span class="kw-o">4 張石頭牌</span>；手上最多 <span class="kw-o">3 張石頭牌</span> 由磐爺扛著，不佔手牌上限。每回合一次「<span class="kw-p">投石</span>」：把扛著的石頭跟你的牌一起丟出去，<span class="kw-c">不佔 5 張的名額</span>。' },
  { id: 'nine', name: '九命牌組', color: '#84cc16', icon: '✚', unlock: { boss: 'abyss', ante: 9 }, skill: 'fetch', desc: '小九有 <span class="kw-o">9 條命</span>。每回合一次「<span class="kw-p">叼牌</span>」：花 1 條命，從 <span class="kw-o">棄牌堆</span> 叼回 1 張你指定的牌。出牌用完還沒過關時，只要還有 <span class="kw-m">3 條命</span> 以上就全部押上：用手上剩的牌 <span class="kw-c">再出 1 手</span>，每條命 <span class="kw-x">+×0.2</span>。打倒 Boss 補回 1 條。' },
];
export const DECK_MAP = Object.fromEntries(DECKS.map((d) => [d.id, d]));
// The numbers behind them
export const ROCK_STONES = 4, ROCK_CARRY = 3;                 // 磐爺: stones he puts into the deck; how many in hand he carries for you
export const MATCHES = 2, FUSE = [3, 4, 5];                   // 阿轟: matches for one floor, one a round at most; what a lit card is worth after 0, 1, 2 hands of waiting (after the next one it goes off in your hand)
export const FARE = 3;                                        // 望舒: what driving the moon on by one costs; every further ride on the same floor costs that much more
export const VOLT_MAX = 8, VOLT_STEP = 0.2;                   // 阿伏: the most he can hold; what each bar adds to the hand he lights up
// 小九: lives to spend; how many come back with every Boss beaten. Out of hands and with RESCUE or more of them left,
// the cat stakes them all on one last hand: each makes it worth LIFE_X more.
export const LIVES = 9, LIVES_BACK = 1, RESCUE = 3, LIFE_X = 0.2;
// 望舒: a round is a night, and every night has its moon. What a moon brings it brings the moment it rises.
export const MOONS = [
  { id: 'new', name: '新月', icon: '🌑', discards: 2, desc: '棄牌 +2' },
  { id: 'waxing', name: '上弦月', icon: '🌓', size: 2, desc: '手牌上限 +2' },
  { id: 'full', name: '滿月', icon: '🌕', x: 2.5, desc: '下一手 ×2.5 倍率' },
  { id: 'waning', name: '下弦月', icon: '🌗', target: 0.9, desc: '目標 −10%' },
];
// What a partner does when you tap them. card: the one selected card it is for; pile: a card of the discard pile
export const SKILLS = {
  mirror: { name: '對鏡', need: 'card' },
  fuse: { name: '點火', need: 'card' },
  drive: { name: '趕車' },
  surge: { name: '放電', on: '待放電' },
  hurl: { name: '投石', on: '待投石' },
  fetch: { name: '叼牌', need: 'pile' },
};

export const HAND_ORDER = [
  'flush_five', 'flush_house', 'five_of_a_kind',
  'straight_flush', 'four_of_a_kind', 'full_house',
  'flush', 'straight', 'three_of_a_kind', 'two_pair', 'pair', 'high_card',
];

export const HANDS = {
  flush_five:      { id: 'flush_five',      name: '同花五條', chips: 160, mult: 16, dChips: 50, dMult: 3, secret: true },
  flush_house:     { id: 'flush_house',     name: '同花葫蘆', chips: 140, mult: 14, dChips: 40, dMult: 4, secret: true },
  five_of_a_kind:  { id: 'five_of_a_kind',  name: '五條',     chips: 120, mult: 12, dChips: 35, dMult: 3, secret: true },
  straight_flush:  { id: 'straight_flush',  name: '同花順',   chips: 100, mult: 8,  dChips: 40, dMult: 4 },
  four_of_a_kind:  { id: 'four_of_a_kind',  name: '四條',     chips: 60,  mult: 7,  dChips: 30, dMult: 3 },
  full_house:      { id: 'full_house',      name: '葫蘆',     chips: 40,  mult: 4,  dChips: 25, dMult: 2 },
  flush:           { id: 'flush',           name: '同花',     chips: 35,  mult: 4,  dChips: 15, dMult: 2 },
  straight:        { id: 'straight',        name: '順子',     chips: 30,  mult: 4,  dChips: 30, dMult: 3 },
  three_of_a_kind: { id: 'three_of_a_kind', name: '三條',     chips: 30,  mult: 3,  dChips: 20, dMult: 2 },
  two_pair:        { id: 'two_pair',        name: '兩對',     chips: 20,  mult: 2,  dChips: 20, dMult: 1 },
  pair:            { id: 'pair',            name: '對子',     chips: 10,  mult: 2,  dChips: 15, dMult: 1 },
  high_card:       { id: 'high_card',       name: '高牌',     chips: 5,   mult: 1,  dChips: 10, dMult: 1 },
};

// Base Small Blind score for floors 1-20. The tower (1-8) settles at about x2 a floor; Act II (9-12) is meant to be
// hard, and its growth climbs step by step (x2.5, 3.4, 4.6, 5.9) instead of jumping. Above the clouds (13-20) it
// climbs again from x2.4 to x3.2: duos and new rules do the rest there. Endless (21+) is the steep part (x10, 11.5…).
export const ANTE_BASE = [0, 300, 950, 2600, 6800, 12000, 25000, 50000, 100000, 250000, 850000, 3900000, 23000000,
  55000000, 140000000, 360000000, 1000000000, 3000000000, 9000000000, 28000000000, 90000000000];
export const LAST_FLOOR = 20;
export function getAnteBase(ante) {
  if (ante <= LAST_FLOOR) return ANTE_BASE[ante] || 300;
  let base = ANTE_BASE[LAST_FLOOR];
  for (let a = LAST_FLOOR + 1; a <= ante; a++) base *= 8.5 + 1.5 * (a - LAST_FLOOR);
  return +base.toPrecision(3);
}

// Scores past a hundred million the way they are read here: 2.52億, 2.4兆, 1.2京.
export function fmtBig(n) {
  if (!(Math.abs(n) >= 1e8)) return Math.round(n).toLocaleString();
  if (n >= 1e24) return n.toExponential(2).replace('+', '');
  const [u, name] = [[1e20, '垓'], [1e16, '京'], [1e12, '兆'], [1e8, '億']].find(([x]) => n >= x);
  const v = n / u;
  return (v >= 1000 ? Math.round(v) : +v.toPrecision(3)) + name;
}

export const ENHANCEMENTS = {
  bonus: { id: 'bonus', name: '獎勵牌', desc: '計分時額外 <span class="kw-c">+30 籌碼</span>' },
  mult:  { id: 'mult',  name: '倍率牌', desc: '計分時額外 <span class="kw-m">+4 倍率</span>' },
  wild:  { id: 'wild',  name: '萬能牌', desc: '可視為 <span class="kw-p">任意花色</span>' },
  glass: { id: 'glass', name: '玻璃牌', desc: '計分時 <span class="kw-x">×2 倍率</span>，有 1/4 機率碎裂摧毀' },
  steel: { id: 'steel', name: '鋼鐵牌', desc: '留在手中時給予 <span class="kw-x">×1.5 倍率</span>' },
  gold:  { id: 'gold',  name: '黃金牌', desc: '回合結束留在手中獲得 <span class="kw-g">+$3</span>' },
  lucky: { id: 'lucky', name: '幸運牌', desc: '1/5 機率 <span class="kw-m">+20 倍率</span>，1/15 機率 <span class="kw-g">+$20</span>' },
  stone: { id: 'stone', name: '石頭牌', desc: '<span class="kw-c">+50 籌碼</span>，沒有點數與花色，打出時 <span class="kw-o">一定計分</span>' },
  // --- one for each new play style; like the Stone card, chance never hands them out by itself ---
  bomb:    { id: 'bomb',    name: '炸藥牌', s2: true, desc: '計分時 <span class="kw-x">×3 倍率</span>，這一手結束就 <span class="kw-m">炸掉</span>（永久離開牌組）' },
  battery: { id: 'battery', name: '電池牌', s2: true, desc: '每回合開始時充 <span class="kw-o">1 格電</span>，打完一手還留在手上的再充 1 格（最多 6 格）；計分時每格 <span class="kw-x">+×0.5 倍率</span>，然後放光' },
  twin:    { id: 'twin',    name: '雙生牌', s2: true, desc: '算作 <span class="kw-o">2 張</span> 一樣的牌（單獨 1 張就是對子），計分時多觸發 1 次' },
  spirit:  { id: 'spirit',  name: '亡魂牌', s2: true, desc: '待在 <span class="kw-o">棄牌堆</span> 裡時，你的每一手 <span class="kw-x">×1.2 倍率</span>' },
};
export const BOMB_X = 3;            // what a Bomb card multiplies by (the Big Bang adds 1)
export const BATTERY_MAX = 6;       // charges a Battery card holds (the Charger adds CHARGER_MORE)
export const BATTERY_MAX_EVER = 12; // …with Perpetual Motion
export const BATTERY_STEP = 0.5;    // Mult added per charge: ×(1 + 0.5 × charges)
export const CHARGER_MORE = 4;
export const SPIRIT_X = 1.2;        // per Spirit card in the discard pile (the Ferryman makes it SPIRIT_X_FERRY)
export const SPIRIT_X_FERRY = 1.3;
// Waste paper the Copier stuffs into a hand: no rank, no suit, never scores, gone after the round.
export const JUNK = { id: 'junk', name: '廢紙', desc: '影印機塞給你的廢紙：沒有點數與花色，<span class="kw-m">不計分</span>，過關後就回收' };
// Enhancements that random effects (Standard packs, Spectral summons) may roll.
export const RANDOM_ENHANCEMENTS = ['bonus', 'mult', 'wild', 'glass', 'steel', 'gold', 'lucky'];
// …and the ones a Standard pack may also hold (STYLE_ENH_RATE of its enhanced cards).
export const STYLE_ENHANCEMENTS = ['bomb', 'battery', 'twin', 'spirit'];
export const STYLE_ENH_RATE = 0.3;

export const EDITIONS = {
  foil: { id: 'foil', name: '閃卡', color: '#0284c7', desc: '<span class="kw-c">+50 籌碼</span>' },
  holo: { id: 'holo', name: '全息', color: '#db2777', desc: '<span class="kw-m">+10 倍率</span>' },
  poly: { id: 'poly', name: '多彩', color: '#7c3aed', desc: '<span class="kw-x">×1.5 倍率</span>' },
  neg:  { id: 'neg',  name: '負片', color: '#111827', desc: '<span class="kw-p">小丑欄位 +1</span>（僅限小丑牌）' },
};
// Editions that can be rolled at random (Negative only comes from the Ectoplasm spectral card).
export const RANDOM_EDITIONS = ['foil', 'holo', 'poly'];

export const SEALS = {
  red:    { id: 'red',    name: '紅蠟封', sym: '↻', desc: '此牌額外 <span class="kw-o">重新觸發 1 次</span>' },
  blue:   { id: 'blue',   name: '藍蠟封', sym: '★', desc: '過關時留在手中會生成最後打出牌型的星球牌' },
  gold:   { id: 'gold',   name: '金蠟封', sym: '$', desc: '計分時獲得 <span class="kw-g">+$3</span>' },
  purple: { id: 'purple', name: '紫蠟封', sym: '✦', desc: '被棄牌時生成 1 張隨機塔羅牌' },
  black:  { id: 'black',  name: '黑蠟封', sym: '✝', s2: true, desc: '被摧毀時（炸掉、碎掉、獻祭…）生成 1 張隨機 <span class="kw-p">幻靈牌</span>（須有空位）' },
  green:  { id: 'green',  name: '綠蠟封', sym: '☾', s2: true, desc: '計分時有 <span class="kw-o">1/3 機率</span> 生成 1 張 <span class="kw-o">星座牌</span>（須有空位）' },
};

// 52 Boss blinds: 40 regular (gated by minAnte) + 7 finishers (floors 8, 24, 32…) + the ones with a floor of their own
// (`floor`): the House on 12, the Sun and the Moon on 16, the two Sisters on 20.
export const BOSS_BLINDS = [
  { id: 'hook',    name: '勾爪',   mult: 2, color: '#a84a2a', desc: '每次出牌後，勾走手中點數最高的 2 張牌（被盯上的牌標著 🪝）' , weak: '一手打出 5 張全部計分的牌（順子、同花、葫蘆…），勾爪卡進牌堆' },
  { id: 'water',   name: '水牢',   mult: 2, color: '#2b7a9b', minAnte: 2, desc: '開局 0 次棄牌；每出一手牌水位就上漲，手牌上限 −1（最少 7 張）' , weak: '打出含三條的牌型（三條、葫蘆、四條…），水門打開' },
  { id: 'needle',  name: '針尖',   mult: 1, color: '#3b6e4c', minAnte: 2, desc: '只能出 1 手牌（目標 1×）；她先量好一種牌型，用那個牌型出手得分 ×2' },
  { id: 'wall',    name: '高牆',   mult: 4, color: '#6b4c9a', minAnte: 2, desc: '超厚目標分數（4× 基準）' , weak: '單手得分達到目標的 1/4，牆被打穿（目標降為 2×）' },
  { id: 'club',    name: '梅花棒', mult: 2, color: '#2d6a4f', desc: '所有梅花 ♣ 牌失效' , weak: '一次棄掉 3 張以上梅花，草就拔乾淨了' },
  { id: 'goad',    name: '黑桃刺', mult: 2, color: '#374151', desc: '所有黑桃 ♠ 牌失效，每打出 1 張黑桃 −$1' , weak: '一手打出 3 張以上黑桃，馬鞭被扯斷' },
  { id: 'head',    name: '紅心鎖', mult: 2, color: '#b91c1c', desc: '所有紅心 ♥ 牌失效；鑰匙藏在你手中某一張紅心牌裡（標著 🔑）' , weak: '把藏著鑰匙的那張牌單獨打出，鎖就開了' },
  { id: 'window',  name: '方塊窗', mult: 2, color: '#c2410c', desc: '所有方塊 ♦ 牌失效' , weak: '回合中使用 1 張塔羅牌或幻靈牌，窗戶應聲碎裂' },
  { id: 'eye',     name: '靈視眼', mult: 2, color: '#4338ca', desc: '本回合不可重複打出相同牌型' , weak: '一次棄掉 5 張牌，擋住他的視線' },
  { id: 'plant',   name: '食人花', mult: 2, color: '#4d7c0f', desc: '所有人頭牌（J、Q、K）失效' , weak: '一次棄掉 2 張以上人頭牌餵牠，牠吃飽就睡了' },
  // --- New regular bosses ---
  { id: 'manacle', name: '鐐銬',   mult: 2, color: '#57534e', desc: '手牌上限 −3；每打出一手，鐐銬鬆開一節（+1）' , weak: '打出兩對，鐐銬應聲斷裂' },
  { id: 'psychic', name: '讀心者', mult: 2, color: '#b45309', desc: '每手必須剛好打出 5 張牌，否則得分為 0；她每手都會預言一種牌型' , weak: '打出她預言的牌型，預言應驗後讀心術失效' },
  { id: 'pillar',  name: '回音柱', mult: 2, color: '#78716c', desc: '本底注已經打出過的牌失效' , weak: '一手打出 5 張已經失效的牌，回音太吵，石柱自己裂了' },
  { id: 'curtain', name: '黑幕',   mult: 2, color: '#1f2937', desc: '開局的手牌全部蓋牌' , weak: '一手打出 2 張以上全部蓋著的牌（盲打），幕就拉開了' },
  { id: 'serpent', name: '蛇信',   mult: 2, color: '#65a30d', desc: '出牌或棄牌後最多只補 3 張牌' , weak: '打出含有 7 的牌——打蛇打七寸' },
  { id: 'mouth',   name: '巨口',   mult: 2, color: '#be185d', minAnte: 2, desc: '只有第一手打出的牌型能得分；同一口味每再吃一次，倍率 +5' , weak: '打出葫蘆（滿桌菜），他就吃撐了' },
  { id: 'flint',   name: '燧石',   mult: 2, color: '#ea580c', minAnte: 2, desc: '牌型的基礎籌碼與倍率減半' , weak: '本回合累計棄掉 6 張牌，火石就磨鈍了' },
  { id: 'arm',     name: '重拳',   mult: 2, color: '#1d4ed8', minAnte: 2, desc: '他記得你出過的招：同一種牌型本回合第二次打出起，等級 −1（過關後還你）' , weak: '連續 3 手、每一手都打出比上一手更大的牌型，他就跟不上你（等級立刻還你）' },
  { id: 'hourglass', name: '沙漏', mult: 2, color: '#a16207', minAnte: 2, desc: '每次出牌後目標提高 10%；每次棄牌讓沙漏倒轉，目標降低 10%（最多降到原目標的 80%）' },
  { id: 'mask',    name: '假面',   mult: 2, color: '#7e22ce', minAnte: 2, desc: '人頭牌以蓋牌狀態抽出' , weak: '一手打出 2 張以上蓋著的牌，面具就被揭穿' },
  { id: 'taxman',  name: '稅吏',   mult: 2, color: '#047857', minAnte: 2, desc: '過關時不發利息與剩餘出牌獎金' , weak: '第一手就過關，稅單還來不及開' },
  { id: 'tooth',   name: '利齒',   mult: 2, color: '#991b1b', minAnte: 3, desc: '每打出 1 張牌付 $1；付不出錢的那幾張不計分' , weak: '一手只打出 1 張牌，鉗子夾不住（之後不再扣錢）' },
  { id: 'ox',      name: '蠻牛',   mult: 2, color: '#9a3412', minAnte: 3, desc: '打出本局最常用的牌型時，金錢歸零' , weak: '打出本局從沒打過的牌型，晃過蠻牛' },
  { id: 'magnet',  name: '磁暴',   mult: 2, color: '#0e7490', minAnte: 3, desc: '所有帶增強效果的牌失效' , weak: '一手打出 3 張以上增強牌，電路過載短路' },
  { id: 'frost',   name: '寒霜',   mult: 2, color: '#0ea5e9', minAnte: 4, desc: '每次出牌後，凍結最左側的小丑牌直到回合結束' , weak: '一手打出 4 張以上紅色牌（♥ ♦），冰霜融化，全部解凍' },
  // --- 霓虹塔的新住客 ---
  { id: 'craps',   name: '骰子',   mult: 2, color: '#c026d3', minAnte: 2, desc: '每手的倍率看骰子（點數事先公開）：1、2 點 ×0.5，3 點 ×0.75，4 點 ×1，5 點 ×1.25，6 點 ×2；每次棄牌重擲一次' , weak: '打出一對骰子點數的牌（1 點算 A），骰子被你沒收' },
  { id: 'tide',    name: '潮汐',   mult: 2, color: '#0f766e', desc: '第 1、3、5… 手漲潮，得分 ×1.5；第 2、4… 手退潮，得分 ×0.5' , weak: '退潮時只打出 1 張牌，潮水撲了個空' },
  { id: 'puppet',  name: '提線',   mult: 2, color: '#9d174d', desc: '手中總有 1 張小牌被綁上絲線（🧵）：這手沒有打出它，得分減半' , weak: '讓被綁的那張牌成為計分牌（組進牌型裡），絲線就斷了' },
  { id: 'domino',  name: '骨牌',   mult: 2, color: '#334155', minAnte: 2, desc: '接龍：每一手至少要有 1 張牌和上一手的某張牌同點數或差 1（例如 7 接 6、7、8；A 接 K 和 2），否則得分減半' , weak: '打出順子，骨牌一路倒光' },
  { id: 'metronome', name: '節拍器', mult: 2, color: '#92400e', minAnte: 3, desc: '漸強：每一手打出的張數要比上一手多（上一手已經 5 張就不限），否則得分減半' , weak: '一手打出 4 張全部計分的牌（兩對、四條），四四拍收尾' },
  { id: 'spider',  name: '蛛網',   mult: 2, color: '#4c1d95', minAnte: 3, desc: '每次出牌後，手中最左邊的牌被蛛網黏住（🕸）：本回合不能打出也不能棄掉（最多 3 張，黏住的牌仍算留在手上）' , weak: '一手打出 2 張以上的 8，八隻腳全被你踩住' },
  // --- 雲上來的客人 ---
  { id: 'scales',  name: '天秤',   s2: true, mult: 2, color: '#a16207', minAnte: 2, desc: '左右要平衡：計分的牌裡，紅色與黑色的張數每差 1 張，這手得分 −15%' , weak: '打出剛好 4 張牌，紅黑各 2 張，天秤停在正中間' },
  { id: 'gears',   name: '齒輪',   s2: true, mult: 1.7, color: '#b45309', minAnte: 2, desc: '齒輪卡住最右邊的小丑牌，不能發動；每打完一手，往左移一格（整場不能調整順序）' , weak: '打出順子，齒輪一格一格卡死' },
  { id: 'parrot',  name: '鸚鵡',   s2: true, mult: 2, color: '#15803d', minAnte: 3, desc: '學舌：上一手計分過的點數，這一手都不計分' , weak: '一手裡打出 2 張以上剛被牠學走的點數，牠的舌頭打結' },
  { id: 'printer', name: '影印機', s2: true, mult: 2, color: '#475569', minAnte: 4, desc: '每打完一手，塞 2 張廢紙到你手裡（沒有點數與花色、不計分，過關後回收）' , weak: '一次棄掉 3 張以上廢紙，影印機卡紙了' },
  { id: 'clipper', name: '剪票機', s2: true, mult: 2, color: '#be123c', minAnte: 4, desc: '每一手只有最左邊 3 張計分牌算數，其餘被剪掉' , weak: '剛好打出 3 張牌、而且 3 張都計分，票根剛好用完' },
  { id: 'coinbox', name: '投幣機', s2: true, mult: 1.7, color: '#d97706', minAnte: 5, desc: '每一手，每張小丑牌都要投 $1 才會動；錢不夠時，從右邊開始停擺' , weak: '只打出一對（2 張牌），它找不開零錢' },
  { id: 'turnstile', name: '旋轉門', s2: true, mult: 1.6, color: '#0284c7', minAnte: 6, desc: '一次只放 3 張小丑牌進場：只有最左邊 3 張能發動（你可以先排好順序）' , weak: '一手打出 3 張以上人頭牌，貴賓不用排隊' },
  { id: 'abyss',   name: '無底洞', s2: true, mult: 1.8, color: '#312e81', minAnte: 6, desc: '牌庫掉進洞裡：發完開局手牌之後，這回合只剩 14 張牌可以補' , weak: '打出 5 張牌、但最多 2 張計分：其餘的掉下去，把洞填滿（牌庫全部還你）' },
  { id: 'gatekeeper', name: '天門', s2: true, mult: 2, color: '#0e7490', minAnte: 9, desc: '門檻：單手得分不到目標的 15%，那一手就不算分' , weak: '單手得分達到目標的 45%，門自己開了' },
  // --- Finisher bosses (floor 8; from floor 24 on every eighth floor, two at a time) ---
  { id: 'heart',   name: '緋紅之心', mult: 2, color: '#9f1239', finisher: true, desc: '終局 Boss：每次出牌隨機停用 1 張小丑牌' , phase2: '心跳加速：每手停用 2 張小丑牌' },
  { id: 'leaf',    name: '翠綠之葉', mult: 2, color: '#15803d', finisher: true, desc: '終局 Boss：所有牌失效，直到賣出 1 張小丑牌' , phase2: '新葉長出：所有牌再次失效，直到再賣出 1 張小丑牌或消耗牌' },
  { id: 'vessel',  name: '紫晶聖杯', mult: 5, color: '#7c3aed', finisher: true, desc: '終局 Boss：超巨大目標分數（5× 基準）' , phase2: '聖杯開始吸取：之後每手得分 −25%' },
  { id: 'acorn',   name: '琥珀橡實', mult: 2, color: '#d97706', finisher: true, desc: '終局 Boss：開局打亂小丑牌順序，本回合無法調整' , phase2: '滾動不停：每手出牌後再打亂一次' },
  { id: 'bell',    name: '蒼藍之鐘', mult: 2, color: '#0369a1', finisher: true, desc: '終局 Boss：每手強制選取 1 張手牌，無法取消' , phase2: '鐘聲震耳：手牌上限 −2' },
  { id: 'crown',   name: '黃金王冠', mult: 2, color: '#ca8a04', finisher: true, desc: '終局 Boss：每一手的牌型都要比上一手更大（第一手不限），否則得分減半' , phase2: '王冠收緊：牌型不夠大的那一手，得分為 0' },
  { id: 'looking_glass', name: '琉璃之鏡', mult: 2, color: '#0891b2', finisher: true, desc: '終局 Boss：單手得分最多只算目標的 40%，多出來的被鏡子反射掉' , phase2: '鏡面裂開：單手上限降為目標的 30%' },
  // --- Act II true final boss (Ante 12 only) ---
  { id: 'house',   name: '莊家', mult: 3, color: '#111827', special: true, floor: 12, desc: '最終 Boss：每一手都有一種隨機花色失效（3× 基準）' , phase2: '莊家認真了：每一手有兩種花色失效' },
  // --- The twin finales. Each has a weak point of its own; the one left alone at the table turns nastier (`alone`). ---
  { id: 'sun_orb',  name: '日輪', s2: true, mult: 2, color: '#ea580c', special: true, floor: 16, desc: '白天（第 1、3、5… 手）由它當值：黑色牌 ♠ ♣ 不計分' , weak: '白天打出 5 張紅色牌（♥ ♦），太陽提早下山', phase2: '正午：白天那一手，人頭牌也跟著曬化', alone: '落單：天再也不黑，每一手都是白天' },
  { id: 'moon_orb', name: '月輪', s2: true, mult: 2, color: '#6366f1', special: true, floor: 16, desc: '夜晚（第 2、4、6… 手）由它當值：紅色牌 ♥ ♦ 不計分' , weak: '夜晚打出 5 張黑色牌（♠ ♣），月亮提早落下', phase2: '滿月：夜晚那一手，2 到 6 的小牌也跟著消失', alone: '落單：天再也不亮，每一手都是夜晚' },
  { id: 'fate',     name: '命運', s2: true, mult: 2.5, color: '#be185d', special: true, floor: 20, desc: '她先寫好你這一手的牌型（看得到）：照著打 ×1.5，不照著打得分減半' , weak: '連續 2 手都照她寫的打，她再也寫不下去', phase2: '改寫：不照著打，得分只剩四分之一', alone: '落單：不照著打，得分只剩四分之一' },
  { id: 'chance',   name: '機率', s2: true, mult: 2.5, color: '#0d9488', special: true, floor: 20, desc: '每張計分牌都有 1/4 機率憑空消失（灌鉛骰子能讓機率減半）' , weak: '一手 5 張牌全部計分、一張都沒消失，她的骰子就裂了', phase2: '加注：消失的機率提高到 1/3', alone: '落單：消失的機率提高到 1/2' },
];
export const BOSS_MAP = Object.fromEntries(BOSS_BLINDS.map(b => [b.id, b]));

// ===== Boss variants =====
// A regular Boss does not always turn up the same way. Each has a few forms of its ability
// (the one written above is form "a"), and its weak point comes in four kinds:
//   std   — hit it once and the ability is gone
//   multi — it has to be hit two or three times; every hit before the last cracks the target
//   timed — only the first two hands of the round can hit it
//   none  — there is no weak point this time (the blind pays more)
// A form: tag (added to the name), desc, optional weak (when the numbers in it change),
// tmul / mult (target), and p — the numbers the engine reads with bp().
export const BOSS_FORMS = {
  hook: [
    { id: 'b', tag: '三爪', tmul: 0.85, p: { hookN: 3 }, desc: '每次出牌後，勾走手中點數最高的 3 張牌（被盯上的牌標著 🪝）' },
    { id: 'c', tag: '盲勾', p: { hookRandom: true }, desc: '每次出牌後，隨機勾走手中 2 張牌（事先看不出是哪兩張）' },
  ],
  water: [
    { id: 'b', tag: '暗流', p: { waterDiscards: 1, waterRise: 2, waterMin: 6 }, desc: '開局只有 1 次棄牌；每出一手牌水位漲兩格，手牌上限 −2（最少 6 張）' },
    { id: 'c', tag: '死水', p: { waterRise: 0, waterStart: 2, waterMin: 6 }, desc: '開局 0 次棄牌；水位不再上漲，但一開始手牌上限就 −2' },
  ],
  needle: [
    { id: 'b', tag: '雙針', p: { needleHands: 2, needleMult: 1 }, desc: '只能出 2 手牌（目標 1×），沒有牌型加成' },
    { id: 'c', tag: '長針', tmul: 1.5, p: { needleMult: 3 }, desc: '只能出 1 手牌（目標 1.5×）；她先量好一種牌型，用那個牌型出手得分 ×3' },
  ],
  wall: [
    { id: 'b', tag: '城牆', mult: 5, p: { wallFrac: 5 }, desc: '超厚目標分數（5× 基準）', weak: '單手得分達到目標的 1/5，牆被打穿（目標降為 2×）' },
    { id: 'c', tag: '活牆', mult: 3, p: { wallGrow: 0.1 }, desc: '厚目標分數（3× 基準），而且每出一手牆再長高 10%' },
  ],
  club: [
    { id: 'b', tag: '大牌', tmul: 1.2, p: { suitHigh: true }, desc: '所有 10 以上的梅花 ♣ 牌（10、J、Q、K、A）失效' },
    { id: 'c', tag: '同色', tmul: 0.75, p: { suitPair: 'S' }, desc: '所有梅花 ♣ 與黑桃 ♠ 牌都失效' },
  ],
  goad: [
    { id: 'b', tag: '大牌', tmul: 1.2, p: { suitHigh: true }, desc: '所有 10 以上的黑桃 ♠ 牌（10、J、Q、K、A）失效，每打出 1 張黑桃 −$1' },
    { id: 'c', tag: '同色', tmul: 0.75, p: { suitPair: 'C' }, desc: '所有黑桃 ♠ 與梅花 ♣ 牌都失效，每打出 1 張黑桃 −$1' },
  ],
  head: [
    { id: 'b', tag: '大牌', tmul: 1.2, p: { suitHigh: true }, desc: '所有 10 以上的紅心 ♥ 牌（10、J、Q、K、A）失效；鑰匙藏在你手中某一張紅心牌裡（標著 🔑）' },
    { id: 'c', tag: '同色', tmul: 0.75, p: { suitPair: 'D' }, desc: '所有紅心 ♥ 與方塊 ♦ 牌都失效；鑰匙藏在你手中某一張紅心牌裡（標著 🔑）' },
  ],
  window: [
    { id: 'b', tag: '大牌', tmul: 1.2, p: { suitHigh: true }, desc: '所有 10 以上的方塊 ♦ 牌（10、J、Q、K、A）失效' },
    { id: 'c', tag: '同色', tmul: 0.75, p: { suitPair: 'H' }, desc: '所有方塊 ♦ 與紅心 ♥ 牌都失效' },
  ],
  eye: [
    { id: 'b', tag: '複眼', tmul: 1.25, p: { eyeMax: 2 }, desc: '本回合同一種牌型最多只能打 2 次' },
    { id: 'c', tag: '凝視', p: { eyeBan: true }, desc: '本回合不可重複打出相同牌型，而且你本局最常用的牌型直接不算分' },
  ],
  plant: [
    { id: 'b', tag: '雜食', tmul: 0.9, p: { plantAces: true }, desc: '所有人頭牌（J、Q、K）和 A 都失效', weak: '一次棄掉 2 張以上人頭牌或 A 餵牠，牠吃飽就睡了' },
    { id: 'c', tag: '啃小牌', p: { plantSmall: true, plantNeed: 3 }, desc: '所有 2 到 5 的小牌失效（人頭牌沒事）', weak: '一次棄掉 3 張以上 2 到 5 的小牌餵牠，牠吃飽就睡了' },
  ],
  manacle: [
    { id: 'b', tag: '重鐐', p: { manacleN: 4, manacleStep: 2 }, desc: '手牌上限 −4；每打出一手，鐐銬鬆開兩節（+2）' },
    { id: 'c', tag: '死鎖', p: { manacleN: 2, manacleStep: 0 }, desc: '手牌上限 −2，而且不會鬆開' },
  ],
  psychic: [
    { id: 'b', tag: '四指', p: { psyN: 4, psyPool: ['pair', 'two_pair', 'three_of_a_kind'] }, desc: '每手必須剛好打出 4 張牌，否則得分為 0；她每手都會預言一種牌型' },
    { id: 'c', tag: '三指', p: { psyMax: 3, psyPool: ['high_card', 'pair', 'three_of_a_kind'] }, desc: '每手最多只能打出 3 張牌，否則得分為 0；她每手都會預言一種牌型' },
  ],
  pillar: [
    { id: 'b', tag: '回聲', p: { pillarDiscards: true }, desc: '本底注已經棄掉過的牌失效（打出過的不算）' },
  ],
  curtain: [
    { id: 'b', tag: '夜幕', p: { curtainMode: 'later' }, desc: '開局的手牌是明的，但之後補進來的牌全部蓋著' },
    { id: 'c', tag: '半掩', p: { curtainMode: 'half' }, desc: '整個回合，每張抽到的牌都有一半機率蓋著' },
  ],
  serpent: [
    { id: 'b', tag: '雙頭蛇', tmul: 0.85, p: { serpentN: 2 }, desc: '出牌或棄牌後最多只補 2 張牌' },
  ],
  mouth: [
    { id: 'b', tag: '點菜', p: { mouthPick: true }, desc: '他先點好了菜：本回合只有你本局最常用的牌型能得分；每吃一次，倍率 +5' },
  ],
  flint: [
    { id: 'b', tag: '悶燒', p: { flintChips: 1, flintMult: 0.5, flintDiscards: -1, flintNeed: 4 }, desc: '牌型的基礎倍率減半（籌碼不變），而且這回合 −1 次棄牌', weak: '本回合累計棄掉 4 張牌，火石就磨鈍了' },
    { id: 'c', tag: '烈火', tmul: 0.8, p: { flintChips: 1 / 3, flintMult: 1 / 3 }, desc: '牌型的基礎籌碼與倍率只剩三分之一' },
  ],
  arm: [
    { id: 'b', tag: '連擊', tmul: 0.85, p: { armFirst: true }, desc: '每打出一手，那種牌型的等級就 −1，第一次也算（過關後還你）' },
    { id: 'c', tag: '重擊', p: { armN: 2 }, desc: '他記得你出過的招：同一種牌型本回合第二次打出起，等級 −2（過關後還你）' },
  ],
  hourglass: [
    { id: 'b', tag: '急沙', p: { hgStep: 0.15, hgFloor: 0.7 }, desc: '每次出牌後目標提高 15%；每次棄牌讓沙漏倒轉，目標降低 15%（最多降到原目標的 70%）' },
    { id: 'c', tag: '倒沙', tmul: 1.15, p: { hgStep: -0.08, hgFloor: 0.76 }, desc: '沙漏倒著放（目標 2.3×）：每次出牌後目標降低 8%（最多降到 76%）；每次棄牌目標提高 8%' },
  ],
  mask: [
    { id: 'b', tag: '素面', p: { maskMode: 'low' }, desc: '2 到 6 的小牌以蓋牌狀態抽出（人頭牌是明的）' },
    { id: 'c', tag: '雙面', p: { maskMode: 'faceAce' }, desc: '人頭牌和 A 都以蓋牌狀態抽出' },
  ],
  taxman: [
    { id: 'b', tag: '查帳', p: { taxCut: 0.25, taxMax: 10 }, desc: '過關時抽走你身上 25% 的錢（最多 $10），利息與獎金照發', weak: '第一手就過關，帳本還來不及翻' },
  ],
  tooth: [
    { id: 'b', tag: '金牙', p: { toothFace: true, toothFee: 2 }, desc: '每打出 1 張人頭牌或 A 付 $2；付不出錢的那幾張不計分' },
  ],
  ox: [
    { id: 'b', tag: '瘋牛', p: { oxTwo: true, oxKeep: 0.5 }, desc: '打出本局最常用的兩種牌型時，金錢減半' },
    { id: 'c', tag: '鬥牛', p: { oxScore: 0.5 }, desc: '打出本局最常用的牌型時，那一手得分減半（不扣錢）' },
  ],
  magnet: [
    { id: 'b', tag: '靜電', p: { magnetMode: 'mark', magnetNeed: 2 }, desc: '所有帶版本或蠟封的牌失效（增強牌沒事）', weak: '一手打出 2 張以上帶版本或蠟封的牌，電路過載短路' },
    { id: 'c', tag: '強磁', tmul: 0.85, p: { magnetMode: 'all' }, desc: '所有帶增強、版本或蠟封的牌全部失效', weak: '一手打出 3 張以上被磁暴影響的牌，電路過載短路' },
  ],
  frost: [
    { id: 'b', tag: '霜降', p: { frostSide: 'right' }, desc: '每次出牌後，凍結最右側的小丑牌直到回合結束' },
    { id: 'c', tag: '冰封', p: { frostStart: 2 }, desc: '開局就凍結最左側的 2 張小丑牌直到回合結束（之後不再多凍）' },
  ],
  craps: [
    { id: 'b', tag: '豪賭', p: { crapsTable: [1, 0.5, 0.5, 0.5, 2, 2, 2] }, desc: '每手的倍率看骰子（點數事先公開）：1 到 3 點 ×0.5，4 到 6 點 ×2；每次棄牌重擲一次' },
  ],
  tide: [
    { id: 'b', tag: '逆潮', p: { tideFlip: true }, desc: '第 1、3、5… 手退潮，得分 ×0.5；第 2、4… 手漲潮，得分 ×1.5' },
    { id: 'c', tag: '大潮', p: { tideHi: 2, tideLo: 0.25 }, desc: '第 1、3、5… 手漲潮，得分 ×2；第 2、4… 手退潮，得分 ×0.25' },
  ],
  puppet: [
    { id: 'b', tag: '高線', p: { puppetHigh: true }, desc: '手中總有 1 張大牌被綁上絲線（🧵）：這手沒有打出它，得分減半' },
    { id: 'c', tag: '死結', tmul: 0.85, p: { puppetCut: 0.25 }, desc: '手中總有 1 張小牌被綁上絲線（🧵）：這手沒有打出它，得分只剩四分之一' },
  ],
  domino: [
    { id: 'b', tag: '順接', p: { dominoStrict: true }, desc: '接龍：每一手至少要有 1 張牌和上一手的某張牌剛好差 1（同點數不算；A 接 K 和 2），否則得分減半' },
  ],
  metronome: [
    { id: 'b', tag: '漸弱', p: { metroMode: 'down' }, desc: '漸弱：每一手打出的張數要比上一手少（上一手已經 1 張就不限），否則得分減半' },
    { id: 'c', tag: '切分', p: { metroMode: 'diff' }, desc: '切分音：每一手打出的張數不能和上一手一樣，否則得分減半' },
  ],
  scales: [
    { id: 'b', tag: '重秤', p: { scStep: 0.25, scFree: 1 }, desc: '計分的牌裡，紅色與黑色可以差 1 張；再多的，每差 1 張這手得分 −25%' },
    { id: 'c', tag: '單雙', p: { scMode: 'parity', scStep: 0.1 }, desc: '計分的牌裡，單數（A、3、5、7、9、J、K）與雙數（2、4、6、8、10、Q）的張數每差 1 張，這手得分 −10%', weak: '打出剛好 4 張牌，單數雙數各 2 張，天秤停在正中間' },
  ],
  gears: [
    { id: 'b', tag: '反轉', p: { gearLeft: true }, desc: '齒輪卡住最左邊的小丑牌，不能發動；每打完一手，往右移一格（整場不能調整順序）' },
    { id: 'c', tag: '大齒輪', tmul: 0.7, p: { gearN: 2 }, desc: '齒輪卡住最右邊的 2 張小丑牌，不能發動；每打完一手，往左移一格（整場不能調整順序）' },
  ],
  parrot: [
    { id: 'b', tag: '好記性', tmul: 0.9, p: { parrotMem: 2 }, desc: '學舌：前兩手計分過的點數，這一手都不計分' },
    { id: 'c', tag: '學花色', p: { parrotSuit: true }, desc: '學舌：上一手計分牌裡最多的那種花色，這一手不計分', weak: '一手裡打出 2 張以上剛被牠學走的花色，牠的舌頭打結' },
  ],
  printer: [
    { id: 'b', tag: '雙面列印', tmul: 0.8, p: { junkN: 3, junkNeed: 4 }, desc: '每打完一手，塞 3 張廢紙到你手裡（沒有點數與花色、不計分，過關後回收）', weak: '一次棄掉 4 張以上廢紙，影印機卡紙了' },
    { id: 'c', tag: '預熱', p: { junkN: 1, junkStart: 3, junkNeed: 4 }, desc: '開局就有 3 張廢紙混進手牌，之後每打完一手再塞 1 張（沒有點數與花色、不計分，過關後回收）', weak: '一次棄掉 4 張以上廢紙，影印機卡紙了' },
  ],
  clipper: [
    { id: 'b', tag: '剪右邊', p: { clipSide: 'right' }, desc: '每一手只有最右邊 3 張計分牌算數，其餘被剪掉' },
    { id: 'c', tag: '越剪越短', p: { clipFade: true }, desc: '第 1 手 5 張計分牌都算數，之後每一手少算 1 張（最少 2 張），多的從右邊剪掉' },
  ],
  coinbox: [
    { id: 'b', tag: '漲價', tmul: 0.75, p: { coinFee: 2 }, desc: '每一手，每張小丑牌都要投 $2 才會動；錢不夠時，從右邊開始停擺' },
    { id: 'c', tag: '會員價', tmul: 1.15, p: { coinFee: 2, coinRare: true }, desc: '每一手，罕見以上的小丑牌每張要投 $2 才會動（普通的免費）；錢不夠時，從右邊開始停擺' },
  ],
  turnstile: [
    { id: 'b', tag: '窄門', tmul: 0.85, p: { gateN: 2 }, desc: '一次只放 2 張小丑牌進場：只有最左邊 2 張能發動（你可以先排好順序）' },
    { id: 'c', tag: '單號通行', p: { gateOdd: true }, desc: '單號才能進場：只有從左邊數來第 1、3、5… 張小丑牌能發動（你可以先排好順序）' },
  ],
  abyss: [
    { id: 'b', tag: '漩渦', p: { holeN: 24, holeSwirl: 4 }, desc: '牌庫掉進洞裡：這回合只剩 24 張牌可以補，而且每打完一手再被捲走 4 張' },
    { id: 'c', tag: '窄井', tmul: 0.8, p: { holeN: 9 }, desc: '牌庫掉進洞裡：發完開局手牌之後，這回合只剩 9 張牌可以補' },
  ],
  gatekeeper: [
    { id: 'b', tag: '登天梯', p: { doorMin: 0.06, doorStep: 0.06 }, desc: '門檻一手比一手高：單手得分不到目標的 6%、12%、18%、24%…，那一手就不算分' },
    { id: 'c', tag: '高門檻', tmul: 0.85, p: { doorMin: 0.22 }, desc: '門檻：單手得分不到目標的 22%，那一手就不算分' },
  ],
  spider: [
    { id: 'b', tag: '毒蛛', p: { spiderSide: 'right' }, desc: '每次出牌後，手中最右邊的牌被蛛網黏住（🕸）：本回合不能打出也不能棄掉（最多 3 張，黏住的牌仍算留在手上）' },
    { id: 'c', tag: '密網', tmul: 0.9, p: { spiderMax: 5 }, desc: '每次出牌後，手中最左邊的牌被蛛網黏住（🕸）：本回合不能打出也不能棄掉（最多 5 張，黏住的牌仍算留在手上）' },
  ],
};
// Weak points that cannot come in several hits or on a timer (the Taxman's is judged once, at the till)
export const WEAK_ONE_SHOT = ['taxman', 'abyss'];
export const WEAK_CRACK = { money: 2, target: 0.92 };   // what every hit before the last one does
export const WEAK_TIMED = { hands: 2, money: 5 };        // the window, and what hitting inside it pays
export const WEAK_NONE_REWARD = 3;                       // extra pay for a Boss with nothing to hit
// The Boss as it turns up this time: the base definition, one form of its ability, one kind of weak point.
export function makeBossVariant(base, formId = 'a', weakKind = 'std', weakNeed = 1) {
  const form = (BOSS_FORMS[base.id] || []).find((f) => f.id === formId) || null;
  const b = { ...base };
  if (form) {
    b.form = form.id;
    b.formTag = form.tag;
    b.name = `${base.name}・${form.tag}`;
    b.desc = form.desc;
    if (form.weak) b.weak = form.weak;
    b.mult = +(form.mult ?? base.mult * (form.tmul || 1)).toFixed(3);
    b.p = { ...form.p };
  }
  if (!b.weak || base.finisher || base.special) return b;
  const own = b.weak;
  if (weakKind === 'multi' && !WEAK_ONE_SHOT.includes(base.id) && weakNeed > 1) {
    b.weakKind = 'multi'; b.weakNeed = weakNeed; b.weakTag = weakNeed >= 3 ? '三段破綻' : '二段破綻';
    b.weak = `${own}（要打中 ${weakNeed} 次才失效；每中一次 +$${WEAK_CRACK.money}、目標 −${Math.round((1 - WEAK_CRACK.target) * 100)}%）`;
  } else if (weakKind === 'timed' && !WEAK_ONE_SHOT.includes(base.id)) {
    b.weakKind = 'timed'; b.weakTag = '限時破綻';
    b.weak = `前 ${WEAK_TIMED.hands} 手內：${own}（+$${WEAK_TIMED.money}）`;
  } else if (weakKind === 'none') {
    b.weakKind = 'none'; b.weakTag = '無破綻';
    b.weak = `這次沒有破綻，只能硬碰硬（賞金 +$${WEAK_NONE_REWARD}）`;
  }
  return b;
}

// ===== Two Bosses at one table (雙 Boss) =====
// A duo sits down together: both abilities work at once, each has its own weak point, and hitting it sends only
// that one away. In return the target is lower than two Bosses would ask for (DUO_K) and the blind pays more.
// says: what each of them has to say on sitting down.
export const BOSS_DUOS = [
  { id: 'pirates',  a: 'hook',      b: 'parrot',    name: '海盜船',       min: 5,  says: ['這一桌的東西，全是我的戰利品。', '戰利品！戰利品！'] },
  { id: 'toothache', a: 'mouth',    b: 'tooth',     name: '牙口不好',     min: 5,  says: ['我只吃一種口味。', '難怪滿嘴蛀牙。先付診金。'] },
  { id: 'bullring', a: 'ox',        b: 'goad',      name: '鬥牛場',       min: 5,  says: ['（牛蹄刨著地板。）', '黑桃先拔掉，再放牛出來。'] },
  { id: 'weeds',    a: 'club',      b: 'plant',     name: '雜草叢生',     min: 5,  says: ['梅花我來拔。', '（拔下來的，牠全吃了。）'] },
  { id: 'frosted',  a: 'window',    b: 'frost',     name: '結霜的窗',     min: 5,  says: ['窗我嵌好了。', '那我來呵一口氣。'] },
  { id: 'padlocked', a: 'head',     b: 'manacle',   name: '上了鎖的人',   min: 5,  says: ['心，鎖起來。', '手，也鎖起來。'] },
  { id: 'audit',    a: 'taxman',    b: 'scales',    name: '審計處',       min: 5,  says: ['帳目要平。', '（指針抖了一下，停在你這邊。）'] },
  { id: 'puppetry', a: 'mask',      b: 'puppet',    name: '人偶劇場',     min: 7,  says: ['妝畫好了。', '線也綁好了。上台吧，小丑。'] },
  { id: 'seance',   a: 'psychic',   b: 'curtain',   name: '降靈會',       min: 7,  says: ['請大家手牽手，我要開始了。', '燈光，全暗。'] },
  { id: 'medusa',   a: 'serpent',   b: 'eye',       name: '蛇髮的凝視',   min: 7,  says: ['慢慢來……', '……看著我的眼睛。'] },
  { id: 'quarrymen', a: 'pillar',   b: 'flint',     name: '採石場',       min: 7,  says: ['敲過的石頭會有回音。', '那我敲小聲一點。一半就好。'] },
  { id: 'flood',    a: 'tide',      b: 'water',     name: '漲水之夜',     min: 7,  says: ['今晚大潮。', '牢裡已經淹到腰了。'] },
  { id: 'boardgame', a: 'domino',   b: 'craps',     name: '桌遊之夜',     min: 7,  says: ['先接龍。', '再擲骰。輸的人收桌子。'] },
  { id: 'clockwork', a: 'hourglass', b: 'metronome', name: '時間不等人',  min: 7,  says: ['你遲到了。', '拍子也跟不上。'] },
  { id: 'breakdown', a: 'magnet',   b: 'gears',     name: '機械故障',     min: 7,  says: ['電壓不穩，花俏的全部斷電。', '（喀、喀、喀。有什麼卡住了。）'] },
  { id: 'ironwall', a: 'wall',      b: 'arm',       name: '銅牆鐵拳',     min: 9,  says: ['你過不去。', '過得去的，我來打回去。'] },
  { id: 'clippings', a: 'printer',  b: 'clipper',   name: '剪報社',       min: 9,  says: ['號外！號外！', '印太多了。剪掉。'] },
  { id: 'boxoffice', a: 'turnstile', b: 'coinbox',  name: '售票口',       min: 9,  says: ['一次三位，請排隊。', '請自備零錢。'] },
  { id: 'cavern',   a: 'spider',    b: 'abyss',     name: '蛛網洞穴',     min: 9,  says: ['洞口我織好了。', '（底下傳來很深、很深的回聲。）'] },
  // --- the twin finales: always these two, always on their own floor ---
  { id: 'orrery',   a: 'sun_orb',   b: 'moon_orb',  name: '日月同桌',     floor: 16, says: ['（金色的環轉了半圈，白天開始了。）', '（銀色的環跟著轉，黑夜在後面等。）'] },
  { id: 'sisters',  a: 'fate',      b: 'chance',    name: '命運與機率',   floor: 20, says: ['你怎麼輸的，我已經寫好了。', '姊姊每次都這麼說。來，擲骰子。'] },
];
export const DUO_MAP = Object.fromEntries(BOSS_DUOS.map((d) => [d.id, d]));
export const DUO_FLOORS = [7, 11, 14, 18, 19];   // floors whose Boss blind always seats two
export const DUO_ENDLESS = 0.5;                  // …and how often one does after the last floor
export const DUO_K = 0.8, DUO_K_HIGH = 0.9;      // the target a duo asks for, against the average of the two (from Act II on)
export const DUO_REWARD = 3;                     // extra pay for beating two at once
// The relics in pairs, every eighth floor of the endless stretch
export const RELIC_DUO = { id: 'relics', name: '雙聖物', says: ['（兩件聖物擺在桌子兩端，同時亮了起來。）', '（莊家不在，它們卻記得怎麼出牌。）'] };

export const SKIP_TAGS = [
  { id: 'investment', name: '投資標籤', color: '#ca8a04', desc: '擊敗本底注 Boss 後獲得 +$20' },
  { id: 'coupon',     name: '半價標籤', color: '#16a34a', desc: '下一間商店初始商品半價' },
  { id: 'economy',    name: '雙倍標籤', color: '#eab308', desc: '立即將目前金幣翻倍（上限 +$40）' },
  { id: 'holo_tag',   name: '全息標籤', color: '#db2777', desc: '下間商店第 1 張小丑變為全息（+10 倍率）' },
  { id: 'rare_tag',   name: '稀有標籤', color: '#dc2626', desc: '下間商店出現 1 張稀有小丑牌' },
  { id: 'planet_tag', name: '天體標籤', color: '#0284c7', desc: '立即隨機升級 1 種牌型 +2 級' },
  { id: 'tarot_tag',  name: '魔術標籤', color: '#7c3aed', desc: '立即獲得最多 2 張隨機塔羅牌' },
  { id: 'speed_tag',  name: '極速標籤', color: '#ea580c', desc: '立即獲得本局跳過次數 × $5' },
];

export const RARITY_INFO = {
  common:   { name: '普通', color: '#009dff' },
  uncommon: { name: '罕見', color: '#3ec972' },
  rare:     { name: '稀有', color: '#fe5f55' },
  legendary:{ name: '傳說', color: '#a855f7' },
};

// Original-art synergistic Jokers. Legendary ones come from the Soul spectral card, or rarely from a shop shelf (SHOP_LEGEND_RATE).
// Obelisk: which hand(s) currently count as most played (ties all count), for its tooltip.
function obeliskTop(run) {
  if (!run || !run.handPlayed) return '';
  const counts = run.handPlayed;
  const max = Math.max(0, ...HAND_ORDER.map((id) => counts[id] || 0));
  if (max === 0) return '<br/>目前最常打：<span class="kw-o">還沒打過牌</span>，第一手不論什麼牌型都會重置';
  const ids = HAND_ORDER.filter((id) => (counts[id] || 0) === max).reverse();
  return `<br/>目前最常打：<span class="kw-o">${ids.map((id) => HANDS[id].name).join('、')}</span>（${ids.length > 1 ? '各 ' : ''}${max} 次），打這${ids.length > 1 ? '些' : '種'}會重置`;
}

const isFace = (c) => c.rank >= 11 && c.rank <= 13 && c.enh !== 'stone' && c.enh !== 'junk';
export const JOKERS = [
  { id: 'joker',       name: '經典小丑', rarity: 'common',   cost: 2, bg: '#f5f0e1', ac: '#fe5f55', ac2: '#009dff', desc: () => '<span class="kw-m">+4 倍率</span>' },
  { id: 'greedy',      name: '貪婪小丑', rarity: 'common',   cost: 5, bg: '#fff3e0', ac: '#f06529', ac2: '#f5c23b', desc: () => '計分的 <span class="kw-o">方塊 ♦</span> 牌給予 <span class="kw-m">+3 倍率</span>' },
  { id: 'lusty',       name: '熱情小丑', rarity: 'common',   cost: 5, bg: '#ffe4e6', ac: '#e53935', ac2: '#ff85a2', desc: () => '計分的 <span class="kw-m">紅心 ♥</span> 牌給予 <span class="kw-m">+3 倍率</span>' },
  { id: 'wrathful',    name: '暴怒小丑', rarity: 'common',   cost: 5, bg: '#e2e8f0', ac: '#1e293b', ac2: '#7c3aed', desc: () => '計分的 <span class="kw-o">黑桃 ♠</span> 牌給予 <span class="kw-m">+3 倍率</span>' },
  { id: 'gluttonous',  name: '貪吃小丑', rarity: 'common',   cost: 5, bg: '#dcfce7', ac: '#15803d', ac2: '#2ec4b6', desc: () => '計分的 <span class="kw-o">梅花 ♣</span> 牌給予 <span class="kw-m">+3 倍率</span>' },
  { id: 'jolly',       name: '歡樂小丑', rarity: 'common',   cost: 3, bg: '#fef9c3', ac: '#eab308', ac2: '#fe5f55', desc: () => '若牌型包含 <span class="kw-o">對子</span>，<span class="kw-m">+8 倍率</span>' },
  { id: 'zany',        name: '滑稽小丑', rarity: 'common',   cost: 4, bg: '#ffedd5', ac: '#f97316', ac2: '#009dff', desc: () => '若牌型包含 <span class="kw-o">三條</span>，<span class="kw-m">+12 倍率</span>' },
  { id: 'mad',         name: '狂熱小丑', rarity: 'common',   cost: 4, bg: '#fae8ff', ac: '#c026d3', ac2: '#fe5f55', desc: () => '若牌型包含 <span class="kw-o">兩對</span>，<span class="kw-m">+10 倍率</span>' },
  { id: 'crazy',       name: '機智小丑', rarity: 'common',   cost: 4, bg: '#e0f2fe', ac: '#0284c7', ac2: '#f97316', desc: () => '若牌型包含 <span class="kw-o">順子</span>，<span class="kw-m">+12 倍率</span>' },
  { id: 'droll',       name: '狡猾小丑', rarity: 'common',   cost: 4, bg: '#ccfbf1', ac: '#0d9488', ac2: '#e11d48', desc: () => '若牌型包含 <span class="kw-o">同花</span>，<span class="kw-m">+10 倍率</span>' },
  { id: 'sly',         name: '精明小丑', rarity: 'common',   cost: 3, bg: '#dbeafe', ac: '#2563eb', ac2: '#38bdf8', desc: () => '若牌型包含 <span class="kw-o">對子</span>，<span class="kw-c">+50 籌碼</span>' },
  { id: 'crafty',      name: '巧手小丑', rarity: 'common',   cost: 4, bg: '#cffafe', ac: '#0891b2', ac2: '#0284c7', desc: () => '若牌型包含 <span class="kw-o">同花</span>，<span class="kw-c">+80 籌碼</span>' },
  { id: 'half',        name: '半張小丑', rarity: 'common',   cost: 5, bg: '#fee2e2', ac: '#dc2626', ac2: '#94a3b8', desc: () => '若打出 <span class="kw-o">≤ 3 張牌</span>，<span class="kw-m">+20 倍率</span>' },
  { id: 'banner',      name: '榮耀旗幟', rarity: 'common',   cost: 5, bg: '#e0e7ff', ac: '#4338ca', ac2: '#f5c23b', desc: () => '每剩餘 1 次棄牌給予 <span class="kw-c">+30 籌碼</span>' },
  { id: 'mystic',      name: '迷霧高峰', rarity: 'common',   cost: 5, bg: '#f3e8ff', ac: '#6d28d9', ac2: '#f97316', desc: () => '當剩餘 <span class="kw-o">0 次棄牌</span> 時，<span class="kw-m">+15 倍率</span>' },
  { id: 'even_steven', name: '偶數大師', rarity: 'common',   cost: 4, bg: '#fef3c7', ac: '#d97706', ac2: '#16a34a', desc: () => '計分的偶數牌（10/8/6/4/2）給予 <span class="kw-m">+4 倍率</span>' },
  { id: 'odd_todd',    name: '奇數大師', rarity: 'common',   cost: 4, bg: '#e0f2fe', ac: '#0369a1', ac2: '#ea580c', desc: () => '計分的奇數牌（A/9/7/5/3）給予 <span class="kw-c">+31 籌碼</span>' },
  { id: 'scholar',     name: '博學學者', rarity: 'common',   cost: 4, bg: '#ede9fe', ac: '#5b21b6', ac2: '#009dff', desc: () => '每張計分的 <span class="kw-o">A</span> 給予 <span class="kw-c">+20 籌碼</span> 與 <span class="kw-m">+4 倍率</span>' },
  { id: 'smiley',      name: '笑臉面具', rarity: 'common',   cost: 4, bg: '#fef08a', ac: '#ca8a04', ac2: '#1e293b', desc: () => '每張計分的 <span class="kw-o">人頭牌</span> 給予 <span class="kw-m">+5 倍率</span>' },
  { id: 'chad',        name: '懸掛選票', rarity: 'common',   cost: 4, bg: '#f1f5f9', ac: '#334155', ac2: '#16a34a', desc: () => '將第 1 張計分的牌額外 <span class="kw-o">重新觸發 2 次</span>' },
  { id: 'photograph',  name: '復古照片', rarity: 'common',   cost: 5, bg: '#f5efe6', ac: '#92400e', ac2: '#fe5f55', desc: () => '第 1 張計分的 <span class="kw-o">人頭牌</span> 給予 <span class="kw-x">×2 倍率</span>' },
  { id: 'ice_cream',   name: '冰山甜筒', rarity: 'common',   cost: 5, bg: '#e0f2fe', ac: '#38bdf8', ac2: '#f472b6', init: { chips: 100 }, desc: (j) => `<span class="kw-c">+${j.state?.chips ?? 100} 籌碼</span>，每次出牌 -5` },
  { id: 'popcorn',     name: '熱騰爆米花', rarity: 'common', cost: 5, bg: '#fef3c7', ac: '#dc2626', ac2: '#facc15', init: { mult: 20 }, desc: (j) => `<span class="kw-m">+${j.state?.mult ?? 20} 倍率</span>，每回合結束 -4` },
  { id: 'gros_michel', name: '大米歇爾蕉', rarity: 'common', cost: 5, bg: '#fef08a', ac: '#ca8a04', ac2: '#65a30d', desc: () => '<span class="kw-m">+15 倍率</span>，回合結束 1/6 機率毀滅並解鎖神蕉' },
  { id: 'cavendish',   name: '卡文迪許蕉', rarity: 'common', cost: 4, bg: '#fde047', ac: '#a16207', ac2: '#fe5f55', hiddenUntil: 'grosExtinct', desc: () => '<span class="kw-x">×3 倍率</span>，回合結束 1/1000 機率毀滅' },
  { id: 'golden',      name: '黃金小丑', rarity: 'common',   cost: 6, bg: '#fef08a', ac: '#b45309', ac2: '#f5c23b', desc: () => '每回合過關結算額外獲得 <span class="kw-g">+$4</span>' },
  { id: 'green',       name: '常青小丑', rarity: 'common',   cost: 4, bg: '#dcfce7', ac: '#15803d', ac2: '#4ade80', init: { mult: 0 }, desc: (j) => `每次出牌 <span class="kw-m">+1</span>、棄牌 <span class="kw-m">-1</span> 倍率（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  { id: 'supernova',   name: '超新星',   rarity: 'common',   cost: 5, bg: '#1e1b4b', ac: '#f97316', ac2: '#facc15', dark: true, desc: () => '加上本局已打出 <span class="kw-o">目前牌型</span> 的次數至 <span class="kw-m">倍率</span>' },
  { id: 'constellation', name: '星座圖', rarity: 'uncommon', cost: 6, bg: '#0f172a', ac: '#38bdf8', ac2: '#fde047', dark: true, init: { xmult: 1 }, desc: (j, run) => `每用 1 張${run?.classic ? '星球牌' : '星球牌或星座牌'} <span class="kw-x">+×0.15</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'steel_joker', name: '鋼鐵小丑', rarity: 'uncommon', cost: 7, bg: '#cbd5e1', ac: '#334155', ac2: '#009dff', desc: (_, run) => { const n = run ? run.deck.filter(c => c.enh === 'steel').length : 0; return `牌組中每張鋼鐵牌 <span class="kw-x">+×0.2</span>（目前 <span class="kw-x">×${(1 + n * 0.2).toFixed(1)}</span>）`; } },
  { id: 'four_fingers',name: '四指怪傑', rarity: 'uncommon', cost: 7, bg: '#ffedd5', ac: '#9a3412', ac2: '#f59e0b', desc: () => '<span class="kw-o">同花</span> 與 <span class="kw-o">順子</span> 只需 <span class="kw-o">4 張牌</span> 即可組成' },
  { id: 'baron',       name: '赤紅男爵', rarity: 'rare',     cost: 8, bg: '#450a0a', ac: '#f5c23b', ac2: '#ef4444', dark: true, desc: () => '每張留在手中的 <span class="kw-o">K</span> 給予 <span class="kw-x">×1.5 倍率</span>' },
  { id: 'duo',         name: '二重奏',   rarity: 'rare',     cost: 8, bg: '#fef2f2', ac: '#dc2626', ac2: '#2563eb', desc: () => '若牌型包含 <span class="kw-o">對子</span>，<span class="kw-x">×2 倍率</span>' },
  { id: 'tribe',       name: '同花部落', rarity: 'rare',     cost: 8, bg: '#ecfdf5', ac: '#059669', ac2: '#f59e0b', desc: () => '若牌型包含 <span class="kw-o">同花</span>，<span class="kw-x">×2 倍率</span>' },
  { id: 'blueprint',   name: '大師藍圖', rarity: 'rare',     cost: 10, bg: '#0c4a6e', ac: '#38bdf8', ac2: '#ffffff', dark: true, desc: () => '複製 <span class="kw-c">右側相鄰小丑牌</span> 的能力' },
  // --- New common Jokers ---
  { id: 'abstract',    name: '抽象派小丑', rarity: 'common', cost: 4, bg: '#fdf4ff', ac: '#db2777', ac2: '#0ea5e9', desc: (_, run) => `每持有 1 張小丑牌 <span class="kw-m">+3 倍率</span>${run ? `（目前 <span class="kw-m">+${run.jokers.length * 3}</span>）` : ''}` },
  { id: 'scary_face',  name: '驚悚面具', rarity: 'common',   cost: 4, bg: '#e2e8f0', ac: '#0f172a', ac2: '#dc2626', desc: () => '每張計分的 <span class="kw-o">人頭牌</span> 給予 <span class="kw-c">+30 籌碼</span>' },
  { id: 'walkie',      name: '對講機',   rarity: 'common',   cost: 4, bg: '#ecfccb', ac: '#3f6212', ac2: '#f97316', desc: () => '每張計分的 <span class="kw-o">10</span> 或 <span class="kw-o">4</span> 給予 <span class="kw-c">+10 籌碼</span> 與 <span class="kw-m">+4 倍率</span>' },
  { id: 'juggler',     name: '雜耍師',   rarity: 'common',   cost: 4, bg: '#fff7ed', ac: '#ea580c', ac2: '#7c3aed', desc: () => '手牌上限 <span class="kw-o">+1 張</span>' },
  { id: 'drunkard',    name: '酒保',     rarity: 'common',   cost: 4, bg: '#fef3c7', ac: '#92400e', ac2: '#38bdf8', desc: () => '每回合 <span class="kw-m">+1 次棄牌</span>' },
  { id: 'blue_joker',  name: '藍調小丑', rarity: 'common',   cost: 5, bg: '#dbeafe', ac: '#1d4ed8', ac2: '#60a5fa', desc: (_, run) => `牌庫每剩 1 張牌 <span class="kw-c">+2 籌碼</span>${run && run.phase === 'play' ? `（目前 <span class="kw-c">+${run.drawPile.length * 2}</span>）` : ''}` },
  { id: 'raised_fist', name: '高舉之拳', rarity: 'common',   cost: 5, bg: '#fee2e2', ac: '#b91c1c', ac2: '#1e293b', desc: () => '手中 <span class="kw-o">點數最低</span> 的牌，其點數的 <span class="kw-m">2 倍</span> 加到倍率' },
  { id: 'egg',         name: '金雞蛋',   rarity: 'common',   cost: 4, bg: '#fefce8', ac: '#ca8a04', ac2: '#f97316', init: { sellBonus: 0 }, desc: (j) => `每回合結束售價 <span class="kw-g">+$3</span>（目前加成 <span class="kw-g">+$${j.state?.sellBonus ?? 0}</span>）` },
  { id: 'runner',      name: '馬拉松跑者', rarity: 'common', cost: 5, bg: '#e0f2fe', ac: '#0369a1', ac2: '#f43f5e', init: { chips: 0 }, desc: (j) => `打出含 <span class="kw-o">順子</span> 的牌時永久 <span class="kw-c">+15 籌碼</span>（目前 <span class="kw-c">+${j.state?.chips ?? 0}</span>）` },
  // --- New uncommon Jokers ---
  { id: 'fibonacci',   name: '黃金螺旋', rarity: 'uncommon', cost: 8, bg: '#fffbeb', ac: '#b45309', ac2: '#0d9488', desc: () => '每張計分的 <span class="kw-o">A、2、3、5、8</span> 給予 <span class="kw-m">+8 倍率</span>' },
  { id: 'hiker',       name: '登山客',   rarity: 'common',   cost: 5, bg: '#ecfdf5', ac: '#047857', ac2: '#f59e0b', desc: () => '每張計分的牌永久獲得 <span class="kw-c">+5 籌碼</span>' },
  { id: 'bull',        name: '金牛',     rarity: 'uncommon', cost: 6, bg: '#fef9c3', ac: '#a16207', ac2: '#dc2626', desc: (_, run) => `每持有 $1 給予 <span class="kw-c">+2 籌碼</span>${run ? `（目前 <span class="kw-c">+${Math.max(0, run.money) * 2}</span>）` : ''}` },
  { id: 'burglar',     name: '夜盜',     rarity: 'uncommon', cost: 6, bg: '#1e293b', ac: '#94a3b8', ac2: '#facc15', dark: true, desc: () => '選擇盲注時 <span class="kw-c">+3 次出牌</span>，但失去 <span class="kw-m">所有棄牌</span>' },
  { id: 'hack',        name: '駭客',     rarity: 'uncommon', cost: 6, bg: '#052e16', ac: '#22c55e', ac2: '#86efac', dark: true, desc: () => '計分的 <span class="kw-o">2、3、4、5</span> 額外 <span class="kw-o">重新觸發 1 次</span>' },
  { id: 'sock',        name: '雙簧搭檔', rarity: 'uncommon', cost: 6, bg: '#fae8ff', ac: '#a21caf', ac2: '#0891b2', desc: () => '計分的 <span class="kw-o">人頭牌</span> 額外 <span class="kw-o">重新觸發 1 次</span>' },
  { id: 'dusk',        name: '黃昏',     rarity: 'common',   cost: 5, bg: '#431407', ac: '#fb923c', ac2: '#fde047', dark: true, desc: () => '本回合 <span class="kw-o">最後一次出牌</span> 時，所有計分牌 <span class="kw-o">重新觸發 1 次</span>' },
  { id: 'acrobat',     name: '空中飛人', rarity: 'uncommon', cost: 6, bg: '#fff1f2', ac: '#e11d48', ac2: '#2563eb', desc: () => '本回合 <span class="kw-o">最後一次出牌</span> 時 <span class="kw-x">×3 倍率</span>' },
  { id: 'card_sharp',  name: '老千',     rarity: 'uncommon', cost: 6, bg: '#f0fdf4', ac: '#166534', ac2: '#b91c1c', desc: () => '若本回合已打出過 <span class="kw-o">相同牌型</span>，<span class="kw-x">×3 倍率</span>' },
  { id: 'ramen',       name: '霓虹拉麵', rarity: 'uncommon', cost: 6, bg: '#fff7ed', ac: '#c2410c', ac2: '#16a34a', init: { xmult: 2 }, desc: (j) => `<span class="kw-x">×${(j.state?.xmult ?? 2).toFixed(2)} 倍率</span>，每棄掉 1 張牌 <span class="kw-x">−×0.01</span>` },
  { id: 'midas',       name: '點金面具', rarity: 'uncommon', cost: 7, bg: '#422006', ac: '#facc15', ac2: '#fde68a', dark: true, desc: () => '打出的計分 <span class="kw-o">人頭牌</span> 會變成 <span class="kw-g">黃金牌</span>' },
  { id: 'matador',     name: '鬥牛士',   rarity: 'common',   cost: 5, bg: '#fef2f2', ac: '#b91c1c', ac2: '#facc15', desc: () => '在 <span class="kw-m">Boss 盲注</span> 中每次出牌獲得 <span class="kw-g">+$3</span>' },
  { id: 'luchador',    name: '摔角手',   rarity: 'common',   cost: 5, bg: '#ecfeff', ac: '#0e7490', ac2: '#e11d48', desc: () => '在 Boss 盲注中 <span class="kw-o">賣出此牌</span>，可使本回合的 <span class="kw-m">Boss 效果失效</span>' },
  // --- New rare Jokers ---
  { id: 'trio',        name: '三重奏',   rarity: 'rare',     cost: 8, bg: '#fff7ed', ac: '#ea580c', ac2: '#7c3aed', desc: () => '若牌型包含 <span class="kw-o">三條</span>，<span class="kw-x">×3 倍率</span>' },
  { id: 'family',      name: '四世同堂', rarity: 'rare',     cost: 8, bg: '#fdf2f8', ac: '#be185d', ac2: '#0d9488', desc: () => '若牌型包含 <span class="kw-o">四條</span>，<span class="kw-x">×4 倍率</span>' },
  { id: 'order',       name: '鐵律',     rarity: 'rare',     cost: 8, bg: '#eff6ff', ac: '#1e40af', ac2: '#f59e0b', desc: () => '若牌型包含 <span class="kw-o">順子</span>，<span class="kw-x">×3 倍率</span>' },
  { id: 'obelisk',     name: '方尖碑',   rarity: 'rare',     cost: 8, bg: '#1c1917', ac: '#a8a29e', ac2: '#22d3ee', dark: true, init: { xmult: 1 }, desc: (j, run) => `連續打出 <span class="kw-o">非最常用牌型</span> 每手 <span class="kw-x">+×0.2</span>，打出最常用牌型則重置（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(1)}</span>）${obeliskTop(run)}` },
  { id: 'brainstorm',  name: '腦力激盪', rarity: 'rare',     cost: 10, bg: '#4a044e', ac: '#f0abfc', ac2: '#fde047', dark: true, desc: () => '複製 <span class="kw-c">最左側小丑牌</span> 的能力' },
  { id: 'tamer',       name: '馴獸師',   rarity: 'rare',     cost: 10, bg: '#450a0a', ac: '#f97316', ac2: '#fde047', dark: true, desc: () => '持有時，所有 <span class="kw-m">Boss 盲注的效果失效</span>（超厚目標降為 2×）' },
  // --- Jokers built around the new card families ---
  { id: 'fortune_teller', name: '算命師', rarity: 'common', cost: 5, bg: '#f5f3ff', ac: '#7c3aed', ac2: '#f5c23b', desc: (_, run) => `本局每使用 1 張 <span class="kw-p">塔羅牌</span> <span class="kw-m">+1 倍率</span>（目前 <span class="kw-m">+${run ? run.tarotsUsed || 0 : 0}</span>）` },
  { id: 'cartomancer', name: '牌陣師',   rarity: 'uncommon', cost: 6, bg: '#fdf4ff', ac: '#a21caf', ac2: '#f5c23b', desc: () => '選擇盲注時生成 1 張隨機 <span class="kw-p">塔羅牌</span>（須有空位）' },
  { id: 'stone_joker', name: '石像小丑', rarity: 'common',   cost: 5, bg: '#e7e5e4', ac: '#57534e', ac2: '#0ea5e9', desc: (_, run) => { const n = run ? run.deck.filter(c => c.enh === 'stone').length : 0; return `牌組中每張 <span class="kw-o">石頭牌</span> 給予 <span class="kw-c">+25 籌碼</span>（目前 <span class="kw-c">+${n * 25}</span>）`; } },
  { id: 'marble',      name: '採石工',   rarity: 'common',   cost: 5, bg: '#f5f5f4', ac: '#78716c', ac2: '#f97316', desc: () => '選擇盲注時，在牌組加入 1 張 <span class="kw-o">石頭牌</span>' },
  // --- Build Jokers: ten play styles, see BUILDS below ---
  // 棄牌流
  { id: 'castle',      name: '護城河',   rarity: 'uncommon', cost: 6, bg: '#e2e8f0', ac: '#475569', ac2: '#38bdf8', init: { chips: 0 }, desc: (j, run) => `每棄掉 1 張${run && run.castleSuit ? ` <span class="kw-o">${SUIT_INFO[run.castleSuit].name} ${SUIT_INFO[run.castleSuit].symbol}</span> ` : '指定花色的'}牌永久 <span class="kw-c">+3 籌碼</span>，花色每回合更換（目前 <span class="kw-c">+${j.state?.chips ?? 0}</span>）` },
  { id: 'trading',     name: '換牌商',   rarity: 'common',   cost: 5, bg: '#fef3c7', ac: '#92400e', ac2: '#16a34a', desc: () => '每回合 <span class="kw-o">第一次棄牌</span> 若只棄 1 張，<span class="kw-m">摧毀</span> 該牌並獲得 <span class="kw-g">$3</span>' },
  { id: 'hit_road',    name: '不歸路',   rarity: 'rare',     cost: 8, bg: '#1c1917', ac: '#f97316', ac2: '#fde047', dark: true, init: { xmult: 1 }, desc: (j) => `本回合每棄掉 1 張 <span class="kw-o">J</span>，<span class="kw-x">+×0.5 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(1)}</span>，回合結束重置）` },
  // 手牌流
  { id: 'shoot_moon',  name: '奔月',     rarity: 'common',   cost: 5, bg: '#1e1b4b', ac: '#c4b5fd', ac2: '#fde047', dark: true, desc: () => '每張 <span class="kw-o">留在手中</span> 的 <span class="kw-o">Q</span> 給予 <span class="kw-m">+13 倍率</span>' },
  { id: 'mime',        name: '默劇演員', rarity: 'uncommon', cost: 5, bg: '#f8fafc', ac: '#0f172a', ac2: '#ef4444', desc: () => '<span class="kw-o">留在手中</span> 的牌的能力額外 <span class="kw-o">觸發 1 次</span>（鋼鐵牌、男爵、奔月、高舉之拳…）' },
  { id: 'blackboard',  name: '黑板',     rarity: 'uncommon', cost: 6, bg: '#14532d', ac: '#f8fafc', ac2: '#fde047', dark: true, desc: () => '若手中留下的牌全是 <span class="kw-o">黑桃 ♠ 或梅花 ♣</span>，<span class="kw-x">×3 倍率</span>' },
  // 經濟流
  { id: 'bootstraps',  name: '白手起家', rarity: 'uncommon', cost: 7, bg: '#ecfccb', ac: '#3f6212', ac2: '#f5c23b', desc: (_, run) => `每持有 <span class="kw-g">$5</span> 給予 <span class="kw-m">+2 倍率</span>${run ? `（目前 <span class="kw-m">+${Math.floor(Math.max(0, run.money) / 5) * 2}</span>）` : ''}` },
  { id: 'to_moon',     name: '複利',     rarity: 'uncommon', cost: 5, bg: '#082f49', ac: '#fde047', ac2: '#7dd3fc', dark: true, desc: () => '過關結算時，<span class="kw-g">利息加倍</span>（每 $5 多拿 $1）' },
  { id: 'rocket',      name: '火箭',     rarity: 'uncommon', cost: 6, bg: '#fee2e2', ac: '#dc2626', ac2: '#f5c23b', init: { payout: 1 }, desc: (j) => `過關結算 <span class="kw-g">+$${j.state?.payout ?? 1}</span>；每擊敗 1 個 Boss 盲注，金額 <span class="kw-g">+$2</span>` },
  // 改牌流
  { id: 'erosion',     name: '風化',     rarity: 'common',   cost: 5, bg: '#f5f5f4', ac: '#78716c', ac2: '#dc2626', desc: (_, run) => `牌組每比開局少 1 張牌 <span class="kw-m">+4 倍率</span>${run ? `（目前 <span class="kw-m">+${Math.max(0, run.startSize() - run.deck.length) * 4}</span>）` : ''}` },
  { id: 'glass_joker', name: '碎玻璃',   rarity: 'uncommon', cost: 6, bg: '#e0f2fe', ac: '#0284c7', ac2: '#f472b6', init: { xmult: 1 }, desc: (j) => `每有 1 張 <span class="kw-o">玻璃牌</span> 被摧毀，永久 <span class="kw-x">+×0.75 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'hologram',    name: '全像投影', rarity: 'uncommon', cost: 7, bg: '#0f172a', ac: '#22d3ee', ac2: '#f0abfc', dark: true, init: { xmult: 1 }, desc: (j) => `每在牌組 <span class="kw-o">加入 1 張牌</span>，永久 <span class="kw-x">+×0.25 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'dna',         name: '複製人',   rarity: 'rare',     cost: 8, bg: '#ecfeff', ac: '#0e7490', ac2: '#e11d48', desc: () => '每回合 <span class="kw-o">第一手</span> 若只打出 1 張牌，將它的 <span class="kw-o">複製品</span> 加入牌組並放進手牌' },
  // 花色流
  { id: 'flower_pot',  name: '四色花盆', rarity: 'uncommon', cost: 6, bg: '#fff7ed', ac: '#c2410c', ac2: '#16a34a', desc: () => '若計分的牌 <span class="kw-o">四種花色齊全</span>，<span class="kw-x">×3 倍率</span>' },
  { id: 'ancient',     name: '古董小丑', rarity: 'rare',     cost: 8, bg: '#422006', ac: '#d6a756', ac2: '#f5f0e1', dark: true, desc: (_, run) => `每張計分的${run && run.ancientSuit ? ` <span class="kw-o">${SUIT_INFO[run.ancientSuit].name} ${SUIT_INFO[run.ancientSuit].symbol}</span> ` : '指定花色'}牌給予 <span class="kw-x">×1.5 倍率</span>，花色每回合更換` },
  { id: 'seeing_double', name: '雙重視界', rarity: 'uncommon', cost: 6, bg: '#f0fdf4', ac: '#15803d', ac2: '#7c3aed', desc: () => '若計分的牌有 <span class="kw-o">梅花 ♣</span> 也有 <span class="kw-o">其他花色</span>，<span class="kw-x">×2 倍率</span>' },
  // 買賣流
  { id: 'campfire',    name: '營火',     rarity: 'rare',     cost: 9, bg: '#431407', ac: '#fb923c', ac2: '#fde047', dark: true, init: { xmult: 1 }, desc: (j) => `每 <span class="kw-o">賣出 1 張牌</span> <span class="kw-x">+×0.25 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>），擊敗 Boss 盲注後重置` },
  { id: 'swashbuckler', name: '海盜',    rarity: 'common',   cost: 4, bg: '#dbeafe', ac: '#1e3a8a', ac2: '#dc2626', desc: (j, run) => `其他小丑牌的 <span class="kw-g">售價總和</span> 加到 <span class="kw-m">倍率</span>${run ? `（目前 <span class="kw-m">+${run.jokers.filter((x) => x !== j).reduce((n, x) => n + run.sellValue(x), 0)}</span>）` : ''}` },
  { id: 'gift_card',   name: '禮物卡',   rarity: 'uncommon', cost: 6, bg: '#fce7f3', ac: '#be185d', ac2: '#f5c23b', desc: () => '每回合結束，所有小丑牌與消耗牌的 <span class="kw-g">售價 +$1</span>' },
  // 陣容流
  { id: 'stencil',     name: '留白',     rarity: 'uncommon', cost: 8, bg: '#fafaf9', ac: '#a8a29e', ac2: '#1c1917', desc: (_, run) => `每個 <span class="kw-o">空的小丑欄位</span> 給予 <span class="kw-x">×1 倍率</span>（留白本身也算一格）${run ? `（目前 <span class="kw-x">×${1 + Math.max(0, run.getMaxJokers() - run.jokers.length)}</span>）` : ''}` },
  { id: 'baseball',    name: '球員卡',   rarity: 'rare',     cost: 8, bg: '#fef2f2', ac: '#b91c1c', ac2: '#1d4ed8', desc: () => '持有的每張 <span class="kw-o">罕見</span> 小丑牌給予 <span class="kw-x">×1.5 倍率</span>' },
  { id: 'riffraff',    name: '烏合之眾', rarity: 'common',   cost: 6, bg: '#f1f5f9', ac: '#64748b', ac2: '#f97316', desc: () => '選擇盲注時生成 2 張 <span class="kw-o">普通</span> 小丑牌（須有空位）' },
  // 幸運流
  { id: 'dice',        name: '灌鉛骰子', rarity: 'uncommon', cost: 4, bg: '#f0fdf4', ac: '#16a34a', ac2: '#dc2626', desc: () => '所有對你有利的 <span class="kw-o">機率翻倍</span>（幸運牌、血石、命運之輪、奇遇的賭注…）' },
  { id: 'lucky_cat',   name: '招財貓',   rarity: 'uncommon', cost: 6, bg: '#fffbeb', ac: '#d97706', ac2: '#dc2626', init: { xmult: 1 }, desc: (j) => `每次 <span class="kw-o">幸運牌</span> 中獎，永久 <span class="kw-x">+×0.25 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'bloodstone',  name: '血石',     rarity: 'uncommon', cost: 7, bg: '#4c0519', ac: '#fb7185', ac2: '#fecdd3', dark: true, desc: () => '每張計分的 <span class="kw-o">紅心 ♥</span> 牌有 <span class="kw-o">1/2 機率</span> 給予 <span class="kw-x">×1.5 倍率</span>' },
  // 數字牌流
  { id: 'ride_bus',    name: '搭便車',   rarity: 'common',   cost: 6, bg: '#fef9c3', ac: '#ca8a04', ac2: '#0369a1', init: { mult: 0 }, desc: (j) => `每連續打出 1 手 <span class="kw-o">沒有人頭牌計分</span> 的牌 <span class="kw-m">+1 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>），出現人頭牌就歸零` },
  { id: 'wee',         name: '小不點',   rarity: 'rare',     cost: 8, bg: '#dbeafe', ac: '#2563eb', ac2: '#f97316', init: { chips: 0 }, desc: (j) => `每張計分的 <span class="kw-o">2</span> 使此牌永久 <span class="kw-c">+8 籌碼</span>（目前 <span class="kw-c">+${j.state?.chips ?? 0}</span>）` },
  // 豪賭流
  { id: 'throwback',   name: '懷舊',     rarity: 'uncommon', cost: 6, bg: '#fdf4ff', ac: '#a21caf', ac2: '#f5c23b', desc: (_, run) => `本局每 <span class="kw-o">跳過 1 個盲注</span> <span class="kw-x">+×0.25 倍率</span>${run ? `（目前 <span class="kw-x">×${(1 + (run.skips || 0) * 0.25).toFixed(2)}</span>）` : ''}` },
  { id: 'stuntman',    name: '特技演員', rarity: 'rare',     cost: 7, bg: '#fff1f2', ac: '#be123c', ac2: '#facc15', desc: () => '<span class="kw-c">+250 籌碼</span>，但手牌上限 <span class="kw-m">−2 張</span>' },
  // --- Second wave of build Jokers ---
  // 人頭牌流
  { id: 'business',    name: '名片',     rarity: 'common',   cost: 4, bg: '#f8fafc', ac: '#0f172a', ac2: '#f5c23b', desc: () => '每張計分的 <span class="kw-o">人頭牌</span> 有 <span class="kw-o">1/2 機率</span> 給予 <span class="kw-g">$2</span>' },
  { id: 'reserved',    name: '保留席',   rarity: 'common',   cost: 4, bg: '#fee2e2', ac: '#991b1b', ac2: '#f5c23b', desc: () => '每張 <span class="kw-o">留在手中</span> 的人頭牌有 <span class="kw-o">1/2 機率</span> 給予 <span class="kw-g">$1</span>' },
  { id: 'court',       name: '宮廷',     rarity: 'uncommon', cost: 7, bg: '#3b0764', ac: '#f5c23b', ac2: '#e9d5ff', dark: true, desc: () => '若打出的牌同時有 <span class="kw-o">J、Q、K</span>（不必都計分），<span class="kw-x">×3 倍率</span>' },
  // 秘術流
  { id: 'eight_ball',  name: '八號球',   rarity: 'common',   cost: 5, bg: '#e5e7eb', ac: '#111827', ac2: '#a855f7', desc: () => '每張計分的 <span class="kw-o">8</span> 有 <span class="kw-o">1/4 機率</span> 生成 1 張 <span class="kw-p">塔羅牌</span>（須有空位）' },
  { id: 'satellite',   name: '人造衛星', rarity: 'common',   cost: 5, bg: '#0c1a3a', ac: '#93c5fd', ac2: '#f5c23b', dark: true, desc: (_, run) => `過關結算時，本局每用過 1 種不同的 <span class="kw-c">星球牌</span> <span class="kw-g">+$1</span>${run ? `（目前 <span class="kw-g">$${(run.planetTypesUsed || []).length}</span>）` : ''}` },
  { id: 'vagabond',    name: '流浪漢',   rarity: 'rare',     cost: 8, bg: '#fef3c7', ac: '#78350f', ac2: '#7c3aed', desc: () => '出牌時若持有的錢 <span class="kw-g">不超過 $4</span>，生成 1 張 <span class="kw-p">塔羅牌</span>（須有空位）' },
  { id: 'hallucination', name: '幻覺',   rarity: 'common',   cost: 4, bg: '#fdf4ff', ac: '#c026d3', ac2: '#22d3ee', desc: () => '每開 1 個 <span class="kw-o">補充包</span> 有 <span class="kw-o">1/2 機率</span> 生成 1 張 <span class="kw-p">塔羅牌</span>（須有空位）' },
  // 節奏流
  { id: 'loyalty',     name: '集點卡',   rarity: 'uncommon', cost: 5, bg: '#ecfdf5', ac: '#047857', ac2: '#dc2626', init: { left: 5 }, desc: (j) => { const n = j.state?.left ?? 5; return `每打 6 手牌，第 6 手 <span class="kw-x">×4 倍率</span>（${n > 0 ? `還差 <span class="kw-o">${n}</span> 手` : '<span class="kw-o">下一手發動！</span>'}）`; } },
  { id: 'selzer',      name: '氣泡水',   rarity: 'uncommon', cost: 6, bg: '#e0f2fe', ac: '#0369a1', ac2: '#f472b6', init: { left: 10 }, desc: (j) => `接下來 <span class="kw-o">${j.state?.left ?? 10}</span> 手，所有計分牌 <span class="kw-o">額外觸發 1 次</span>，喝完就消失` },
  { id: 'trousers',    name: '備用長褲', rarity: 'uncommon', cost: 6, bg: '#eff6ff', ac: '#1e40af', ac2: '#f97316', init: { mult: 0 }, desc: (j) => `打出的牌型含有 <span class="kw-o">兩對</span>（兩對或葫蘆）時永久 <span class="kw-m">+2 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  // 棄牌流
  { id: 'mail',        name: '回郵',     rarity: 'common',   cost: 4, bg: '#fff7ed', ac: '#c2410c', ac2: '#2563eb', desc: (_, run) => `每棄掉 1 張${run && run.mailRank ? ` <span class="kw-o">${RANK_LABEL[run.mailRank]}</span> ` : '指定點數的牌'}獲得 <span class="kw-g">$4</span>，點數每回合更換` },
  { id: 'faceless',    name: '無臉客',   rarity: 'common',   cost: 4, bg: '#f1f5f9', ac: '#334155', ac2: '#f5c23b', desc: () => '一次棄掉 <span class="kw-o">3 張以上人頭牌</span>，獲得 <span class="kw-g">$5</span>' },
  { id: 'burnt',       name: '焦黑小丑', rarity: 'rare',     cost: 8, bg: '#292524', ac: '#f97316', ac2: '#fde047', dark: true, desc: () => '每回合 <span class="kw-o">第一次棄牌</span>，將棄掉的牌所組成的牌型 <span class="kw-p">升 1 級</span>' },
  // 幸運流
  { id: 'space',       name: '太空人',   rarity: 'uncommon', cost: 5, bg: '#020617', ac: '#e2e8f0', ac2: '#38bdf8', dark: true, desc: () => '每次出牌有 <span class="kw-o">1/4 機率</span> 先把打出的牌型 <span class="kw-p">升 1 級</span>' },
  // 改牌流
  { id: 'certificate', name: '證書',     rarity: 'uncommon', cost: 6, bg: '#fffbeb', ac: '#b45309', ac2: '#dc2626', desc: () => '每回合開始時，1 張帶 <span class="kw-o">隨機蠟封</span> 的牌加入牌組並發到手上' },
  // 數字牌流／花色流
  { id: 'square',      name: '四方舞',   rarity: 'common',   cost: 4, bg: '#f0f9ff', ac: '#0284c7', ac2: '#f59e0b', init: { chips: 0 }, desc: (j) => `<span class="kw-o">剛好打出 4 張牌</span> 時永久 <span class="kw-c">+4 籌碼</span>（目前 <span class="kw-c">+${j.state?.chips ?? 0}</span>）` },
  { id: 'splash',      name: '潑墨',     rarity: 'common',   cost: 3, bg: '#f8fafc', ac: '#1e293b', ac2: '#06b6d4', desc: () => '打出的 <span class="kw-o">每一張牌都計分</span>，不管有沒有組成牌型' },
  // 買賣流／經濟流
  { id: 'flash',       name: '閃購',     rarity: 'common',   cost: 5, bg: '#fef9c3', ac: '#a16207', ac2: '#dc2626', init: { mult: 0 }, desc: (j) => `每 <span class="kw-o">重抽 1 次商店</span> 永久 <span class="kw-m">+2 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  { id: 'golden_ticket', name: '金獎券', rarity: 'common',   cost: 5, bg: '#fef3c7', ac: '#b45309', ac2: '#f5c23b', desc: () => '每張計分的 <span class="kw-o">黃金牌</span> 給予 <span class="kw-g">$4</span>' },
  // 霓虹塔限定
  { id: 'tour_guide',  name: '導遊',     rarity: 'common',   cost: 5, bg: '#ecfeff', ac: '#0e7490', ac2: '#f97316', init: { mult: 0 }, desc: (j) => `每經歷 1 次 <span class="kw-o">塔內奇遇</span> 永久 <span class="kw-m">+5 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  // --- Third wave ---
  // 牌型流
  { id: 'wily',        name: '狡詐小丑', rarity: 'common',   cost: 4, bg: '#ecfeff', ac: '#0891b2', ac2: '#f97316', desc: () => '若打出的牌含有 <span class="kw-o">三條</span>，<span class="kw-c">+100 籌碼</span>' },
  { id: 'clever',      name: '機靈小丑', rarity: 'common',   cost: 4, bg: '#f0fdf4', ac: '#16a34a', ac2: '#a855f7', desc: () => '若打出的牌含有 <span class="kw-o">兩對</span>，<span class="kw-c">+80 籌碼</span>' },
  { id: 'devious',     name: '詭計小丑', rarity: 'common',   cost: 4, bg: '#fdf2f8', ac: '#be185d', ac2: '#0ea5e9', desc: () => '若打出的牌含有 <span class="kw-o">順子</span>，<span class="kw-c">+100 籌碼</span>' },
  { id: 'todo',        name: '待辦清單', rarity: 'common',   cost: 4, bg: '#fefce8', ac: '#854d0e', ac2: '#16a34a', desc: (_, run) => `打出${run && run.todoHand ? ` <span class="kw-o">${HANDS[run.todoHand].name}</span> ` : '指定牌型'}時獲得 <span class="kw-g">$5</span>，牌型每回合更換` },
  // 秘術流
  { id: 'superposition', name: '疊加態', rarity: 'common',   cost: 4, bg: '#eef2ff', ac: '#4338ca', ac2: '#ec4899', desc: () => '打出含有 <span class="kw-o">A</span> 的 <span class="kw-o">順子</span> 時，生成 1 張 <span class="kw-p">塔羅牌</span>（須有空位）' },
  { id: 'seance',      name: '降靈會',   rarity: 'uncommon', cost: 6, bg: '#1e1b4b', ac: '#a5b4fc', ac2: '#fde047', dark: true, desc: () => '打出 <span class="kw-o">同花順</span> 時，生成 1 張 <span class="kw-p">幻靈牌</span>（須有空位）' },
  { id: 'sixth_sense', name: '第六感',   rarity: 'uncommon', cost: 6, bg: '#faf5ff', ac: '#7e22ce', ac2: '#06b6d4', desc: () => '每回合 <span class="kw-o">第一手</span> 若只打出 1 張 <span class="kw-o">6</span>，<span class="kw-m">摧毀</span> 它並生成 1 張 <span class="kw-p">幻靈牌</span>（須有空位）' },
  // 花色流
  { id: 'arrowhead',   name: '箭鏃',     rarity: 'uncommon', cost: 7, bg: '#e2e8f0', ac: '#1e293b', ac2: '#38bdf8', desc: () => '每張計分的 <span class="kw-o">黑桃 ♠</span> 牌 <span class="kw-c">+50 籌碼</span>' },
  { id: 'onyx',        name: '黑瑪瑙',   rarity: 'uncommon', cost: 7, bg: '#0f172a', ac: '#22c55e', ac2: '#e2e8f0', dark: true, desc: () => '每張計分的 <span class="kw-o">梅花 ♣</span> 牌 <span class="kw-m">+7 倍率</span>' },
  { id: 'rough_gem',   name: '原石',     rarity: 'uncommon', cost: 7, bg: '#fff7ed', ac: '#ea580c', ac2: '#f5c23b', desc: () => '每張計分的 <span class="kw-o">方塊 ♦</span> 牌給予 <span class="kw-g">$1</span>' },
  { id: 'idol',        name: '偶像',     rarity: 'uncommon', cost: 6, bg: '#fef3c7', ac: '#b45309', ac2: '#dc2626', desc: (_, run) => `每張計分的${run && run.idolCard ? ` <span class="kw-o">${SUIT_INFO[run.idolCard.suit].symbol}${RANK_LABEL[run.idolCard.rank]}</span> ` : '指定的那張牌'}給予 <span class="kw-x">×2 倍率</span>，指定的牌每回合更換` },
  // 改牌流
  { id: 'drivers',     name: '駕照',     rarity: 'rare',     cost: 7, bg: '#eff6ff', ac: '#1d4ed8', ac2: '#dc2626', desc: (_, run) => `若牌組裡有 <span class="kw-o">16 張以上</span> 帶增強效果的牌，<span class="kw-x">×3 倍率</span>${run ? `（目前 ${run.deck.filter((c) => c.enh).length} 張）` : ''}` },
  // 經濟流
  { id: 'cloud9',      name: '九重天',   rarity: 'uncommon', cost: 7, bg: '#e0f2fe', ac: '#0284c7', ac2: '#f5c23b', desc: (_, run) => `過關結算時，牌組裡每有 1 張 <span class="kw-o">9</span> 獲得 <span class="kw-g">$1</span>${run ? `（目前 <span class="kw-g">$${run.deck.filter((c) => c.rank === 9 && c.enh !== 'stone').length}</span>）` : ''}` },
  { id: 'delayed',     name: '延遲享樂', rarity: 'common',   cost: 4, bg: '#f5f5f4', ac: '#57534e', ac2: '#f5c23b', desc: () => '整回合 <span class="kw-o">都沒棄牌</span> 就過關時，每剩 1 次棄牌獲得 <span class="kw-g">$2</span>' },
  { id: 'bounty',      name: '賞金獵人', rarity: 'uncommon', cost: 6, bg: '#fef2f2', ac: '#991b1b', ac2: '#f5c23b', desc: () => '每擊敗 1 個 <span class="kw-o">Boss 盲注</span> 獲得 <span class="kw-g">$15</span>' },
  // 手牌流／棄牌流
  { id: 'troubadour',  name: '吟遊詩人', rarity: 'uncommon', cost: 6, bg: '#fdf4ff', ac: '#a21caf', ac2: '#f59e0b', desc: () => '手牌上限 <span class="kw-c">+3 張</span>，但每回合 <span class="kw-m">−1 次出牌</span>' },
  { id: 'merry_andy',  name: '快活安迪', rarity: 'common',   cost: 5, bg: '#fff1f2', ac: '#e11d48', ac2: '#22c55e', desc: () => '每回合 <span class="kw-m">+3 次棄牌</span>，但手牌上限 <span class="kw-m">−1 張</span>' },
  { id: 'turtle_bean', name: '龜豆',     rarity: 'common',   cost: 5, bg: '#ecfccb', ac: '#4d7c0f', ac2: '#92400e', init: { size: 5 }, desc: (j) => `手牌上限 <span class="kw-c">+${j.state?.size ?? 5} 張</span>，每回合結束減少 1` },
  // 豪賭流／節奏流
  { id: 'mr_bones',    name: '骷髏先生', rarity: 'common',   cost: 5, bg: '#f8fafc', ac: '#334155', ac2: '#dc2626', desc: () => '出牌用完時若得分已達目標的 <span class="kw-o">25%</span>，<span class="kw-o">免於落敗</span> 直接過關，然後自毀' },
  { id: 'regular',     name: '熟客',     rarity: 'common',   cost: 5, bg: '#f0fdfa', ac: '#0f766e', ac2: '#f97316', init: { mult: 0 }, desc: (j) => `每 <span class="kw-o">進入新的一關</span> 永久 <span class="kw-m">+5 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  // --- Legendary Jokers (The Soul, or a rare shop shelf) ---
  { id: 'ringmaster',  name: '馬戲團長', rarity: 'legendary', cost: 20, bg: '#3b0764', ac: '#f5c23b', ac2: '#ef4444', dark: true, init: { xmult: 1 }, desc: (j) => `每擊敗 1 個 <span class="kw-m">Boss 盲注</span> 永久 <span class="kw-x">+×1</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(0)}</span>）` },
  { id: 'royal_pair',  name: '帝后',     rarity: 'legendary', cost: 20, bg: '#1e1b4b', ac: '#f5c23b', ac2: '#f472b6', dark: true, desc: () => '每張計分的 <span class="kw-o">K</span> 與 <span class="kw-o">Q</span> 給予 <span class="kw-x">×2 倍率</span>' },
  { id: 'phantom',     name: '幻影',     rarity: 'legendary', cost: 20, bg: '#082f49', ac: '#7dd3fc', ac2: '#e0f2fe', dark: true, desc: () => '所有計分牌額外 <span class="kw-o">重新觸發 1 次</span>' },
  { id: 'alchemist',   name: '鍊金術士', rarity: 'legendary', cost: 20, bg: '#14532d', ac: '#f5c23b', ac2: '#86efac', dark: true, desc: (_, run) => `每持有 $10 給予 <span class="kw-x">+×0.5 倍率</span>${run ? `（目前 <span class="kw-x">×${(1 + Math.floor(Math.max(0, run.money) / 10) * 0.5).toFixed(1)}</span>）` : ''}` },
  // 獵魔流
  { id: 'detective',   name: '偵探',     rarity: 'uncommon', cost: 6, bg: '#fef3c7', ac: '#78350f', ac2: '#dc2626', init: { xmult: 1 }, desc: (j) => `抓到 Boss <span class="kw-o">破綻</span> 時獲得 <span class="kw-g">$4</span>，並永久 <span class="kw-x">+×0.25 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'umbrella',    name: '雨傘',     rarity: 'common',   cost: 5, bg: '#eef2ff', ac: '#3730a3', ac2: '#f43f5e', desc: () => 'Boss 盲注的目標分數 <span class="kw-o">−15%</span>' },
  { id: 'lighthouse',  name: '燈塔',     rarity: 'uncommon', cost: 6, bg: '#0f172a', ac: '#fde047', ac2: '#ef4444', dark: true, desc: () => '在 Boss 盲注中，每一手 <span class="kw-x">×1.5 倍率</span>' },
  { id: 'trophy',      name: '戰利品',   rarity: 'common',   cost: 4, bg: '#fefce8', ac: '#a16207', ac2: '#7c2d12', init: { mult: 0 }, desc: (j) => `每擊敗 1 個 Boss 永久 <span class="kw-m">+4 倍率</span>（目前 <span class="kw-m">+${j.state?.mult || 0}</span>）` },
  // 花色・手牌・陣容
  { id: 'chameleon',   name: '變色龍',   rarity: 'common',   cost: 5, bg: '#ecfccb', ac: '#4d7c0f', ac2: '#f97316', desc: () => '計分牌裡數量最多的那種花色，每張再給 <span class="kw-m">+4 倍率</span>' },
  { id: 'yinyang',     name: '陰陽臉',   rarity: 'uncommon', cost: 6, bg: '#f8fafc', ac: '#0f172a', ac2: '#e11d48', desc: () => '計分牌同時有紅色與黑色時 <span class="kw-x">×1.5 倍率</span>；紅黑張數一樣多時改為 <span class="kw-x">×2</span>' },
  { id: 'lantern',     name: '燈籠',     rarity: 'common',   cost: 5, bg: '#fff1f2', ac: '#be123c', ac2: '#f59e0b', desc: () => '手中每張留著的 <span class="kw-m">紅心 ♥</span> 牌 <span class="kw-m">+3 倍率</span>' },
  { id: 'reflection',  name: '倒影',     rarity: 'rare',     cost: 9, bg: '#e0f2fe', ac: '#0369a1', ac2: '#a855f7', desc: () => '複製 <span class="kw-o">最右邊</span> 那張小丑牌的能力' },
  // 節奏・經濟・買賣
  { id: 'beat',        name: '拍子機',   rarity: 'common',   cost: 4, bg: '#fff7ed', ac: '#9a3412', ac2: '#0ea5e9', desc: () => '打出的張數和上一手 <span class="kw-o">不一樣</span> 時 <span class="kw-m">+12 倍率</span>' },
  { id: 'snowball',    name: '雪球',     rarity: 'uncommon', cost: 6, bg: '#f0f9ff', ac: '#0c4a6e', ac2: '#38bdf8', init: { xmult: 1 }, desc: (j) => `每一手得分比上一手高，永久 <span class="kw-x">+×0.2 倍率</span>；比上一手低就融回 ×1（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(1)}</span>）` },
  { id: 'sprout',      name: '嫩芽',     rarity: 'common',   cost: 4, bg: '#f0fdf4', ac: '#15803d', ac2: '#a16207', init: { mult: 0 }, desc: (j) => `每通過 1 個盲注永久 <span class="kw-m">+2 倍率</span>（目前 <span class="kw-m">+${j.state?.mult || 0}</span>）` },
  { id: 'piggy',       name: '小豬撲滿', rarity: 'common',   cost: 4, bg: '#fdf2f8', ac: '#db2777', ac2: '#f5c23b', init: { saved: 0 }, desc: (j) => `每過 1 關從你的錢存 <span class="kw-g">$2</span> 進來，每存 $1 <span class="kw-m">+2 倍率</span>（目前存 <span class="kw-g">$${j.state?.saved || 0}</span>）；賣掉時存款全數還你` },
  { id: 'pawn_ticket', name: '當票',     rarity: 'common',   cost: 3, bg: '#fefce8', ac: '#854d0e', ac2: '#dc2626', desc: () => '每賣出 1 張小丑牌或消耗牌，多拿 <span class="kw-g">$2</span>' },
  // 幸運・數字・改牌・棄牌・秘術
  { id: 'roulette',    name: '輪盤',     rarity: 'uncommon', cost: 6, bg: '#052e16', ac: '#dc2626', ac2: '#fde047', dark: true, desc: () => '每一手有 <span class="kw-o">1/6 機率</span> <span class="kw-x">×5 倍率</span>' },
  { id: 'abacus',      name: '算盤',     rarity: 'uncommon', cost: 6, bg: '#fef3c7', ac: '#78350f', ac2: '#dc2626', desc: () => '計分牌的點數加總達 <span class="kw-o">30</span> 以上時 <span class="kw-x">×2 倍率</span>（人頭牌算 10、A 算 11）' },
  { id: 'topple',      name: '骨牌效應', rarity: 'uncommon', cost: 7, bg: '#f1f5f9', ac: '#1e293b', ac2: '#f97316', desc: () => '打出的牌型含有 <span class="kw-o">順子</span> 時，每張計分牌 <span class="kw-o">額外觸發 1 次</span>' },
  { id: 'beehive',     name: '蜂巢',     rarity: 'common',   cost: 4, bg: '#fef9c3', ac: '#a16207', ac2: '#1c1917', init: { chips: 0 }, desc: (j) => `每張計分的 <span class="kw-o">6</span> 永久 <span class="kw-c">+6 籌碼</span>（目前 <span class="kw-c">+${j.state?.chips || 0}</span>）` },
  { id: 'sculptor',    name: '雕刻家',   rarity: 'uncommon', cost: 6, bg: '#f5f5f4', ac: '#57534e', ac2: '#0ea5e9', desc: () => '每回合第一手 <span class="kw-o">只打出 1 張</span> 沒有增強的牌時，把它雕成隨機的 <span class="kw-o">增強牌</span>' },
  { id: 'gravekeeper', name: '守墓人',   rarity: 'common',   cost: 5, bg: '#1c1917', ac: '#a8a29e', ac2: '#84cc16', dark: true, desc: () => '本回合已經打出或棄掉的每張牌 <span class="kw-m">+1 倍率</span>' },
  { id: 'candle',      name: '白蠟燭',   rarity: 'common',   cost: 4, bg: '#faf5ff', ac: '#6b21a8', ac2: '#f59e0b', desc: () => '持有的每張消耗牌 <span class="kw-m">+6 倍率</span>' },
  // --- 第五波：怪點子 ---
  { id: 'echo_chamber', name: '回音室',   rarity: 'uncommon', cost: 6, bg: '#ecfeff', ac: '#0e7490', ac2: '#f472b6', desc: () => '每一手額外加上 <span class="kw-o">上一手得分的 25%</span>（回音直接算進分數）' },
  { id: 'pinata',       name: '皮納塔',   rarity: 'common',   cost: 4, bg: '#fdf4ff', ac: '#c026d3', ac2: '#facc15', init: { hits: 0 }, desc: (j) => `每出一手敲一下，敲滿 <span class="kw-o">8 下</span> 爆開：<span class="kw-g">+$12</span> 和 1 張 <span class="kw-p">塔羅牌</span>，然後消失（已敲 <span class="kw-o">${j.state?.hits || 0}</span> 下）` },
  { id: 'time_capsule', name: '時光膠囊', rarity: 'uncommon', cost: 6, bg: '#f5f3ff', ac: '#5b21b6', ac2: '#22d3ee', init: { left: 3 }, desc: (j) => `沒有能力。再通過 <span class="kw-o">${j.state?.left ?? 3}</span> 個盲注就打開，變成 1 張隨機 <span class="kw-m">稀有</span> 小丑牌` },
  { id: 'magnet',       name: '磁石',     rarity: 'uncommon', cost: 6, bg: '#fef2f2', ac: '#b91c1c', ac2: '#64748b', desc: () => '出牌或棄牌後補牌時，先從牌堆 <span class="kw-o">吸出 1 張</span> 和手上某張牌 <span class="kw-o">同點數</span> 的牌' },
  { id: 'curtain_call', name: '謝幕',     rarity: 'common',   cost: 5, bg: '#450a0a', ac: '#fca5a5', ac2: '#facc15', dark: true, desc: () => '本回合 <span class="kw-o">最後一手</span>：手上留著的每張牌也上台謝幕，加上它的 <span class="kw-c">點數籌碼</span>' },
  { id: 'paper_crane',  name: '紙鶴',     rarity: 'uncommon', cost: 6, bg: '#fff1f2', ac: '#e11d48', ac2: '#0ea5e9', init: { folds: 0 }, desc: (j) => `每棄掉 1 張牌摺 1 隻，摺滿 <span class="kw-o">8 隻</span> 許願：本回合 <span class="kw-c">+1 次出牌</span>（已摺 <span class="kw-o">${j.state?.folds || 0}</span> 隻）` },
  { id: 'blackjack',    name: '二十一點', rarity: 'uncommon', cost: 6, bg: '#064e3b', ac: '#fde047', ac2: '#ef4444', dark: true, desc: () => '打出的牌點數加起來 <span class="kw-o">剛好 21</span> 時 <span class="kw-x">×3 倍率</span>（人頭牌算 10，A 算 1 或 11）' },
  { id: 'black_cat',    name: '黑貓',     rarity: 'common',   cost: 5, bg: '#18181b', ac: '#fde047', ac2: '#a855f7', dark: true, init: { count: 0 }, desc: (j) => `本局打出的第 <span class="kw-o">13、26、39…</span> 張牌落在哪一手，那一手 <span class="kw-x">×3 倍率</span>（還差 <span class="kw-o">${13 - ((j.state?.count || 0) % 13)}</span> 張）` },
  { id: 'shapeshifter', name: '變形怪',   rarity: 'rare',     cost: 9, bg: '#1e1b4b', ac: '#a78bfa', ac2: '#34d399', dark: true, init: { form: 'joker' }, desc: (j) => { const f = JOKER_MAP[j.state?.form] || JOKER_MAP.joker; return `每回合開始時變成另一張小丑牌。現在是【<span class="kw-o">${f.name}</span>】：${f.desc({ state: {} }, null)}`; } },
  { id: 'stamp_album',  name: '集郵冊',   rarity: 'uncommon', cost: 6, bg: '#fefce8', ac: '#854d0e', ac2: '#2563eb', init: { seen: [] }, desc: (j) => `持有後每打出過 1 張 <span class="kw-o">不同的牌</span>（花色＋點數）<span class="kw-m">+1 倍率</span>（已集 <span class="kw-m">${(j.state?.seen || []).length}</span> / 52）` },
  { id: 'vending',      name: '販賣機',   rarity: 'common',   cost: 4, bg: '#eff6ff', ac: '#1d4ed8', ac2: '#f97316', desc: () => '每過 1 關自動投幣 <span class="kw-g">$3</span>，掉出 1 張隨機 <span class="kw-p">塔羅牌</span> 或 <span class="kw-c">星球牌</span>（錢不夠或沒空位就不買）' },
  { id: 'disco',        name: '迪斯可球', rarity: 'uncommon', cost: 6, bg: '#0f172a', ac: '#e2e8f0', ac2: '#f0abfc', dark: true, desc: () => '連擊！每一手第 1 次觸發的計分牌 <span class="kw-m">+1 倍率</span>、第 2 次 <span class="kw-m">+2</span>、第 3 次 <span class="kw-m">+3</span>…（重新觸發也算）' },
  { id: 'boomerang',    name: '回力鏢',   rarity: 'uncommon', cost: 6, bg: '#fff7ed', ac: '#c2410c', ac2: '#0ea5e9', desc: () => '打出的每張牌有 <span class="kw-o">1/4 機率</span> 計分後 <span class="kw-o">飛回手上</span>，不進棄牌堆' },
  { id: 'chain_letter', name: '連鎖信',   rarity: 'common',   cost: 4, bg: '#f8fafc', ac: '#334155', ac2: '#16a34a', init: { chain: 0 }, desc: (j) => `打出的張數和上一手 <span class="kw-o">一樣</span> 時連鎖 +1，獲得 <span class="kw-g">$連鎖數</span>；張數不同就斷掉（目前連鎖 <span class="kw-o">${j.state?.chain || 0}</span>）` },
  { id: 'hot_potato',   name: '燙手山芋', rarity: 'rare',     cost: 7, bg: '#7c2d12', ac: '#fdba74', ac2: '#fde047', dark: true, desc: () => '<span class="kw-x">×3 倍率</span>；但每過 1 關有 <span class="kw-o">1/3 機率</span> 燙壞 <span class="kw-m">左邊</span> 那張小丑牌' },
  { id: 'jack_box',     name: '驚嚇盒',   rarity: 'common',   cost: 4, bg: '#fef9c3', ac: '#ca8a04', ac2: '#dc2626', desc: () => '每一手有 <span class="kw-o">1/4 機率</span> 彈出來：<span class="kw-m">+30 倍率</span>' },
  { id: 'sundial',      name: '日晷',     rarity: 'common',   cost: 4, bg: '#fffbeb', ac: '#b45309', ac2: '#1e3a8a', desc: () => { const day = (() => { const h = new Date().getHours(); return h >= 6 && h < 18; })(); return `看真實時間：白天（6–18 點）<span class="kw-c">+60 籌碼</span>，晚上 <span class="kw-m">+12 倍率</span>（現在是 <span class="kw-o">${day ? '白天' : '晚上'}</span>）`; } },
  { id: 'tightrope',    name: '走鋼索',   rarity: 'rare',     cost: 8, bg: '#f0f9ff', ac: '#0c4a6e', ac2: '#ef4444', desc: (_, run) => `持有的錢 <span class="kw-g">不超過 $10</span> 時 <span class="kw-x">×3 倍率</span>${run ? `（現在 ${run.money <= 10 ? '<span class="kw-x">站得穩</span>' : '<span class="kw-m">太重了</span>'}）` : ''}` },
  { id: 'last_will',    name: '遺囑',     rarity: 'uncommon', cost: 5, bg: '#f5f5f4', ac: '#44403c', ac2: '#a16207', desc: (_, run) => `沒有能力。<span class="kw-o">賣掉時</span>，把本局最常打的牌型${run ? `（<span class="kw-o">${HANDS[run.mostPlayedHandId()].name}</span>）` : ''} <span class="kw-p">升 2 級</span>` },
  { id: 'gacha',        name: '扭蛋機',   rarity: 'uncommon', cost: 6, bg: '#fdf2f8', ac: '#db2777', ac2: '#38bdf8', desc: () => '沒有能力。<span class="kw-o">賣掉時</span> 轉出 1 張隨機小丑牌（可能是稀有）' },
  // --- 第六波：機關與交易 ---
  { id: 'jenga',        name: '疊疊樂',   rarity: 'uncommon', cost: 6, bg: '#fef3c7', ac: '#92400e', ac2: '#dc2626', init: { xmult: 1 }, desc: (j) => `每出一手往上疊一層 <span class="kw-x">+×0.25 倍率</span>；每次棄牌有 <span class="kw-o">1/6 機率</span> 整座倒塌回到 ×1（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'cuckoo',       name: '布穀鳥',   rarity: 'uncommon', cost: 6, bg: '#ecfccb', ac: '#4d7c0f', ac2: '#f59e0b', desc: () => '每回合開始時在你手上下一顆蛋：1 張 <span class="kw-p">萬能牌</span>，<span class="kw-o">只存在這一回合</span>（不佔手牌上限）' },
  { id: 'loan_shark',   name: '高利貸',   rarity: 'uncommon', cost: 3, bg: '#14532d', ac: '#bbf7d0', ac2: '#facc15', dark: true, init: { debt: 0, lent: false }, desc: (j) => { const d = j.state?.debt || 0; return j.state?.lent && d <= 0 ? '債還清了：<span class="kw-x">×2 倍率</span>' : `拿到時先借你 <span class="kw-g">$15</span>，要還 <span class="kw-m">$20</span>；每過 1 關自動還 $5。還清後 <span class="kw-x">×2 倍率</span>${j.state?.lent ? `（還欠 <span class="kw-m">$${d}</span>）` : ''}。賣掉時要先還清`; } },
  { id: 'odd_one',      name: '異類',     rarity: 'uncommon', cost: 6, bg: '#f5f3ff', ac: '#6d28d9', ac2: '#f97316', desc: () => '計分牌有 4 張以上，而且 <span class="kw-o">剛好只有 1 張</span> 花色和其他人不同時 <span class="kw-x">×2.5 倍率</span>' },
  { id: 'staircase',    name: '樓梯',     rarity: 'common',   cost: 5, bg: '#f1f5f9', ac: '#334155', ac2: '#0ea5e9', desc: () => '打出的牌裡最長的 <span class="kw-o">連續點數</span>（例如 5-6-7）每一階 <span class="kw-m">+5 倍率</span>（至少 2 階）' },
  { id: 'gambler_fallacy', name: '賭徒謬誤', rarity: 'common', cost: 5, bg: '#1c1917', ac: '#fde047', ac2: '#ef4444', dark: true, init: { mult: 0 }, desc: (j) => `「下次一定會中！」每次 <span class="kw-o">機率沒中</span>（幸運牌、輪盤、驚嚇盒…）永久 <span class="kw-m">+1 倍率</span>，中了就歸零（目前 <span class="kw-m">+${j.state?.mult || 0}</span>）` },
  { id: 'symphony',     name: '交響曲',   rarity: 'uncommon', cost: 6, bg: '#fdf4ff', ac: '#86198f', ac2: '#f5c23b', desc: () => '本回合第 3 手起，如果每一手的 <span class="kw-o">牌型都不一樣</span>，<span class="kw-x">×2.5 倍率</span>' },
  { id: 'understudy',   name: '替身演員', rarity: 'common',   cost: 5, bg: '#fff7ed', ac: '#9a3412', ac2: '#475569', desc: () => '<span class="kw-m">+6 倍率</span>；左邊的小丑被 Boss 停用或凍結時，替身 <span class="kw-o">代它上台</span> 發動它的能力' },
  { id: 'hydra',        name: '九頭蛇',   rarity: 'rare',     cost: 7, bg: '#064e3b', ac: '#6ee7b7', ac2: '#f43f5e', dark: true, desc: () => '<span class="kw-m">+10 倍率</span>；<span class="kw-o">賣掉時</span> 長出 2 張隨機 <span class="kw-o">普通</span> 小丑牌（須有空位）' },
  { id: 'magnifier',    name: '放大鏡',   rarity: 'common',   cost: 5, bg: '#e0f2fe', ac: '#0369a1', ac2: '#f59e0b', desc: () => '計分牌裡 <span class="kw-o">點數最小</span> 的那張，籌碼放大成 <span class="kw-c">5 倍</span>' },
  { id: 'yo_yo',        name: '溜溜球',   rarity: 'common',   cost: 4, bg: '#fef2f2', ac: '#dc2626', ac2: '#2563eb', init: { up: false }, desc: (j) => `一手 <span class="kw-m">+4 倍率</span>、下一手 <span class="kw-m">+24 倍率</span>，來回擺盪（下一手：<span class="kw-m">${j.state?.up ? '+24' : '+4'}</span>）` },
  { id: 'lottery',      name: '樂透',     rarity: 'common',   cost: 4, bg: '#fefce8', ac: '#a16207', ac2: '#dc2626', desc: () => '每過 1 關花 <span class="kw-g">$1</span> 買一張彩券：<span class="kw-o">1/20 機率</span> 中 <span class="kw-g">$40</span>' },
  { id: 'stock',        name: '股票',     rarity: 'common',   cost: 5, bg: '#f0fdf4', ac: '#166534', ac2: '#dc2626', init: { sellBonus: 0, last: 0 }, desc: (j, run) => `沒有能力。每過 1 關股價隨機 <span class="kw-m">−$3</span> 到 <span class="kw-g">+$5</span>，低買高賣${run ? `（現在可賣 <span class="kw-g">$${run.sellValue(j)}</span>${j.state?.last ? `，上次 ${j.state.last > 0 ? '漲' : '跌'} $${Math.abs(j.state.last)}` : ''}）` : ''}` },
  { id: 'butterfly',    name: '蝴蝶效應', rarity: 'rare',     cost: 8, bg: '#f0f9ff', ac: '#0369a1', ac2: '#f472b6', desc: () => '每出一手，手上留著的隨機 1 張牌點數 <span class="kw-o">永久 +1</span>（A 不再變）' },
  { id: 'nesting_doll', name: '俄羅斯娃娃', rarity: 'common', cost: 4, bg: '#fef2f2', ac: '#b91c1c', ac2: '#facc15', init: { layer: 4 }, desc: (j) => { const l = j.state?.layer ?? 4; return `<span class="kw-m">+${3 * 2 ** (l - 1)} 倍率</span>；每過 1 關打開一層：倍率減半並給你 <span class="kw-g">$3</span>（還剩 <span class="kw-o">${l}</span> 層，打開最後一層就沒了）`; } },
  { id: 'compass',      name: '羅盤',     rarity: 'common',   cost: 4, bg: '#fffbeb', ac: '#92400e', ac2: '#dc2626', desc: () => '手上留著的牌 <span class="kw-o">缺少的每一種花色</span> <span class="kw-m">+6 倍率</span>' },
  { id: 'vampire',      name: '吸血鬼',   rarity: 'uncommon', cost: 7, bg: '#450a0a', ac: '#fecaca', ac2: '#dc2626', dark: true, init: { xmult: 1 }, desc: (j) => `吸掉計分牌上的 <span class="kw-o">增強效果</span>（石頭牌除外），每吸 1 張永久 <span class="kw-x">+×0.1 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(1)}</span>）` },
  { id: 'ladder',       name: '步步高升', rarity: 'rare',     cost: 8, bg: '#fff7ed', ac: '#c2410c', ac2: '#0ea5e9', desc: () => '打出的牌型比本回合 <span class="kw-o">上一手更大</span> 時 <span class="kw-x">×2.5 倍率</span>' },
  { id: 'prophet',      name: '先知',     rarity: 'uncommon', cost: 6, bg: '#eef2ff', ac: '#3730a3', ac2: '#f5c23b', desc: (_, run) => `每回合預言一種牌型${run && run.prophetHand ? `（這回合：<span class="kw-o">${HANDS[run.prophetHand].name}</span>）` : ''}；本回合第一次打出它時，該牌型 <span class="kw-p">永久升 1 級</span>` },
  { id: 'parasite',     name: '寄生蟲',   rarity: 'common',   cost: 5, bg: '#ecfccb', ac: '#3f6212', ac2: '#a21caf', init: { mult: 0 }, desc: (j) => `每過 1 關吸走 <span class="kw-o">右邊</span> 那張小丑 <span class="kw-g">$1</span> 售價，自己永久 <span class="kw-m">+3 倍率</span>（目前 <span class="kw-m">+${j.state?.mult || 0}</span>）` },
  // --- Stone build: eight Jokers that live off Stone cards ---
  { id: 'fossil',         name: '化石',     rarity: 'common',   cost: 5, bg: '#292524', ac: '#d6a756', ac2: '#34d399', dark: true, desc: () => '每回合 <span class="kw-o">第一手</span>：打出卻 <span class="kw-o">沒有計分</span> 的牌會變成 <span class="kw-o">石頭牌</span>' },
  { id: 'pet_rock',       name: '寵物石頭', rarity: 'common',   cost: 5, bg: '#fdf2f8', ac: '#78716c', ac2: '#e11d48', init: { mult: 0 }, desc: (j) => `每張計分的 <span class="kw-o">石頭牌</span> 使此牌永久 <span class="kw-m">+1 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  { id: 'golem',          name: '石魔像',   rarity: 'uncommon', cost: 7, bg: '#1c1917', ac: '#a8a29e', ac2: '#f97316', dark: true, desc: () => '每張計分的 <span class="kw-o">石頭牌</span> 給予 <span class="kw-x">×1.25 倍率</span>' },
  { id: 'moai',           name: '摩艾',     rarity: 'rare',     cost: 8, bg: '#fed7aa', ac: '#57534e', ac2: '#0d9488', desc: () => '每張留在手中的 <span class="kw-o">石頭牌</span> 給予 <span class="kw-x">×1.35 倍率</span>' },
  { id: 'stonehenge',     name: '巨石陣',   rarity: 'rare',     cost: 8, bg: '#1e1b4b', ac: '#a8a29e', ac2: '#fbbf24', dark: true, desc: () => '<span class="kw-o">石頭牌</span> 彼此算作 <span class="kw-o">同一種點數</span>，可以湊成對子、三條、葫蘆、四條、五條（仍然沒有花色，也排不進順子）' },
  { id: 'geode',          name: '晶洞',     rarity: 'uncommon', cost: 6, bg: '#2e1065', ac: '#c084fc', ac2: '#f5d0fe', dark: true, desc: () => '計分的 <span class="kw-o">石頭牌</span> 有 <span class="kw-o">1/5 機率</span> 裂出水晶，永久獲得隨機版本（<span class="kw-p">閃卡／全息／多彩</span>）' },
  { id: 'skipping_stone', name: '打水漂',   rarity: 'uncommon', cost: 6, bg: '#e0f2fe', ac: '#0369a1', ac2: '#f59e0b', desc: () => '計分的 <span class="kw-o">石頭牌</span> 額外 <span class="kw-o">重新觸發 1 次</span>' },
  { id: 'sisyphus',       name: '薛西弗斯', rarity: 'rare',     cost: 8, bg: '#431407', ac: '#fb923c', ac2: '#fde047', dark: true, desc: () => '打出的 <span class="kw-o">石頭牌</span> 不進棄牌堆，而是 <span class="kw-o">滾回牌堆頂</span>，補牌時馬上又抽到' },
  // --- Build legends: one Legendary Joker for every build that had none ---
  { id: 'phoenix',      name: '鳳凰',       rarity: 'legendary', cost: 20, bg: '#450a0a', ac: '#f59e0b', ac2: '#fde047', dark: true, init: { xmult: 1 }, desc: (j) => `本回合每 <span class="kw-o">棄掉 1 張牌</span>，火焰 <span class="kw-x">+×0.15 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>，回合結束熄滅）` },
  { id: 'octo_dealer',  name: '八爪荷官',   rarity: 'legendary', cost: 20, bg: '#2e1065', ac: '#f0abfc', ac2: '#5eead4', dark: true, desc: () => '每張 <span class="kw-o">留在手中</span> 的牌給予 <span class="kw-x">×1.2 倍率</span>' },
  { id: 'kaleidoscope', name: '萬花筒',     rarity: 'legendary', cost: 20, bg: '#0f172a', ac: '#f472b6', ac2: '#38bdf8', dark: true, desc: (_, run) => `牌組裡每有 1 種不同的 <span class="kw-o">增強、版本或蠟封</span>，<span class="kw-x">+×0.5 倍率</span>${run && run.kaleidoKinds ? `（目前 ${run.kaleidoKinds()} 種 <span class="kw-x">×${(1 + 0.5 * run.kaleidoKinds()).toFixed(1)}</span>）` : ''}` },
  { id: 'prism',        name: '稜鏡',       rarity: 'legendary', cost: 20, bg: '#1e1b4b', ac: '#e0e7ff', ac2: '#f43f5e', dark: true, desc: () => '你的每張牌都算作 <span class="kw-o">四種花色</span>：任何 5 張都是同花，看花色的小丑牌張張吃得到（Boss 仍只認牌面原本的花色）' },
  { id: 'gavel',        name: '一槌定音',   rarity: 'legendary', cost: 20, bg: '#422006', ac: '#f5c23b', ac2: '#fef3c7', dark: true, init: { xmult: 1 }, desc: (j) => `每賣出 <span class="kw-g">$1</span> 的小丑牌或消耗牌，永久 <span class="kw-x">+×0.05 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'janus',        name: '雙面假面',   rarity: 'legendary', cost: 20, bg: '#4a044e', ac: '#f5c23b', ac2: '#cbd5e1', dark: true, desc: () => '同時複製 <span class="kw-c">左邊</span> 和 <span class="kw-c">右邊</span> 相鄰小丑牌的能力' },
  { id: 'clover',       name: '千年幸運草', rarity: 'legendary', cost: 20, bg: '#052e16', ac: '#4ade80', ac2: '#f5c23b', dark: true, desc: () => '這一手每有 1 次 <span class="kw-o">機率中獎</span>（幸運牌、血石、名片、輪盤…），<span class="kw-x">×1.3 倍率</span>' },
  { id: 'gougu',        name: '勾股弦',     rarity: 'legendary', cost: 20, bg: '#0c4a6e', ac: '#f5c23b', ac2: '#7dd3fc', dark: true, desc: () => '勾三、股四、弦五：每張計分的 <span class="kw-o">3、4、5</span> 給予 <span class="kw-x">×2 倍率</span>' },
  { id: 'all_in',       name: '梭哈',       rarity: 'legendary', cost: 20, bg: '#7f1d1d', ac: '#f5c23b', ac2: '#f8fafc', dark: true, desc: (_, run) => { const n = run && run.phase === 'play' ? run.handsLeft : run && run.getMaxHands ? run.getMaxHands() : 4; return `出牌時把 <span class="kw-o">剩下的出牌次數全部押上</span>：<span class="kw-x">×（次數 × 次數）倍率</span>，然後出牌次數歸零（${run && run.phase === 'play' ? '現在出手' : '例如'}：${n} 次 → <span class="kw-x">×${n * n}</span>）`; } },
  { id: 'grimoire',     name: '魔導書',     rarity: 'legendary', cost: 20, bg: '#2e1065', ac: '#c084fc', ac2: '#f5c23b', dark: true, desc: (_, run) => `本局每用過 1 張 <span class="kw-o">消耗牌</span>（塔羅／星球／幻靈${run?.classic ? '' : '／星座'}）<span class="kw-x">+×0.1 倍率</span>${run ? `（目前 <span class="kw-x">×${(1 + 0.1 * (run.consUsed || 0)).toFixed(1)}</span>）` : ''}` },
  { id: 'pocket_watch', name: '懷錶',       rarity: 'legendary', cost: 20, bg: '#134e4a', ac: '#f5c23b', ac2: '#99f6e4', dark: true, desc: () => '本回合每出 1 手牌 <span class="kw-x">+×1 倍率</span>：第 1 手 <span class="kw-x">×2</span>、第 2 手 <span class="kw-x">×3</span>、第 3 手 <span class="kw-x">×4</span>…' },
  { id: 'one_sword',    name: '十年磨一劍', rarity: 'legendary', cost: 20, bg: '#0f172a', ac: '#cbd5e1', ac2: '#38bdf8', dark: true, init: { xmult: 1, hand: null }, desc: (j) => `連續打出 <span class="kw-o">同一種牌型</span>，每連 1 手永久 <span class="kw-x">+×0.15 倍率</span>；換牌型就 <span class="kw-o">歸零</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>${j.state?.hand && HANDS[j.state.hand] ? `・在磨【${HANDS[j.state.hand].name}】` : ''}）` },
  { id: 'spirit_stone', name: '仙石',       rarity: 'legendary', cost: 20, bg: '#1c1917', ac: '#fbbf24', ac2: '#a8a29e', dark: true, desc: (_, run) => `牌組中每張 <span class="kw-o">石頭牌</span> <span class="kw-x">+×0.2 倍率</span>${run ? `（目前 <span class="kw-x">×${(1 + 0.2 * run.deck.filter((c) => c.enh === 'stone').length).toFixed(1)}</span>）` : ''}` },
  // ===== 第二季：五個新流派 =====
  // --- 爆破流 ---
  { id: 'powder_keg', name: '火藥桶', rarity: 'uncommon', cost: 7, bg: '#451a03', ac: '#f97316', ac2: '#fde047', s2: true, dark: true, init: { xmult: 1 }, desc: (j) => `每有 1 張牌被 <span class="kw-o">摧毀</span>（炸掉、碎掉、拆掉都算），永久 <span class="kw-x">+×0.2 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'defuser', name: '拆彈專家', rarity: 'uncommon', cost: 6, bg: '#1e293b', ac: '#38bdf8', ac2: '#ef4444', s2: true, wants: 'bomb', dark: true, desc: () => '計分的 <span class="kw-o">炸藥牌</span> 有 <span class="kw-o">1/2 機率</span> 沒有炸掉，留著下次再用' },
  { id: 'chain_blast', name: '連環爆', rarity: 'rare', cost: 8, bg: '#7f1d1d', ac: '#fb923c', ac2: '#fde68a', s2: true, wants: 'bomb', dark: true, desc: () => '同一手有 2 張 <span class="kw-o">炸藥牌</span> 計分時 <span class="kw-x">×2 倍率</span>，3 張以上改為 <span class="kw-x">×4 倍率</span>' },
  { id: 'pyrotechnist', name: '煙火師傅', rarity: 'uncommon', cost: 6, bg: '#1e1b4b', ac: '#f472b6', ac2: '#facc15', s2: true, dark: true, desc: () => '每回合開始時，把手上 1 張沒有增強的牌變成 <span class="kw-o">炸藥牌</span>' },
  { id: 'scavenger', name: '撿破爛的', rarity: 'common', cost: 5, bg: '#44403c', ac: '#a3e635', ac2: '#f5c23b', s2: true, dark: true, desc: () => '每有 1 張牌被 <span class="kw-o">摧毀</span>，獲得 <span class="kw-g">$3</span>' },
  { id: 'slow_match', name: '慢燃引線', rarity: 'common', cost: 5, bg: '#292524', ac: '#ef4444', ac2: '#fbbf24', s2: true, wants: 'bomb', dark: true, init: { mult: 0 }, desc: (j) => `棄掉的 <span class="kw-o">炸藥牌</span> 也會炸掉：每張讓本回合之後的每一手 <span class="kw-m">+20 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  // --- 蓄電流 ---
  { id: 'charger', name: '充電站', rarity: 'uncommon', cost: 6, bg: '#083344', ac: '#22d3ee', ac2: '#a3e635', s2: true, wants: 'battery', dark: true, desc: () => '<span class="kw-o">電池牌</span> 每次多充 1 格電，上限提高到 <span class="kw-o">10 格</span>' },
  { id: 'dynamo', name: '發電機', rarity: 'uncommon', cost: 6, bg: '#1e293b', ac: '#facc15', ac2: '#38bdf8', s2: true, wants: 'battery', dark: true, init: { mult: 0 }, desc: (j) => `電池牌每放掉 <span class="kw-o">1 格電</span>，永久 <span class="kw-m">+1 倍率</span>（目前 <span class="kw-m">+${j.state?.mult ?? 0}</span>）` },
  { id: 'solar_panel', name: '太陽能板', rarity: 'common', cost: 5, bg: '#0c4a6e', ac: '#fbbf24', ac2: '#60a5fa', s2: true, wants: 'battery', dark: true, desc: () => '每次 <span class="kw-o">棄牌</span>，手上的電池牌也各充 1 格電' },
  { id: 'tesla_coil', name: '特斯拉線圈', rarity: 'rare', cost: 8, bg: '#1e1b4b', ac: '#a78bfa', ac2: '#67e8f9', s2: true, wants: 'battery', dark: true, desc: () => '留在手上的 <span class="kw-o">電池牌</span>，每 1 格電給予 <span class="kw-x">+×0.15 倍率</span>（不會放電）' },
  { id: 'power_strip', name: '延長線', rarity: 'uncommon', cost: 6, bg: '#1c1917', ac: '#f97316', ac2: '#e7e5e4', s2: true, wants: 'battery', dark: true, desc: () => '計分的電池牌只放掉 <span class="kw-o">一半</span> 的電' },
  { id: 'electric_eel', name: '電鰻', rarity: 'uncommon', cost: 6, bg: '#042f2e', ac: '#facc15', ac2: '#2dd4bf', s2: true, dark: true, desc: () => '每回合第一手結束後，打出的 1 張沒有增強的牌變成 <span class="kw-o">電池牌</span>' },
  // --- 雙生流 ---
  { id: 'gemini', name: '孿生面具', rarity: 'rare', cost: 8, bg: '#1e1b4b', ac: '#e879f9', ac2: '#fde68a', s2: true, wants: 'twin', dark: true, desc: () => '每張計分的 <span class="kw-o">雙生牌</span> 給予 <span class="kw-x">×1.5 倍率</span>（雙生牌會觸發 2 次）' },
  { id: 'twin_studio', name: '雙胞胎照相館', rarity: 'uncommon', cost: 7, bg: '#3b0764', ac: '#f0abfc', ac2: '#fbbf24', s2: true, dark: true, desc: () => '每回合第一手剛好打出 <span class="kw-o">2 張牌</span> 時，左邊那張永久變成 <span class="kw-o">雙生牌</span>' },
  { id: 'seesaw', name: '蹺蹺板', rarity: 'common', cost: 4, bg: '#14532d', ac: '#f87171', ac2: '#60a5fa', s2: true, dark: true, desc: () => '打出的張數是 <span class="kw-o">偶數</span> 時 <span class="kw-m">+12 倍率</span>，<span class="kw-o">奇數</span> 時 <span class="kw-c">+60 籌碼</span>' },
  { id: 'minimalist', name: '極簡主義', rarity: 'rare', cost: 8, bg: '#f8fafc', ac: '#0f172a', ac2: '#ef4444', s2: true, desc: () => '打出的牌每少 1 張（不滿 5 張），<span class="kw-x">+×0.5 倍率</span>' },
  { id: 'bulk_buy', name: '量販店', rarity: 'common', cost: 5, bg: '#7c2d12', ac: '#facc15', ac2: '#4ade80', s2: true, dark: true, desc: () => '打出的牌含有 <span class="kw-o">四條</span>（四條、五條…）時獲得 <span class="kw-g">$4</span>' },
  // --- 墓園流 ---
  { id: 'tombstone', name: '墓碑', rarity: 'common', cost: 5, bg: '#1f2937', ac: '#9ca3af', ac2: '#4ade80', s2: true, dark: true, desc: (_, run) => `棄牌堆裡每有 1 張 <span class="kw-o">人頭牌</span> <span class="kw-m">+3 倍率</span>${run && run.phase === 'play' ? `（目前 <span class="kw-m">+${3 * run.pileCount(isFace)}</span>）` : ''}` },
  { id: 'soul_banner', name: '招魂幡', rarity: 'uncommon', cost: 6, bg: '#1e1b4b', ac: '#f8fafc', ac2: '#818cf8', s2: true, dark: true, desc: () => '每回合第一次棄牌時，棄掉的 1 張沒有增強的牌變成 <span class="kw-o">亡魂牌</span>' },
  { id: 'raven', name: '渡鴉', rarity: 'uncommon', cost: 6, bg: '#0f172a', ac: '#6366f1', ac2: '#fbbf24', s2: true, dark: true, desc: () => '每打完一手，從棄牌堆叼回 1 張 <span class="kw-o">點數最高</span> 的牌到手上（佔一格手牌）' },
  { id: 'gravedigger', name: '掘墓人', rarity: 'rare', cost: 8, bg: '#1c1917', ac: '#a16207', ac2: '#a3e635', s2: true, dark: true, desc: (_, run) => `棄牌堆裡每有 1 張牌 <span class="kw-x">+×0.05 倍率</span>${run && run.phase === 'play' ? `（目前 <span class="kw-x">×${(1 + 0.05 * run.discardPile.length).toFixed(2)}</span>）` : ''}` },
  { id: 'wisp', name: '鬼火', rarity: 'common', cost: 5, bg: '#022c22', ac: '#5eead4', ac2: '#a78bfa', s2: true, wants: 'spirit', dark: true, desc: () => '棄牌堆裡每有 1 張 <span class="kw-o">亡魂牌</span> <span class="kw-m">+6 倍率</span>' },
  { id: 'meng_po', name: '孟婆湯', rarity: 'uncommon', cost: 6, bg: '#312e81', ac: '#fda4af', ac2: '#99f6e4', s2: true, dark: true, desc: () => '每回合第一次棄牌 <span class="kw-o">不消耗</span> 棄牌次數' },
  // --- 占星流 ---
  { id: 'zodiac_wheel', name: '黃道輪盤', rarity: 'uncommon', cost: 6, bg: '#1e1b4b', ac: '#f5c23b', ac2: '#a78bfa', s2: true, dark: true, desc: () => '選擇盲注時生成 1 張隨機 <span class="kw-o">星座牌</span>（須有空位）' },
  { id: 'one_star', name: '只差一顆星', rarity: 'rare', cost: 8, bg: '#0f172a', ac: '#fde047', ac2: '#60a5fa', s2: true, dark: true, desc: (_, run) => `星盤上每有 1 組 <span class="kw-o">大三角</span> 只差 1 個星座、或是已經連成，<span class="kw-x">×1.5 倍率</span>${run && run.starChart ? `（目前 <span class="kw-o">${run.trinesNear()} 組</span>）` : ''}` },
  { id: 'pocket_scope', name: '口袋望遠鏡', rarity: 'common', cost: 5, bg: '#1e3a8a', ac: '#fbbf24', ac2: '#bae6fd', s2: true, dark: true, desc: (_, run) => `本局每用過 1 種不同的 <span class="kw-o">星座牌</span> <span class="kw-m">+6 倍率</span>（目前 <span class="kw-m">+${6 * (run?.signsUsed?.length || 0)}</span>）` },
  { id: 'orion_belt', name: '獵戶腰帶', rarity: 'uncommon', cost: 6, bg: '#172554', ac: '#f8fafc', ac2: '#f59e0b', s2: true, dark: true, init: { xmult: 1 }, desc: (j) => `打出的牌型含有 <span class="kw-o">三條</span> 時，永久 <span class="kw-x">+×0.1 倍率</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'southern_cross', name: '南十字星', rarity: 'uncommon', cost: 5, bg: '#083344', ac: '#a5f3fc', ac2: '#facc15', s2: true, dark: true, desc: () => '打出的牌型含有 <span class="kw-o">四條</span> 時，生成 1 張 <span class="kw-o">星座牌</span>（須有空位）' },
  // --- 獵魔流：對付兩個魔王 ---
  { id: 'sow_discord', name: '離間計', rarity: 'uncommon', cost: 6, bg: '#3f0d12', ac: '#fbbf24', ac2: '#38bdf8', s2: true, dark: true, desc: () => '<span class="kw-m">雙 Boss</span> 同桌時，開局就有 1 個拂袖而去（隨機）；單獨的 Boss 目標分數 <span class="kw-o">−10%</span>' },
  { id: 'two_birds', name: '一石二鳥', rarity: 'uncommon', cost: 6, bg: '#0c4a6e', ac: '#f87171', ac2: '#fde047', s2: true, dark: true, desc: (_, run) => `每打中 1 次 Boss 的 <span class="kw-o">破綻</span>，本回合之後的每一手 <span class="kw-x">×1.5 倍率</span>${run && run.roundBreaks ? `（目前 <span class="kw-x">×${(1.5 ** run.roundBreaks).toFixed(2)}</span>）` : ''}` },
  // --- 新流派的傳說牌 ---
  { id: 'big_bang', name: '大霹靂', rarity: 'legendary', cost: 20, bg: '#020617', ac: '#fb923c', ac2: '#fef08a', s2: true, dark: true, desc: () => '<span class="kw-o">炸藥牌</span> 改為 <span class="kw-x">×4 倍率</span>；每炸掉 1 張，就有 1 張新的 <span class="kw-o">炸藥牌</span> 誕生、混進牌庫（點數花色隨機）' },
  { id: 'perpetual', name: '永動機', rarity: 'legendary', cost: 20, bg: '#082f49', ac: '#fcd34d', ac2: '#22d3ee', s2: true, dark: true, desc: () => '<span class="kw-o">電池牌</span> 計分時 <span class="kw-o">不會放電</span>，上限提高到 <span class="kw-o">12 格</span>（×7）' },
  { id: 'bunshin', name: '分身術', rarity: 'legendary', cost: 20, bg: '#1e1b4b', ac: '#f472b6', ac2: '#a5f3fc', s2: true, dark: true, desc: () => '你打出的每張牌都算作 <span class="kw-o">2 張</span> 一樣的牌（雙生牌算 <span class="kw-o">3 張</span>），石頭牌除外' },
  { id: 'charon', name: '渡亡人', rarity: 'legendary', cost: 20, bg: '#020617', ac: '#34d399', ac2: '#e2e8f0', s2: true, dark: true, desc: () => '每回合開始時，牌組裡所有 <span class="kw-o">亡魂牌</span> 直接送進棄牌堆；每張改為 <span class="kw-x">×1.3 倍率</span>' },
  { id: 'ophiuchus', name: '蛇夫座', rarity: 'legendary', cost: 20, bg: '#052e2b', ac: '#fde68a', ac2: '#34d399', s2: true, dark: true, desc: (_, run) => `本局每用過 1 種不同的 <span class="kw-o">星座牌</span>、每連成 1 個 <span class="kw-o">大三角</span>，<span class="kw-x">+×0.5 倍率</span>（目前 <span class="kw-x">×${(1 + 0.5 * ((run?.signsUsed?.length || 0) + (run?.trines?.length || 0))).toFixed(1)}</span>）` },
];
export const JOKER_MAP = Object.fromEntries(JOKERS.map(j => [j.id, j]));
// Chance that a Joker on a shop shelf is a Legendary one; the legend of a build the run is on is this many times likelier to be the one.
export const SHOP_LEGEND_RATE = 0.02;
export const SHOP_LEGEND_BIAS = 5;

export const PLANETS = [
  { id: 'pluto',   name: '冥王星', hand: 'high_card',       color: '#94a3b8', ring: '#cbd5e1' },
  { id: 'mercury', name: '水星',   hand: 'pair',            color: '#a8a29e', ring: '#fde68a' },
  { id: 'uranus',  name: '天王星', hand: 'two_pair',        color: '#38bdf8', ring: '#bae6fd' },
  { id: 'venus',   name: '金星',   hand: 'three_of_a_kind', color: '#fb923c', ring: '#fed7aa' },
  { id: 'saturn',  name: '土星',   hand: 'straight',        color: '#facc15', ring: '#fde047' },
  { id: 'jupiter', name: '木星',   hand: 'flush',           color: '#f87171', ring: '#fdba74' },
  { id: 'earth',   name: '地球',   hand: 'full_house',      color: '#22c55e', ring: '#38bdf8' },
  { id: 'mars',    name: '火星',   hand: 'four_of_a_kind',  color: '#ef4444', ring: '#fca5a5' },
  { id: 'neptune', name: '海王星', hand: 'straight_flush',  color: '#3b82f6', ring: '#93c5fd' },
  { id: 'planetx', name: 'X 行星', hand: 'five_of_a_kind',  color: '#a855f7', ring: '#e879f9', secret: true },
  { id: 'ceres',   name: '穀神星', hand: 'flush_house',     color: '#ec4899', ring: '#fbcfe8', secret: true },
  { id: 'eris',    name: '鬩神星', hand: 'flush_five',      color: '#f59e0b', ring: '#fef08a', secret: true },
];
export const PLANET_MAP = Object.fromEntries(PLANETS.map(p => [p.id, p]));

export const TAROTS = [
  { id: 'magician', name: '魔術師',  sym: 'I',    minSel: 1, maxSel: 2, enh: 'lucky', desc: '將最多 2 張選中牌強化為 <span class="kw-o">幸運牌</span>' },
  { id: 'empress',  name: '皇后',    sym: 'III',  minSel: 1, maxSel: 2, enh: 'mult',  desc: '將最多 2 張選中牌強化為 <span class="kw-m">倍率牌</span>' },
  { id: 'emperor',  name: '皇帝',    sym: 'IV',   minSel: 0, maxSel: 0, desc: '生成最多 2 張隨機 <span class="kw-p">塔羅牌</span>（須有空位）' },
  { id: 'hierophant', name: '教皇',  sym: 'V',    minSel: 1, maxSel: 2, enh: 'bonus', desc: '將最多 2 張選中牌強化為 <span class="kw-c">獎勵牌</span>' },
  { id: 'lovers',   name: '戀人',    sym: 'VI',   minSel: 1, maxSel: 1, enh: 'wild',  desc: '將 1 張選中牌強化為 <span class="kw-p">萬能牌</span>' },
  { id: 'chariot',  name: '戰車',    sym: 'VII',  minSel: 1, maxSel: 1, enh: 'steel', desc: '將 1 張選中牌強化為 <span class="kw-o">鋼鐵牌</span>' },
  { id: 'justice',  name: '正義',    sym: 'VIII', minSel: 1, maxSel: 1, enh: 'glass', desc: '將 1 張選中牌強化為 <span class="kw-c">玻璃牌</span>' },
  { id: 'hermit',   name: '隱士',    sym: 'IX',   minSel: 0, maxSel: 0, desc: '將目前金幣 <span class="kw-g">翻倍</span>（上限 <span class="kw-g">+$20</span>）' },
  { id: 'wheel',    name: '命運之輪',sym: 'X',    minSel: 0, maxSel: 0, desc: '1/3 機率替 1 張小丑加上 <span class="kw-p">閃卡／全息／多彩</span> 版本' },
  { id: 'strength', name: '力量',    sym: 'XI',   minSel: 1, maxSel: 2, desc: '將最多 2 張選中牌的 <span class="kw-o">點數 +1</span>（K→A→2）' },
  { id: 'hanged',   name: '倒吊人',  sym: 'XII',  minSel: 1, maxSel: 2, desc: '永久 <span class="kw-m">摧毀</span> 最多 2 張選中牌（壓縮牌庫！）' },
  { id: 'death',    name: '死神',    sym: 'XIII', minSel: 2, maxSel: 2, desc: '選 2 張牌，將 <span class="kw-o">左側牌</span> 變成 <span class="kw-o">右側牌</span> 的複製品' },
  { id: 'temperance', name: '節制',  sym: 'XIV',  minSel: 0, maxSel: 0, desc: '獲得所有小丑牌總售價的金幣（上限 <span class="kw-g">+$50</span>）' },
  { id: 'devil',    name: '惡魔',    sym: 'XV',   minSel: 1, maxSel: 1, enh: 'gold',  desc: '將 1 張選中牌強化為 <span class="kw-g">黃金牌</span>' },
  { id: 'priestess',name: '女祭司',  sym: 'II',   minSel: 0, maxSel: 0, desc: '生成最多 2 張隨機 <span class="kw-c">星球牌</span>（須有空位）' },
  { id: 'star',     name: '星星',    sym: 'XVII', minSel: 1, maxSel: 3, suit: 'D', desc: '將最多 3 張選中牌轉為 <span class="kw-o">方塊 ♦</span>' },
  { id: 'moon',     name: '月亮',    sym: 'XVIII',minSel: 1, maxSel: 3, suit: 'C', desc: '將最多 3 張選中牌轉為 <span class="kw-o">梅花 ♣</span>' },
  { id: 'sun',      name: '太陽',    sym: 'XIX',  minSel: 1, maxSel: 3, suit: 'H', desc: '將最多 3 張選中牌轉為 <span class="kw-m">紅心 ♥</span>' },
  { id: 'world',    name: '世界',    sym: 'XXI',  minSel: 1, maxSel: 3, suit: 'S', desc: '將最多 3 張選中牌轉為 <span class="kw-o">黑桃 ♠</span>' },
  { id: 'fool',     name: '愚者',    sym: '0',    minSel: 0, maxSel: 0, desc: '複製本局最後使用的 <span class="kw-p">塔羅牌</span> 或 <span class="kw-c">星球牌</span>（愚者除外，須有空位）' },
  { id: 'tower',    name: '高塔',    sym: 'XVI',  minSel: 1, maxSel: 1, enh: 'stone', desc: '將 1 張選中牌強化為 <span class="kw-o">石頭牌</span>' },
  { id: 'judgement',name: '審判',    sym: 'XX',   minSel: 0, maxSel: 0, desc: '生成 1 張隨機 <span class="kw-o">小丑牌</span>（須有空位）' },
];
export const TAROT_MAP = Object.fromEntries(TAROTS.map(t => [t.id, t]));

// Spectral cards: rarer, stronger consumables that usually demand a price.
// needsHand = works on the live hand (in a round) or the sample hand shown inside a pack.
export const SPECTRALS = [
  { id: 'talisman',   name: '金印',   sym: '印',  minSel: 1, maxSel: 1, seal: 'gold',   desc: '為 1 張選中牌蓋上 <span class="kw-g">金蠟封</span>' },
  { id: 'deja_vu',    name: '既視感', sym: '復',  minSel: 1, maxSel: 1, seal: 'red',    desc: '為 1 張選中牌蓋上 <span class="kw-m">紅蠟封</span>' },
  { id: 'trance',     name: '入神',   sym: '星',  minSel: 1, maxSel: 1, seal: 'blue',   desc: '為 1 張選中牌蓋上 <span class="kw-c">藍蠟封</span>' },
  { id: 'medium',     name: '靈媒',   sym: '靈',  minSel: 1, maxSel: 1, seal: 'purple', desc: '為 1 張選中牌蓋上 <span class="kw-p">紫蠟封</span>' },
  { id: 'aura',       name: '靈光',   sym: '光',  minSel: 1, maxSel: 1, desc: '為 1 張選中牌加上隨機版本（<span class="kw-p">閃卡／全息／多彩</span>）' },
  { id: 'cryptid',    name: '分身',   sym: '影',  minSel: 1, maxSel: 1, desc: '在牌組加入 1 張選中牌的 <span class="kw-o">2 張複本</span>' },
  { id: 'familiar',   name: '使魔',   sym: '魔',  minSel: 0, maxSel: 0, needsHand: true, desc: '摧毀 1 張隨機手牌，在牌組加入 <span class="kw-o">3 張隨機強化人頭牌</span>' },
  { id: 'grim',       name: '冥契',   sym: '契',  minSel: 0, maxSel: 0, needsHand: true, desc: '摧毀 1 張隨機手牌，在牌組加入 <span class="kw-o">2 張隨機強化 A</span>' },
  { id: 'sigil',      name: '咒印',   sym: '咒',  minSel: 0, maxSel: 0, needsHand: true, desc: '將手中所有牌轉為 <span class="kw-o">同一種隨機花色</span>' },
  { id: 'immolate',   name: '獻祭',   sym: '火', minSel: 0, maxSel: 0, needsHand: true, desc: '摧毀最多 5 張隨機手牌，獲得 <span class="kw-g">+$20</span>' },
  { id: 'wraith',     name: '幽魂',   sym: '幽',  minSel: 0, maxSel: 0, desc: '生成 1 張隨機 <span class="kw-m">稀有小丑牌</span>（須有空位），但 <span class="kw-g">金錢歸零</span>' },
  { id: 'ectoplasm',  name: '靈質',   sym: '負',  minSel: 0, maxSel: 0, desc: '隨機 1 張小丑牌變為 <span class="kw-p">負片</span>（小丑欄位 +1），但手牌上限永久 <span class="kw-m">−1</span>' },
  { id: 'hex',        name: '妖術',   sym: '妖',  minSel: 0, maxSel: 0, desc: '隨機 1 張小丑牌變為 <span class="kw-p">多彩</span>（×1.5），但 <span class="kw-m">摧毀其餘所有小丑牌</span>' },
  { id: 'black_hole', name: '黑洞',   sym: '洞',  minSel: 0, maxSel: 0, desc: '<span class="kw-c">所有牌型</span> 各升 1 級' },
  { id: 'soul',       name: '靈魂',   sym: '魂', minSel: 0, maxSel: 0, rare: true, desc: '生成 1 張 <span class="kw-p">傳說小丑牌</span>（須有空位）' },
];
export const SPECTRAL_MAP = Object.fromEntries(SPECTRALS.map(t => [t.id, t]));

// ===== Zodiac cards (星座牌): the fourth kind of consumable =====
// Each does one thing when used, and then lights its place on the star chart (星盤) for the rest of the run.
// The three signs of one element, all lit, join up into a grand trine (大三角), which pays out once (TRINES).
// In the order of the zodiac, so the element of a sign is also its place modulo four.
export const SIGNS = [
  { id: 'z_aries',       name: '白羊座', el: 'fire',  minSel: 1, maxSel: 2, enh: 'bomb',    desc: '將最多 2 張選中牌強化為 <span class="kw-m">炸藥牌</span>（計分時 ×3，之後炸掉）' },
  { id: 'z_taurus',      name: '金牛座', el: 'earth', minSel: 0, maxSel: 0, floor: ['discount', 0.7], desc: '這一關的商店全面 <span class="kw-g">7 折</span>' },
  { id: 'z_gemini',      name: '雙子座', el: 'air',   minSel: 1, maxSel: 1, enh: 'twin',    desc: '將 1 張選中牌強化為 <span class="kw-p">雙生牌</span>（1 張算 2 張）' },
  { id: 'z_cancer',      name: '巨蟹座', el: 'water', minSel: 0, maxSel: 0, floor: ['handSize', 1], desc: '這一關的手牌上限 <span class="kw-o">+1</span>' },
  { id: 'z_leo',         name: '獅子座', el: 'fire',  minSel: 0, maxSel: 0, next: ['x', 2], desc: '你打出的下一手 <span class="kw-x">×2 倍率</span>' },
  { id: 'z_virgo',       name: '處女座', el: 'earth', minSel: 1, maxSel: 2, seal: 'black', desc: '為最多 2 張選中牌蓋上 <span class="kw-o">黑蠟封</span>（被摧毀時生成幻靈牌）' },
  { id: 'z_libra',       name: '天秤座', el: 'air',   minSel: 1, maxSel: 1, seal: 'green', money: 6, desc: '獲得 <span class="kw-g">$6</span>，並為 1 張選中牌蓋上 <span class="kw-o">綠蠟封</span>（計分時可能生成星座牌）' },
  { id: 'z_scorpio',     name: '天蠍座', el: 'water', minSel: 1, maxSel: 2, enh: 'spirit',  desc: '將最多 2 張選中牌強化為 <span class="kw-p">亡魂牌</span>（在棄牌堆裡時，每一手 ×1.2）' },
  { id: 'z_sagittarius', name: '射手座', el: 'fire',  minSel: 0, maxSel: 0, next: ['rep', 1], desc: '你打出的下一手，每張計分牌 <span class="kw-o">多觸發 1 次</span>' },
  { id: 'z_capricorn',   name: '摩羯座', el: 'earth', minSel: 0, maxSel: 0, floor: ['hands', 1], desc: '這一關每回合 <span class="kw-c">+1 次出牌</span>（回合中使用立刻生效）' },
  { id: 'z_aquarius',    name: '水瓶座', el: 'air',   minSel: 1, maxSel: 2, enh: 'battery', desc: '將最多 2 張選中牌強化為 <span class="kw-c">電池牌</span>（先充好 2 格電）' },
  { id: 'z_pisces',      name: '雙魚座', el: 'water', minSel: 0, maxSel: 0, copy: true, desc: '變成你 <span class="kw-o">上一張</span> 用過的星座牌（須有空位）' },
];
export const SIGN_MAP = Object.fromEntries(SIGNS.map((t) => [t.id, t]));
export const TRINES = [
  { id: 'fire',  name: '火象', color: '#ff8a5c', deep: '#b23a14', desc: '每回合永久 +1 次出牌' },
  { id: 'earth', name: '土象', color: '#9be15d', deep: '#3d7a1c', desc: '小丑牌欄位永久 +1 格' },
  { id: 'air',   name: '風象', color: '#c9a7ff', deep: '#6b3cc0', desc: '所有牌型升 2 級' },
  { id: 'water', name: '水象', color: '#5cc8ff', deep: '#0d689f', desc: '隨機 1 張小丑牌變成負片（沒有可以變的就拿 $25）' },
].map((t) => ({ ...t, signs: SIGNS.filter((x) => x.el === t.id).map((x) => x.id) }));
export const TRINE_MAP = Object.fromEntries(TRINES.map((t) => [t.id, t]));
export const SIGN_SHOP_RATE = 0.07; // how often a shop shelf slot holds a zodiac card

export const VOUCHERS = [
  { id: 'overstock',  name: '超量庫存', cost: 10, color: '#2563eb', desc: '商店主欄位永久 <span class="kw-o">+1 格</span>' },
  { id: 'clearance',  name: '清倉拍賣', cost: 10, color: '#16a34a', desc: '商店所有商品與補充包永久 <span class="kw-g">75 折</span>' },
  { id: 'seed_money', name: '種子資金', cost: 10, color: '#ca8a04', desc: '每回合金幣利息上限提升至 <span class="kw-g">$10</span>' },
  { id: 'grabber',    name: '黃金抓手', cost: 10, color: '#0284c7', desc: '每回合永久 <span class="kw-c">+1 次出牌</span>' },
  { id: 'wasteful',   name: '豪邁棄牌', cost: 10, color: '#dc2626', desc: '每回合永久 <span class="kw-m">+1 次棄牌</span>' },
  { id: 'paint_brush',name: '魔力畫筆', cost: 10, color: '#9333ea', desc: '手牌上限永久 <span class="kw-o">+1 張</span>' },
  { id: 'crystal_ball', name: '水晶球', cost: 10, color: '#7c3aed', desc: '消耗牌欄位永久 <span class="kw-p">+1 格</span>' },
  { id: 'reroll_surplus', name: '重抽折價', cost: 10, color: '#0d9488', desc: '商店重抽基礎費用 <span class="kw-g">-$2</span>' },
  // --- shop ---
  { id: 'vip_card',   name: '貴賓卡',   cost: 10, color: '#a16207', desc: '商店貨架上 <span class="kw-m">稀有</span> 與 <span class="kw-p">傳說</span> 小丑牌的出現機率 <span class="kw-o">加倍</span>' },
  { id: 'neon_sign',  name: '霓虹招牌', cost: 8,  color: '#db2777', desc: '新出現的小丑牌帶有 <span class="kw-p">閃卡、全息、多彩</span> 版本的機率 <span class="kw-o">×3</span>' },
  { id: 'big_pack',   name: '加量包',   cost: 10, color: '#ea580c', desc: '每個補充包都多 <span class="kw-o">1 張</span> 可以挑' },
  { id: 'free_pack',  name: '試吃券',   cost: 10, color: '#65a30d', desc: '每一關的第一間商店，最貴的那個補充包 <span class="kw-g">免費</span>' },
  { id: 'gift_threshold', name: '滿額贈', cost: 10, color: '#be123c', desc: '在商店每花滿 <span class="kw-g">$15</span>，送 1 張隨機 <span class="kw-p">塔羅牌</span> 或 <span class="kw-c">星球牌</span>（沒空位就先記著）' },
  { id: 'window_shopping', name: '櫥窗購物', cost: 8, color: '#0891b2', desc: '在商店 <span class="kw-o">一毛錢都沒花</span> 就離開，獲得 <span class="kw-g">$5</span>' },
  { id: 'staff_door', name: '員工通道', cost: 8,  color: '#475569', desc: '<span class="kw-o">跳過盲注</span> 之後，照樣可以逛商店' },
  // --- in the round ---
  { id: 'overtime',   name: '延長賽',   cost: 12, color: '#b91c1c', desc: '出牌用完還沒過關時，<span class="kw-c">加時 1 手</span>，這一手 <span class="kw-x">×2 倍率</span>（每一關 1 次）' },
  { id: 'welcome',    name: '迎賓牌',   cost: 10, color: '#0369a1', desc: '每回合開局多發 <span class="kw-o">3 張牌</span>（打掉或棄掉後不會補回）' },
  { id: 'opening_night', name: '首演之夜', cost: 12, color: '#7e22ce', desc: '每回合的 <span class="kw-o">第一手</span> <span class="kw-x">×1.5 倍率</span>' },
  // --- Bosses ---
  { id: 'informant',  name: '內線電話', cost: 8,  color: '#dc2626', desc: '一般 Boss 一定有 <span class="kw-o">破綻</span>，而且打中 1 次就失效；打中時多拿 <span class="kw-g">$5</span>' },
  { id: 'recast',     name: '換角通知', cost: 8,  color: '#334155', desc: '每一關可以 <span class="kw-g">免費</span> 換掉 <span class="kw-m">Boss</span> 1 次（在選擇盲注的畫面）' },
  // --- things that grow ---
  { id: 'observatory', name: '觀星台',  cost: 10, color: '#1d4ed8', desc: '每進入新的一關，你 <span class="kw-o">最常打的牌型</span> 升 1 級' },
  { id: 'workshop',   name: '強化工坊', cost: 10, color: '#c2410c', desc: '每進入新的一關，牌組裡隨機 <span class="kw-o">2 張</span> 沒有增強的牌獲得隨機增強' },
  { id: 'refill',     name: '再來一張', cost: 10, color: '#6d28d9', desc: '使用欄位裡的消耗牌時，有 <span class="kw-o">1/3 機率</span> 留下來再用一次（每張限 1 次）' },
  { id: 'blank',      name: '空白券',   cost: 12, color: '#64748b', desc: '現在什麼都沒有。再擊敗 <span class="kw-m">2 個 Boss</span> 後，上面會浮出字：<span class="kw-o">小丑牌欄位 +1 格</span>' },
];
export const GIFT_EVERY = 15;        // 滿額贈: shop spending per free card
export const WINDOW_SHOP_PAY = 5;    // 櫥窗購物: paid for leaving a shop without spending
export const BLANK_BOSSES = 2;       // 空白券: Bosses to beat before the Joker slot appears

export const VOUCHER_MAP = Object.fromEntries(VOUCHERS.map(v => [v.id, v]));

export const PACKS = [
  { id: 'arcana',    name: '秘術補充包', cost: 4, kind: 'tarot',  count: 3, choose: 1, color: '#7c3aed', desc: '從 3 張 <span class="kw-p">塔羅牌</span> 中挑選 1 張立即使用' },
  { id: 'celestial', name: '天體補充包', cost: 4, kind: 'planet', count: 3, choose: 1, color: '#0284c7', desc: '從 3 張 <span class="kw-c">星球牌</span> 中挑選 1 張立即使用' },
  { id: 'buffoon',   name: '丑角補充包', cost: 4, kind: 'joker',  count: 2, choose: 1, color: '#ea580c', desc: '從 2 張 <span class="kw-o">小丑牌</span> 中挑選 1 張加入牌區' },
  { id: 'standard',  name: '標準補充包', cost: 4, kind: 'card',   count: 3, choose: 1, color: '#dc2626', desc: '從 3 張強化撲克牌中挑選 1 張加入牌組' },
  { id: 'jumbo_arc', name: '巨型秘術包', cost: 6, kind: 'tarot',  count: 5, choose: 1, color: '#6d28d9', desc: '從 5 張 <span class="kw-p">塔羅牌</span> 中挑選 1 張立即使用' },
  { id: 'mega_cel',  name: '超級天體包', cost: 8, kind: 'planet', count: 5, choose: 2, color: '#0369a1', desc: '從 5 張 <span class="kw-c">星球牌</span> 中挑選 <span class="kw-o">2 張</span> 立即使用' },
  { id: 'spectral',  name: '幻靈補充包', cost: 4, kind: 'spectral', count: 2, choose: 1, color: '#475569', desc: '從 2 張 <span class="kw-p">幻靈牌</span> 中挑選 1 張立即使用' },
  { id: 'jumbo_buf', name: '巨型丑角包', cost: 6, kind: 'joker',  count: 4, choose: 1, color: '#c2410c', desc: '從 4 張 <span class="kw-o">小丑牌</span> 中挑選 1 張加入牌區' },
  { id: 'jumbo_std', name: '巨型標準包', cost: 6, kind: 'card',   count: 5, choose: 1, color: '#b91c1c', desc: '從 5 張強化撲克牌中挑選 1 張加入牌組' },
  { id: 'zodiac',    name: '星座補充包', cost: 4, kind: 'sign',   count: 3, choose: 1, color: '#4f46e5', s2: true, desc: '從 3 張 <span class="kw-o">星座牌</span> 中挑選 1 張立即使用' },
  { id: 'jumbo_zod', name: '巨型星座包', cost: 6, kind: 'sign',   count: 5, choose: 1, color: '#4338ca', s2: true, desc: '從 5 張 <span class="kw-o">星座牌</span> 中挑選 1 張立即使用' },
];
export const PACK_MAP = Object.fromEntries(PACKS.map(p => [p.id, p]));

// ===== Stage rules: every floor of the tower bends the rules a little =====
// The rule is active for the whole ante (all three blinds and their shops).
export const STAGE_RULES = {
  1:  { id: 'tip',     name: '後巷小費',   good: true,  desc: '每次過關額外獲得 <span class="kw-g">+$2</span>' },
  2:  { id: 'round',   name: '招待一輪',   good: true,  desc: '每回合 <span class="kw-m">+1 次棄牌</span>' },
  3:  { id: 'spin',    name: '免費一轉',   good: true,  desc: '每次進商店，第一次重擲 <span class="kw-g">免費</span>' },
  4:  { id: 'mirror',  name: '鏡像',       good: true,  desc: '每手第一張計分牌 <span class="kw-o">額外觸發 1 次</span>' },
  5:  { id: 'vip',     name: '貴賓禮遇',   good: true,  desc: '利息上限 <span class="kw-g">+$5</span>' },
  6:  { id: 'bloom',   name: '花香',       good: true,  desc: '紅心 ♥ 與方塊 ♦ 計分時額外 <span class="kw-c">+20 籌碼</span>' },
  7:  { id: 'deposit', name: '保管回饋',   good: true,  desc: '過關時每持有 1 張小丑牌獲得 <span class="kw-g">+$1</span>' },
  8:  { id: 'allin',   name: '孤注一擲',   good: true,  desc: '每回合最後一次出牌 <span class="kw-x">×1.5 倍率</span>' },
  9:  { id: 'pawn',    name: '高價收購',   good: true,  desc: '賣出小丑牌與消耗牌的價格 <span class="kw-g">+$3</span>' },
  10: { id: 'heat',    name: '鍋爐餘熱',   good: true,  desc: '每次棄牌，本回合之後每一手 <span class="kw-m">+3 倍率</span>（可累積）' },
  11: { id: 'record',  name: '預寫的紀錄', good: true,  desc: '所有牌型視為 <span class="kw-p">等級 +1</span>' },
  12: { id: 'house',   name: '莊家的規矩', good: false, desc: '過關 <span class="kw-m">不發利息</span>，但每回合 <span class="kw-c">+1 次出牌</span>' },
  13: { id: 'tailwind', name: '順風',      good: true,  desc: '每回合開局多發 <span class="kw-o">2 張牌</span>（打掉或棄掉後不會補回）' },
  14: { id: 'windup',  name: '上緊發條',   good: true,  desc: '每回合的第 3 手 <span class="kw-x">×1.5 倍率</span>' },
  15: { id: 'sale',    name: '懸空特賣',   good: true,  desc: '商店全面 <span class="kw-g">8 折</span>' },
  16: { id: 'almanac', name: '天象',       good: true,  desc: '選擇盲注時生成 1 張 <span class="kw-c">星球牌</span>（須有空位）' },
  17: { id: 'zero_g',  name: '失重',       good: true,  desc: '手牌上限 <span class="kw-o">+2 張</span>' },
  18: { id: 'ore',     name: '月光礦脈',   good: true,  desc: '每次過關，牌組裡隨機 1 張牌獲得 <span class="kw-p">閃卡／全息／多彩</span> 版本' },
  19: { id: 'thread',  name: '線頭',       good: true,  desc: '每手最後一張計分牌 <span class="kw-o">額外觸發 1 次</span>' },
  20: { id: 'toss',    name: '最後的賭注', good: true,  desc: '每一手有 <span class="kw-o">1/2 機率</span> <span class="kw-x">×2 倍率</span>' },
};
// What you may take along into Act III and Act IV: three of these are laid out, one goes with you.
export const ACT_GIFTS = [
  { id: 'chair',  name: '多一張椅子', desc: '小丑牌欄位永久 +1 格' },
  { id: 'arm',    name: '多一隻手',   desc: '每回合永久 +1 次出牌' },
  { id: 'eyes',   name: '多一雙眼',   desc: '手牌上限永久 +2 張' },
  { id: 'pocket', name: '多兩個口袋', desc: '消耗牌欄位永久 +2 格，並立刻裝滿星座牌' },
  { id: 'polish', name: '一層亮漆',   desc: '最多 2 張沒有版本的小丑牌變成多彩（×1.5）' },
  { id: 'score',  name: '一本舊牌譜', desc: '所有牌型升 3 級' },
];
export const GIFT_MAP = Object.fromEntries(ACT_GIFTS.map((g) => [g.id, g]));
export function stageRuleFor(ante) { return STAGE_RULES[ante] || null; }

// ===== Tower encounters: one story event when you reach a new floor (from floor 2) =====
// Each choice: label, optional cost ($), optional need ('cons' free consumable slot, 'joker' free
// Joker slot, 'anyJoker', 'plainJoker', 'anyCons', 'bossSwap', 'voucher', 'voucherSwap', 'stone' a Stone
// card in the deck), and ops
// the engine carries out in order. An event may also say which floors it turns up on (min / max),
// how often (w, 1 by default) and when it makes sense at all (when(run)).
// build: the play style an encounter belongs to — a run that is on that build meets it more often.
// Every event keeps one choice that is free and always possible.
const TWIN_BOX = [
  [1, '一把零錢。', [['money', 6]]],
  [1, '一張塔羅牌。', [['consumable', 'tarot', 1]]],
  [1, '一張被折過角的牌，折痕在發光。', [['editionCard', 1]]],
  [1, '一張星圖。', [['levelRandom', 1]]],
];
// Tags an encounter may hand out (the two that pay cash on the spot stay skip-only)
export const EVENT_TAGS = ['investment', 'coupon', 'holo_tag', 'rare_tag', 'planet_tag', 'tarot_tag'];
export const EVENTS = [
  { id: 'pawn_window', name: '當鋪的小窗', who: '掌櫃的學徒',
    text: '樓梯轉角開著一扇小窗，裡頭的學徒頭也不抬：「押牌還是贖牌？一律現金。」',
    choices: [
      { label: '押兩張牌', hint: '隨機摧毀牌組 2 張牌，獲得 $8', ops: [['destroyRandom', 2], ['money', 8]] },
      { label: '付錢鍍邊', cost: 5, hint: '隨機 2 張牌獲得增強效果', ops: [['enhanceRandom', 2]] },
      { label: '路過', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'drunk_bet', name: '醉客的賭注', who: '吧台邊的醉客',
    text: '一個醉客把硬幣立在桌上打轉：「正面我請你，反面你請我。敢不敢？」',
    choices: [
      { label: '跟他賭', cost: 5, hint: '一半機率拿回 $15，一半機率什麼都沒有', ops: [['gamble', 0.5, 15]] },
      { label: '請他一杯', cost: 3, need: 'cons', hint: '他塞給你 1 張塔羅牌', ops: [['consumable', 'tarot', 1]] },
      { label: '不賭', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'stargazer', name: '天台的占星攤', who: '擺攤的占星師',
    text: '她把星圖攤在逃生梯上：「付錢的，我幫你看最熟的那顆星。不付錢的，我隨便指一顆，後果自負。」',
    choices: [
      { label: '付錢看星', cost: 6, hint: '最常打出的牌型 +1 級', ops: [['levelMost', 1]] },
      { label: '隨便指一顆', hint: '隨機牌型 +2 級，但下一個盲注目標 +25%', ops: [['levelRandom', 2], ['targetMod', 'next', 1.25]] },
      { label: '不信這個', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'smuggler', name: '風衣裡的貨', who: '走私販',
    text: '男人拉開風衣，內襯縫滿了牌：「上面那排是星星，下面那排……別問來源。」',
    choices: [
      { label: '買下面那排', cost: 8, need: 'cons', hint: '獲得 1 張隨機幻靈牌', ops: [['consumable', 'spectral', 1]] },
      { label: '買上面那排', cost: 4, need: 'cons', hint: '獲得 1 張隨機星球牌', ops: [['consumable', 'planet', 1]] },
      { label: '搖頭', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'fountain', name: '許願池', who: '池底的硬幣',
    text: '大廳中央的許願池裡沉著厚厚一層硬幣。告示牌寫著：「願望不退款。撈錢者，後果自負。」',
    choices: [
      { label: '投幣許願', cost: 8, need: 'plainJoker', hint: '隨機一張沒有版本的小丑牌獲得閃卡／全息／多彩', ops: [['jokerEdition']] },
      { label: '捲起袖子撈', hint: '獲得 $7，但下一個盲注目標 +20%', ops: [['money', 7], ['targetMod', 'next', 1.2]] },
      { label: '只是看看', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'cardsharp', name: '老千的最後一課', who: '退休的老千',
    text: '老人坐在走廊的摺疊椅上洗牌，十根手指只剩七根：「我教你一招，就一招。要加，還是要減？」',
    choices: [
      { label: '加', hint: '牌組加入 2 張帶增強效果的 A', ops: [['addCards', 14, 2]] },
      { label: '減', hint: '移除牌組裡最多 4 張 2', ops: [['removeRank', 2, 4]] },
    ] },
  { id: 'blackout', name: '跳電', who: '黑暗中的聲音',
    text: '整層樓的霓虹忽然熄了。黑暗裡有人小聲說：「現在拿什麼都沒人看見。」',
    choices: [
      { label: '摸黑伸手', need: 'joker', hint: '獲得 1 張隨機的普通小丑牌', ops: [['joker', 'common']] },
      { label: '等燈亮', hint: '撿到別人掉的 $4', ops: [['money', 4]] },
    ] },
  { id: 'informant', name: '莊家的眼線', who: '穿制服的眼線',
    text: '電梯裡的服務生壓低聲音：「這層的 Boss 可以換人——如果你出得起價。或者，你也可以收我的錢，讓他認真一點。」',
    choices: [
      { label: '花錢換人', cost: 5, need: 'bossSwap', hint: '本關的 Boss 換成另一位', ops: [['rerollBoss']] },
      { label: '收下紅包', hint: '獲得 $10，但本關 Boss 目標 +50%', ops: [['money', 10], ['targetMod', 'boss', 1.5]] },
      { label: '裝沒聽到', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'lost_found', name: '失物招領', who: '櫃檯的老太太',
    text: '櫃檯後面堆著歷代輸家留下的東西。老太太推來一個紙盒：「挑一樣，反正他們不會回來拿了。」',
    choices: [
      { label: '一捲紅蠟', hint: '隨機 2 張牌獲得紅蠟封', ops: [['sealRandom', 2, 'red']] },
      { label: '一袋零錢', hint: '獲得 $6', ops: [['money', 6]] },
      { label: '一張舊票根', need: 'anyJoker', hint: '隨機一張小丑牌的賣價 +$6', ops: [['sellBonus', 6]] },
    ] },
  { id: 'mender', name: '修牌匠', who: '修牌匠',
    text: '工作檯上夾著一張正在補角的黑桃 K。師傅頭也不回：「小修四塊，大修九塊，不講價。」',
    choices: [
      { label: '小修', cost: 4, hint: '隨機 3 張牌變成獎勵牌或倍率牌', ops: [['enhanceRandom', 3, ['bonus', 'mult']]] },
      { label: '大修', cost: 9, hint: '隨機 1 張牌獲得多彩版本', ops: [['editionCard', 1, 'poly']] },
      { label: '不修', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'coupon', name: '賭場的招待券', who: '發傳單的兔女郎',
    text: '她把一疊招待券塞進你手裡：「商店今晚有活動喔！」背面用小字印著一堆你看不懂的條款。',
    choices: [
      { label: '收下招待券', hint: '獲得 3 次免費重擲商店', ops: [['freeRerolls', 3]] },
      { label: '折現', hint: '獲得 $5', ops: [['money', 5]] },
    ] },
  { id: 'old_friend', name: '認得你的人', who: '角落的老荷官',
    text: '角落的老荷官盯著你看了很久：「你以前的笑聲比較大。」他從袖子裡抽出兩樣東西。',
    choices: [
      { label: '兩張舊牌', need: 'cons', hint: '獲得最多 2 張隨機塔羅牌', ops: [['consumable', 'tarot', 2]] },
      { label: '一句忠告', hint: '最常打出的牌型 +1 級', ops: [['levelMost', 1]] },
    ] },

  // ----- the deck -----
  { id: 'tailor', name: '裁縫的剪刀', who: '駝背的裁縫',
    text: '她把你的牌一張張攤在燙衣板上，嘴裡含著別針：「太鬆了。多的剪掉，還是薄的補厚？」',
    choices: [
      { label: '剪掉多餘的', hint: '移除牌組裡點數最小的 3 張牌', ops: [['destroyLowest', 3]] },
      { label: '加一層襯裡', cost: 4, hint: '隨機 4 張牌永久 +15 籌碼', ops: [['permChips', 4, 15]] },
      { label: '不用了', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'dye_vat', name: '染缸', who: '染坊的學徒',
    text: '地下室擺著一口冒泡的大缸，學徒拿長棍攪著：「掉進去的東西，出來都是同一個顏色。」',
    choices: [
      { label: '浸一下', hint: '隨機 4 張牌變成你牌組裡最多的花色', ops: [['suit', 4, 'most']] },
      { label: '整疊泡進去', cost: 6, hint: '隨機 8 張牌變成你牌組裡最多的花色', ops: [['suit', 8, 'most']] },
      { label: '怕髒', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'medusa_mirror', name: '蛇髮的鏡子', who: '鏡子裡的女人', build: 'stone',
    text: '走廊盡頭掛著一面蓋了布的鏡子。布滑下來一角，裡頭有人輕聲說：「讓我看一眼你的牌就好。」',
    choices: [
      { label: '舉起兩張牌', hint: '隨機 2 張牌變成石頭牌', ops: [['enhanceRandom', 2, ['stone']]] },
      { label: '把鏡子買下來', cost: 5, need: 'cons', hint: '獲得最多 2 張【高塔】', ops: [['giveCons', 'tarot', 'tower', 2]] },
      { label: '把布蓋回去', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'photocopier', name: '還亮著的影印機', who: '沒人的辦公室',
    text: '賭場辦公室的影印機還亮著，出紙匣裡躺著半張印歪的黑桃。機器嗡嗡地等人按下去。',
    choices: [
      { label: '印最好的那張', cost: 5, hint: '複製牌組裡 1 張帶增強、版本或蠟封的牌', ops: [['copyCards', 1, 'best']] },
      { label: '隨手印三張', hint: '牌組加入 3 張隨機的普通牌', ops: [['addRandomCards', 3]] },
      { label: '拔掉插頭', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'barber', name: '午夜理髮廳', who: '磨剃刀的理髮師',
    text: '旋轉燈還在轉。理髮師抖開圍巾，看的不是你，是你口袋裡的 J、Q、K：「這幾位，修一修？」',
    choices: [
      { label: '剃掉', hint: '移除最多 2 張人頭牌，每張換 $3', ops: [['removeFaces', 2, 3]] },
      { label: '抹油梳亮', cost: 5, hint: '隨機 2 張人頭牌獲得閃卡／全息／多彩', ops: [['editionFaces', 2]] },
      { label: '下次吧', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'lift_boy', name: '電梯小弟', who: '按樓層的小弟',
    text: '電梯小弟的手指停在按鈕上：「人可以往上，牌也可以。給小費的話，我多按兩下。」',
    choices: [
      { label: '往上一層', hint: '隨機 4 張牌點數 +1', ops: [['rankUp', 4, 1]] },
      { label: '塞小費', cost: 4, hint: '隨機 4 張牌點數 +2', ops: [['rankUp', 4, 2]] },
      { label: '自己走樓梯', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'laundry', name: '投幣洗衣店', who: '顧店的阿姨',
    text: '烘衣機裡轉著一副牌。阿姨嗑著瓜子：「洗得掉的我收錢，洗不掉的你付錢。」',
    choices: [
      { label: '洗掉花樣', hint: '隨機 3 張帶增強效果的牌變回普通牌，每張換 $4', ops: [['stripEnh', 3, 4]] },
      { label: '上漿燙硬', cost: 6, hint: '隨機 2 張牌變成鋼鐵牌', ops: [['enhanceRandom', 2, ['steel']]] },
      { label: '只是躲雨', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'goldsmith', name: '金匠的小攤', who: '戴單眼鏡的金匠',
    text: '他用鑷子夾起你的一張牌，對著燈看了很久：「底子不錯。貼金箔，還是蓋個印？」',
    choices: [
      { label: '貼金箔', cost: 6, hint: '隨機 2 張牌變成黃金牌', ops: [['enhanceRandom', 2, ['gold']]] },
      { label: '蓋個金印', cost: 3, hint: '隨機 1 張牌蓋上金蠟封', ops: [['sealRandom', 1, 'gold']] },
      { label: '看看就好', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'glassblower', name: '吹玻璃的人', who: '吹玻璃的人',
    text: '火爐前的男人把一張牌吹得又薄又亮：「漂亮的東西都容易碎。你要漂亮，還是要耐用？」',
    choices: [
      { label: '要漂亮', hint: '隨機 2 張牌變成玻璃牌', ops: [['enhanceRandom', 2, ['glass']]] },
      { label: '要耐用', cost: 4, hint: '隨機 3 張牌變成獎勵牌', ops: [['enhanceRandom', 3, ['bonus']]] },
      { label: '怕燙', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'clover', name: '窗台的四葉草', who: '一盆沒人澆的草',
    text: '逃生梯的窗台上有一盆草，每一株都是四片葉子。旁邊貼著紙條：「摘一片就好，別貪心。」',
    choices: [
      { label: '摘一片', hint: '隨機 2 張牌變成幸運牌', ops: [['enhanceRandom', 2, ['lucky']]] },
      { label: '整盆搬走', hint: '隨機 5 張牌變成幸運牌，但下一個盲注目標 +25%', ops: [['enhanceRandom', 5, ['lucky']], ['targetMod', 'next', 1.25]] },
      { label: '幫它澆水', hint: '什麼都不做（但感覺不錯）', ops: [] },
    ] },
  { id: 'wax_stall', name: '封蠟攤', who: '賣蠟的老人',
    text: '攤子上只剩兩種顏色的蠟，一塊藍得像深夜，一塊紫得像淤青。老人說：「紅的金的早被搶光了。」',
    choices: [
      { label: '藍蠟', cost: 4, hint: '隨機 2 張牌蓋上藍蠟封', ops: [['sealRandom', 2, 'blue']] },
      { label: '紫蠟', cost: 4, hint: '隨機 2 張牌蓋上紫蠟封', ops: [['sealRandom', 2, 'purple']] },
      { label: '都不要', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'recycler', name: '回收阿伯', who: '推車的阿伯',
    text: '阿伯的推車上堆滿別人不要的牌。他瞄了你的牌組一眼：「小的那幾張，秤斤賣我？」',
    choices: [
      { label: '賣五張', hint: '移除點數最小的 5 張牌，獲得 $5', ops: [['destroyLowest', 5], ['money', 5]] },
      { label: '跟他買', cost: 3, hint: '牌組加入 2 張帶增強效果的隨機牌', ops: [['addRandomCards', 2, 'enh']] },
      { label: '揮揮手', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'tattoo', name: '刺青師', who: '滿手墨水的刺青師',
    text: '她把針頭在酒精燈上烤了烤：「刺在牌上的東西，洗牌洗不掉。要刺深一點嗎？」',
    choices: [
      { label: '刺一張，刺深', cost: 4, hint: '隨機 1 張牌永久 +40 籌碼', ops: [['permChips', 1, 40]] },
      { label: '刺一排，刺淺', cost: 4, hint: '隨機 6 張牌永久 +8 籌碼', ops: [['permChips', 6, 8]] },
      { label: '怕痛', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'stray_cat', name: '塔裡的貓', who: '一隻三花貓',
    text: '一隻三花貓坐在樓梯正中間，尾巴一下一下拍著地板。牠看起來在等人付過路費。',
    choices: [
      { label: '買罐頭餵牠', cost: 2, hint: '牠叼來 1 張帶版本的牌，加入你的牌組', ops: [['addRandomCards', 1, 'ed']] },
      { label: '摸牠', hint: '一半機率隨機 1 張牌蓋上紫蠟封，一半機率被抓一把（失去 $2）', ops: [['chance', 0.5, '牠蹭了蹭你的牌。', [['sealRandom', 1, 'purple']], '牠抓了你一把。', [['loseMoney', 2]]]] },
      { label: '繞過去', hint: '什麼都不做', ops: [] },
    ] },
  // ----- money -----
  { id: 'loan_office', name: '地下錢莊', who: '數鈔票的女人',
    text: '鐵窗後面的女人數錢數得飛快：「借多少都行。利息嘛，從這一層慢慢算。」',
    choices: [
      { label: '借一點', hint: '獲得 $10，但這一關過關不發利息', ops: [['money', 10], ['floor', 'noInterest', 1]] },
      { label: '借一大筆', hint: '獲得 $22，這一關不發利息，本關 Boss 目標 +35%', ops: [['money', 22], ['floor', 'noInterest', 1], ['targetMod', 'boss', 1.35]] },
      { label: '不借', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'safe_deposit', name: '寄物櫃的押金', who: '打瞌睡的管理員',
    text: '管理員頭也不抬地推來一把鑰匙：「東西放這裡，打贏這層的 Boss 再回來領。活著回來的話。」',
    choices: [
      { label: '寄放 $8', cost: 8, hint: '打敗這一關的 Boss 後領回 $16', ops: [['floor', 'bossBonus', 16]] },
      { label: '寄放 $15', cost: 15, hint: '打敗這一關的 Boss 後領回 $32', ops: [['floor', 'bossBonus', 32]] },
      { label: '不寄', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'piano_tip', name: '鋼琴師的小費罐', who: '大廳的鋼琴師',
    text: '鋼琴師彈著一首你想不起名字的歌。小費罐上寫：「給得多的人，我彈慢一點。」',
    choices: [
      { label: '丟幾枚硬幣', cost: 3, hint: '這一關每回合 +1 次棄牌', ops: [['floor', 'discards', 1]] },
      { label: '塞一張鈔票', cost: 7, hint: '這一關每回合 +1 次出牌', ops: [['floor', 'hands', 1]] },
      { label: '站著聽完', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'black_market', name: '黑市收購', who: '戴墨鏡的收購商',
    text: '樓梯間的陰影裡伸出一隻手：「塔羅、星球、來路不明的，我都收。情報也收。」',
    choices: [
      { label: '賣掉消耗牌', need: 'anyCons', hint: '賣掉所有消耗牌，每張 $5', ops: [['consMoney', 5]] },
      { label: '賣情報', hint: '獲得 $7，但本關 Boss 目標 +25%', ops: [['money', 7], ['targetMod', 'boss', 1.25]] },
      { label: '不賣', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'slot_machine', name: '角落的老虎機', who: '一台沒人玩的機器',
    text: '角落那台老虎機的燈壞了一半，拉桿被摸得發亮。螢幕上跑著一行字：「再一次就中了。」',
    choices: [
      { label: '拉一把', cost: 3, hint: '可能中 $12、掉出 1 張塔羅牌，或什麼都沒有', ops: [['oneOf', [[1, '７７７！', [['money', 12]]], [1, '掉出一張牌。', [['consumable', 'tarot', 1]]], [1, '差一格。', []]]]] },
      { label: '踹它一腳', hint: '四分之一機率掉出 $10，否則被保全罰 $3', ops: [['chance', 0.25, '硬幣嘩啦啦掉了出來。', [['money', 10]], '保全走了過來。', [['loseMoney', 3]]]] },
      { label: '不碰', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'lucky_cat', name: '招財貓', who: '櫃檯上的招財貓',
    text: '櫃檯上的招財貓手斷了一半，還是一下一下地招。底座的投幣孔旁寫著：「心誠則靈，金額不拘。」',
    choices: [
      { label: '摸摸牠的頭', hint: '獲得 $1 到 $8', ops: [['moneyRange', 1, 8]] },
      { label: '投錢上供', cost: 5, need: 'anyJoker', hint: '所有小丑牌的賣價 +$3', ops: [['sellBonusAll', 3]] },
    ] },
  { id: 'busker', name: '街頭藝人', who: '拉手風琴的人',
    text: '門廳裡有人拉著走音的手風琴，琴盒裡躺著幾張皺皺的票券。「給錢的，我送一張。」',
    choices: [
      { label: '給 $6', cost: 6, hint: '獲得 1 個隨機的跳過標籤', ops: [['tag', 'random']] },
      { label: '給 $9', cost: 9, hint: '獲得【稀有標籤】：下一間商店出現 1 張稀有小丑牌', ops: [['tag', 'rare_tag']] },
      { label: '鼓掌', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'toll_guard', name: '收過路費的保全', who: '擋在門口的保全',
    text: '保全把手臂橫在樓梯口：「這層要驗票。沒票的話，錢、東西、或者麻煩，自己挑一樣留下。」',
    choices: [
      { label: '付錢', cost: 4, hint: '付 $4 了事', ops: [] },
      { label: '讓他搜身', hint: '失去 1 張隨機的消耗牌（身上沒有就沒事）', ops: [['loseCons', 1]] },
      { label: '硬闖', hint: '下一個盲注目標 +20%', ops: [['targetMod', 'next', 1.2]] },
    ] },
  { id: 'cursed_chip', name: '黑色籌碼', who: '地上的一枚籌碼',
    text: '地毯上躺著一枚全黑的籌碼，沒有面額。路過的賭客全都繞著它走。',
    choices: [
      { label: '撿起來', hint: '獲得 $14，但這一關每回合 −1 次棄牌', ops: [['money', 14], ['floor', 'discards', -1]] },
      { label: '用腳踢開', hint: '一半機率踢出 $4，一半機率什麼都沒有', ops: [['chance', 0.5, '底下壓著幾張鈔票。', [['money', 4]], '它滾進了沙發底下。', []]] },
      { label: '繞過去', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'tax_window', name: '退稅窗口', who: '窗口後的公務員',
    text: '「小丑牌持有人可以辦理退稅。」公務員推了推眼鏡，「或者你要辦存款優惠？只能選一項。」',
    choices: [
      { label: '辦退稅', hint: '每張小丑牌退 $2（最多 $10）', ops: [['moneyPerJoker', 2, 10]] },
      { label: '辦存款優惠', hint: '這一關的利息上限 +$5', ops: [['floor', 'interestCap', 5]] },
    ] },
  // ----- shops and consumables -----
  { id: 'flash_sale', name: '限時特賣', who: '廣播裡的聲音',
    text: '天花板的喇叭沙沙作響：「各位貴賓，本樓層商店即刻起限時優惠——數量有限，售完為止。」',
    choices: [
      { label: '拿折價券', hint: '這一關的商店全面八折', ops: [['floor', 'discount', 0.8]] },
      { label: '拿抽獎券', hint: '獲得 2 次免費重擲商店', ops: [['freeRerolls', 2]] },
    ] },
  { id: 'vending', name: '自動販賣機', who: '一台閃著燈的販賣機',
    text: '販賣機裡賣的不是飲料，是一格一格的牌。有一格卡住了，掛在出貨口要掉不掉。',
    choices: [
      { label: '投幣', cost: 4, need: 'cons', hint: '獲得最多 2 張隨機星球牌', ops: [['consumable', 'planet', 2]] },
      { label: '用力搖', need: 'cons', hint: '一半機率掉出 1 張塔羅牌，一半機率警鈴大作（下一個盲注目標 +15%）', ops: [['chance', 0.5, '卡住的那一格掉了下來。', [['consumable', 'tarot', 1]], '警鈴響了。', [['targetMod', 'next', 1.15]]]] },
      { label: '走開', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'voucher_desk', name: '優惠券櫃台', who: '櫃台的實習生', min: 3,
    text: '實習生第一天上班，分不清哪些券要收錢。他小聲問你：「這張……是可以直接給客人的嗎？」',
    choices: [
      { label: '「對，直接給我」', cost: 6, need: 'voucher', hint: '直接獲得 1 張隨機優惠券的效果', ops: [['voucher']] },
      { label: '請他換一張', need: 'voucherSwap', hint: '把這一關商店的優惠券換成另一種', ops: [['rerollVoucher']] },
      { label: '教他認券', hint: '他感激地塞給你 $3', ops: [['money', 3]] },
    ] },
  { id: 'tarot_reader', name: '塔羅攤', who: '蒙著面紗的女人',
    text: '她把三張牌蓋在絨布上，只翻開兩張：「命運和審判。第三張是你，我不敢翻。」',
    choices: [
      { label: '拿命運', cost: 3, need: 'cons', hint: '獲得【命運之輪】', ops: [['giveCons', 'tarot', 'wheel', 1]] },
      { label: '拿審判', cost: 5, need: 'cons', hint: '獲得【審判】', ops: [['giveCons', 'tarot', 'judgement', 1]] },
      { label: '翻第三張', hint: '一半機率最常打出的牌型 +1 級，一半機率下一個盲注目標 +20%', ops: [['chance', 0.5, '牌面是一張大笑的臉。', [['levelMost', 1]], '牌面是空白的。', [['targetMod', 'next', 1.2]]]] },
    ] },
  { id: 'locker', name: '沒人用的置物櫃', who: '鎖匠',
    text: '鎖匠蹲在一排生鏽的置物櫃前：「這格十年沒人開過。開鎖五塊，裡面有什麼歸你。」',
    choices: [
      { label: '請他開鎖', cost: 5, hint: '可能是 $14、2 張星球牌，或讓隨機 1 張牌變成多彩', ops: [['oneOf', [[1, '一疊用橡皮筋捆著的鈔票。', [['money', 14]]], [1, '兩張發黃的星圖。', [['consumable', 'planet', 2]]], [1, '一瓶還沒乾的顏料。', [['editionCard', 1, 'poly']]]]]] },
      { label: '自己撬', hint: '三分之一機率拿到 $8，否則白忙一場', ops: [['chance', 1 / 3, '鎖彈開了。', [['money', 8]], '鐵絲斷在鎖孔裡。', []]] },
      { label: '算了', hint: '什麼都不做', ops: [] },
    ] },
  // ----- hand levels -----
  { id: 'meteor_shower', name: '流星雨', who: '天台的風', min: 5, w: 0.6,
    text: '你推開天台的門，整片夜空正在往下掉。千燈城的霓虹第一次輸給了別的光。',
    choices: [
      { label: '許一個貴的願', cost: 15, hint: '所有牌型 +1 級', ops: [['levelAll', 1]] },
      { label: '許一個小的願', hint: '隨機牌型 +1 級，共 2 次', ops: [['levelRandom', 1], ['levelRandom', 1]] },
      { label: '撿掉下來的石頭', hint: '隨機 2 張牌變成石頭牌，獲得 $5', ops: [['enhanceRandom', 2, ['stone']], ['money', 5]] },
    ] },
  { id: 'professor', name: '牌型家教', who: '被賭場開除的教授',
    text: '老教授在餐巾紙上畫滿了機率：「你老是打同一種牌。要嘛練到頂，要嘛把別的補起來。」',
    choices: [
      { label: '專精一門', cost: 4, hint: '最常打出的牌型 +2 級，另一種隨機牌型 −1 級', ops: [['levelMost', 2], ['levelRandom', -1]] },
      { label: '補齊弱項', hint: '最少打出的 3 種牌型各 +1 級', ops: [['levelLeast', 3, 1]] },
      { label: '我有自己的打法', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'weatherman', name: '氣象預報', who: '電視牆上的氣象員',
    text: '整面電視牆都是同一張臉：「今晚千燈城上空可見度良好，適合觀星。星圖特價中。」',
    choices: [
      { label: '買熟悉的那顆', cost: 4, need: 'cons', hint: '獲得你最常打出牌型的星球牌', ops: [['consPlanetMost']] },
      { label: '買一包隨機的', cost: 5, need: 'cons', hint: '獲得最多 3 張隨機星球牌', ops: [['consumable', 'planet', 3]] },
      { label: '轉台', hint: '什麼都不做', ops: [] },
    ] },
  // ----- Jokers -----
  { id: 'photo_booth', name: '快照亭', who: '布簾後的閃光', min: 6, w: 0.6, when: (r) => r.jokers.some((j) => !j.ed),
    text: '快照亭的布簾自己拉開了。投幣口上方貼著樣張：每個人拍出來，顏色都是反的。',
    choices: [
      { label: '拍底片', cost: 20, need: 'plainJoker', hint: '隨機一張沒有版本的小丑牌變成負片（不佔欄位）', ops: [['jokerEdition', 'neg']] },
      { label: '拍大頭貼', cost: 5, need: 'plainJoker', hint: '隨機一張沒有版本的小丑牌獲得閃卡', ops: [['jokerEdition', 'foil']] },
      { label: '不上相', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'saw_box', name: '魔術師的鋸人箱', who: '過氣的魔術師',
    text: '魔術師敲了敲那口箱子：「進去一個，出來一個更好的。偶爾……什麼都不出來。」',
    choices: [
      { label: '讓小丑牌進去', need: 'plainJoker', hint: '隨機一張沒有版本的小丑牌：六成機率變多彩，四成機率消失', ops: [['jokerGamble', 0.6, 'poly']] },
      { label: '自己進去', hint: '一半機率多出 $12，一半機率少了 $6', ops: [['chance', 0.5, '出來的時候口袋變重了。', [['money', 12]], '出來的時候口袋變輕了。', [['loseMoney', 6]]]] },
      { label: '鼓掌離開', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'joker_union', name: '小丑工會', who: '工會幹部',
    text: '工會幹部把傳單拍在你胸口：「小丑也是勞工！繳了會費，資方就不敢賤賣你們。」',
    choices: [
      { label: '繳會費', cost: 4, need: 'anyJoker', hint: '所有小丑牌的賣價 +$3', ops: [['sellBonusAll', 3]] },
      { label: '領新人禮', need: 'joker', hint: '獲得 1 張隨機的普通小丑牌，但下一個盲注目標 +15%', ops: [['joker', 'common'], ['targetMod', 'next', 1.15]] },
      { label: '我是資方', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'barter', name: '行腳商人', who: '背著木箱的商人', when: (r) => r.jokers.length > 0,
    text: '商人把木箱一層層拉開，每一格都是一張小丑牌：「我不收錢，只換東西。拿你最便宜的那張來。」',
    choices: [
      { label: '換一張', need: 'anyJoker', hint: '交出你最便宜的小丑牌，換 1 張隨機的罕見小丑牌', ops: [['jokerTrade', 'uncommon']] },
      { label: '加錢換好的', cost: 8, need: 'anyJoker', hint: '交出你最便宜的小丑牌，換 1 張隨機的稀有小丑牌', ops: [['jokerTrade', 'rare']] },
      { label: '不換', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'auction', name: '地下拍賣會', who: '敲槌的拍賣官', min: 3,
    text: '「下一件，來源不明的小丑牌一張！」拍賣官的槌子懸在半空，全場沒人舉手。',
    choices: [
      { label: '舉手', cost: 7, need: 'joker', hint: '獲得 1 張隨機的罕見小丑牌', ops: [['joker', 'uncommon']] },
      { label: '喊個高價', cost: 14, need: 'joker', hint: '獲得 1 張隨機的稀有小丑牌', ops: [['joker', 'rare']] },
      { label: '坐著看', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'costume_trunk', name: '馬戲團的舊戲服', who: '一口沒上鎖的箱子',
    text: '倉庫裡有一口貼滿舊海報的箱子，裡頭的戲服亮片掉了一半，還是閃得人睜不開眼。',
    choices: [
      { label: '給小丑牌換裝', cost: 7, need: 'plainJoker', hint: '隨機一張沒有版本的小丑牌獲得全息', ops: [['jokerEdition', 'holo']] },
      { label: '拆下亮片', hint: '隨機 2 張牌獲得閃卡', ops: [['editionCard', 2, 'foil']] },
      { label: '蓋上箱子', hint: '什麼都不做', ops: [] },
    ] },
  // ----- side bets -----
  { id: 'high_roller', name: '包廂裡的豪客', who: '叼雪茄的豪客',
    text: '豪客隔著煙霧打量你：「我賭你下一場打不快。兩手之內收工，這疊就是你的。」',
    choices: [
      { label: '跟他賭兩手', cost: 3, hint: '下一場盲注在 2 手之內過關，贏得 $15', ops: [['wager', 'hands', 2, 15]] },
      { label: '賭一手定生死', cost: 5, hint: '下一場盲注 1 手過關，贏得 $30', ops: [['wager', 'hands', 1, 30]] },
      { label: '不跟', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'purist', name: '老派賭客', who: '穿三件式西裝的老人',
    text: '老人用手杖敲了敲你的牌：「現在的年輕人，牌不好就換。有種一張都別換，贏給我看。」',
    choices: [
      { label: '一張都不換', hint: '下一場盲注完全不棄牌就過關，贏得 $10', ops: [['wager', 'noDiscard', 0, 10]] },
      { label: '加碼', cost: 4, hint: '下一場盲注完全不棄牌就過關，贏得 $24', ops: [['wager', 'noDiscard', 0, 24]] },
      { label: '我就愛換牌', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'debt_collector', name: '討債的', who: '兩個穿黑西裝的人',
    text: '兩個黑西裝一左一右夾住你：「有人說你欠我們老闆一筆。現在還，還是用打的還？」',
    choices: [
      { label: '現在還', cost: 5, hint: '他們順手幫你「關照」這一關的 Boss：目標 −15%', ops: [['targetMod', 'boss', 0.85]] },
      { label: '用打的還', cost: 3, hint: '下一場盲注在 2 手之內過關，他們反過來給你 $14', ops: [['wager', 'hands', 2, 14]] },
      { label: '裝傻', hint: '下一個盲注目標 +20%', ops: [['targetMod', 'next', 1.2]] },
    ] },
  // ----- this floor only -----
  { id: 'night_kitchen', name: '後廚的宵夜', who: '掌勺的廚師',
    text: '後廚的門開著，廚師把鍋子顛得老高：「空著肚子上桌的都輸。吃清淡的還是吃辣的？」',
    choices: [
      { label: '清湯麵', cost: 3, hint: '這一關的手牌上限 +1', ops: [['floor', 'handSize', 1]] },
      { label: '特辣炒飯', cost: 3, hint: '這一關每回合 +1 次棄牌', ops: [['floor', 'discards', 1]] },
      { label: '打包', hint: '獲得 $2', ops: [['money', 2]] },
    ] },
  { id: 'mirror_hall', name: '鏡廳', who: '鏡子裡的你',
    text: '整條走廊都是鏡子。其中一面裡的你比你慢了半拍，手上的牌卻多了一張。',
    choices: [
      { label: '跟他換手', hint: '這一關手牌上限 +1，但每回合 −1 次棄牌', ops: [['floor', 'handSize', 1], ['floor', 'discards', -1]] },
      { label: '打碎那面鏡子', hint: '獲得 $9，但這一關手牌上限 −1', ops: [['money', 9], ['floor', 'handSize', -1]] },
      { label: '低頭快走', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'time_clock', name: '打卡鐘', who: '員工通道的打卡鐘',
    text: '員工通道的打卡鐘還在走，旁邊的卡架上不知道為什麼有一張寫著你名字的卡。',
    choices: [
      { label: '打卡加班', hint: '這一關每回合 +1 次出牌，但過關不發利息', ops: [['floor', 'hands', 1], ['floor', 'noInterest', 1]] },
      { label: '打卡早退', hint: '獲得 $10，但這一關每回合 −1 次出牌', ops: [['money', 10], ['floor', 'hands', -1]] },
      { label: '那不是我', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'shrine', name: '樓梯間的小神龕', who: '一尊看不出是誰的神像',
    text: '樓梯轉角供著一尊神像，臉被香火燻得看不清。供桌上的籤筒自己晃了一下。',
    choices: [
      { label: '上香', cost: 3, hint: '這一關所有對你有利的機率 ×1.5', ops: [['floor', 'luck', 1.5]] },
      { label: '抽一支籤', hint: '上上籤（$8）、中籤（1 張塔羅牌）、下下籤（下一個盲注目標 +15%）各三分之一', ops: [['oneOf', [[1, '上上籤。', [['money', 8]]], [1, '中籤。', [['consumable', 'tarot', 1]]], [1, '下下籤。', [['targetMod', 'next', 1.15]]]]]] },
      { label: '拜一拜就走', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'investor', name: '投資客', who: '拿著合約的男人',
    text: '男人把合約攤在你面前，筆已經擰開了：「我押你贏這一層。贏了分紅，條件是對手我來挑。」',
    choices: [
      { label: '簽', hint: '獲得【投資標籤】（打敗本關 Boss 後 +$20），但本關 Boss 目標 +30%', ops: [['tag', 'investment'], ['targetMod', 'boss', 1.3]] },
      { label: '只拿訂金', hint: '獲得 $4', ops: [['money', 4]] },
    ] },
  // ----- luck of the draw -----
  { id: 'fortune_machine', name: '算命機', who: '玻璃櫃裡的假人',
    text: '玻璃櫃裡的假人算命師眼睛亮了一下，吐出半張紙條，剩下半張卡在嘴裡。',
    choices: [
      { label: '投幣讓它吐完', cost: 2, hint: '大吉（$10）、吉（隨機牌型 +1 級）、平（什麼都沒有）、凶（下一個盲注目標 +15%）', ops: [['oneOf', [[1, '大吉。', [['money', 10]]], [2, '吉。', [['levelRandom', 1]]], [2, '平。', []], [1, '凶。', [['targetMod', 'next', 1.15]]]]]] },
      { label: '把半張扯出來', hint: '一半機率是 $3，一半機率什麼都看不清', ops: [['chance', 0.5, '上面寫著一組號碼。', [['money', 3]], '字全糊掉了。', []]] },
      { label: '不迷信', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'twin_dealers', name: '雙胞胎荷官', who: '一模一樣的兩個人',
    text: '兩個長得一模一樣的荷官各推出一個蓋著的盅：「一個裝著好東西，一個裝著別的好東西。我們也忘了哪個是哪個。」',
    choices: [
      { label: '左邊', hint: '打開才知道（不會是壞事）', ops: [['oneOf', TWIN_BOX]] },
      { label: '右邊', hint: '打開才知道（不會是壞事）', ops: [['oneOf', TWIN_BOX]] },
    ] },
  { id: 'ghost_gambler', name: '輸家的鬼魂', who: '半透明的賭客', min: 4,
    text: '牌桌邊坐著一個半透明的人，面前的籌碼早就輸光了：「我只差一手。你替我記住那一手就好。」',
    choices: [
      { label: '聽他說完', hint: '隨機牌型 +2 級', ops: [['levelRandom', 2]] },
      { label: '收下他的遺物', need: 'joker', hint: '獲得 1 張隨機的小丑牌，但本關 Boss 目標 +20%', ops: [['joker', null], ['targetMod', 'boss', 1.2]] },
      { label: '假裝看不見', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'elevator_stuck', name: '電梯故障', who: '對講機裡的聲音',
    text: '電梯卡在兩層樓中間。對講機沙沙地說：「維修要等一下。您要等，還是自己想辦法？」',
    choices: [
      { label: '等維修', hint: '賭場賠你 2 次免費重擲商店', ops: [['freeRerolls', 2]] },
      { label: '爬通風管', hint: '撿到 $6，但下一個盲注目標 +10%', ops: [['money', 6], ['targetMod', 'next', 1.1]] },
      { label: '撬開天花板', hint: '一半機率找到 1 張幻靈牌，一半機率摔下來（失去 $4）', ops: [['chance', 0.5, '通風管裡塞著一張牌。', [['consumable', 'spectral', 1]], '你摔回了電梯裡。', [['loseMoney', 4]]]] },
    ] },
  // ----- Stone build -----
  { id: 'quarry', name: '地下採石場', who: '滿身石灰的工頭', build: 'stone',
    text: '地下二樓不知道什麼時候被挖成了採石場。工頭拍了拍一塊剛切下來的石板：「論塊賣，不挑不退。搬得動就是你的。」',
    choices: [
      { label: '搬三塊', cost: 3, hint: '牌組加入 3 張石頭牌', ops: [['addRandomCards', 3, 'stone']] },
      { label: '包一車', cost: 6, hint: '牌組加入 6 張石頭牌', ops: [['addRandomCards', 6, 'stone']] },
      { label: '幫他搬一趟', hint: '賺 $3 工錢', ops: [['money', 3]] },
    ] },
  { id: 'jade_gamble', name: '賭石攤', who: '拿手電筒的攤主', build: 'stone',
    text: '攤上擺著一排灰撲撲的原石，攤主拿手電筒貼著石皮照：「一刀窮，一刀富。切開之前，神仙也不知道裡面是什麼。」',
    choices: [
      { label: '切一刀', cost: 5, hint: '可能切出翡翠（$16）、一張帶版本的石頭牌，或者就只是一張石頭牌', ops: [['oneOf', [[1, '滿綠！攤主的臉也綠了。', [['money', 16]]], [1, '石心裡嵌著一層會發光的東西。', [['addRandomCards', 1, 'stoneEd']]], [1, '裡外都是石頭。', [['addRandomCards', 1, 'stone']]]]]] },
      { label: '買兩塊不切', cost: 2, hint: '牌組加入 2 張石頭牌', ops: [['addRandomCards', 2, 'stone']] },
      { label: '只看不賭', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'sculptor', name: '石雕師', who: '滿頭石粉的雕刻師', build: 'stone', when: (run) => run.deck.filter((c) => c.enh === 'stone').length >= 2,
    text: '雕刻師盯著你牌組裡的石頭牌，眼睛都亮了：「好料子。石頭裡本來就有東西，我只是把多的敲掉。」',
    choices: [
      { label: '細雕', cost: 5, need: 'stone', hint: '最多 2 張石頭牌獲得閃卡／全息／多彩', ops: [['stoneEdition', 2]] },
      { label: '蓋上紅印', cost: 6, need: 'stone', hint: '最多 2 張石頭牌蓋上紅蠟封（計分時再觸發一次）', ops: [['stoneSeal', 2, 'red']] },
      { label: '捨不得動刀', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'fossil_hunter', name: '化石獵人', who: '背著地質錘的女人', build: 'stone',
    text: '她把背包倒在桌上，滾出來的全是石頭，還有幾張被壓得扁扁的小丑牌。「挖石頭順便挖到的。你要石頭，還是要它們？」',
    choices: [
      { label: '買一張小丑牌', cost: 7, need: 'joker', hint: '獲得 1 張隨機的石頭流小丑牌', ops: [['jokerBuild', 'stone']] },
      { label: '拿石頭', hint: '隨機 3 張牌變成石頭牌', ops: [['enhanceRandom', 3, ['stone']]] },
      { label: '都不要', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'stone_lions', name: '後門的石獅子', who: '一對石獅子', build: 'stone',
    text: '賭場後門蹲著一對石獅子，一隻嘴裡含著球，一隻腳下踩著錢。牌子上寫：「摸嘴發財，摸頭添福，兩隻都摸看運氣。」',
    choices: [
      { label: '摸嘴', hint: '牌組裡每有 1 張石頭牌獲得 $1（最多 $12）', ops: [['moneyPerStone', 1, 12]] },
      { label: '摸頭', cost: 4, need: 'stone', hint: '所有石頭牌永久 +15 籌碼', ops: [['stoneChips', 15]] },
      { label: '兩隻都摸', hint: '一半機率獲得 $6，一半機率隨機 2 張牌變成石頭牌', ops: [['chance', 0.5, '含球的那隻好像笑了一下。', [['money', 6]], '踩錢的那隻瞪了你一眼。', [['enhanceRandom', 2, ['stone']]]]] },
    ] },
  { id: 'touchstone', name: '煉金術士的試金石', who: '袖口燒焦的煉金術士', build: 'stone',
    text: '「點石成金是真的，」他把一塊黑色的石頭推過來，「只是沒人告訴你，金子也可以點回石頭，而且那個方向比較便宜。」',
    choices: [
      { label: '點石成金', cost: 5, need: 'stone', hint: '最多 3 張石頭牌變成黃金牌', ops: [['stonesTo', 3, 'gold']] },
      { label: '點金成石', hint: '隨機 3 張牌變成石頭牌，獲得 $5', ops: [['enhanceRandom', 3, ['stone']], ['money', 5]] },
      { label: '不信這套', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'rockslide', name: '落石', who: '塌了一半的樓梯間', build: 'stone',
    text: '樓梯間的天花板塌了一塊，碎石把路堵了一半。保全在對講機裡喊：「先生小姐，那個不要撿——」',
    choices: [
      { label: '撿回去', hint: '牌組加入 4 張石頭牌', ops: [['addRandomCards', 4, 'stone']] },
      { label: '搬開找路', hint: '一半機率在石頭下找到 $8，一半機率砸到腳（下一個盲注目標 +10%）', ops: [['chance', 0.5, '石頭底下壓著一個皮夾。', [['money', 8]], '你抱著腳跳了半層樓。', [['targetMod', 'next', 1.1]]]] },
      { label: '繞遠路', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'stone_soup', name: '石頭湯', who: '攪著大鍋的流浪漢', build: 'stone',
    text: '流浪漢在逃生梯口架了一口鍋，鍋裡只有水。「石頭湯。就差一顆好石頭，再加一點點料，就是人間美味。」',
    choices: [
      { label: '丟一顆石頭進去', need: 'stone', hint: '移除 1 張石頭牌，最常打出的牌型 +2 級', ops: [['removeStones', 1, 0, true], ['levelMost', 2]] },
      { label: '出錢買料', cost: 3, hint: '這一關的手牌上限 +1', ops: [['floor', 'handSize', 1]] },
      { label: '只聞香', hint: '什麼都不做', ops: [] },
    ] },
  // --- 第二季：新流派與雙 Boss 的奇遇 ---
  { id: 'fireworks_stall', name: '煙火攤', who: '滿手燙疤的老闆', build: 'blast', s2: true,
    text: '「小心拿，這批的引線比較短。」老闆把一整箱紅紙筒推到你面前，自己退了三步。',
    choices: [
      { label: '買一箱', cost: 5, hint: '隨機 3 張牌變成炸藥牌', ops: [['enhanceRandom', 3, ['bomb']]] },
      { label: '幫他試放', hint: '隨機摧毀牌組 2 張牌，獲得 $8', ops: [['destroyRandom', 2], ['money', 8]] },
      { label: '退得比他更遠', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'battery_swap', name: '電池交換站', who: '螢光背心的站務員', build: 'charge', s2: true,
    text: '一整面牆的插槽像呼吸一樣閃著綠光。「空的給我，滿的給你。」他看了看你的手，「牌也可以。」',
    choices: [
      { label: '換三顆', cost: 5, hint: '隨機 3 張牌變成電池牌（各充好 3 格電）', ops: [['enhanceRandom', 3, ['battery']]] },
      { label: '借電用一下', hint: '這一關的手牌上限 +1，但 Boss 目標 +15%', ops: [['floor', 'handSize', 1], ['targetMod', 'boss', 1.15]] },
      { label: '不用了', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'twin_vendors', name: '買一送一', who: '穿同款圍裙的兩兄弟', build: 'twins', s2: true,
    text: '「買一送一。」「買一送一。」兩個人同時開口，又同時瞪了對方一眼。',
    choices: [
      { label: '買一送一', cost: 6, hint: '隨機 2 張牌變成雙生牌', ops: [['enhanceRandom', 2, ['twin']]] },
      { label: '猜哪個是哥哥', hint: '一半機率猜中：1 張牌變成雙生牌，再拿 $5', ops: [['chance', 0.5, '猜中了！', [['enhanceRandom', 1, ['twin']], ['money', 5]], '猜錯了。兩個人一起搖頭。', []]] },
      { label: '走開', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'midnight_grave', name: '夜半墓園', who: '提燈的守夜人', build: 'grave', s2: true,
    text: '塔裡怎麼會有墓園？守夜人聳聳肩：「輸掉的人總得埋在哪裡。要不要陪他們打一局？」',
    choices: [
      { label: '陪他們打一局', hint: '隨機 3 張牌變成亡魂牌，但下一個盲注目標 +20%', ops: [['enhanceRandom', 3, ['spirit']], ['targetMod', 'next', 1.2]] },
      { label: '上一炷香', cost: 5, need: 'cons', hint: '獲得 1 張隨機幻靈牌', ops: [['consumable', 'spectral', 1]] },
      { label: '鞠躬離開', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'whats_your_sign', name: '你什麼星座？', who: '吧台另一頭的女人', build: 'zodiac', s2: true,
    text: '「先別說，讓我猜。」她把橄欖從酒杯裡撈出來，盯著你看了三秒，「你這種人，我一看就知道。」',
    choices: [
      { label: '讓她慢慢猜', need: 'cons', hint: '獲得最多 2 張隨機星座牌（須有空位）', ops: [['consumable', 'sign', 2]] },
      { label: '賭她猜錯', cost: 5, hint: '一半機率她猜錯：拿 $15；不然就被她說中', ops: [['chance', 0.5, '猜錯了！她笑著把錢推過來。', [['money', 15]], '一次就中。「你們這個星座的都愛賭。」', []]] },
      { label: '說你不信這套', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'two_invitations', name: '兩張請帖', who: '送信的小丑', build: 'hunt', s2: true, min: 3, when: (run) => run.canDuoUp(),
    text: '兩張請帖，同一個時間，同一張桌子。「他們都想先跟你打。」信差攤手，「不然……一起？」',
    choices: [
      { label: '那就一起', need: 'solo', hint: '這一關的 Boss 變成雙 Boss；立刻獲得 1 張稀有小丑牌', ops: [['duoUp'], ['joker', 'rare']] },
      { label: '回絕這一張', need: 'bossSwap', cost: 3, hint: '換掉這一關的 Boss', ops: [['rerollBoss']] },
      { label: '都退回去', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'peacemaker', name: '樓梯間的爭吵', who: '兩個吵得面紅耳赤的人影', build: 'hunt', s2: true, min: 5, w: 3, when: (run) => !!run.anteBlinds[2]?.boss2 && !run.anteBlinds[2].boss.special,
    text: '還沒輪到你，這一關的兩個 Boss 自己先吵起來了。你只要輕輕推一把……',
    choices: [
      { label: '推一把', cost: 8, need: 'duo', hint: '其中一個 Boss 氣得走了（隨機），賞金不變', ops: [['duoSplit']] },
      { label: '賣爆米花', hint: '獲得 $7，但他們吵出了默契：Boss 目標 +10%', ops: [['money', 7], ['targetMod', 'boss', 1.1]] },
      { label: '假裝沒看見', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'cloud_fisher', name: '雲上的釣客', who: '坐在欄杆外的老人', s2: true, min: 13, w: 2,
    text: '「釣什麼？」「釣掉下去的東西。」他提起竿子，鉤上掛著一張濕漉漉的牌。',
    choices: [
      { label: '跟他買下來', cost: 12, need: 'joker', hint: '獲得 1 張隨機稀有小丑牌', ops: [['joker', 'rare']] },
      { label: '借竿子試試', hint: '一半機率釣到 1 張星座牌和 1 張幻靈牌（須有空位），不然就被扯走 $6', ops: [['chance', 0.5, '有東西上鉤了！', [['consumable', 'sign', 1], ['consumable', 'spectral', 1]], '線斷了。', [['loseMoney', 6]]]] },
      { label: '陪他看雲', hint: '什麼都不做', ops: [] },
    ] },
  { id: 'wish_mine', name: '願望礦坑', who: '頭燈一閃一閃的礦工', s2: true, min: 17, w: 2,
    text: '他用指節敲敲岩壁，裡頭傳來很小聲的「拜託拜託」。「沒有人來領的願望，挖到就是你的。」',
    choices: [
      { label: '往亮的地方挖', hint: '隨機 4 張牌獲得版本（閃卡／全息／多彩），但這一關每回合 −1 次棄牌', ops: [['editionCard', 4], ['floor', 'discards', -1]] },
      { label: '付工錢請他挖', cost: 15, hint: '最常打出的牌型 +3 級', ops: [['levelMost', 3]] },
      { label: '把自己的也放回去', hint: '什麼都不做', ops: [] },
    ] },
];
export const EVENT_MAP = Object.fromEntries(EVENTS.map((e) => [e.id, e]));

// ===== Builds: the play styles a run can be built around =====
// core = Jokers that define the style, support = Jokers that feed it. Used by the build guide,
// the Joker codex filter and the shop's "fits your build" hint.
export const BUILDS = [
  { id: 'discard', name: '棄牌流', color: '#0ea5e9', how: '把棄牌當成資源：棄掉的牌會養大籌碼、倍率，甚至直接換成錢。', legend: 'phoenix',
    core: ['castle', 'trading', 'hit_road', 'mail', 'faceless', 'burnt', 'merry_andy', 'gravekeeper', 'paper_crane'], support: ['drunkard', 'banner', 'mystic'], tip: '紅色牌組、第 2 關「招待一輪」、第 10 關「鍋爐餘熱」都會多給棄牌的甜頭。' },
  { id: 'held', name: '手牌流', color: '#8b5cf6', how: '好牌不打出去，留在手裡發動：K、Q 和鋼鐵牌握得越多越痛。', legend: 'octo_dealer',
    core: ['shoot_moon', 'mime', 'blackboard', 'troubadour', 'turtle_bean', 'lantern', 'curtain_call', 'compass'], support: ['baron', 'raised_fist', 'steel_joker', 'juggler', 'boomerang', 'cuckoo'], tip: '用戰車把牌變成鋼鐵牌，再靠默劇演員讓每張留手牌多發動一次。' },
  { id: 'economy', name: '經濟流', color: '#f5c23b', how: '先把錢滾大，再讓存款本身變成倍率與籌碼。', legend: 'alchemist',
    core: ['bootstraps', 'to_moon', 'rocket', 'golden_ticket', 'cloud9', 'delayed', 'bounty', 'pinata', 'chain_letter', 'loan_shark', 'nesting_doll'], support: ['golden', 'bull', 'egg', 'midas', 'piggy', 'vending', 'lottery'], tip: '黃色牌組算利息時，永遠多算金滿的 $10 本金；第 5 關「貴賓禮遇」利息上限再 +$5。' },
  { id: 'sculpt', name: '改牌流', color: '#14b8a6', how: '把牌組當黏土：刪牌、加牌、打碎玻璃牌，每一次改動都會留下永久加成。', legend: 'kaleidoscope',
    core: ['erosion', 'glass_joker', 'hologram', 'dna', 'certificate', 'drivers', 'sculptor', 'cuckoo', 'butterfly', 'vampire'], support: ['marble', 'stone_joker', 'hiker', 'trading'], tip: '倒吊人、獻祭與「當鋪的小窗」奇遇負責刪牌；採石工和補充包負責加牌。' },
  { id: 'suits', name: '花色流', color: '#ef4444', how: '不湊牌型，湊花色：指定花色的每張牌都是乘法。', legend: 'prism',
    core: ['flower_pot', 'ancient', 'seeing_double', 'splash', 'arrowhead', 'onyx', 'rough_gem', 'idol', 'chameleon', 'yinyang', 'odd_one'], support: ['greedy', 'lusty', 'wrathful', 'gluttonous', 'tribe', 'bloodstone', 'lantern', 'compass'], tip: '萬能牌可以當任何花色，四色花盆和雙重視界都吃得到。' },
  { id: 'trade', name: '買賣流', color: '#f97316', how: '商店就是戰場：賣掉的牌變成倍率，留著的牌越放越值錢。', legend: 'gavel',
    core: ['campfire', 'swashbuckler', 'gift_card', 'flash', 'pawn_ticket', 'piggy', 'last_will', 'gacha', 'hydra', 'stock'], support: ['egg', 'riffraff', 'cartomancer', 'luchador'], tip: '牌陣師和烏合之眾每回合送來可以賣的牌；第 9 關「高價收購」每張再多賣 $3。' },
  { id: 'roster', name: '陣容流', color: '#ec4899', how: '重點不是哪一張小丑，而是小丑欄本身：留空、塞滿、或互相複製。', legend: 'janus',
    core: ['stencil', 'baseball', 'riffraff', 'reflection', 'time_capsule', 'shapeshifter', 'parasite'], support: ['abstract', 'blueprint', 'brainstorm', 'gacha', 'understudy', 'hydra'], tip: '留白要空位，抽象派和球員卡要滿場——兩條路只能選一條。' },
  { id: 'luck', name: '幸運流', color: '#22c55e', how: '把機率變成必然：先把中獎率翻倍，再讓每次中獎都留下永久倍率。', legend: 'clover',
    core: ['dice', 'lucky_cat', 'bloodstone', 'space', 'roulette', 'black_cat', 'boomerang', 'jack_box', 'gambler_fallacy', 'lottery'], support: ['business', 'eight_ball', 'reserved', 'hallucination', 'hack', 'dusk'], tip: '魔術師可以把牌變成幸運牌；重新觸發的小丑會讓幸運牌多抽幾次獎。' },
  { id: 'numbers', name: '數字牌流', color: '#3b82f6', how: '完全不靠人頭牌：小牌重複觸發、慢慢養大，越打越厚。', legend: 'gougu',
    core: ['ride_bus', 'wee', 'square', 'beehive', 'blackjack', 'stamp_album', 'magnifier'], support: ['hack', 'fibonacci', 'even_steven', 'odd_todd', 'walkie', 'scholar', 'topple', 'disco', 'staircase', 'butterfly'], tip: '無面牌組沒有 J、Q、K，搭便車永遠不會歸零；食人花 Boss 也拿你沒辦法。' },
  { id: 'gamble', name: '豪賭流', color: '#a855f7', how: '放棄安全感換取爆發：跳過盲注、縮小手牌、把一切押在最後一手。', legend: 'all_in',
    core: ['throwback', 'stuntman', 'tour_guide', 'mr_bones', 'hot_potato', 'tightrope'], support: ['acrobat', 'dusk', 'burglar', 'half'], tip: '跳過盲注拿不到商店，但懷舊的倍率整局都在；第 8 關「孤注一擲」再補 ×1.5。' },
  { id: 'hunt', name: '獵魔流', color: '#b45309', how: '專門對付 Boss：抓破綻領賞、縮小 Boss 的目標，每打倒一個都變得更強。', legend: 'ringmaster',
    core: ['detective', 'umbrella', 'lighthouse', 'trophy', 'understudy', 'sow_discord', 'two_birds'], support: ['matador', 'bounty', 'tamer', 'luchador'], tip: '每個 Boss 都有破綻（看說明裡的「破綻」那一行）；偵探每抓到一次就永久變強。'},
  { id: 'faces', name: '人頭牌流', color: '#e11d48', how: 'J、Q、K 就是你的員工：打出去領薪水，留在手上也有錢拿。', legend: 'royal_pair',
    core: ['business', 'reserved', 'court'], support: ['scary_face', 'smiley', 'photograph', 'sock', 'midas', 'baron', 'shoot_moon', 'abacus', 'disco'], tip: '點金面具把人頭牌變黃金牌，再配金獎券，一張 K 打出去就是好幾塊錢。' },
  { id: 'arcana', name: '秘術流', color: '#7c3aed', how: '讓塔羅牌和星球牌源源不絕：邊打邊生牌，用掉的每一張都算數。', legend: 'grimoire',
    core: ['eight_ball', 'satellite', 'vagabond', 'hallucination', 'superposition', 'seance', 'sixth_sense', 'candle', 'vending', 'prophet'], support: ['fortune_teller', 'constellation', 'cartomancer', 'supernova'], tip: '魔術牌組和星雲牌組開局就多一格消耗牌欄位；流浪漢要你把錢花到剩 $4 以下。' },
  { id: 'tempo', name: '節奏流', color: '#0d9488', how: '算好手數再出手：有的牌每幾手爆發一次，有的只陪你打十手。', legend: 'pocket_watch',
    core: ['loyalty', 'selzer', 'trousers', 'regular', 'beat', 'snowball', 'echo_chamber', 'jenga', 'yo_yo'], support: ['card_sharp', 'obelisk', 'runner', 'acrobat', 'ice_cream', 'popcorn', 'sprout', 'black_cat', 'sundial', 'chain_letter'], tip: '藍色牌組每回合多一手，集點卡轉得更快；氣泡水配重新觸發的小丑牌最划算。' },
  { id: 'hands', name: '牌型流', color: '#64748b', how: '認定一種牌型打到底：同一種牌型的籌碼、倍率和乘法小丑可以一路疊上去。', legend: 'one_sword',
    core: ['wily', 'clever', 'devious', 'todo', 'topple', 'magnet', 'staircase', 'symphony', 'ladder'], support: ['jolly', 'zany', 'mad', 'crazy', 'droll', 'sly', 'crafty', 'duo', 'trio', 'family', 'order', 'tribe', 'supernova', 'prophet'], tip: '用星球牌把那一種牌型升級，再配備用長褲或超新星，同一手牌越打越重。' },
  { id: 'stone', name: '石頭流', color: '#78716c', how: '把牌一張張變成石頭：沒有點數、沒有花色，但打出去一定計分——再讓石頭自己長出倍率。', legend: 'spirit_stone',
    core: ['marble', 'stone_joker', 'fossil', 'pet_rock', 'golem', 'moai', 'stonehenge', 'geode', 'skipping_stone', 'sisyphus'], support: ['hiker', 'mime', 'dice', 'dna', 'juggler'], tip: '岩石牌組開局就有 4 張石頭牌，高塔塔羅牌也能把任何一張牌變成石頭牌。打出去的走石魔像和打水漂，留在手上的走摩艾和默劇演員；有了巨石陣，五張石頭就是五條。' },
  { id: 'blast', name: '爆破流', color: '#ea580c', how: '讓牌炸掉：炸藥牌一次給你 ×3，然後化成灰——每一張灰都讓下一次爆炸更大。', legend: 'big_bang',
    core: ['powder_keg', 'defuser', 'chain_blast', 'pyrotechnist', 'scavenger', 'slow_match'], support: ['erosion', 'glass_joker', 'trading', 'dusk', 'selzer', 'sixth_sense'], tip: '白羊座能把牌變成炸藥牌；蓋上黑蠟封再炸，還會掉出幻靈牌。牌組會越炸越薄，記得留幾張能湊牌型的。牌組裡有炸藥牌之後，拆彈專家、連環爆、慢燃引線才會上架；選火藥牌組的話，一開始就會。' },
  { id: 'charge', name: '蓄電流', color: '#06b6d4', how: '忍耐的流派：電池牌留在手上越久越亮，等 Boss 來了再一次放光。', legend: 'perpetual',
    core: ['charger', 'dynamo', 'solar_panel', 'tesla_coil', 'power_strip', 'electric_eel'], support: ['mime', 'juggler', 'troubadour', 'turtle_bean', 'boomerang', 'drunkard'], tip: '電量會跨回合保留，每回合開始還會自己多 1 格：小盲注慢慢充，Boss 那一手再打。水瓶座做出來的電池先附 2 格電。電池牌組的「放電」可以和電池牌用在同一手。牌組裡有了第一張電池牌（水瓶座、電鰻、奇遇都能給），這一派其他的小丑牌才會上架。' },
  { id: 'twins', name: '雙生流', color: '#d946ef', how: '用最少的牌打出最大的牌型：一張雙生牌就是對子，兩張就是四條。', legend: 'bunshin',
    core: ['gemini', 'twin_studio', 'seesaw', 'minimalist', 'bulk_buy'], support: ['half', 'duo', 'trio', 'family', 'dna', 'card_sharp', 'photograph', 'chad'], tip: '照相館每回合第一手打 2 張，就多 1 張雙生牌；雙子座也能直接做一張；死神塔羅牌可以把雙生牌再複製一張。用成雙牌組的「對鏡」照一張雙生牌，兩張就是四條。' },
  { id: 'grave', name: '墓園流', color: '#4f46e5', how: '棄牌堆也是你的地盤：送下去的亡魂不會安靜，每一張都在替你加倍。', legend: 'charon',
    core: ['tombstone', 'soul_banner', 'raven', 'gravedigger', 'wisp', 'meng_po'], support: ['gravekeeper', 'merry_andy', 'drunkard', 'castle', 'hit_road', 'paper_crane'], tip: '天蠍座和招魂幡都能做出亡魂牌。先棄牌再出牌：亡魂牌要躺進棄牌堆才有用。沒有棄牌的 Boss 會很難受，先把亡魂牌打出去也算。九命牌組的小九能把好牌再叼回來用一次。' },
  { id: 'zodiac', name: '占星流', color: '#818cf8', how: '星星都排好了，就等你翻開：每用一張星座牌就點亮星盤上的一格，同一象的三個星座連成大三角，就拿一份永久獎勵。', legend: 'ophiuchus',
    core: ['zodiac_wheel', 'one_star', 'pocket_scope', 'orion_belt', 'southern_cross'], support: ['constellation', 'candle', 'hallucination', 'trio', 'family', 'gift_card', 'zany'], tip: '星座補充包、商店貨架、綠蠟封都會出現星座牌。火、土、風、水四象各有三個星座，各能連成一次大三角；雙魚座會變成你上一張用過的，留給想再用一次的那張。' },
];
export const BUILD_MAP = Object.fromEntries(BUILDS.map((b) => [b.id, b]));
// Joker id -> builds it belongs to (core first).
export const JOKER_BUILDS = (() => {
  const m = {};
  for (const b of BUILDS) for (const id of b.core) (m[id] = m[id] || []).push(b.id);
  for (const b of BUILDS) if (b.legend) (m[b.legend] = m[b.legend] || []).push(b.id);
  for (const b of BUILDS) for (const id of b.support) if (!(m[id] || []).includes(b.id)) (m[id] = m[id] || []).push(b.id);
  return m;
})();

// Hand types the Seamstress can measure and the Psychic can foretell (all reachable with five cards).
export const BOSS_CALL_HANDS = ['pair', 'two_pair', 'three_of_a_kind', 'straight', 'flush'];
export const BOSS_PROPHECY_HANDS = ['three_of_a_kind', 'straight', 'flush'];
