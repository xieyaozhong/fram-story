// 反向小丑牌 (Reverse Jester): everything you can put in a challenger's way.
// Pure data. The page and the headless tests both read it from here.
import { BOSS_BLINDS, BOSS_FORMS, makeBossVariant } from '../data.js';
import { RULES } from './leaders.js';

export const SAVE_KEY = 'jester_reverse_save_v2';
export const OLD_SAVE_KEY = 'jester_reverse_save_v1';   // the first edition: another game, cannot be continued
export const META_KEY = 'jester_reverse_meta_v1';

// ===== How it is weighed =====
// A challenger climbs the original tower by himself before he reaches your door: CLIMB fights for the first, second,
// third… to arrive, two more for each one after that. USUAL is what a partner then usually scores in one whole fight.
// Together with askOf() this puts your own score about where the main game sets its targets, floor by floor.
export const CLIMB = [0, 2, 4, 6, 9, 12, 14, 16, 18, 20, 22];
export const climbOf = (wave) => CLIMB[wave - 1] ?? CLIMB[CLIMB.length - 1] + 2 * (wave - CLIMB.length);
export const USUAL = { 0: 1100, 1: 2300, 2: 3800, 4: 7400, 6: 12700, 9: 18500, 12: 28500, 14: 34500, 16: 45500, 18: 54000, 20: 63500, 22: 73000, 26: 90000, 30: 110000, 36: 158000, 42: 200000 };
export function usualOf(n) {
  const k = Object.keys(USUAL).map(Number).sort((a, b) => a - b);
  if (USUAL[n]) return USUAL[n];
  const lo = [...k].reverse().find((x) => x < n), hi = k.find((x) => x > n);
  if (hi === undefined) { const a = k[k.length - 2], b = k[k.length - 1]; return USUAL[b] * (USUAL[b] / USUAL[a]) ** ((n - b) / (b - a)); }
  return USUAL[lo] * (USUAL[hi] / USUAL[lo]) ** ((n - lo) / (hi - lo));
}
// The stake on the table follows the guest: most of the way to what this one really scores (they are played out on
// copies when they arrive), the rest to what is usual. So a strong one is harder, but never hopeless.
export const PULL = 0.65;
// Some climbs go absurdly well or badly. Only guests within these bounds of the usual reach your door.
export const LEVELS = [0.5, 2.2];
// …and the share of that your side is given, which slowly gets smaller the later the night.
export const askOf = (wave) => 0.74 * 0.9 ** (wave - 1);
export const RAW = 820;            // what four plain hands usually add up to (table.js, played by itself)

export const START_CHIPS = 8, INCOME = 5, FALL_PAY = 3, ROUT_PAY = 2, ROUT = 2; // black chips; a rout: twice his score or more
export const HAND_CAP = 8, TRICK_CAP = 5, START_TRICKS = 2;
export const RULE_EVERY = 2;       // a house rule after every second challenger sent home
export const TIRED = 0.08, TIRED_CAP = 5;          // each fight in a row takes this off a leader's multiplier
export const LAST_STAND = 0.15;    // the last one standing no longer tires, and gets this on top
export const PROMOTE = 0.12;       // what a promotion adds
export const promoteCost = (lv) => 3 + 2 * lv;
export const FULL_ROUND = 11;      // all eleven partners sent home once: the tower holds

// ===== The tower's 31 regular Bosses, by department =====
// icon: the name of an emblem in emblems.js (also for the lures further down)
export const FACTIONS = {
  jail:   { name: '監牢', icon: 'jail', color: '#5b7a99', ids: ['hook', 'water', 'manacle', 'head', 'spider', 'wall'] },
  stage:  { name: '劇場', icon: 'stage', color: '#a855f7', ids: ['curtain', 'mask', 'puppet', 'metronome', 'psychic', 'eye'] },
  casino: { name: '賭檯', icon: 'casino', color: '#d99a1c', ids: ['craps', 'taxman', 'tooth', 'ox', 'mouth', 'domino'] },
  beast:  { name: '獸園', icon: 'beast', color: '#3f9b57', ids: ['plant', 'serpent', 'club', 'goad', 'tide', 'frost'] },
  forge:  { name: '工坊', icon: 'forge', color: '#e06a2b', ids: ['flint', 'arm', 'needle', 'hourglass', 'magnet', 'pillar', 'window'] },
};
export const FACTION_OF = {};
for (const [k, f] of Object.entries(FACTIONS)) for (const id of f.ids) FACTION_OF[id] = k;
export const PACT = { 2: 0.2, 3: 0.5 };     // leaders of one department still standing: multipliers go up by this much
export const HOME_BONUS = 0.2;              // …and by this much on its home venue

