// 反向小丑牌 (Reverse Jester): everything you can put in a challenger's way.
// Pure data. The page and the headless tests both read it from here.
import { BOSS_BLINDS, BOSS_FORMS, makeBossVariant } from '../data.js';

export const FLOORS = 8;
export const SAVE_KEY = 'jester_reverse_save_v1';
export const META_KEY = 'jester_reverse_meta_v1';

// Targets are set to measure. On every new floor the challenger is weighed (their usual score for a whole
// fight, played out on copies). The bar then moves most of the way there from where it already was plus the
// growth a guest usually makes in one floor. So your arrangements always bite, a challenger you have bled dry
// stays in trouble for a while, and one who suddenly takes off gets an easier floor or two.
export const USUAL = [0, 1100, 3800, 11000, 17000, 26000, 37000, 49000, 62000];
export const BAR_PULL = 0.75;
export const SLOT_ASK = [0.35, 0.45, 0.58];   // share of the bar each fight asks for
export const FLOOR_ASK = [0, 1.32, 1.24, 1.12, 1.02, 0.95, 0.89, 0.84, 0.8]; // …eased as your rules, tricks and chips pile up
export const SLOT_NAMES = ['小盲注', '大盲注', '魔王戰'];
export const SLOT_PAY = [3, 4, 5];           // what the challenger earns for getting past
export const SLOT_NERVE = [1, 1, 2];         // nerve lost when the challenger falls there
export const PITY = 4;                       // what the downstairs guests chip in for someone who fell
export const SEAT_FLOORS = [4, 8];           // floors where the Boss seat is yours
export const HAND_CAP = 10;
export const TRICK_CAP = 5;

// ===== Your staff: the tower's 31 regular Bosses, by department =====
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
export const PACT = { 2: 0.2, 3: 0.5 };     // same department on one floor: targets go up by this much
export const HOME_BONUS = 0.2;              // …and by this much on its home venue

// What it costs to post each one.
export const STAFF_COST = {
  hook: 2, water: 3, manacle: 3, head: 2, spider: 2, wall: 5,
  curtain: 3, mask: 2, puppet: 3, metronome: 3, psychic: 4, eye: 3,
  craps: 3, taxman: 1, tooth: 1, ox: 1, mouth: 4, domino: 3,
  plant: 2, serpent: 3, club: 2, goad: 2, tide: 2, frost: 4,
  flint: 4, arm: 2, needle: 5, hourglass: 3, magnet: 1, pillar: 1, window: 2,
};
// How far each form moves its target, found by simulation, so that a posting worth 1 / 2 / 3 / 4 / 5 chips stops
// about 10 / 17 / 25 / 33 / 41 more guests in a hundred than an empty table would. (Measured against a bar about
// half as high again as SLOT_ASK now sets, so in play the same proportions hold but the numbers are lower.)
export const STAFF_K = {
  hook: 1.45, 'hook-b': 1.7, 'hook-c': 1.46, water: 1.14, 'water-b': 1.11, 'water-c': 0.85, manacle: 1.27, 'manacle-b': 1.25, 'manacle-c': 1.3,
  head: 1.16, 'head-b': 1.11, 'head-c': 1.41, spider: 1.3, 'spider-b': 1.25, 'spider-c': 1.44, wall: 1.21, 'wall-b': 1.21, 'wall-c': 1.43,
  curtain: 1.49, 'curtain-b': 1.05, 'curtain-c': 0.78, mask: 1.21, 'mask-b': 1.14, 'mask-c': 1.13, puppet: 1.49, 'puppet-b': 1.49, 'puppet-c': 1.78,
  metronome: 1.53, 'metronome-b': 1.32, 'metronome-c': 1.34, psychic: 1.64, 'psychic-b': 0.91, 'psychic-c': 1.03, eye: 1.13, 'eye-b': 1.14,
  'eye-c': 0.8, craps: 1.47, 'craps-b': 1.78, taxman: 1.29, 'taxman-b': 1.29, tooth: 1.04, 'tooth-b': 1.18, ox: 1.26, 'ox-b': 1.31, 'ox-c': 0.88,
  mouth: 1.16, 'mouth-b': 1.47, domino: 1.55, 'domino-b': 1.57, plant: 1.27, 'plant-b': 1.33, 'plant-c': 1.32, serpent: 1.13, 'serpent-b': 1.12,
  club: 1.28, 'club-b': 1.12, 'club-c': 1.45, goad: 1.25, 'goad-b': 1.12, 'goad-c': 1.51, tide: 1.47, 'tide-b': 1.36, 'tide-c': 1.52, frost: 1.29,
  'frost-b': 1.23, 'frost-c': 1.01, flint: 1.28, 'flint-b': 1.57, 'flint-c': 1.45, arm: 1.28, 'arm-b': 1.33, 'arm-c': 1.24, needle: 0.92,
  'needle-b': 1.78, 'needle-c': 0.67, hourglass: 1.36, 'hourglass-b': 1.21, 'hourglass-c': 1.52, magnet: 1.21, 'magnet-b': 1.29, 'magnet-c': 1.36,
  pillar: 1.36, 'pillar-b': 1.31, window: 1.31, 'window-b': 1.17, 'window-c': 1.48,
};
// Later floors bring the harder forms of the same people.
export function formsFor(id, floor) {
  const all = ['a', ...(BOSS_FORMS[id] || []).map((f) => f.id)];
  return floor >= 3 ? all : ['a'];
}
export function staffBoss(card) {
  const b = makeBossVariant(BOSS_BLINDS.find((x) => x.id === card.id), card.form || 'a', card.weak || 'std', card.need || 1);
  b.desc = fromYourSide(b.desc);
  if (b.weak) b.weak = fromYourSide(b.weak.replace('（目標降為 2×）', '（目標掉回沒人看守的數字）'));
  return b;
}
// The main game speaks to the climber. Here "you" is the one upstairs, and targets work differently,
// so its multiples are left out of the wording.
export function fromYourSide(text) {
  return String(text).replace(/（(?:目標 )?[\d.]+×(?: 基準)?）/g, '').replace(/^(?:終局|最終) Boss：/, '').replace(/你/g, '對方');
}

