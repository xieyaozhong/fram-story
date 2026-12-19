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

export const DECKS = [
  { id: 'red', name: '紅色牌組', color: '#fe5f55', icon: '♠', desc: '每回合額外獲得 <span class="kw-m">+1 次棄牌</span>，更輕鬆湊出大牌型。' },
  { id: 'blue', name: '藍色牌組', color: '#009dff', icon: '♥', desc: '每回合額外獲得 <span class="kw-c">+1 次出牌</span>，容錯高且每回合多領利息。' },
  { id: 'yellow', name: '黃色牌組', color: '#f5c23b', icon: '♦', desc: '開局額外獲得 <span class="kw-g">+$10</span>，前期就能吃滿利息與狂買小丑。' },
  { id: 'checkered', name: '方格牌組', color: '#9b5de5', icon: '♣', desc: '開局 52 張僅由 <span class="kw-o">黑桃 ♠ 與紅心 ♥</span> 各 26 張組成，同花流最爽！' },
];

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

// Base Small Blind score for Ante 1..8 (Endless scales exponentially beyond 8)
export const ANTE_BASE = [0, 300, 800, 2000, 5000, 11000, 20000, 35000, 50000];
export function getAnteBase(ante) {
  if (ante <= 8) return ANTE_BASE[ante] || 300;
  const extra = ante - 8;
  return Math.round(50000 * Math.pow(2.4 + extra * 0.45, extra) / 1000) * 1000;
}

export const ENHANCEMENTS = {
  bonus: { id: 'bonus', name: '獎勵牌', desc: '計分時額外 <span class="kw-c">+30 籌碼</span>' },
  mult:  { id: 'mult',  name: '倍率牌', desc: '計分時額外 <span class="kw-m">+4 倍率</span>' },
  wild:  { id: 'wild',  name: '萬能牌', desc: '可視為 <span class="kw-p">任意花色</span>' },
  glass: { id: 'glass', name: '玻璃牌', desc: '計分時 <span class="kw-x">×2 倍率</span>，有 1/4 機率碎裂摧毀' },
  steel: { id: 'steel', name: '鋼鐵牌', desc: '留在手中時給予 <span class="kw-x">×1.5 倍率</span>' },
  gold:  { id: 'gold',  name: '黃金牌', desc: '回合結束留在手中獲得 <span class="kw-g">+$3</span>' },
  lucky: { id: 'lucky', name: '幸運牌', desc: '1/5 機率 <span class="kw-m">+20 倍率</span>，1/15 機率 <span class="kw-g">+$20</span>' },
};

export const EDITIONS = {
  foil: { id: 'foil', name: '閃卡', color: '#0284c7', desc: '<span class="kw-c">+50 籌碼</span>' },
  holo: { id: 'holo', name: '全息', color: '#db2777', desc: '<span class="kw-m">+10 倍率</span>' },
  poly: { id: 'poly', name: '多彩', color: '#7c3aed', desc: '<span class="kw-x">×1.5 倍率</span>' },
};

export const SEALS = {
  red:    { id: 'red',    name: '紅蠟封', sym: '↻', desc: '此牌額外 <span class="kw-o">重新觸發 1 次</span>' },
  blue:   { id: 'blue',   name: '藍蠟封', sym: '★', desc: '過關時留在手中會生成最後打出牌型的星球牌' },
  gold:   { id: 'gold',   name: '金蠟封', sym: '$', desc: '計分時獲得 <span class="kw-g">+$3</span>' },
  purple: { id: 'purple', name: '紫蠟封', sym: '✦', desc: '被棄牌時生成 1 張隨機塔羅牌' },
};

export const BOSS_BLINDS = [
  { id: 'hook',    name: '勾爪',   mult: 2, color: '#a84a2a', desc: '每次出牌後隨機棄掉 2 張手牌' },
  { id: 'water',   name: '水牢',   mult: 2, color: '#2b7a9b', desc: '本回合開局 0 次棄牌' },
  { id: 'needle',  name: '針尖',   mult: 1, color: '#3b6e4c', desc: '本回合僅能出 1 次牌（目標降為 1×）' },
  { id: 'wall',    name: '高牆',   mult: 4, color: '#6b4c9a', desc: '超厚目標分數（4× 基準）' },
  { id: 'club',    name: '梅花棒', mult: 2, color: '#2d6a4f', desc: '所有梅花 ♣ 牌失效' },
  { id: 'goad',    name: '黑桃刺', mult: 2, color: '#374151', desc: '所有黑桃 ♠ 牌失效' },
  { id: 'head',    name: '紅心鎖', mult: 2, color: '#b91c1c', desc: '所有紅心 ♥ 牌失效' },
  { id: 'window',  name: '方塊窗', mult: 2, color: '#c2410c', desc: '所有方塊 ♦ 牌失效' },
  { id: 'eye',     name: '靈視眼', mult: 2, color: '#4338ca', desc: '本回合不可重複打出相同牌型' },
  { id: 'plant',   name: '食人花', mult: 2, color: '#4d7c0f', desc: '所有人頭牌（J、Q、K）失效' },
  { id: 'heart',   name: '緋紅之心', mult: 2, color: '#9f1239', finisher: true, desc: '終局 Boss：每次出牌隨機停用 1 張小丑牌' },
];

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
};