// ===== The eight at the top of the tower. They belong to no department; instead, each has something that works for
// the whole team for as long as they are still standing, whoever is at the table.
export const MASTERS = [
  { id: 'house', name: '莊家', title: '你自己', color: '#8b8fa8', open: true,
    perk: '莊家優勢', perkDesc: '每位挑戰者上樓前，多拿 1 張暗手。' },
  { id: 'crown', name: '黃金王冠', title: '莊家的野心', color: '#eab308', open: true,
    perk: '王室津貼', perkDesc: '每位挑戰者上樓前，多拿 2 枚黑籌碼。' },
  { id: 'heart', name: '緋紅之心', title: '莊家的心', color: '#e11d48', open: true,
    perk: '心跳', perkDesc: '每一場開始時，隨機停用他 1 張小丑牌，直到他打完第 2 手。' },
  { id: 'bell', name: '蒼藍之鐘', title: '莊家的規矩', color: '#0ea5e9',
    perk: '鐘聲', perkDesc: '每一場他少 1 次棄牌，手牌上限 −1。' },
  { id: 'acorn', name: '琥珀橡實', title: '莊家的記性', color: '#d97706',
    perk: '囤糧', perkDesc: '你每一場多 1 次棄牌。' },
  { id: 'leaf', name: '翠綠之葉', title: '莊家的耐心', color: '#22c55e',
    perk: '落葉', perkDesc: '挑戰者上樓時，吹走他牌組裡最大的 4 張牌。' },
  { id: 'looking_glass', name: '琉璃之鏡', title: '莊家的虛榮', color: '#06b6d4',
    perk: '倒影', perkDesc: '每一場用掉的第一張暗手會回到你手上。' },
  { id: 'vessel', name: '紫晶聖杯', title: '莊家的胃口', color: '#a855f7',
    perk: '滿溢', perkDesc: '你的手牌上限 +1。' },
];
export const MASTER_MAP = Object.fromEntries(MASTERS.map((m) => [m.id, m]));
export const LEADERS = [...MASTERS.map((m) => m.id), ...Object.values(FACTIONS).flatMap((f) => f.ids)];
export const leaderColor = (id) => MASTER_MAP[id]?.color || FACTIONS[FACTION_OF[id]].color;

// Whoever is not here from the start reports for duty one by one, one for each challenger sent home.
export const OPEN_FROM_START = ['house', 'crown', 'heart', 'hook', 'wall', 'curtain', 'eye', 'craps', 'mouth', 'plant', 'club', 'needle', 'flint'];
export const REPORT_ORDER = ['head', 'mask', 'tooth', 'goad', 'arm', 'bell', 'water', 'psychic', 'ox', 'tide', 'magnet', 'acorn', 'manacle',
  'puppet', 'domino', 'serpent', 'window', 'leaf', 'spider', 'metronome', 'taxman', 'frost', 'hourglass', 'pillar', 'looking_glass', 'vessel'];
export const FORM_WINS = 3;        // a leader who has sent this many home has worked out the harder versions of the trick