// ===== Who you play: one of the eight at the top of the tower =====
export const MASTERS = [
  { id: 'house', name: '莊家', title: '這座塔的主人', color: '#8b8fa8', open: true, signature: 'mark',
    perk: '莊家優勢', perkDesc: '水晶球每關多 2 次；每一關開始多拿 1 張暗手。',
    line: '「坐。今晚由我發牌。」' },
  { id: 'crown', name: '黃金王冠', title: '莊家的野心', color: '#eab308', open: true, signature: 'raise',
    perk: '王室津貼', perkDesc: '每一關多 1 枚黑籌碼，前 2 次換牌免費。',
    line: '「想上來，就得比上一個更大。」' },
  { id: 'heart', name: '緋紅之心', title: '莊家的心', color: '#e11d48', open: true, signature: 'freeze',
    perk: '心跳', perkDesc: '每場魔王戰開始時，隨機停用他 1 張小丑牌，直到他打完第 2 手。',
    line: '「每跳一下，就有一個同伴不出聲。」' },
  { id: 'bell', name: '蒼藍之鐘', title: '莊家的規矩', color: '#0ea5e9', signature: 'spill',
    perk: '鐘聲', perkDesc: '大盲注和魔王戰，他少 1 次棄牌，手牌上限 −1。',
    line: '「鐘響之後，手就不是你的了。」' },
  { id: 'acorn', name: '琥珀橡實', title: '莊家的記性', color: '#d97706', signature: 'water_deck',
    perk: '囤糧', perkDesc: '每一關多抽 1 張手下卡；手上最多可以留 13 張。',
    line: '「我什麼都留著。包括你忘掉的。」' },
  { id: 'leaf', name: '翠綠之葉', title: '莊家的耐心', color: '#22c55e', signature: 'ink',
    perk: '落葉', perkDesc: '每一關開始時，吹走他牌組裡最大的 2 張牌（永久）。',
    line: '「不急。葉子會替我把牌蓋掉。」' },
  { id: 'looking_glass', name: '琉璃之鏡', title: '莊家的虛榮', color: '#06b6d4', signature: 'dull',
    perk: '倒影', perkDesc: '每一關用掉的第一張暗手會回到你手上。',
    line: '「你看見的，都是我願意給你看的。」' },
  { id: 'vessel', name: '紫晶聖杯', title: '莊家的胃口', color: '#a855f7', signature: 'raise',
    perk: '滿溢', perkDesc: '所有目標分數 +8%。',
    line: '「再倒。還沒滿。」' },
];
export const MASTER_MAP = Object.fromEntries(MASTERS.map((m) => [m.id, m]));
// Your own fight, when you take the Boss seat: targets set so that all eight are about equally hard to get past
export const SEAT_MULT = { house: 1.7, crown: 1.25, heart: 1.35, bell: 1.7, acorn: 1.8, leaf: 1.6, looking_glass: 1.9, vessel: 1.9 };

