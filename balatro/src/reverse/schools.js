// 莊家的流派: eleven ways of being the house, and the 莊家牌 (dealer's cards) each one is built from.
// The house still has no Jokers. Everything in here either raises your own multiplier or gets in the challenger's way.
//
// You name one school for the night. It has one effect that grows with its level: 1, plus one for every card of that
// school you hold (up to 5). At level 4 its secret comes on top. A card counts for a school whatever its own level is;
// getting a card you already hold makes that card stronger instead (★ to ★★★).
//
// All the "+X%" here and in game.js add up in one sum, so any two of them can be compared at a glance.
export const pc = (x) => `${+(x * 100).toFixed(1)}%`;

export const SLOTS = 5, LV_CAP = 5, SECRET_AT = 4;
export const SKIP_PAY = 3;       // black chips for taking none of the three
export const SWAP_PAY = 2;       // …for each star of a card you let go
export const AGAIN_COST = 2;     // three other cards, please; one more each time
export const SWITCH_COST = 3;    // joining another school in the middle of the night

// v: the effect at level 1…5. need: what opens it, counted in the records of this page (House._deeds).
export const SCHOOLS = [
  { id: 'sleight', name: '暗手流', icon: 'sleight', color: '#8b5cf6', saying: '袖裡乾坤',
    v: [0.09, 0.13, 0.18, 0.26, 0.34], desc: (v) => `這一場每使過 1 張暗手，倍率 +${pc(v)}`,
    secret: '每一輪可以使 2 張暗手', tip: '暗手越多越好。先出手再出牌，加成馬上算得到。' },
  { id: 'purse', name: '籌碼流', icon: 'purse', color: '#b87a12', saying: '財大氣粗',
    v: [0.03, 0.042, 0.055, 0.07, 0.085], desc: (v, max = true) => `開打時手上每有 2 枚黑籌碼，倍率 +${pc(v)}${max ? '（最多算 20 枚）' : ''}`,
    secret: '籌碼加成沒有上限，每位挑戰者上樓前再多拿 2 枚', tip: '省著花。場地和奇遇挑便宜的放，錢自己會說話。' },
  { id: 'kin', name: '同門流', icon: 'kin', color: '#2fa35a', saying: '同氣連枝',
    v: [0.065, 0.09, 0.125, 0.165, 0.21], desc: (v) => `板凳上每站著 1 位首領，倍率 +${pc(v)}；和坐鎮的同部門就加倍`,
    secret: '坐鎮的首領，同時用上板凳第一位的倍率規則', tip: '三位同部門的首領最划算。輪流上場，別讓任何一位倒下。' },
  { id: 'finale', name: '壓軸流', icon: 'finale', color: '#ef6c2a', saying: '好戲在後',
    v: [0.55, 0.9, 1.3, 1.8, 2.3], desc: (v) => `你每一場的最後一手，倍率 +${pc(v)}`,
    secret: '你打完最後一手，他接下來每一手得分只剩七成', tip: '好牌先留著，前幾手打小的，最後一次掀桌。' },
  { id: 'setup', name: '設局流', icon: 'setup', color: '#e0418f', saying: '請君入甕',
    v: [0.07, 0.095, 0.125, 0.17, 0.21], desc: (v) => `每放 1 張場地或奇遇，倍率 +${pc(v)}；奇遇成功再 +${pc(v)}`,
    secret: '奇遇一定上鉤', tip: '每一位都放滿場地和奇遇。看他貪什麼、愛什麼，就擺什麼。',
    need: { key: 'bait', goal: 5, text: '讓挑戰者上鉤 5 次' } },
  { id: 'lock', name: '封牌流', icon: 'lockdown', color: '#38a3e0', saying: '釜底抽薪',
    v: [0.08, 0.12, 0.16, 0.18, 0.21], desc: (v) => `他的小丑欄每有 1 格不能發動，倍率 +${pc(v)}（空著的也算）`,
    secret: '他最強的小丑牌，前 2 手不能發動', tip: '專挑他的小丑牌下手。緋紅之心、凍霜、寄物櫃和寒流都算數。',
    need: { key: 'frozen', goal: 10, text: '停用過 10 張小丑牌' } },
  { id: 'rake', name: '抽水流', icon: 'rake', color: '#16a394', saying: '雁過拔毛',
    v: [0.045, 0.06, 0.08, 0.095, 0.12], desc: (v) => `他每一手的得分，抽 ${pc(v)} 加進你的分數`,
    secret: '抽走的分數，有一半也從他那邊扣掉', tip: '他打得越大，你抽得越多。最適合對付很強的挑戰者。',
    need: { key: 'raked', goal: 10, text: '從他的得分裡抽到分數 10 次' } },
  { id: 'drill', name: '練牌流', icon: 'drill', color: '#3b78e0', saying: '熟能生巧',
    v: [0.03, 0.04, 0.055, 0.07, 0.09], desc: (v) => `整晚每打過 1 次，那種牌型再打出來時倍率 +${pc(v)}（最多算 12 次）`,
    secret: '打出的牌型，連比它小的牌型也一起練熟', tip: '認定一、兩種牌型打到底，越晚越厲害。',
    need: { key: 'mono', goal: 1, text: '一場打出 3 次同樣的牌型，並且趕走他' } },
  { id: 'toss', name: '棄牌流', icon: 'toss', color: '#0e9fb5', saying: '去蕪存菁',
    v: [0.012, 0.016, 0.022, 0.026, 0.031], desc: (v) => `這一場每棄掉 1 張牌，倍率 +${pc(v)}`,
    secret: '你每一場多 1 次棄牌', tip: '一開始就把棄牌用掉，一次丟滿 5 張。食人花和蛻蛇是好搭檔。',
    need: { key: 'shed', goal: 1, text: '一場棄掉 15 張牌，並且趕走他' } },
  { id: 'streak', name: '連莊流', icon: 'streak', color: '#d9480f', saying: '勢如破竹',
    v: [0.06, 0.09, 0.12, 0.15, 0.18], desc: (v) => `每連續趕走 1 位，倍率 +${pc(v)}（最多算 10 位）；有首領倒下就重算`,
    secret: '首領倒下時，連勝只減一半', tip: '一位都不能放過去。覺得危險，就把好東西全放上去。',
    need: { key: 'run', goal: 5, text: '連續趕走 5 位挑戰者' } },
  { id: 'stand', name: '哀兵流', icon: 'stand', color: '#be2440', saying: '哀兵必勝',
    v: [0.17, 0.25, 0.34, 0.44, 0.56], desc: (v) => `每倒下 1 位首領，倍率 +${pc(v)}；出牌時分數落後給他，再 +${pc(v)}`,
    secret: '最後一位首領第一次倒下時，會自己站起來', tip: '輸一場不是壞事。最後站著的那一位最可怕。',
    need: { key: 'alone', goal: 1, text: '只剩一名首領時，趕走 1 位挑戰者' } },
];
export const SCHOOL_MAP = Object.fromEntries(SCHOOLS.map((s) => [s.id, s]));