// [the multiplier a leader brings along, how much more it usually comes to with the rule played well]. Found by simulation:
// with these, every one of them stops about as many challengers. The nastier the ability, the smaller the multiplier.
export const LEAD = {
  house: [1.36, 0.98], heart: [0.85, 1.15], acorn: [1.03, 1.42], looking_glass: [1.38, 1.08], hook: [1.43, 1.19], 'hook-c': [1.41, 1.17], 'water-b': [1.16, 1.19],
  manacle: [1.35, 1.01], 'manacle-c': [1.44, 1.03], 'head-b': [1.4, 1.14], spider: [1.36, 1.08], 'spider-c': [1.32, 1.12], 'wall-c': [1.35, 1.22],
  'curtain-b': [0.91, 1.26], mask: [1.28, 1.15], 'mask-c': [1.18, 1.18], 'puppet-b': [1.29, 1.2], metronome: [1.51, 1.1], 'metronome-c': [1.28, 1.09],
  'psychic-b': [0.76, 1.23], eye: [1.18, 1.2], 'eye-c': [1.05, 1.21], 'craps-b': [1.74, 1.21], tooth: [1.09, 1.36], ox: [1.33, 1.19], 'ox-c': [1.17, 1.21],
  'mouth-b': [1.12, 1.02], 'domino-b': [1.26, 1.32], 'plant-b': [1.19, 1.19], serpent: [1.01, 1.35], club: [1.33, 1.15], 'club-c': [1.11, 1.14],
  'goad-b': [1.36, 1.14], tide: [1.49, 1.2], 'tide-c': [1.52, 1.21], 'frost-b': [1.26, 1.04], flint: [1.14, 1.17], 'flint-c': [1.14, 1.16], 'arm-b': [1.28, 1.1],
  needle: [0.41, 1.17], 'needle-c': [0.47, 1.17], 'hourglass-b': [1.26, 1.31], magnet: [1.37, 1.1], 'magnet-c': [1.36, 1.09], 'pillar-b': [1.55, 1.09],
  'window-b': [1.42, 1.15], crown: [0.95, 1.16], bell: [0.91, 1.32], leaf: [1.12, 1.15], vessel: [0.91, 1.56], 'hook-b': [1.43, 1.2], water: [1.1, 1.2],
  'water-c': [0.94, 1.2], 'manacle-b': [1.35, 1.05], head: [1.23, 1.17], 'head-c': [1.11, 1.18], 'spider-b': [1.31, 1.12], wall: [1.64, 0.99], curtain: [1.18, 1.31],
  'curtain-c': [0.77, 1.26], 'mask-b': [1.28, 1.16], puppet: [1.3, 1.21], 'puppet-c': [1.28, 1.23], 'metronome-b': [1.26, 1.08], psychic: [1.3, 1.23],
  'psychic-c': [0.91, 1.17], 'eye-b': [1.29, 1.21], craps: [1.59, 1.15], taxman: [1.4, 1.18], 'tooth-b': [1.18, 1.34], 'ox-b': [1.36, 1.2], mouth: [1.2, 1.06],
  domino: [1.26, 1.28], plant: [1.28, 1.16], 'plant-c': [1.39, 1.13], 'serpent-b': [0.91, 1.37], 'club-b': [1.37, 1.15], goad: [1.34, 1.1], 'goad-c': [1.12, 1.19],
  'tide-b': [1.25, 1.21], frost: [1.28, 1.03], 'frost-c': [1.12, 0.99], 'flint-b': [1.35, 1.16], arm: [1.44, 1.05], 'arm-c': [1.47, 1.07], 'needle-b': [0.71, 1.14],
  hourglass: [1.31, 1.26], 'hourglass-c': [1.5, 1.08], 'magnet-b': [1.45, 1.11], pillar: [1.21, 1.13], window: [1.34, 1.13], 'window-c': [1.13, 1.17]
};
export const leadKey = (l) => (l.form && l.form !== 'a' ? `${l.id}-${l.form}` : l.id);
export const leadOf = (l) => { const [m, g] = LEAD[leadKey(l)] || LEAD[l.id]; return { m, p: m * g }; };
const NO_FORM = ['taxman-b', 'wall-b'];     // nothing left of these once the target is your own score
export const formsOf = (id) => ['a', ...(BOSS_FORMS[id] || []).map((f) => f.id).filter((f) => !NO_FORM.includes(`${id}-${f}`))];

// Abilities that talk about a target, or about money that no longer matters, in words that fit this table
const SAY = {
  wall: '沒有干擾能力', 'wall-c': '活的牆：他每出一手，你已經累積的分數再長高約 10%',
  taxman: '沒有干擾能力，只管收錢',
  hourglass: '他每出一手，你累積的分數 +10%；他每棄一次牌，沙漏倒轉，−10%',
  'hourglass-b': '他每出一手，你累積的分數 +15%；他每棄一次牌，沙漏倒轉，−15%',
  'hourglass-c': '沙漏倒著放：他每棄一次牌，你累積的分數 +8%；他每出一手，−8%',
  looking_glass: '他單手得分最多只算你分數的 40%，多出來的被鏡子反射掉',
  vessel: '他追到你一半的時候，聖杯開始吸取：之後他每手得分 −25%',
  house: '他的每一手都有一種隨機花色失效；他追到你一半之後，變成兩種',
};
const PHASE2 = { heart: '他追到你一半之後，每手停用 2 張', leaf: '他追到你一半之後，所有牌再次失效，直到再賣一張', acorn: '他追到你一半之後，每手再打亂一次',
  bell: '他追到你一半之後，手牌上限再 −2', crown: '他追到你一半之後，牌型不夠大的那一手得 0 分', looking_glass: '他追到你一半之後，單手上限降為 30%' };