// ===== Venues: one per floor, in force for all three fights =====
export const VENUES = [
  { id: 'blackout', icon: 'blackout', name: '停電的樓層', home: 'stage', cost: 4, desc: '每張抽到的牌都有兩成機率蓋著，他看不到牌面。', fx: { faceDown: 0.2 } },
  { id: 'mirror_hall', icon: 'mirror_hall', name: '鏡廳', home: 'stage', cost: 3, desc: '同一場重複打出同一種牌型，那一手得分只剩四成。', fx: { repeatMul: 0.4 } },
  { id: 'piano', icon: 'piano_tip', name: '鋼琴酒吧', home: 'stage', cost: 3, desc: '他聽得入迷：每場第一手得分只剩三成。', fx: { firstMul: 0.3 } },
  { id: 'high_table', icon: 'high_roller', name: '高額桌', home: 'casino', cost: 3, desc: '所有目標 +30%，但他每過一場多拿 $3。', fx: { targetMul: 1.3, pay: 3 } },
  { id: 'tax_office', icon: 'tax_window', name: '稅務窗口', home: 'casino', cost: 2, desc: '這一關不發利息，過關獎金減半。', fx: { payCut: 0.5, noInterest: true } },
  { id: 'black_market', icon: 'black_market', name: '黑市', home: 'casino', cost: 2, desc: '這一關的商店價格變成兩倍。', fx: { price: 2 } },
  { id: 'elevator', icon: 'elevator_stuck', name: '故障的電梯', home: 'jail', cost: 4, desc: '擠成一團：他的手牌上限 −2。', fx: { handSize: -2 } },
  { id: 'toll', icon: 'toll_guard', name: '收費閘門', home: 'jail', cost: 2, desc: '他每棄牌一次付 $4，付不出來就不能棄。', fx: { toll: 4 } },
  { id: 'locker', icon: 'locker', name: '寄物櫃', home: 'jail', cost: 4, desc: '他最左邊的小丑牌在這一關不能發動。', fx: { lockLeft: true } },
  { id: 'lions', icon: 'stone_lions', name: '石獅門', home: 'beast', cost: 3, desc: '牠們盯著他的手：每場少 2 次棄牌。', fx: { discards: -2 } },
  { id: 'storm', icon: 'weatherman', name: '颱風夜', home: 'beast', cost: 4, desc: '每場開始時颳走兩種花色（隨機），那些花色不算分。', fx: { storm: 2 } },
  { id: 'quarry', icon: 'quarry', name: '採石場', home: 'forge', cost: 3, desc: '地面一直在震：他每種牌型的基礎籌碼和倍率都減三成。', fx: { handK: 0.7 } },
  { id: 'time_clock', icon: 'time_clock', name: '打卡室', home: 'forge', cost: 4, desc: '加班沒有加班費：每場第 3 手起，得分只剩六成。', fx: { lateMul: 0.6 } },
];
export const VENUE_MAP = Object.fromEntries(VENUES.map((v) => [v.id, v]));

