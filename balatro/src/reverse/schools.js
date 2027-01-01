// 莊家的流派: twelve ways of being the house. The 莊家牌 (dealer's cards) each one is built from are in kit.js.
// The house still has no Jokers. Everything in here either raises your own multiplier or gets in the challenger's way.
//
// You name one school for the night. It has one effect that grows with its level: 1, plus one for every card of that
// school you hold (up to 5). At level 4 its secret comes on top. A card counts for a school whatever its own level is;
// getting a card you already hold makes that card stronger instead (★ to ★★★).
//
// All the "+X%" here and in kit.js add up in one sum, so any two of them can be compared at a glance.
import { pc } from './kit.js';

export const LV_CAP = 5, SECRET_AT = 4;
export const SWITCH_COST = 3;    // joining another school in the middle of the night

// v: the effect at level 1…5. need: what opens it, counted in the records of this page (House._deeds).
export const SCHOOLS = [
  { id: 'sleight', name: '暗手流', icon: 'sleight', color: '#8b5cf6', saying: '袖裡乾坤',
    v: [0.1, 0.15, 0.2, 0.28, 0.36], desc: (v) => `這一場每使過 1 張暗手，倍率 +${pc(v)}`,
    secret: '每一輪可以使 2 張暗手', tip: '暗手越多越好。先出手再出牌，加成馬上算得到。' },
  { id: 'purse', name: '籌碼流', icon: 'purse', color: '#b87a12', saying: '財大氣粗',
    v: [0.027, 0.038, 0.05, 0.063, 0.077], desc: (v, max = true) => `開打時手上每有 2 枚黑籌碼，倍率 +${pc(v)}${max ? '（最多算 20 枚）' : ''}`,
    secret: '籌碼加成沒有上限，每位挑戰者上樓前再多拿 2 枚', tip: '省著花。場地和奇遇挑便宜的放，錢自己會說話。' },
  { id: 'kin', name: '同門流', icon: 'kin', color: '#2fa35a', saying: '同氣連枝',
    v: [0.08, 0.115, 0.15, 0.195, 0.24], desc: (v) => `板凳上每站著 1 位首領，倍率 +${pc(v)}；和坐鎮的同部門就加倍`,
    secret: '坐鎮的首領，同時用上板凳第一位的倍率規則', tip: '三位同部門的首領最划算。輪流上場，別讓任何一位倒下。' },
  { id: 'finale', name: '壓軸流', icon: 'finale', color: '#ef6c2a', saying: '好戲在後',
    v: [0.55, 0.9, 1.3, 1.8, 2.3], desc: (v) => `你每一場的最後一手，倍率 +${pc(v)}`,
    secret: '你打完最後一手，他接下來每一手得分只剩七成', tip: '好牌先留著，前幾手打小的，最後一次掀桌。' },
  { id: 'setup', name: '設局流', icon: 'setup', color: '#e0418f', saying: '請君入甕',
    v: [0.08, 0.11, 0.14, 0.185, 0.23], desc: (v) => `每放 1 張場地或奇遇，倍率 +${pc(v)}；奇遇成功再 +${pc(v)}`,
    secret: '奇遇一定上鉤', tip: '每一位都放滿場地和奇遇。看他貪什麼、愛什麼，就擺什麼。',
    need: { key: 'bait', goal: 5, text: '讓挑戰者上鉤 5 次' } },
  { id: 'lock', name: '封牌流', icon: 'lockdown', color: '#38a3e0', saying: '釜底抽薪',
    v: [0.075, 0.115, 0.15, 0.17, 0.2], desc: (v) => `他的小丑欄每有 1 格不能發動，倍率 +${pc(v)}（空著的也算）`,
    secret: '他最強的小丑牌，前 2 手不能發動', tip: '專挑他的小丑牌下手。緋紅之心、凍霜、寄物櫃和寒流都算數。',
    need: { key: 'frozen', goal: 10, text: '停用過 10 張小丑牌' } },
  { id: 'rake', name: '抽水流', icon: 'rake', color: '#16a394', saying: '雁過拔毛',
    v: [0.045, 0.06, 0.08, 0.095, 0.12], desc: (v) => `他每一手的得分，抽 ${pc(v)} 加進你的分數`,
    secret: '抽走的分數，有一半也從他那邊扣掉', tip: '他打得越大，你抽得越多。最適合對付很強的挑戰者。',
    need: { key: 'raked', goal: 10, text: '從他的得分裡抽到分數 10 次' } },
  { id: 'drill', name: '練牌流', icon: 'drill', color: '#3b78e0', saying: '熟能生巧',
    v: [0.027, 0.037, 0.05, 0.063, 0.08], desc: (v) => `整晚每打過 1 次，那種牌型再打出來時倍率 +${pc(v)}（最多算 12 次）`,
    secret: '打出的牌型，連比它小的牌型也一起練熟', tip: '認定一、兩種牌型打到底，越晚越厲害。',
    need: { key: 'mono', goal: 1, text: '一場打出 3 次同樣的牌型，並且趕走他' } },
  { id: 'toss', name: '棄牌流', icon: 'toss', color: '#0e9fb5', saying: '去蕪存菁',
    v: [0.015, 0.02, 0.026, 0.031, 0.037], desc: (v) => `這一場每棄掉 1 張牌，倍率 +${pc(v)}`,
    secret: '你每一場多 1 次棄牌', tip: '一開始就把棄牌用掉，一次丟滿 5 張。食人花和蛻蛇是好搭檔。',
    need: { key: 'shed', goal: 1, text: '一場棄掉 15 張牌，並且趕走他' } },
  { id: 'streak', name: '連莊流', icon: 'streak', color: '#d9480f', saying: '勢如破竹',
    v: [0.06, 0.09, 0.12, 0.15, 0.18], desc: (v) => `每連續趕走 1 位，倍率 +${pc(v)}（最多算 10 位）；有首領倒下就重算`,
    secret: '首領倒下時，連勝只減一半', tip: '一位都不能放過去。覺得危險，就把好東西全放上去。',
    need: { key: 'run', goal: 5, text: '連續趕走 5 位挑戰者' } },
  { id: 'stand', name: '哀兵流', icon: 'stand', color: '#be2440', saying: '哀兵必勝',
    v: [0.15, 0.22, 0.3, 0.39, 0.49], desc: (v) => `每倒下 1 位首領，倍率 +${pc(v)}；出牌時分數落後給他，再 +${pc(v)}`,
    secret: '最後一位首領第一次倒下時，會自己站起來', tip: '輸一場不是壞事。最後站著的那一位最可怕。',
    need: { key: 'alone', goal: 1, text: '只剩一名首領時，趕走 1 位挑戰者' } },
  { id: 'cut', name: '改牌流', icon: 'cut', color: '#5a9216', saying: '偷天換日',
    v: [0.075, 0.1, 0.13, 0.175, 0.22], desc: (v) => `每張動過手腳（有增強或蠟封）的牌計分時，倍率 +${pc(v)}`,
    secret: '每次進後場，隨機 1 張牌免費加上增強', tip: '開門時牌靴裡就有 6 張增強牌。在後場買秘術包和標準包，把牌靴改成自己的樣子。', start: 6,
    need: { key: 'mark', goal: 12, text: '替牌靴裡的牌動過 12 次手腳' } },
];
export const SCHOOL_MAP = Object.fromEntries(SCHOOLS.map((s) => [s.id, s]));
// Lv.6 and Lv.7 are only for whoever holds 總經理: as far again as the last step
export const worthAt = (id, lv) => { const v = SCHOOL_MAP[id].v; return lv <= v.length ? v[lv - 1] : +(v[v.length - 1] + (lv - v.length) * (v[v.length - 1] - v[v.length - 2])).toFixed(4); };