// The Boss a leader puts on the challenger
export function leadBoss(l) {
  const base = BOSS_BLINDS.find((x) => x.id === l.id);
  const b = makeBossVariant(base, l.form || 'a', l.id === 'wall' ? 'none' : 'std', 1);
  const say = SAY[leadKey(l)];
  b.desc = say || fromYourSide(b.desc);
  if (PHASE2[l.id]) b.desc += `；${PHASE2[l.id]}`;
  b.weak = b.weakKind === 'none' || !b.weak ? null : fromYourSide(b.weak);
  b.mult = 2;
  b.his = !!say || !!MASTER_MAP[l.id]; // whether 他 in the text is the challenger, not the Boss himself
  return b;
}
export const ruleText = (id) => RULES[id].text;
// The main game speaks to the climber. Here "you" is the one upstairs, and targets work differently,
// so its multiples are left out of the wording.
export function fromYourSide(text) {
  return String(text).replace(/（(?:目標 )?[\d.]+×(?: 基準)?）/g, '').replace(/^(?:終局|最終) Boss：/, '').replace(/你/g, '對方');
}

// ===== Venues: one for each challenger, in force for the whole fight =====
export const VENUES = [
  { id: 'blackout', icon: 'blackout', name: '停電的樓層', home: 'stage', cost: 3, desc: '他抽到的每張牌都有兩成機率蓋著，看不到牌面。', fx: { faceDown: 0.2 } },
  { id: 'mirror_hall', icon: 'mirror_hall', name: '鏡廳', home: 'stage', cost: 3, desc: '他重複打出同一種牌型，那一手得分只剩四成。', fx: { repeatMul: 0.4 } },
  { id: 'piano', icon: 'piano_tip', name: '鋼琴酒吧', home: 'stage', cost: 4, desc: '他聽得入迷：第一手得分只剩三成。', fx: { firstMul: 0.3 } },
  { id: 'high_table', icon: 'high_roller', name: '高額桌', home: 'casino', cost: 4, desc: '兩邊都加碼：你的倍率 +45%，他的得分 +15%。', mine: 0.45, fx: { hisMul: 1.15 } },
  { id: 'tax_office', icon: 'tax_window', name: '稅務窗口', home: 'casino', cost: 5, desc: '他每一手得分被抽走 15%，加進你的分數。', fx: { tax: 0.15 } },
  { id: 'black_market', icon: 'black_market', name: '黑市', home: 'casino', cost: 2, desc: '這一場把他趕下樓，多拿 5 枚黑籌碼。', bounty: 5, fx: {} },
  { id: 'elevator', icon: 'elevator_stuck', name: '故障的電梯', home: 'jail', cost: 4, desc: '擠成一團：他的手牌上限 −2。', fx: { handSize: -2 } },
  { id: 'toll', icon: 'toll_guard', name: '收費閘門', home: 'jail', cost: 2, desc: '他每棄牌一次付 $4，付不出來就不能棄。', fx: { toll: 4 } },
  { id: 'locker', icon: 'locker', name: '寄物櫃', home: 'jail', cost: 4, desc: '他最左邊的小丑牌不能發動。', fx: { lockLeft: true } },
  { id: 'lions', icon: 'stone_lions', name: '石獅門', home: 'beast', cost: 2, desc: '牠們盯著他的手：他少 2 次棄牌。', fx: { discards: -2 } },
  { id: 'storm', icon: 'weatherman', name: '颱風夜', home: 'beast', cost: 4, desc: '開場颳走兩種花色（隨機），他的那些花色不算分。', fx: { storm: 2 } },
  { id: 'quarry', icon: 'quarry', name: '採石場', home: 'forge', cost: 3, desc: '地面一直在震：他每種牌型的基礎籌碼和倍率都減三成。', fx: { handK: 0.7 } },
  { id: 'time_clock', icon: 'time_clock', name: '打卡室', home: 'forge', cost: 3, desc: '加班沒有加班費：他第 3 手起，得分只剩六成。', fx: { lateMul: 0.6 } },
];
export const VENUE_MAP = Object.fromEntries(VENUES.map((v) => [v.id, v]));