// ===== Encounters: bait laid before the floor's first fight =====
// lure: which weakness it plays on. forced ones cannot be refused. ops run in the engine's own encounter language,
// plus a few of our own (see game.js).
export const LURES = {
  greed: { name: '貪', icon: 'greed', color: '#eab308' },
  pride: { name: '傲', icon: 'pride', color: '#ec4899' },
  vice:  { name: '癮', icon: 'vice', color: '#8b5cf6' },
};
export const TRAPS = [
  { id: 'loan', icon: 'loan_office', name: '高利貸', lure: 'greed', cost: 2,
    text: '「缺錢？先拿去用，不用擔保。」門後的人連名字都沒問。',
    desc: '他拿走 $10；之後每過一場被收 $8，收滿 4 次為止。', ops: [['money', 10], ['debt', 8, 4]], took: '他數了數鈔票，沒數後面的零。' },
  { id: 'contract', icon: 'investor', name: '空白合約', lure: 'greed', cost: 2,
    text: '「簽名就有訂金。條款？哦，那是背面。」',
    desc: '他拿走 $8；這一關所有目標 +45%。', ops: [['money', 8], ['floorTarget', 1.45]], took: '他簽得很快，字很漂亮。' },
  { id: 'slot', icon: 'slot_machine', name: '吃角子老虎', lure: 'vice', cost: 2,
    text: '機器閃個不停，螢幕寫著：上一位客人贏走了一棟房子。',
    desc: '他身上的錢輸掉三分之二；有 10% 機率反而贏 $15。', ops: [['slots']], took: '「再一次就好。」他說了七次。' },
  { id: 'free_drink', icon: 'drunk_bet', name: '免費的酒', lure: 'vice', cost: 3,
    text: '服務生端來一杯沒點過的酒：「本店招待。整晚都是。」',
    desc: '這一關他的手牌上限 −2，但多 1 次棄牌。', ops: [['floor', 'handSize', -2], ['floor', 'discards', 1]], took: '他的牌開始變成兩份。' },
  { id: 'saw_box', icon: 'saw_box', name: '大鋸箱', lure: 'pride', cost: 3,
    text: '魔術師拍拍箱子：「挑你最厲害的那張進來，保證更厲害。」',
    desc: '他最強的小丑牌走進箱子：65% 消失，35% 變成多彩版本。', ops: [['sawBest', 0.65]], took: '箱子開始鋸了。' },
  { id: 'auction', icon: 'auction', name: '拍賣會', lure: 'greed', cost: 3,
    text: '槌子舉在半空：「這張小丑，有人出三倍。成交嗎？」',
    desc: '他賣掉最值錢的小丑牌，拿回 3 倍賣價。', ops: [['auction', 3]], took: '「反正再買就有。」他把牌推了出去。' },
  { id: 'dye_vat', icon: 'dye_vat', name: '免費染色', lure: 'pride', cost: 2,
    text: '「你這副牌顏色太舊了。我幫你上新的，不收錢。」',
    desc: '他牌組裡 24 張牌染成隨機花色（永久）。', ops: [['scramble', 24]], took: '染是染了，每張都不一樣。' },
  { id: 'barber', icon: 'barber', name: '塔裡的理髮師', lure: 'pride', cost: 2,
    text: '「你帶的這幾位都該修一修。坐，圍巾我繫緊一點。」',
    desc: '他所有小丑牌養出來的倍率和籌碼剃掉一半（永久）。', ops: [['shave', 0.5]], took: '地上落了一圈金色的鬍子。' },
  { id: 'medusa', icon: 'medusa_mirror', name: '蛇髮鏡', lure: 'pride', cost: 2,
    text: '鏡子裡的人比他好看。他忍不住把整副牌舉起來照。',
    desc: '這一關他的人頭牌（J、Q、K）和 A 都不算分。', ops: [['stare']], took: '牌上的臉一張一張變成石頭。' },
  { id: 'fortune', icon: 'fortune_machine', name: '算命機', lure: 'vice', cost: 3,
    text: '投幣口亮著：「你最拿手的那一招，還能更強。」',
    desc: '他最常打的牌型 −3 級（永久），另一種隨機牌型 +1 級。', ops: [['misfortune', 3]], took: '紙條寫著：「改練別的吧。」他信了。' },
  { id: 'cursed_chip', icon: 'cursed_chip', name: '詛咒籌碼', lure: 'greed', cost: 2,
    text: '桌角躺著一枚紫色籌碼，沒有人敢碰。上面寫著 $12。',
    desc: '他拿走 $12；這一關魔王戰的目標 +80%。', ops: [['money', 12], ['bossTarget', 1.8]], took: '籌碼在他口袋裡輕輕咬了一口。' },
  { id: 'elevator', icon: 'lift_boy', name: '電梯小弟', lure: null, forced: true, cost: 2,
    text: '「不好意思，電梯只停這一層。」門在他背後關上。',
    desc: '躲不掉：這一關第一場，他少 1 次出牌。', ops: [['firstHands', -1]], took: '他只好用走的，走到牌桌已經喘了。' },
  { id: 'collector', icon: 'debt_collector', name: '討債的', lure: null, forced: true, cost: 2,
    text: '匕首把借據釘在牌桌上。簽名那一欄，是他的字。',
    desc: '躲不掉：沒收他身上所有的錢（最多 $30）。', ops: [['seize', 1, 30]], took: '他不記得欠過，但也不敢說沒有。' },
  { id: 'ghost', icon: 'ghost_gambler', name: '幽靈賭客', lure: null, forced: true, cost: 4,
    text: '對面的椅子自己往後拉開。空的那一邊，也在看牌。',
    desc: '躲不掉：附在他隨機 1 張小丑牌上，這一關不能發動。', ops: [['haunt']], took: '其中一張小丑，忽然不笑了。' },
];
export const TRAP_MAP = Object.fromEntries(TRAPS.map((t) => [t.id, t]));
export const SEEN_THROUGH_PAY = 2; // a challenger who turns the bait down walks off with this much