// 32 original-art synergistic Jokers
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
  { id: 'constellation', name: '星座圖', rarity: 'uncommon', cost: 6, bg: '#0f172a', ac: '#38bdf8', ac2: '#fde047', dark: true, init: { xmult: 1 }, desc: (j) => `每用 1 張星球牌 <span class="kw-x">+×0.15</span>（目前 <span class="kw-x">×${(j.state?.xmult ?? 1).toFixed(2)}</span>）` },
  { id: 'steel_joker', name: '鋼鐵小丑', rarity: 'uncommon', cost: 7, bg: '#cbd5e1', ac: '#334155', ac2: '#009dff', desc: (_, run) => { const n = run ? run.deck.filter(c => c.enh === 'steel').length : 0; return `牌組中每張鋼鐵牌 <span class="kw-x">+×0.2</span>（目前 <span class="kw-x">×${(1 + n * 0.2).toFixed(1)}</span>）`; } },
  { id: 'four_fingers',name: '四指怪傑', rarity: 'uncommon', cost: 7, bg: '#ffedd5', ac: '#9a3412', ac2: '#f59e0b', desc: () => '<span class="kw-o">同花</span> 與 <span class="kw-o">順子</span> 只需 <span class="kw-o">4 張牌</span> 即可組成' },
  { id: 'baron',       name: '赤紅男爵', rarity: 'rare',     cost: 8, bg: '#450a0a', ac: '#f5c23b', ac2: '#ef4444', dark: true, desc: () => '每張留在手中的 <span class="kw-o">K</span> 給予 <span class="kw-x">×1.5 倍率</span>' },
  { id: 'duo',         name: '二重奏',   rarity: 'rare',     cost: 8, bg: '#fef2f2', ac: '#dc2626', ac2: '#2563eb', desc: () => '若牌型包含 <span class="kw-o">對子</span>，<span class="kw-x">×2 倍率</span>' },
  { id: 'tribe',       name: '同花部落', rarity: 'rare',     cost: 8, bg: '#ecfdf5', ac: '#059669', ac2: '#f59e0b', desc: () => '若牌型包含 <span class="kw-o">同花</span>，<span class="kw-x">×2 倍率</span>' },
  { id: 'blueprint',   name: '大師藍圖', rarity: 'rare',     cost: 10, bg: '#0c4a6e', ac: '#38bdf8', ac2: '#ffffff', dark: true, desc: () => '複製 <span class="kw-c">右側相鄰小丑牌</span> 的能力' },
];
export const JOKER_MAP = Object.fromEntries(JOKERS.map(j => [j.id, j]));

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
];
export const TAROT_MAP = Object.fromEntries(TAROTS.map(t => [t.id, t]));

export const VOUCHERS = [
  { id: 'overstock',  name: '超量庫存', cost: 10, color: '#2563eb', desc: '商店主欄位永久 <span class="kw-o">+1 格</span>' },
  { id: 'clearance',  name: '清倉拍賣', cost: 10, color: '#16a34a', desc: '商店所有商品與補充包永久 <span class="kw-g">75 折</span>' },
  { id: 'seed_money', name: '種子資金', cost: 10, color: '#ca8a04', desc: '每回合金幣利息上限提升至 <span class="kw-g">$10</span>' },
  { id: 'grabber',    name: '黃金抓手', cost: 10, color: '#0284c7', desc: '每回合永久 <span class="kw-c">+1 次出牌</span>' },
  { id: 'wasteful',   name: '豪邁棄牌', cost: 10, color: '#dc2626', desc: '每回合永久 <span class="kw-m">+1 次棄牌</span>' },
  { id: 'paint_brush',name: '魔力畫筆', cost: 10, color: '#9333ea', desc: '手牌上限永久 <span class="kw-o">+1 張</span>' },
  { id: 'crystal_ball', name: '水晶球', cost: 10, color: '#7c3aed', desc: '消耗牌欄位永久 <span class="kw-p">+1 格</span>' },
  { id: 'reroll_surplus', name: '重抽折價', cost: 10, color: '#0d9488', desc: '商店重抽基礎費用 <span class="kw-g">-$2</span>' },
];
export const VOUCHER_MAP = Object.fromEntries(VOUCHERS.map(v => [v.id, v]));

export const PACKS = [
  { id: 'arcana',    name: '秘術補充包', cost: 4, kind: 'tarot',  count: 3, choose: 1, color: '#7c3aed', desc: '從 3 張 <span class="kw-p">塔羅牌</span> 中挑選 1 張立即使用' },
  { id: 'celestial', name: '天體補充包', cost: 4, kind: 'planet', count: 3, choose: 1, color: '#0284c7', desc: '從 3 張 <span class="kw-c">星球牌</span> 中挑選 1 張立即使用' },
  { id: 'buffoon',   name: '丑角補充包', cost: 4, kind: 'joker',  count: 2, choose: 1, color: '#ea580c', desc: '從 2 張 <span class="kw-o">小丑牌</span> 中挑選 1 張加入牌區' },
  { id: 'standard',  name: '標準補充包', cost: 4, kind: 'card',   count: 3, choose: 1, color: '#dc2626', desc: '從 3 張強化撲克牌中挑選 1 張加入牌組' },
  { id: 'jumbo_arc', name: '巨型秘術包', cost: 6, kind: 'tarot',  count: 5, choose: 1, color: '#6d28d9', desc: '從 5 張 <span class="kw-p">塔羅牌</span> 中挑選 1 張立即使用' },
  { id: 'mega_cel',  name: '超級天體包', cost: 8, kind: 'planet', count: 5, choose: 2, color: '#0369a1', desc: '從 5 張 <span class="kw-c">星球牌</span> 中挑選 <span class="kw-o">2 張</span> 立即使用' },
];
export const PACK_MAP = Object.fromEntries(PACKS.map(p => [p.id, p]));