// ===== Encounters: bait laid before the fight =====
// lure: which weakness it plays on. forced ones cannot be refused. ops run in the engine's own encounter language,
// plus a few of our own (see game.js).
export const LURES = {
  greed: { name: '貪', icon: 'greed', color: '#eab308' },
  pride: { name: '傲', icon: 'pride', color: '#ec4899' },
  vice:  { name: '癮', icon: 'vice', color: '#8b5cf6' },
};
export const TRAPS = [
  { id: 'loan', icon: 'loan_office', name: '高利貸', lure: 'greed', cost: 4,
    text: '「缺錢？先拿去用，不用擔保。」門後的人連名字都沒問。',
    desc: '他拿走 $10；利滾利：這一場他每多打一手，得分再少一成五。', ops: [['money', 10], ['decay', 0.15]], took: '他數了數鈔票，沒數後面的零。' },
  { id: 'contract', icon: 'investor', name: '空白合約', lure: 'greed', cost: 3,
    text: '「簽名就有訂金。條款？哦，那是背面。」',
    desc: '他拿走 $8；這一場你的倍率 +35%。', ops: [['money', 8], ['mine', 0.35]], took: '他簽得很快，字很漂亮。' },
  { id: 'slot', icon: 'slot_machine', name: '吃角子老虎', lure: 'vice', cost: 2,
    text: '機器閃個不停，螢幕寫著：上一位客人贏走了一棟房子。',
    desc: '他把 1 次出牌機會也押下去輸掉；有 15% 機率反而多 1 次。', ops: [['betHand', 0.15]], took: '「再一次就好。」他說了七次。' },
  { id: 'free_drink', icon: 'drunk_bet', name: '免費的酒', lure: 'vice', cost: 2,
    text: '服務生端來一杯沒點過的酒：「本店招待。整晚都是。」',
    desc: '這一場他的手牌上限 −2，但多 1 次棄牌。', ops: [['fx', 'handSize', -2], ['fx', 'discards', 1]], took: '他的牌開始變成兩份。' },
  { id: 'saw_box', icon: 'saw_box', name: '大鋸箱', lure: 'pride', cost: 3,
    text: '魔術師拍拍箱子：「挑你最厲害的那張進來，保證更厲害。」',
    desc: '他最強的小丑牌走進箱子：65% 消失，35% 變成多彩版本。', ops: [['sawBest', 0.65]], took: '箱子開始鋸了。' },
  { id: 'auction', icon: 'auction', name: '拍賣會', lure: 'greed', cost: 2,
    text: '槌子舉在半空：「這張小丑，有人出三倍。成交嗎？」',
    desc: '他賣掉最值錢的小丑牌，拿回 3 倍賣價。', ops: [['auction', 3]], took: '「反正再買就有。」他把牌推了出去。' },
  { id: 'dye_vat', icon: 'dye_vat', name: '免費染色', lure: 'pride', cost: 1,
    text: '「你這副牌顏色太舊了。我幫你上新的，不收錢。」',
    desc: '他牌組裡 24 張牌染成隨機花色。', ops: [['scramble', 24]], took: '染是染了，每張都不一樣。' },
  { id: 'barber', icon: 'barber', name: '塔裡的理髮師', lure: 'pride', cost: 1,
    text: '「你帶的這幾位都該修一修。坐，圍巾我繫緊一點。」',
    desc: '他所有小丑牌養出來的倍率和籌碼剃掉一半。', ops: [['shave', 0.5]], took: '地上落了一圈金色的鬍子。' },
  { id: 'medusa', icon: 'medusa_mirror', name: '蛇髮鏡', lure: 'pride', cost: 2,
    text: '鏡子裡的人比他好看。他忍不住把整副牌舉起來照。',
    desc: '這一場他的人頭牌（J、Q、K）和 A 都不算分。', ops: [['stare']], took: '牌上的臉一張一張變成石頭。' },
  { id: 'fortune', icon: 'fortune_machine', name: '算命機', lure: 'vice', cost: 1,
    text: '投幣口亮著：「你最拿手的那一招，還能更強。」',
    desc: '他最常打的牌型 −3 級，另一種隨機牌型 +1 級。', ops: [['misfortune', 3]], took: '紙條寫著：「改練別的吧。」他信了。' },
  { id: 'cursed_chip', icon: 'cursed_chip', name: '詛咒籌碼', lure: 'greed', cost: 1,
    text: '桌角躺著一枚紫色籌碼，沒有人敢碰。上面寫著 $12。',
    desc: '他拿走 $12；你這一場的最後一手倍率 +120%。', ops: [['money', 12], ['myLast', 2.2]], took: '籌碼在他口袋裡輕輕咬了一口。' },
  { id: 'elevator', icon: 'lift_boy', name: '電梯小弟', lure: null, forced: true, cost: 4,
    text: '「不好意思，電梯只停這一層。」門在他背後關上。',
    desc: '躲不掉：這一場他少 1 次出牌。', ops: [['hands', -1]], took: '他只好用走的，走到牌桌已經喘了。' },
  { id: 'collector', icon: 'debt_collector', name: '討債的', lure: null, forced: true, cost: 1,
    text: '匕首把借據釘在牌桌上。簽名那一欄，是他的字。',
    desc: '躲不掉：沒收他身上所有的錢，每 $5 換成你的 1 枚黑籌碼（最多 6 枚）。', ops: [['seize', 5, 6]], took: '他不記得欠過，但也不敢說沒有。' },
  { id: 'ghost', icon: 'ghost_gambler', name: '幽靈賭客', lure: null, forced: true, cost: 5,
    text: '對面的椅子自己往後拉開。空的那一邊，也在看牌。',
    desc: '躲不掉：附在他隨機 1 張小丑牌上，這一場不能發動。', ops: [['haunt']], took: '其中一張小丑，忽然不笑了。' },
];
export const TRAP_MAP = Object.fromEntries(TRAPS.map((t) => [t.id, t]));
export const SEEN_THROUGH_PAY = 2; // a challenger who turns the bait down walks off with this much