// ===== Tricks: played during a fight, one before each of his hands =====
export const TRICKS = [
  { id: 'raise', icon: 'flash_sale', name: '加碼', desc: '這一場目標 +30%。', now: '目標又高了一截。' },
  { id: 'snatch', icon: 'cardsharp', name: '順手牽羊', desc: '從他手上抽走點數最大的 3 張牌，下一手之前不補。', now: '他眨了一下眼，牌就換了。' },
  { id: 'freeze', icon: 'meteor_shower', name: '寒流', desc: '凍住他最強的 1 張小丑牌，直到他打完下一手。', now: '小丑的笑臉結了一層霜。' },
  { id: 'spill', icon: 'night_kitchen', name: '打翻湯碗', desc: '他這一場少 3 次棄牌。', now: '他忙著擦桌子，沒空換牌。' },
  { id: 'dull', icon: 'glassblower', name: '熱氣', desc: '他的下一手得分只剩四分之一。', now: '牌面上起了一層霧。' },
  { id: 'ink', icon: 'tattoo', name: '潑墨', desc: '他手上最多的那種花色，這一場不算分。', now: '一整門花色糊成一片黑。' },
  { id: 'rush', icon: 'voucher_desk', name: '按鈴催牌', desc: '他這一場少 1 次出牌（最少留 1 次）。', now: '叮！叮！叮！「先生，後面有人在等。」' },
  { id: 'pinch', icon: 'smuggler', name: '扒手', desc: '摸走他 $10，換成你的 2 枚黑籌碼。', now: '他的口袋輕了，他還沒發現。' },
  { id: 'water_deck', icon: 'photocopier', name: '灌水', desc: '塞 8 張小牌（2～4）進他的牌組（永久），其中 4 張在牌堆最上面。', now: '這副牌好像變厚了。' },
  { id: 'mark', icon: 'informant', name: '偷看底牌', desc: '這一場他不能再棄牌，手上是什麼就打什麼；目標 +5%。', now: '你從鑰匙孔看得一清二楚。' },
];
export const TRICK_MAP = Object.fromEntries(TRICKS.map((t) => [t.id, t]));

