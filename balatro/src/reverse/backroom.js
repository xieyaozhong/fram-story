// 後場: what is on the shelves between two guests, and what everything on them does for the dealer.
// Names and pictures are the main game's, so nobody has to learn them twice; the effects are the dealer's own.
// Pure data plus a few dice. game.js carries it all out.
import { SUITS, RANKS, HANDS, PLANETS } from '../data.js';
import { KIT, KIT_MAP, KIT_EDS, RARITY, maxStars } from './kit.js';

export const pickOf = (a) => a[Math.floor(Math.random() * a.length)];
export function lot(list, w = (x) => x.w ?? 1) { // one of a list, some likelier than others
  let r = Math.random() * list.reduce((n, x) => n + w(x), 0);
  for (const x of list) { r -= w(x); if (r <= 0) return x; }
  return list[list.length - 1];
}
export const shuffled = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

// ===== Money =====
export const START_CHIPS = 13, PAY = 5, VIP_PAY = 9, INTEREST = 5, INTEREST_CAP = 5, FALL_PAY = 3, ROUT_PAY = 2;
export const REROLL = 2;                      // three other cards, please; one more each time
export const SHELF = 3, PACKS_OUT = 2, TICKET_COST = 10;
export const GIFT_SKIP = 6;                   // for leaving what a special guest left behind
export const sellOf = (c) => Math.max(1, Math.floor((RARITY[KIT_MAP[c.id].r].cost * c.lv + (KIT_EDS[c.ed]?.cost || 0)) / 2)) + (KIT_MAP[c.id].id === 'piggy' ? KIT_MAP.piggy.v[c.lv - 1] * (c.n || 0) : 0);

// ===== 優惠券: one to an act, for the rest of the night =====
export const TICKETS = [
  { id: 'overstock', name: '超量庫存', desc: '貨架上多 1 張莊家牌。' },
  { id: 'clearance', name: '清倉拍賣', desc: '後場的東西全部 75 折。' },
  { id: 'seed_money', name: '種子資金', desc: '利息的上限從 5 枚變成 10 枚。' },
  { id: 'reroll_surplus', name: '重抽折價', desc: '換一批便宜 2 枚。' },
  { id: 'vip_card', name: '貴賓卡', desc: '稀有和傳說莊家牌的出現機率加倍。' },
  { id: 'neon_sign', name: '霓虹招牌', desc: '莊家牌帶有閃卡、全息、多彩、負片的機率 ×3。' },
  { id: 'big_pack', name: '加量包', desc: '每個補充包都多 1 張可以挑。' },
  { id: 'free_pack', name: '試吃券', desc: '每一幕第一次進後場，補充包都免費。' },
  { id: 'gift_threshold', name: '滿額贈', desc: '在後場每花滿 12 枚，你最常打的牌型就升 1 級。' },
  { id: 'window_shopping', name: '櫥窗購物', desc: '在後場一枚都沒花就離開，拿 5 枚黑籌碼。' },
  { id: 'staff_door', name: '員工通道', desc: '首領倒下之後，也可以逛一次後場。' },
  { id: 'grabber', name: '黃金抓手', desc: '你每一場多 1 次出牌。' },
  { id: 'wasteful', name: '豪邁棄牌', desc: '你每一場多 1 次棄牌。' },
  { id: 'paint_brush', name: '魔力畫筆', desc: '你的手牌上限 +1。' },
  { id: 'welcome', name: '迎賓牌', desc: '你每一場開局多發 3 張牌。' },
  { id: 'opening_night', name: '首演之夜', desc: '你每一場的第一手，倍率 ×1.5。' },
  { id: 'overtime', name: '延長賽', desc: '打完最後一手還落後的話，加時 1 手（每一幕 1 次）。' },
  { id: 'crystal_ball', name: '水晶球', desc: '水晶球每位多看 2 次，暗手上限 +2，每位再多拿 1 張暗手。' },
  { id: 'informant', name: '內線電話', desc: '奇遇的上鉤率 +15%；被看穿的奇遇會退回籌碼、回到你手上。' },
  { id: 'recast', name: '換角通知', desc: '每一幕可以免費換掉貴客的本事 1 次。' },
  { id: 'observatory', name: '觀星台', desc: '每一幕開始時，你最常打的牌型升 2 級。' },
  { id: 'workshop', name: '強化工坊', desc: '每一幕開始時，牌靴裡隨機 4 張牌加上增強。' },
  { id: 'refill', name: '再來一張', desc: '使出的暗手有 1/3 機率留在手上。' },
  { id: 'blank', name: '空白券', desc: '現在什麼都沒有。再趕走 2 位貴客，莊家牌的位子 +1。' },
];
export const TICKET_MAP = Object.fromEntries(TICKETS.map((t) => [t.id, t]));
export const GIFT_EVERY = 12;