// ===== Tricks: one each turn, before he plays =====
export const TRICKS = [
  { id: 'raise', icon: 'flash_sale', name: '加碼', desc: '你的下一手倍率 +60%。', now: '下一手，倍率又高了一截。', mine: true },
  { id: 'snatch', icon: 'cardsharp', name: '順手牽羊', desc: '抽走他手上點數最大的 3 張牌，他打完下一手才補。', now: '他眨了一下眼，牌就換了。' },
  { id: 'freeze', icon: 'meteor_shower', name: '寒流', desc: '凍住他最強的 1 張小丑牌，直到他打完下一手。', now: '小丑的笑臉結了一層霜。' },
  { id: 'spill', icon: 'night_kitchen', name: '打翻湯碗', desc: '他手上隨機 5 張牌弄濕了，這一場不算分。', now: '他忙著擦桌子，有幾張已經糊掉了。' },
  { id: 'dull', icon: 'glassblower', name: '熱氣', desc: '他的下一手得分只剩四成。', now: '牌面上起了一層霧。' },
  { id: 'ink', icon: 'tattoo', name: '潑墨', desc: '他手上最多的那種花色，這一場不算分。', now: '一整門花色糊成一片黑。' },
  { id: 'rush', icon: 'voucher_desk', name: '按鈴催牌', desc: '他這一場少 1 次出牌（最少留 1 次）。', now: '叮！叮！叮！「先生，後面有人在等。」' },
  { id: 'pinch', icon: 'smuggler', name: '扒手', desc: '摸走他 $10，換成你的 3 枚黑籌碼。', now: '他的口袋輕了，他還沒發現。' },
  { id: 'copies', icon: 'photocopier', name: '影印本', desc: '他手上點數最大的 4 張牌，換成 2～4 的影印本。', now: '紙還是熱的，他沒摸出來。' },
  { id: 'mark', icon: 'informant', name: '偷看底牌', desc: '他這一場不能再棄牌，手上是什麼就打什麼。', now: '你從鑰匙孔看得一清二楚。' },
  { id: 'swap', icon: 'barter', name: '掉包', desc: '用你手上最小的牌，換走他手上最大的牌。', now: '兩張牌在桌底下換了主人。', mine: true },
  { id: 'dark', icon: 'tailor', name: '剪電線', desc: '他手上的牌全部蓋起來，下一手只能盲打。', now: '喀嚓。整間房只剩你看得見。' },
  { id: 'erase', icon: 'recycler', name: '作廢', desc: '把他上一手的得分抹掉一半。', now: '「這張帳單，重算。」' },
  { id: 'siphon', icon: 'fountain', name: '分流', desc: '他下一手的得分，有四成也算進你的分數。', now: '水管轉了個彎，流到你這邊來。' },
];
export const TRICK_MAP = Object.fromEntries(TRICKS.map((t) => [t.id, t]));