// ===== House rules: pick one of three each time he gets past a floor =====
export const HOUSE_RULES = [
  { id: 'rent', icon: 'pawn_window', name: '加租', desc: '每一關多 2 枚黑籌碼。', max: 2 },
  { id: 'stairs', icon: 'rockslide', name: '加高門檻', desc: '所有目標 +10%。', max: 3 },
  { id: 'door', icon: 'safe_deposit', name: '門房', desc: '小盲注目標 +22%。', max: 2 },
  { id: 'night', icon: 'stray_cat', name: '夜班', desc: '大盲注目標 +20%。', max: 2 },
  { id: 'throne', icon: 'goldsmith', name: '王座', desc: '魔王戰目標 +18%。', max: 2 },
  { id: 'pact', icon: 'joker_union', name: '同鄉會', desc: '同部門的默契加成提高：2 位 +35%、3 位 +80%。', max: 1 },
  { id: 'home', icon: 'shrine', name: '主場', desc: '手下在自己部門的場地上，目標加成從 +20% 變成 +45%。', max: 1 },
  { id: 'hire', icon: 'costume_trunk', name: '擴編', desc: '每一關多抽 1 張手下卡。', max: 2 },
  { id: 'glove', icon: 'wax_stall', name: '第三隻手', desc: '每一關多拿 1 張暗手。', max: 2 },
  { id: 'sweet', icon: 'busker', name: '甜言蜜語', desc: '奇遇的上鉤率 +20%。', max: 1 },
  { id: 'cut', icon: 'time_clock', name: '抽成', desc: '他每過一場，被抽走 $2。', max: 2 },
  { id: 'regular', icon: 'coupon', name: '熟客價', desc: '場地和奇遇都便宜 1 枚。', max: 1 },
  { id: 'cruel', icon: 'purist', name: '不留情面', desc: '他輸掉一場後，不再「不甘心」（原本會升 1 級牌型）。', max: 1 },
  { id: 'crowd', icon: 'photo_booth', name: '圍觀', desc: '逼到他只剩最後一手時，拿 2 枚黑籌碼（原本 1 枚）。', max: 1 },
  { id: 'cold', icon: 'laundry', name: '穿堂風', desc: '魔王戰時他的手牌上限 −1。', max: 1 },
  { id: 'scout', icon: 'stargazer', name: '眼線', desc: '水晶球每關多 2 次，立刻拿 2 張暗手。', max: 1 },
];
export const RULE_MAP = Object.fromEntries(HOUSE_RULES.map((r) => [r.id, r]));