export const PACTS = [{ 2: 0.35, 3: 0.7 }, { 2: 0.42, 3: 0.85 }, { 2: 0.5, 3: 1 }]; // what 同鄉會 makes of a department
export const DEALS = [[1, 1], [3, 1], [2, 2]];   // 老荷官: extra cards at the start of a fight, and after each hand you play

// v: the value at ★, ★★, ★★★. of: the schools it counts for. grows: it keeps a tally of its own (n), and is worth v × n.
// cap: how far that tally goes. art: a tile of cardArt.js. if: only offered when it can do something (House._fits).
export const KIT = [
  // 暗手
  { id: 'glove', name: '三隻手', art: 'ev_wax_stall', of: ['sleight'], v: [1, 2, 3], start: true, desc: (v) => `每位挑戰者上樓前，多拿 ${v} 張暗手。` },
  { id: 'watch', name: '把風的', art: 'ev_stargazer', of: ['sleight'], v: [1, 2, 3], start: true, desc: (v) => `每一場用掉的${v > 1 ? `前 ${v}` : '第 1 '}張暗手會回到手上。水晶球每位多 1 次。` },
  { id: 'sleeve', name: '夾層', art: 'dk_sleeve', of: ['sleight'], v: [0.3, 0.45, 0.6], start: true, desc: (v) => `使出暗手之後，你的下一手倍率 +${pc(v)}。` },
  { id: 'notes', name: '小抄', art: 'dk_notes', of: ['sleight'], v: [0.015, 0.022, 0.03], grows: true, start: true, desc: (v) => `你每使出 1 張暗手，整晚倍率 +${pc(v)}。` },
  // 籌碼
  { id: 'rent', name: '加租', art: 'ev_pawn_window', of: ['purse'], v: [2, 3, 4], start: true, desc: (v) => `每位挑戰者上樓前，多拿 ${v} 枚黑籌碼。` },
  { id: 'interest', name: '利息', art: 'dk_interest', of: ['purse'], v: [2, 4, 6], start: true, desc: (v) => `每位挑戰者上樓前，手上每有 4 枚黑籌碼就多拿 1 枚（最多 ${v} 枚）。` },
  { id: 'regular', name: '熟客價', art: 'ev_coupon', of: ['purse', 'setup'], v: [1, 2, 3], desc: (v) => `場地和奇遇都便宜 ${v} 枚。` },
  { id: 'ante', name: '押注', art: 'dk_ante', of: ['purse', 'streak'], v: [0.22, 0.33, 0.44], start: true, desc: (v) => `每一場開打時自動押 2 枚黑籌碼，倍率 +${pc(v)}；趕走他就拿回 4 枚。` },
  // 同門
  { id: 'pact', name: '同鄉會', art: 'ev_joker_union', of: ['kin'], v: [1, 2, 3], if: 'pact', desc: (v) => `同部門的默契提高：2 位 +${pc(PACTS[v - 1][2])}、3 位 +${pc(PACTS[v - 1][3])}。` },
  { id: 'home', name: '主場', art: 'ev_shrine', of: ['kin', 'setup'], v: [0.6, 0.8, 1], if: 'staff', desc: (v) => `首領在自己部門的場地上，倍率加成從 +20% 變成 +${pc(v)}。` },
  { id: 'stairs', name: '高門檻', art: 'ev_rockslide', of: ['kin'], v: [0.15, 0.23, 0.32], start: true, desc: (v) => `三位首領的倍率都 +${pc(v)}。` },
  { id: 'roster', name: '輪值表', art: 'dk_roster', of: ['kin'], v: [0.2, 0.3, 0.4], if: 'bench', start: true, desc: (v) => `坐鎮的和上一場不同人，倍率 +${pc(v)}。` },
  // 壓軸
  { id: 'night', name: '夜班', art: 'ev_stray_cat', of: ['finale'], v: [0.3, 0.48, 0.66], start: true, desc: (v) => `你每一場第 3 手起，倍率 +${pc(v)}。` },
  { id: 'throne', name: '壓軸', art: 'ev_goldsmith', of: ['finale'], v: [0.7, 1, 1.4], start: true, desc: (v) => `你每一場的最後一手，倍率 +${pc(v)}。` },
  { id: 'recall', name: '返場', art: 'dk_recall', of: ['finale'], v: [0.35, 0.52, 0.7], start: true, desc: (v) => `這一場每打過 1 種牌型，你的最後一手倍率 +${pc(v)}。` },
  { id: 'encore', name: '大結局', art: 'dk_encore', of: ['finale', 'streak'], v: [0.12, 0.18, 0.24], grows: true, desc: (v) => `每趕走 1 位，你的最後一手倍率 +${pc(v)}。` },
  // 設局
  { id: 'hire', name: '擴編', art: 'ev_costume_trunk', of: ['setup'], v: [1, 2, 3], start: true, desc: (v) => `每位挑戰者上樓前，多抽 ${v} 張場地或奇遇。` },
  { id: 'busker', name: '賣唱的', art: 'ev_busker', of: ['setup'], v: [0.2, 0.3, 0.4], start: true, desc: (v) => `奇遇的上鉤率 +${pc(v)}；上鉤的那一場，倍率也 +${pc(v)}。` },
  { id: 'chain', name: '連環計', art: 'dk_chain', of: ['setup'], v: [0.03, 0.045, 0.06], grows: true, start: true, desc: (v) => `奇遇每成功 1 次，整晚倍率 +${pc(v)}。` },
  // 封牌
  { id: 'draft', name: '穿堂風', art: 'ev_laundry', of: ['lock'], v: [1, 2, 3], start: true, desc: (v) => ['他的手牌上限 −1。', '他的手牌上限 −1，每一場少 1 次棄牌。', '他的手牌上限 −1，每一場少 2 次棄牌。'][v - 1] },
  { id: 'icebox', name: '冰窖', art: 'dk_icebox', of: ['lock'], v: [1, 2, 3], start: true, desc: (v) => `每一場開始時，隨機停用他 ${v} 張小丑牌，直到他打完第 1 手。` },
  { id: 'seal', name: '封條', art: 'dk_seal', of: ['lock'], v: [1, 2, 3], start: true, desc: (v) => `他打最後一手時，最強的 ${v} 張小丑牌不能發動。` },
  { id: 'ledger', name: '黑名單', art: 'dk_ledger', of: ['lock'], v: [0.012, 0.018, 0.024], grows: true, desc: (v) => `每停用過他 1 張小丑牌，整晚倍率 +${pc(v)}。` },
  // 抽水
  { id: 'fee', name: '手續費', art: 'dk_fee', of: ['rake'], v: [0.25, 0.38, 0.5], start: true, desc: (v) => `他每一場的第一手，抽 ${pc(v)} 加進你的分數。` },
  { id: 'roll', name: '滾利', art: 'dk_roll', of: ['rake', 'purse'], v: [0.012, 0.018, 0.025], grows: true, cap: 8, start: true, desc: (v) => `每趕走 1 位，之後他每一手的得分就多抽 ${pc(v)} 給你（最多算 8 位）。`, unit: '抽' },
  { id: 'scale', name: '對帳單', art: 'dk_scale', of: ['rake', 'stand'], v: [0.15, 0.22, 0.3], start: true, desc: (v) => `他分數領先你的時候，每一手抽 ${pc(v)} 加進你的分數。` },
  { id: 'tips', name: '小費箱', art: 'dk_tips', of: ['rake', 'purse'], v: [2, 3, 4], if: 'rake', desc: (v) => `從他的得分裡抽到分數，又趕走了他，就多拿 ${v} 枚黑籌碼。` },
  // 練牌
  { id: 'dealer', name: '老荷官', art: 'ev_old_friend', of: ['drill'], v: [1, 2, 3], start: true, desc: (v) => (v === 2 ? '你開局多發 3 張牌，每出完一手再多發 1 張。' : `你開局和每出完一手，都多發 ${v === 3 ? 2 : 1} 張牌。`) },
  { id: 'again', name: '一招鮮', art: 'dk_again', of: ['drill'], v: [0.4, 0.6, 0.8], start: true, desc: (v) => `打出這一場已經打過的牌型，那一手倍率 +${pc(v)}。` },
  { id: 'score', name: '牌譜', art: 'dk_score', of: ['drill'], v: [0.42, 0.63, 0.84], start: true, desc: (v) => `打出你整晚最常打的牌型，那一手倍率 +${pc(v)}。` },
  { id: 'luck', name: '換手氣', art: 'ev_clover', of: ['toss', 'drill'], v: [1, 2, 3], start: true, desc: (v) => `你每一場多 ${v} 次棄牌。` },
  // 棄牌
  { id: 'shred', name: '碎紙機', art: 'dk_shred', of: ['toss'], v: [0.002, 0.003, 0.004], grows: true, start: true, desc: (v) => `你整晚每棄掉 10 張牌，倍率 +${pc(v * 10)}。` },
  { id: 'spring', name: '彈簧', art: 'dk_spring', of: ['toss'], v: [0.2, 0.3, 0.4], start: true, desc: (v) => `棄牌之後的那一手，這一輪每棄過 1 次，倍率 +${pc(v)}。` },
  { id: 'drown', name: '拖下水', art: 'dk_drown', of: ['toss', 'lock'], v: [1, 2, 3], start: true, desc: (v) => `你每棄牌 1 次，就弄濕他手上點數最大的 ${v} 張牌，這一場不算分。` },
  // 連莊
  { id: 'wins', name: '連勝簿', art: 'ev_professor', of: ['streak'], v: [0.04, 0.06, 0.08], start: true, desc: (v) => `每連續趕走 1 位，倍率 +${pc(v)}（最多算 8 位）；有首領倒下就重算。` },
  { id: 'crowd', name: '圍觀', art: 'ev_photo_booth', of: ['streak', 'purse'], v: [3, 5, 8], start: true, desc: (v) => `大勝（分數是他的 2 倍以上）時，再多拿 ${v} 枚黑籌碼。` },
  { id: 'gong', name: '大排場', art: 'dk_gong', of: ['streak'], v: [0.04, 0.06, 0.08], grows: true, desc: (v) => `每大勝 1 次，整晚倍率 +${pc(v)}。` },
  { id: 'door', name: '開門紅', art: 'ev_safe_deposit', of: ['streak'], v: [0.5, 0.75, 1], start: true, desc: (v) => `你每一場的第一手，倍率 +${pc(v)}。` },
  // 哀兵
  { id: 'heir', name: '遺志', art: 'dk_heir', of: ['stand'], v: [0.2, 0.3, 0.4], if: 'fallen', start: true, desc: (v) => `每倒下 1 位首領，倍率 +${pc(v)}。` },
  { id: 'grudge', name: '血債', art: 'dk_grudge', of: ['stand'], v: [0.3, 0.45, 0.6], if: 'fallen', start: true, desc: (v) => `挑戰者打倒過你的首領，對他倍率就 +${pc(v)}。` },
  { id: 'tumbler', name: '不倒翁', art: 'dk_tumbler', of: ['stand'], v: [1], once: 1, start: true, desc: () => '首領要倒下的時候，替他站住一次。用過就沒了。' },
  { id: 'medic', name: '醫務室', art: 'ev_mender', of: [], v: [1], once: 2, now: true, if: 'fallen', desc: () => '立刻扶起一位倒下的首領，不佔位子。' },
];
export const KIT_MAP = Object.fromEntries(KIT.map((c) => [c.id, c]));
export const kitOf = (school) => KIT.filter((c) => c.of.includes(school));
export const maxStars = (id) => KIT_MAP[id].v.length;

// Nights begun before there were schools: their house rules turn into the cards they became.
export const FROM_RULES = { sweet: 'busker', cold: 'draft', scout: 'watch', streak: 'wins', medic: null };