// ===== House rules: pick one of three after every second challenger sent home =====
export const HOUSE_RULES = [
  { id: 'rent', icon: 'pawn_window', name: '加租', desc: '每位挑戰者上樓前，多拿 2 枚黑籌碼。', max: 2 },
  { id: 'stairs', icon: 'rockslide', name: '加高門檻', desc: '三位首領的倍率 +12%。', max: 3 },
  { id: 'door', icon: 'safe_deposit', name: '開門紅', desc: '你每一場的第一手倍率 +35%。', max: 2 },
  { id: 'night', icon: 'stray_cat', name: '夜班', desc: '你每一場第 3 手起，倍率 +18%。', max: 2 },
  { id: 'throne', icon: 'goldsmith', name: '壓軸', desc: '你每一場的最後一手倍率 +40%。', max: 2 },
  { id: 'pact', icon: 'joker_union', name: '同鄉會', desc: '同部門的默契提高：2 位 +35%、3 位 +80%。', max: 1, need: 'pact' },
  { id: 'home', icon: 'shrine', name: '主場', desc: '首領在自己部門的場地上，倍率加成從 +20% 變成 +50%。', max: 1, need: 'staff' },
  { id: 'hire', icon: 'costume_trunk', name: '擴編', desc: '每位挑戰者上樓前，多抽 1 張牌。', max: 2 },
  { id: 'glove', icon: 'wax_stall', name: '第三隻手', desc: '每位挑戰者上樓前，多拿 1 張暗手。', max: 2 },
  { id: 'sweet', icon: 'busker', name: '甜言蜜語', desc: '奇遇的上鉤率 +20%。', max: 1 },
  { id: 'dealer', icon: 'old_friend', name: '老荷官', desc: '你的手牌上限 +1。', max: 1 },
  { id: 'luck', icon: 'clover', name: '換手氣', desc: '你每一場多 1 次棄牌。', max: 2 },
  { id: 'regular', icon: 'coupon', name: '熟客價', desc: '場地和奇遇都便宜 1 枚。', max: 1 },
  { id: 'streak', icon: 'professor', name: '趁勝追擊', desc: '每連續趕走 1 位，倍率 +5%（最多 +40%）；有首領倒下就重算。', max: 1 },
  { id: 'crowd', icon: 'photo_booth', name: '圍觀', desc: '大勝（分數是他的 2 倍以上）時，再多拿 2 枚黑籌碼。', max: 1 },
  { id: 'cold', icon: 'laundry', name: '穿堂風', desc: '他的手牌上限 −1。', max: 1 },
  { id: 'scout', icon: 'stargazer', name: '眼線', desc: '水晶球每位多 1 次，立刻拿 2 張暗手。', max: 1 },
  { id: 'medic', icon: 'mender', name: '醫務室', desc: '立刻扶起一位倒下的首領。', max: 2, need: 'fallen' },
];
export const RULE_MAP = Object.fromEntries(HOUSE_RULES.map((r) => [r.id, r]));