// ===== Who comes up the stairs: the eleven partners, each with the deck they lend you in the main game =====
// skill divides every target; nerve is how many knocks they can take; traits 0–3; style = builds they shop for.
export const CHALLENGERS = [
  { id: 'red', nerve: 8, skill: 1.06, gift: [], style: ['numbers', 'discard'], traits: { greed: 1, pride: 2, vice: 1 },
    read: '牌打得老實，會多換一次牌。',
    win: ['（他搖了搖帽尖。）', '（他把牌收得很整齊。）'], lose: ['（鈴鐺掉了，他沒有撿。）', '（他盯著桌面看了很久。）'],
    bait: '（他左右看了看，伸出手。）', wise: '（他搖搖頭，走了過去。）', out: '（帽子還在椅子上。人不見了。）' },
  { id: 'blue', nerve: 8, skill: 1.1, gift: [], style: ['tempo', 'held'], traits: { greed: 2, pride: 1, vice: 1 },
    read: '每回合多一手，越打手牌越多。要趁前兩手壓住她。',
    win: ['「規矩是四手，我多一手。」', '「這張是我自己發的。」'], lose: ['「……又被扣薪了。」', '「再來，我還有一手。」'],
    bait: '「有錢拿？那先記帳。」', wise: '「這招我發牌的時候看多了。」', out: '「幫我把工錢結一結。」她把圍裙掛回牆上。' },
  { id: 'yellow', nerve: 8, skill: 1.08, gift: [], style: ['economy', 'trade'], traits: { greed: 3, pride: 1, vice: 1 },
    read: '有本金，利息領得快。見錢就會上鉤。',
    win: ['「賺了，賺了。」', '「這叫投資。」'], lose: ['「本金！我的本金！」', '「……先當一下，明天贖。」'],
    bait: '「白給的？那不拿白不拿。」', wise: '「這利率不對。」他把帽子壓低。', out: '帽子裡的當鋪叮叮噹噹滾了一地。' },
  { id: 'checkered', nerve: 9, skill: 1.24, gift: ['droll'], style: ['suits', 'hands'], traits: { greed: 1, pride: 3, vice: 1 },
    read: '整副牌只有黑桃和紅心，幾乎手手同花。封花色、禁重複牌型最痛。',
    win: ['「兩種顏色就夠了。」', '「又是同花，不好意思。」'], lose: ['「差一張……就差一張。」', '「顏色怎麼不對了？」'],
    bait: '「我這副牌值得更好的。」', wise: '「我只收兩種顏色。」', out: '黑的紅的散了滿地，像一張沒下完的棋。' },
  { id: 'abandoned', nerve: 9, skill: 1.05, gift: ['ride_bus'], style: ['numbers', 'hands'], traits: { greed: 1, pride: 2, vice: 2 },
    read: '沒有人頭牌，四十張牌抽得很順。食人花對她沒用。',
    win: ['「沒有人認得出我在偷笑。」', '「少十二張，剛剛好。」'], lose: ['「……你看得見我的表情？」', '「這一手，不算我的臉。」'],
    bait: '「這能把臉還給我嗎？」', wise: '「我已經沒有東西能讓你拿走了。」', out: '椅子上只剩一張白色的面具。' },
  { id: 'nebula', nerve: 9, skill: 1.14, gift: [], start: [['levelMost', 2]], style: ['arcana', 'hands'], traits: { greed: 1, pride: 1, vice: 3 },
    read: '愛買星球牌，拿手的牌型升得很快。碰到算命的就走不動。',
    win: ['「星星說的，不是我說的。」', '「今晚的星位很好。」'], lose: ['「……星星昨天也這麼說。」', '「應該是雲擋住了。」'],
    bait: '「等等，這個圖案我夢過。」', wise: '「水星逆行，改天。」', out: '「原來我看的是別人的命。」' },
  { id: 'painted', nerve: 9, skill: 1.25, gift: ['smiley'], style: ['sculpt', 'faces'], traits: { greed: 1, pride: 3, vice: 1 },
    read: '手牌多一張，每回合替一張牌上色。帶增強的牌會越來越多，電工克她。',
    win: ['「這個顏色好看吧？」', '「再補一筆就好。」'], lose: ['「顏料翻了……」', '「這張先別看，還沒畫完。」'],
    bait: '「新顏料！」', wise: '「這個綠我不喜歡。」', out: '她在牆上留了一幅畫：你，畫得比本人醜。' },
  { id: 'green', nerve: 9, skill: 1.2, gift: ['egg'], style: ['trade', 'roster'], traits: { greed: 2, pride: 1, vice: 0 },
    read: '不領利息，靠花錢找零。商店一貴他就轉不動。',
    win: ['「零錢找你。」', '「四十年，這種帳我閉著眼睛都會算。」'], lose: ['「帳對不起來。」', '「先掛著，月底結。」'],
    bait: '「收據有嗎？有就行。」', wise: '「利息是餌。我知道，是我放的。」', out: '他把算盤留在桌上，珠子停在零。' },
  { id: 'ghost', nerve: 10, skill: 1.22, gift: ['mystic'], style: ['luck', 'gamble'], traits: { greed: 0, pride: 2, vice: 3 },
    read: '走到過塔頂的人，手上有幻靈牌。你認得他的牌路，他也認得你的。',
    win: ['「這一層，我記得。」', '「上次就是這樣贏的。」'], lose: ['「……又是這一手。」', '「冷的不是我，是這張桌子。」'],
    bait: '「再輸一次也沒差。」', wise: '「我上次就是這樣輸的。」', out: '「幫我把椅子靠好。」冷風停了。' },
  { id: 'magic', nerve: 10, skill: 1.2, gift: ['half'], style: ['arcana', 'luck'], traits: { greed: 1, pride: 3, vice: 2 },
    read: '塔羅牌一張接一張，牌組會被他改得面目全非。愛現，箱子一開就想進去。',
    win: ['「看好了——咦，真的贏了？」', '「沒有機關，真的沒有。」'], lose: ['「這個橋段還在練。」', '「噓，假裝沒看到。」'],
    bait: '「這道具我師父也有！」', wise: '「你袖子裡有東西。我也有。」', out: '一陣煙。煙散了以後，人還在，錢不在了。' },
  { id: 'black', nerve: 10, skill: 1.3, gift: ['blue_joker', 'abstract'], style: ['roster', 'tempo'], traits: { greed: 0, pride: 1, vice: 1 },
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