// ===== What comes out of a pack =====
// pick: how many cards of the shoe it wants (of the eight on the table), [least, most]. The rest works by itself.
const enh = (id, name, n, what, w = 1) => ({ id, name, w, pick: [1, n], enh: what });
export const TAROTS = [
  enh('magician', '魔術師', 2, 'lucky'), enh('empress', '皇后', 2, 'mult'), enh('lovers', '戀人', 1, 'wild', 0.8), enh('chariot', '戰車', 1, 'steel'), enh('justice', '正義', 1, 'glass'), enh('devil', '惡魔', 1, 'gold'),
  { id: 'hierophant', name: '教皇', pick: [1, 1], stamp: true, desc: '替 1 張牌蓋上隨機的蠟封。' },
  { id: 'strength', name: '力量', pick: [1, 2], desc: '最多 2 張牌，點數 +1（K 變 A，A 變 2）。' },
  { id: 'hanged', name: '倒吊人', pick: [1, 2], w: 1.2, desc: '最多 2 張牌，永遠離開牌靴。' },
  { id: 'death', name: '死神', pick: [2, 2], w: 1.2, desc: '選 2 張：先選的那張，變成後選那張的複製品。' },
  { id: 'star', name: '星星', pick: [1, 3], suit: 'D', w: 0.7 }, { id: 'moon', name: '月亮', pick: [1, 3], suit: 'C', w: 0.7 }, { id: 'sun', name: '太陽', pick: [1, 3], suit: 'H', w: 0.7 }, { id: 'world', name: '世界', pick: [1, 3], suit: 'S', w: 0.7 },
  { id: 'emperor', name: '皇帝', desc: '拿 2 張暗手。' },
  { id: 'priestess', name: '女祭司', desc: '隨機 2 種牌型各升 1 級。' },
  { id: 'hermit', name: '隱士', desc: '黑籌碼翻倍（最多多拿 10 枚）。' },
  { id: 'temperance', name: '節制', desc: '拿到所有莊家牌賣價加起來的黑籌碼（最多 15 枚）。' },
  { id: 'wheel', name: '命運之輪', desc: '1/2 機率替 1 張莊家牌加上閃卡、全息或多彩。', need: 'plainKit' },
  { id: 'judgement', name: '審判', desc: '拿 1 張隨機的莊家牌。', need: 'room' },
  { id: 'tower', name: '高塔', desc: '下一位挑戰者上樓時，最強的小丑牌先摔壞 1 張。' },
  { id: 'fool', name: '愚者', desc: '再用一次今晚上一張用過的星球牌。', need: 'planet' },
];
const SEAL = { talisman: 'gold', deja_vu: 'red', trance: 'blue', medium: 'purple' };
export const SPECTRALS = [
  { id: 'talisman', name: '金印', pick: [1, 1], seal: SEAL.talisman }, { id: 'deja_vu', name: '既視感', pick: [1, 1], seal: SEAL.deja_vu }, { id: 'trance', name: '入神', pick: [1, 1], seal: SEAL.trance }, { id: 'medium', name: '靈媒', pick: [1, 1], seal: SEAL.medium },
  { id: 'cryptid', name: '分身', pick: [1, 1], desc: '在牌靴裡多放 2 張一模一樣的牌。' },
  { id: 'aura', name: '靈光', desc: '隨機替 1 張莊家牌加上閃卡、全息或多彩。', need: 'plainKit' },
  { id: 'familiar', name: '使魔', desc: '桌上隨機 1 張牌離開牌靴，換來 3 張有增強的人頭牌。' },
  { id: 'grim', name: '冥契', desc: '桌上隨機 1 張牌離開牌靴，換來 2 張有增強的 A。' },
  { id: 'sigil', name: '咒印', desc: '桌上 8 張牌全部變成同一種隨機花色。' },
  { id: 'immolate', name: '獻祭', desc: '桌上隨機 5 張牌離開牌靴，拿 12 枚黑籌碼。' },
  { id: 'wraith', name: '幽魂', desc: '拿 1 張稀有莊家牌，但黑籌碼歸零。', need: 'room' },
  { id: 'ectoplasm', name: '靈質', desc: '隨機 1 張莊家牌變成負片（不佔位子），但你的手牌上限 −1。', need: 'plainKit' },
  { id: 'hex', name: '妖術', desc: '隨機 1 張莊家牌變成多彩（×1.2），其他莊家牌全部消失。', need: 'plainKit', w: 0.6 },
  { id: 'black_hole', name: '黑洞', desc: '所有牌型各升 1 級。', w: 0.5 },
  { id: 'soul', name: '靈魂', desc: '拿 1 張傳說莊家牌。', need: 'room', w: 0.16 },
];
export const STARS_OUT = PLANETS.filter((p) => !p.secret).map((p) => ({ id: p.id, name: p.name, hand: p.hand }));
export const STAR_MAP = Object.fromEntries(STARS_OUT.map((p) => [p.id, p]));
export const TAROT_MAP = Object.fromEntries(TAROTS.map((t) => [t.id, t])), SPECTRAL_MAP = Object.fromEntries(SPECTRALS.map((t) => [t.id, t]));