// ===== Who comes up the stairs: the eleven partners, each with the deck they lend you in the main game =====
// They come by themselves, in no particular order. traits 0–3; style = the builds they shop for.
// from: the earliest place in the queue. What these two bring along is far too much for the start of a night.
export const CHALLENGERS = [
  { id: 'red', gift: [], style: ['numbers', 'discard'], traits: { greed: 1, pride: 2, vice: 1 },
    read: '牌打得老實，會多換一次牌。',
    win: ['（他搖了搖帽尖。）', '（他把牌收得很整齊。）'], lose: ['（鈴鐺掉了，他沒有撿。）', '（他盯著桌面看了很久。）'],
    bait: '（他左右看了看，伸出手。）', wise: '（他搖搖頭，走了過去。）', out: '（帽子還在椅子上。人不見了。）' },
  { id: 'blue', gift: [], style: ['tempo', 'held'], traits: { greed: 2, pride: 1, vice: 1 },
    read: '每回合多一手，越打手牌越多。要趁前兩手壓住她。',
    win: ['「規矩是四手，我多一手。」', '「這張是我自己發的。」'], lose: ['「……又被扣薪了。」', '「再來，我還有一手。」'],
    bait: '「有錢拿？那先記帳。」', wise: '「這招我發牌的時候看多了。」', out: '「幫我把工錢結一結。」她把圍裙掛回牆上。' },
  { id: 'yellow', gift: [], style: ['economy', 'trade'], traits: { greed: 3, pride: 1, vice: 1 },
    read: '有本金，利息領得快。見錢就會上鉤。',
    win: ['「賺了，賺了。」', '「這叫投資。」'], lose: ['「本金！我的本金！」', '「……先當一下，明天贖。」'],
    bait: '「白給的？那不拿白不拿。」', wise: '「這利率不對。」他把帽子壓低。', out: '帽子裡的當鋪叮叮噹噹滾了一地。' },
  { id: 'checkered', from: 2, gift: ['droll'], style: ['suits', 'hands'], traits: { greed: 1, pride: 3, vice: 1 },
    read: '整副牌只有黑桃和紅心，幾乎手手同花。封花色、禁重複牌型最痛。',
    win: ['「兩種顏色就夠了。」', '「又是同花，不好意思。」'], lose: ['「差一張……就差一張。」', '「顏色怎麼不對了？」'],
    bait: '「我這副牌值得更好的。」', wise: '「我只收兩種顏色。」', out: '黑的紅的散了滿地，像一張沒下完的棋。' },
  { id: 'abandoned', gift: ['ride_bus'], style: ['numbers', 'hands'], traits: { greed: 1, pride: 2, vice: 2 },
    read: '沒有人頭牌，四十張牌抽得很順。食人花對她沒用。',
    win: ['「沒有人認得出我在偷笑。」', '「少十二張，剛剛好。」'], lose: ['「……你看得見我的表情？」', '「這一手，不算我的臉。」'],
    bait: '「這能把臉還給我嗎？」', wise: '「我已經沒有東西能讓你拿走了。」', out: '椅子上只剩一張白色的面具。' },
  { id: 'nebula', gift: [], start: [['levelMost', 2]], style: ['arcana', 'hands'], traits: { greed: 1, pride: 1, vice: 3 },
    read: '愛買星球牌，拿手的牌型升得很快。碰到算命的就走不動。',
    win: ['「星星說的，不是我說的。」', '「今晚的星位很好。」'], lose: ['「……星星昨天也這麼說。」', '「應該是雲擋住了。」'],
    bait: '「等等，這個圖案我夢過。」', wise: '「水星逆行，改天。」', out: '「原來我看的是別人的命。」' },
  { id: 'painted', gift: ['smiley'], style: ['sculpt', 'faces'], traits: { greed: 1, pride: 3, vice: 1 },
    read: '手牌多一張，每回合替一張牌上色。帶增強的牌會越來越多，電工克她。',
    win: ['「這個顏色好看吧？」', '「再補一筆就好。」'], lose: ['「顏料翻了……」', '「這張先別看，還沒畫完。」'],
    bait: '「新顏料！」', wise: '「這個綠我不喜歡。」', out: '她在牆上留了一幅畫：你，畫得比本人醜。' },
  { id: 'green', gift: ['egg'], style: ['trade', 'roster'], traits: { greed: 2, pride: 1, vice: 0 },
    read: '不領利息，靠花錢找零。商店一貴他就轉不動。',
    win: ['「零錢找你。」', '「四十年，這種帳我閉著眼睛都會算。」'], lose: ['「帳對不起來。」', '「先掛著，月底結。」'],
    bait: '「收據有嗎？有就行。」', wise: '「利息是餌。我知道，是我放的。」', out: '他把算盤留在桌上，珠子停在零。' },
  { id: 'ghost', gift: ['mystic'], style: ['luck', 'gamble'], traits: { greed: 0, pride: 2, vice: 3 },
    read: '走到過塔頂的人，手上有幻靈牌。你認得他的牌路，他也認得你的。',
    win: ['「這一層，我記得。」', '「上次就是這樣贏的。」'], lose: ['「……又是這一手。」', '「冷的不是我，是這張桌子。」'],
    bait: '「再輸一次也沒差。」', wise: '「我上次就是這樣輸的。」', out: '「幫我把椅子靠好。」冷風停了。' },
  { id: 'magic', gift: ['half'], style: ['arcana', 'luck'], traits: { greed: 1, pride: 3, vice: 2 },
    read: '塔羅牌一張接一張，牌組會被他改得面目全非。愛現，箱子一開就想進去。',
    win: ['「看好了——咦，真的贏了？」', '「沒有機關，真的沒有。」'], lose: ['「這個橋段還在練。」', '「噓，假裝沒看到。」'],
    bait: '「這道具我師父也有！」', wise: '「你袖子裡有東西。我也有。」', out: '一陣煙。煙散了以後，人還在，錢不在了。' },
  { id: 'black', from: 5, gift: ['blue_joker', 'abstract'], style: ['roster', 'tempo'], traits: { greed: 0, pride: 1, vice: 1 },
    read: '六格小丑牌、開局就帶著幫手，但每回合少一手。凍住小丑、逼他多打幾手。',
    win: ['「夜還長。」', '「多一個幫手，很公平。」'], lose: ['「天快亮了。」', '「這張桌子，本來是我的。」'],
    bait: '「……好吧，就這一次。」', wise: '「我只上夜班，不收禮。」', out: '他把荷官的領結解下來，放在你面前。' },
];
export const SHE = ['blue', 'abandoned', 'nebula', 'painted', 'black'];
export const CHALLENGER_MAP = Object.fromEntries(CHALLENGERS.map((c) => [c.id, c]));

// Jokers and vouchers that only make sense when the player climbs the tower (they tame Bosses or are paid per Boss).
export const BANNED_JOKERS = ['tamer', 'luchador', 'ringmaster', 'bounty', 'rocket', 'campfire', 'lighthouse', 'trophy', 'umbrella',
  'mr_bones', 'throwback', 'detective', 'matador', 'tour_guide', 'loan_shark', 'time_capsule', 'soul'];
export const BANNED_VOUCHERS = ['recast', 'staff_door', 'informant', 'blank', 'overtime', 'crystal_ball', 'big_pack', 'free_pack'];