export const PACKS = [
  { id: 'arcana', name: '秘術補充包', cost: 4, kind: 'tarot', show: 3, take: 1, w: 4, desc: '從 3 張塔羅牌裡挑 1 張，馬上用在牌靴上。' },
  { id: 'jumbo_arc', name: '巨型秘術包', cost: 6, kind: 'tarot', show: 5, take: 1, w: 2, desc: '從 5 張塔羅牌裡挑 1 張，馬上用在牌靴上。' },
  { id: 'celestial', name: '天體補充包', cost: 4, kind: 'planet', show: 3, take: 1, w: 4, desc: '從 3 張星球牌裡挑 1 張，那種牌型升 1 級。' },
  { id: 'mega_cel', name: '超級天體包', cost: 8, kind: 'planet', show: 5, take: 2, w: 1.4, desc: '從 5 張星球牌裡挑 2 張，那些牌型各升 1 級。' },
  { id: 'buffoon', name: '莊家補充包', cost: 4, kind: 'kit', show: 2, take: 1, w: 1.6, desc: '從 2 張莊家牌裡挑 1 張。' },
  { id: 'jumbo_buf', name: '巨型莊家包', cost: 6, kind: 'kit', show: 4, take: 1, w: 0.8, desc: '從 4 張莊家牌裡挑 1 張。' },
  { id: 'standard', name: '標準補充包', cost: 4, kind: 'card', show: 3, take: 1, w: 3, desc: '從 3 張撲克牌裡挑 1 張，放進牌靴。' },
  { id: 'jumbo_std', name: '巨型標準包', cost: 6, kind: 'card', show: 5, take: 2, w: 1.4, desc: '從 5 張撲克牌裡挑 2 張，放進牌靴。' },
  { id: 'spectral', name: '幻靈補充包', cost: 5, kind: 'spectral', show: 2, take: 1, w: 1, desc: '從 2 張幻靈牌裡挑 1 張，馬上用掉。' },
];
export const PACK_MAP = Object.fromEntries(PACKS.map((p) => [p.id, p]));
export const ENHS = ['mult', 'mult', 'glass', 'steel', 'lucky', 'lucky', 'wild', 'gold'], SEALS4 = ['red', 'blue', 'purple', 'gold'];
let made = 0;
export function freshCard(o = {}) { // a card that was not in the shoe before
  return { uid: `n${Date.now().toString(36)}${(made++).toString(36)}`, suit: pickOf(SUITS), rank: pickOf(RANKS), enh: null, ed: null, seal: null, ...o };
}
export const packCard = () => freshCard({ enh: Math.random() < 0.6 ? pickOf(ENHS) : null, seal: Math.random() < 0.22 ? pickOf(SEALS4) : null });
export const handName = (h) => HANDS[h].name;
export { KIT, KIT_MAP, maxStars };
